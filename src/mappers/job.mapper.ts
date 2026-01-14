import { JobResult, LocationInfo, SalaryInfo, AdzunaResponse, FindWorkResponse, DataSourceType } from '../types/job.types';

// Adzuna 数据映射器
export class AdzunaMapper {
  static toJobResult(adzunaData: AdzunaResponse): JobResult[] {
    return adzunaData.results.map(item => AdzunaMapper.mapSingleJob(item));
  }

  private static mapSingleJob(item: any): JobResult {
    const location = AdzunaMapper.mapLocation(item.location);
    const salary = AdzunaMapper.mapSalary(item);
    const keywords = AdzunaMapper.extractKeywords(item);
    
    return {
      id: item.id,
      title: item.title,
      company: item.company.display_name,
      location,
      salary,
      postedDate: new Date(item.created),
      category: item.category.label,
      keywords,
      source: 'adzuna',
      originalData: item,
      url: item.redirect_url,
      sourceSpecific: {
        adref: item.adref,
        categoryTag: item.category.tag,
        longitude: item.longitude
      }
    };
  }

  private static mapLocation(locationData: any): LocationInfo {
    const area = locationData.area || [];
    
    return {
      country: area[0],
      state: area[1],
      city: area[2],
      address: area[3],
      display: locationData.display_name,
      coordinates: locationData.longitude ? {
        longitude: locationData.longitude
      } : undefined
    };
  }

  private static mapSalary(item: any): SalaryInfo | undefined {
    if (!item.salary_min && !item.salary_max) return undefined;

    return {
      min: item.salary_min,
      max: item.salary_max,
      currency: 'USD', // Adzuna主要覆盖美国市场
      isPredicted: item.salary_is_predicted === '1',
      period: 'year',
      average: item.salary_min === item.salary_max ? item.salary_min : (item.salary_min + item.salary_max) / 2
    };
  }

  private static extractKeywords(item: any): string[] {
    const keywords: string[] = [];
    
    // 从category.tag提取主要关键词
    if (item.category?.tag) {
      keywords.push(item.category.tag.replace('-', ' '));
    }
    
    // 从category.label提取关键词
    if (item.category?.label) {
      keywords.push(item.category.label);
    }
    
    // 从title提取技术关键词
    const title = item.title || '';
    const techKeywords = AdzunaMapper.extractTechKeywords(title);
    keywords.push(...techKeywords);
    
    // 去重并返回
    return [...new Set(keywords.filter(k => k.length > 0))];
  }

  private static extractTechKeywords(title: string): string[] {
    const techStack: { [key: string]: string[] } = {
      'frontend': ['react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', 'sass', 'webpack', 'next.js', 'nuxt', 'svelte'],
      'backend': ['node.js', 'python', 'java', 'c#', '.net', 'ruby', 'php', 'go', 'rust', 'kotlin', 'spring', 'django', 'flask', 'express'],
      'database': ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'oracle', 'nosql'],
      'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'serverless', 'lambda'],
      'devops': ['ci/cd', 'jenkins', 'gitlab', 'github actions', 'ansible', 'puppet', 'chef'],
      'mobile': ['ios', 'android', 'react native', 'flutter', 'swift', 'kotlin', 'xamarin'],
      'testing': ['jest', 'mocha', 'jasmine', 'cypress', 'selenium', 'unit test', 'integration test'],
      'methodology': ['agile', 'scrum', 'kanban', 'tdd', 'bdd', 'microservices']
    };
    
    const lowerTitle = title.toLowerCase();
    const foundKeywords: string[] = [];
    
    Object.entries(techStack).forEach(([category, keywords]) => {
      keywords.forEach(keyword => {
        if (lowerTitle.includes(keyword.toLowerCase())) {
          foundKeywords.push(keyword);
        }
      });
    });
    
    // 提取经验级别关键词
    const experienceLevels = ['junior', 'lead', 'principal', 'architect', 'manager', 'director'];
    experienceLevels.forEach(level => {
      if (lowerTitle.includes(level)) {
        foundKeywords.push(level);
      }
    });
    
    // 提取工作类型关键词
    const workTypes = ['remote', 'hybrid', 'onsite', 'contract', 'full-time', 'part-time', 'freelance'];
    workTypes.forEach(type => {
      if (lowerTitle.includes(type)) {
        foundKeywords.push(type);
      }
    });
    
    return foundKeywords;
  }
}

// FindWork 数据映射器（基于推测的结构）
export class FindWorkMapper {
  static toJobResult(findworkData: FindWorkResponse): JobResult[] {
    return findworkData.data.map(item => FindWorkMapper.mapSingleJob(item));
  }

  private static mapSingleJob(item: any): JobResult {
    const location = FindWorkMapper.mapLocation(item.location);
    const salary = FindWorkMapper.mapSalary(item);
    const keywords = FindWorkMapper.extractKeywords(item);
    
    return {
      id: item.id,
      title: item.title,
      company: item.company_name || 'Unknown',
      location,
      salary,
      description: item.description,
      postedDate: item.posted_at ? new Date(item.posted_at) : undefined,
      keywords,
      source: 'findwork',
      originalData: item,
      url: item.url,
      tags: item.tags,
      remote: item.remote
    };
  }

  private static mapLocation(locationData?: string): LocationInfo {
    if (!locationData) return {};

    // 简单的地址解析，根据实际格式可能需要调整
    const parts = locationData.split(',').map(part => part.trim());
    
    return {
      display: locationData,
      city: parts[0],
      state: parts[1],
      country: parts[2]
    };
  }

