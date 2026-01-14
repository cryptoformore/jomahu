import { JobResult, DataSourceConfig, DataSourceType } from '../types/job.types';
import { JobMapperFactory } from '../mappers/job.mapper';

export interface FetchOptions {
  keywords?: string;
  location?: string;
  category?: string;
  salaryMin?: number;
  salaryMax?: number;
  remote?: boolean;
  limit?: number;
  page?: number;
}

export interface FetchResult {
  jobs: JobResult[];
  totalCount?: number;
  hasMore?: boolean;
  source: DataSourceType;
  errors?: string[];
}

// 抽象数据源基类
export abstract class BaseDataSource {
  protected config: DataSourceConfig;
  protected lastRequestTime: number = 0;

  constructor(config: DataSourceConfig) {
    this.config = config;
  }

  abstract fetchJobs(options: FetchOptions): Promise<FetchResult>;
  
  protected async checkRateLimit(): Promise<void> {
    if (!this.config.rateLimit) return;

    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    const minInterval = this.config.rateLimit.period / this.config.rateLimit.requests;

    if (timeSinceLastRequest < minInterval) {
      const waitTime = minInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.lastRequestTime = Date.now();
  }

  protected buildURL(baseURL: string, params: Record<string, any>): string {
    const url = new URL(baseURL);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
    return url.toString();
  }

  protected async fetchWithRetry(url: string, retries = 3): Promise<Response> {
    for (let i = 0; i < retries; i++) {
      try {
        await this.checkRateLimit();
        
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'JobAggregator/1.0'
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return response;
      } catch (error) {
        if (i === retries - 1) throw error;
        
        // 指数退避
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('Max retries exceeded');
  }
}

// Adzuna 数据源实现
export class AdzunaDataSource extends BaseDataSource {
  private readonly apiVersion = 'v1';
  
  async fetchJobs(options: FetchOptions): Promise<FetchResult> {
    try {
      const url = this.buildURL(`${this.config.baseUrl}/api/${this.apiVersion}/jobs/gb/search/`, {
        app_id: 'your_app_id', // 需要配置
        app_key: this.config.apiKey,
        what: options.keywords,
        where: options.location,
        category: options.category,
        salary_min: options.salaryMin,
        salary_max: options.salaryMax,
        full_time: !options.remote,
        results_per_page: options.limit || 50,
        page: options.page || 1
      });

      const response = await this.fetchWithRetry(url);
      const data = await response.json();

      const jobs = JobMapperFactory.mapToJobResult('adzuna', data);

      return {
        jobs,
        totalCount: data.count,
        hasMore: jobs.length === (options.limit || 50),
        source: 'adzuna'
      };
    } catch (error) {
      return {
        jobs: [],
        source: 'adzuna',
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }
}

// FindWork 数据源实现（基于推测的API结构）
export class FindWorkDataSource extends BaseDataSource {
  async fetchJobs(options: FetchOptions): Promise<FetchResult> {
    try {
      const url = this.buildURL(`${this.config.baseUrl}/api/jobs/`, {
        search: options.keywords,
        location: options.location,
        remote: options.remote,
        limit: options.limit || 50,
        offset: ((options.page || 1) - 1) * (options.limit || 50)
      });

      const response = await this.fetchWithRetry(url);
      const data = await response.json();

      const jobs = JobMapperFactory.mapToJobResult('findwork', data);

      return {
        jobs,
        totalCount: data.count,
        hasMore: !!data.next,
        source: 'findwork'
      };
    } catch (error) {
      return {
        jobs: [],
        source: 'findwork',
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }
}

// 数据源管理器
export class DataSourceManager {
  private dataSources: Map<DataSourceType, BaseDataSource> = new Map();

  constructor(configs: DataSourceConfig[]) {
    this.initializeDataSources(configs);
  }

  private initializeDataSources(configs: DataSourceConfig[]) {
    configs.forEach(config => {
      if (!config.enabled) return;

      switch (config.name) {
        case 'adzuna':
          this.dataSources.set('adzuna', new AdzunaDataSource(config));
          break;
        case 'findwork':
          this.dataSources.set('findwork', new FindWorkDataSource(config));
          break;
        // 可以添加其他数据源
      }
    });
  }

  async fetchFromAllSources(options: FetchOptions): Promise<FetchResult[]> {
    const enabledSources = Array.from(this.dataSources.keys());
    const promises = enabledSources.map(source => 
      this.fetchFromSource(source, options)
    );

    const results = await Promise.allSettled(promises);
    
    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        const source = enabledSources[index];
        return {
          jobs: [],
          source,
          errors: [result.reason instanceof Error ? result.reason.message : 'Unknown error']
        };
      }
    });
  }

  async fetchFromSource(source: DataSourceType, options: FetchOptions): Promise<FetchResult> {
    const dataSource = this.dataSources.get(source);
    if (!dataSource) {
      throw new Error(`Data source ${source} is not configured`);
    }

    return dataSource.fetchJobs(options);
  }

  getEnabledSources(): DataSourceType[] {
    return Array.from(this.dataSources.keys());
  }

  isEnabled(source: DataSourceType): boolean {
    return this.dataSources.has(source);
  }
}

// 职位聚合器
export class JobAggregator {
  private dataSourceManager: DataSourceManager;

  constructor(dataSourceConfigs: DataSourceConfig[]) {
    this.dataSourceManager = new DataSourceManager(dataSourceConfigs);
  }

  async searchJobs(options: FetchOptions): Promise<{
    jobs: JobResult[];
    sources: FetchResult[];
    totalJobs: number;
  }> {
    // 从所有数据源获取数据
    const sourceResults = await this.dataSourceManager.fetchFromAllSources(options);
    
    // 合并所有职位
    const allJobs = sourceResults.flatMap(result => result.jobs);
    
    // 去重（基于标题+公司）
    const uniqueJobs = this.deduplicateJobs(allJobs);
    
    // 按优先级和发布时间排序
    const sortedJobs = this.sortJobs(uniqueJobs);

    return {
      jobs: sortedJobs,
      sources: sourceResults,
      totalJobs: sortedJobs.length
    };
  }

  private deduplicateJobs(jobs: JobResult[]): JobResult[] {
    const seen = new Set<string>();
    const unique: JobResult[] = [];

    for (const job of jobs) {
      const key = `${job.title.toLowerCase()}-${job.company.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(job);
      }
    }

    return unique;
  }

  private sortJobs(jobs: JobResult[]): JobResult[] {
    return jobs.sort((a, b) => {
      // 按发布时间降序
      if (a.postedDate && b.postedDate) {
        return b.postedDate.getTime() - a.postedDate.getTime();
      }
      
      // 如果没有发布时间，按数据源优先级排序
      const sourcePriority = { 'adzuna': 1, 'findwork': 2 };
      const aPriority = sourcePriority[a.source] || 999;
      const bPriority = sourcePriority[b.source] || 999;
      
      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      
      // 最后按标题排序
      return a.title.localeCompare(b.title);
    });
  }
}