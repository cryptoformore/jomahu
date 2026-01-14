import { DataSourceConfig } from '../types/job.types';

export const dataSourceConfigs: DataSourceConfig[] = [
  {
    name: 'adzuna',
    apiKey: process.env.ADZUNA_API_KEY || '',
    baseUrl: 'https://api.adzuna.com',
    rateLimit: {
      requests: 100,
      period: 3600000 // 1小时
    },
    enabled: true,
    priority: 1
  },
  {
    name: 'findwork',
    apiKey: process.env.FINDWORK_API_KEY || '',
    baseUrl: 'https://api.findwork.dev',
    rateLimit: {
      requests: 1000,
      period: 3600000 // 1小时
    },
    enabled: true,
    priority: 2
  }
  // 可以添加其他数据源
];

export const appConfig = {
  defaultFetchOptions: {
    limit: 50,
    page: 1
  },
  maxConcurrentRequests: 3,
  cacheTimeout: 300000, // 5分钟
  deduplicationEnabled: true,
  sortOptions: {
    by: 'postedDate',
    order: 'desc'
  }
};