  private static mapSalary(item: any): SalaryInfo | undefined {
    if (!item.salary_min && !item.salary_max) return undefined;

    return {
      min: item.salary_min,
      max: item.salary_max,
      currency: 'USD',
      period: 'year',
      average: item.salary_min === item.salary_max ? item.salary_min : (item.salary_min + item.salary_max) / 2
    };
  }

  private static extractKeywords(item: any): string[] {
    const keywords: string[] = [];
    
    // 从tags字段提取关键词
    if (item.tags && Array.isArray(item.tags)) {
      keywords.push(...item.tags);
    }
    
    // 从title提取技术关键词
    const title = item.title || '';
    const techKeywords = FindWorkMapper.extractTechKeywords(title);
    keywords.push(...techKeywords);
    
    // 去重并返回
    return [...new Set(keywords.filter(k => k.length > 0))];
  }

  private static extractTechKeywords(title: string): string[] {
    // 与AdzunaMapper相同的提取逻辑
    const techStack: { [key: string]: string[] } = {
      'frontend': ['react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', 'sass', 'webpack', 'next.js', 'nuxt', 'svelte'],
      'backend': ['node.js', 'python', 'java', 'c#', '.net', 'ruby', 'php', 'go', 'rust', 'kotlin', 'spring', 'django', 'flask', 'express'],
      'database': ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'oracle', 'nosql'],
      'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'serverless', 'lambda'],
      'devops': ['ci/cd', 'jenkins', 'gitlab', 'github actions', 'ansible', 'puppet', 'chef'],
      'mobile': ['ios', 'android', 'react native', 'flutter', 'swift', 'kotlin', 'xamarin'],
      'testing': ['jest', 'mocha', 'jasmine', 'cypress', 'selenium', 'unit test', 'integration test'],
      'methodology': ['agile', 'scrum', 'kanban', 'tdd', 'bdd', 'microservices']
    };
    
    const lowerTitle = title.toLowerCase();
    const foundKeywords: string[] = [];
    
    Object.entries(techStack).forEach(([category, keywords]) => {
      keywords.forEach(keyword => {
        if (lowerTitle.includes(keyword.toLowerCase())) {
          foundKeywords.push(keyword);
        }
      });
    });
    
    return foundKeywords;
  }
}

// 通用数据映射器工厂
export class JobMapperFactory {
  static getMapper(sourceType: DataSourceType) {
    switch (sourceType) {
      case 'adzuna':
        return AdzunaMapper;
      case 'findwork':
        return FindWorkMapper;
      default:
        throw new Error(`Unsupported data source: ${sourceType}`);
    }
  }

  static mapToJobResult(sourceType: DataSourceType, rawData: any): JobResult[] {
    const mapper = JobMapperFactory.getMapper(sourceType);
    
    if (sourceType === 'adzuna') {
      return (mapper as typeof AdzunaMapper).toJobResult(rawData as AdzunaResponse);
    } else if (sourceType === 'findwork') {
      return (mapper as typeof FindWorkMapper).toJobResult(rawData as FindWorkResponse);
    }
    
    throw new Error(`Mapping not implemented for source: ${sourceType}`);
  }
}

// 数据清理和标准化工具
export class DataCleaner {
  static normalizeTitle(title: string): string {
    return title.trim().replace(/\s+/g, ' ');
  }

  static normalizeCompany(company: string): string {
    return company.trim().replace(/\s+/g, ' ');
  }

  static extractSalaryFromText(text: string): SalaryInfo | undefined {
    // 常见薪资格式匹配
    const patterns = [
      /\$(\d+(?:,\d+)*)\s*[-–]\s*\$(\d+(?:,\d+)*)/gi, // $50,000 - $80,000
      /\$(\d+(?:,\d+)*)\s*k\s*[-–]\s*\$(\d+(?:,\d+)*)\s*k/gi, // $50k - $80k
      /(\d+(?:,\d+)*)\s*[-–]\s*(\d+(?:,\d+)*)/gi, // 50,000 - 80,000
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const numbers = match[0].replace(/[^\d,-]/g, '').split(/[-–]/);
        if (numbers.length === 2) {
          const min = parseInt(numbers[0].replace(/,/g, ''));
          const max = parseInt(numbers[1].replace(/,/g, ''));
          
          return {
            min,
            max,
            currency: 'USD',
            period: 'year'
          };
        }
      }
    }

    return undefined;
  }

  static detectRemoteFromDescription(description?: string): boolean {
    if (!description) return false;
    
    const remoteKeywords = [
      'remote', 'work from home', 'wfh', 'telecommute',
      'distributed team', 'location independent'
    ];
    
    const lowerDesc = description.toLowerCase();
    return remoteKeywords.some(keyword => lowerDesc.includes(keyword));
  }

  static extractExperienceLevel(title: string, description?: string): string | undefined {
    const text = `${title} ${description || ''}`.toLowerCase();
    
    if (/\b(junior|entry|intern|trainee|starter|graduate)\b/.test(text)) {
      return 'entry';
    } else if (/\b(senior|lead|principal|staff|sr\.|sr)\b/.test(text)) {
      return 'senior';
    } else if (/\b(mid|intermediate|associate)\b/.test(text)) {
      return 'mid';
    } else if (/\b(executive|director|vp|vice president|c[ae]o)\b/.test(text)) {
      return 'executive';
    }
    
    return undefined;
  }
}