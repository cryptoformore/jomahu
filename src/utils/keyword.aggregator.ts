import { JobResult, KeywordAnalytics, KeywordAggregation } from '../types/job.types';

export interface KeywordAggregation {
  keyword: string;
  count: number;
  frequency: number;
  jobs: JobResult[];
  sources: string[];
}

export interface KeywordAnalytics {
  totalKeywords: number;
  totalJobs: number;
  topKeywords: KeywordAggregation[];
  keywordsByCategory: { [category: string]: KeywordAggregation[] };
  trendingKeywords: KeywordAggregation[];
  uniqueKeywords: string[];
}

export class KeywordAggregator {
  static aggregateKeywords(jobs: JobResult[]): KeywordAnalytics {
    const keywordMap = new Map<string, KeywordAggregation>();
    
    jobs.forEach(job => {
      if (!job.keywords) return;
      
      job.keywords.forEach(keyword => {
        keyword = keyword.toLowerCase().trim();
        if (keyword.length === 0) return;
        
        if (!keywordMap.has(keyword)) {
          keywordMap.set(keyword, {
            keyword,
            count: 0,
            frequency: 0,
            jobs: [],
            sources: []
          });
        }
        
        const aggregation = keywordMap.get(keyword)!;
        aggregation.count++;
        aggregation.jobs.push(job);
        
        if (!aggregation.sources.includes(job.source)) {
          aggregation.sources.push(job.source);
        }
      });
    });
    
    // 计算频率
    const totalJobs = jobs.length;
    keywordMap.forEach(agg => {
      agg.frequency = (agg.count / totalJobs) * 100;
    });
    
    // 获取排序后的关键词列表
    const sortedKeywords = Array.from(keywordMap.values())
      .sort((a, b) => b.count - a.count);
    
    return {
      totalKeywords: keywordMap.size,
      totalJobs,
      topKeywords: sortedKeywords.slice(0, 20),
      keywordsByCategory: KeywordAggregator.categorizeKeywords(sortedKeywords),
      trendingKeywords: KeywordAggregator.findTrendingKeywords(sortedKeywords),
      uniqueKeywords: Array.from(keywordMap.keys())
    };
  }

  private static categorizeKeywords(keywords: KeywordAggregation[]): { [category: string]: KeywordAggregation[] } {
    const categories: { [key: string]: string[] } = {
      'frontend': ['react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', 'frontend', 'ui', 'ux'],
      'backend': ['node.js', 'python', 'java', 'c#', '.net', 'backend', 'api', 'server'],
      'database': ['sql', 'mysql', 'postgresql', 'mongodb', 'database', 'nosql', 'redis'],
      'cloud': ['aws', 'azure', 'gcp', 'cloud', 'docker', 'kubernetes', 'devops'],
      'mobile': ['ios', 'android', 'mobile', 'react native', 'flutter'],
      'testing': ['test', 'testing', 'quality', 'qa'],
      'methodology': ['agile', 'scrum', 'methodology', 'tdd', 'bdd'],
      'experience': ['junior', 'senior', 'lead', 'principal', 'architect'],
      'work-type': ['remote', 'contract', 'full-time', 'part-time', 'freelance'],
      'general': ['developer', 'engineer', 'manager', 'director', 'analyst']
    };
    
    const categorized: { [category: string]: KeywordAggregation[] } = {};
    
    keywords.forEach(keyword => {
      let categorized = false;
      
      Object.entries(categories).forEach(([category, categoryKeywords]) => {
        if (categoryKeywords.some(ck => keyword.keyword.includes(ck))) {
          if (!categorized[category]) {
            categorized[category] = [];
          }
          categorized[category].push(keyword);
          categorized = true;
        }
      });
      
      if (!categorized) {
        if (!categorized['other']) {
          categorized['other'] = [];
        }
        categorized['other'].push(keyword);
      }
    });
    
    return categorized;
  }

  private static findTrendingKeywords(keywords: KeywordAggregation[]): KeywordAggregation[] {
    return keywords
      .filter(keyword => keyword.count >= 2) // 至少出现2次
      .sort((a, b) => {
        // 按出现次数和数据源数量排序
        const scoreA = a.count * a.sources.length;
        const scoreB = b.count * b.sources.length;
        return scoreB - scoreA;
      })
      .slice(0, 10);
  }

  static searchByKeyword(jobs: JobResult[], keyword: string): JobResult[] {
    const searchTerm = keyword.toLowerCase().trim();
    
    return jobs.filter(job => {
      if (!job.keywords) return false;
      
      return job.keywords.some(k => 
        k.toLowerCase().includes(searchTerm) || searchTerm.includes(k.toLowerCase())
      );
    });
  }

  static getKeywordDistribution(keywords: KeywordAggregation[]): Array<{ keyword: string; percentage: number }> {
    const total = keywords.reduce((sum, k) => sum + k.count, 0);
    
    return keywords.map(k => ({
      keyword: k.keyword,
      percentage: (k.count / total) * 100
    }));
  }
}