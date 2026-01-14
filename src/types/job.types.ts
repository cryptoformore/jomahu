// 统一的职位结果数据结构
export interface JobResult {
  // 基本字段（所有数据源都应该有的）
  id: string;
  title: string;
  company: string;
  location: LocationInfo;
  salary?: SalaryInfo;
  description?: string;
  postedDate?: Date;
  category?: string;
  keywords?: string[]; // 新增关键词字段，用于页面展示和聚合
  
  // 元数据
  source: string;
  originalData: any;
  url?: string;
  tags?: string[];
  type?: string; // full-time, part-time, contract, etc.
  remote?: boolean;
  experienceLevel?: string; // entry, mid, senior, executive
  
  // 数据源特定字段
  sourceSpecific?: {
    [key: string]: any;
  };
}

export interface LocationInfo {
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  display?: string;
  coordinates?: {
    longitude?: number;
    latitude?: number;
  };
}

export interface SalaryInfo {
  min?: number;
  max?: number;
  currency?: string;
  isPredicted?: boolean;
  period?: 'year' | 'month' | 'hour' | 'week';
  average?: number;
}

// Adzuna API 响应结构
export interface AdzunaResponse {
  mean: number;
  results: AdzunaJob[];
}

export interface AdzunaJob {
  redirect_url: string;
  salary_min: number;
  title: string;
  created: string;
  category: {
    tag: string;
    label: string;
    __CLASS__: string;
  };
  adref: string;
  location: {
    area: string[];
    display_name: string;
    __CLASS__: string;
  };
  longitude: number;
  salary_is_predicted: string;
  id: string;
  salary_max: number;
  company: {
    display_name: string;
    __CLASS__: string;
  };
  __CLASS__: string;
}

// FindWork API 响应结构（基于常见模式的推测）
export interface FindWorkResponse {
  data: FindWorkJob[];
  count?: number;
  next?: string;
  previous?: string;
}

export interface FindWorkJob {
  // 待根据实际API响应补充
  id: string;
  title?: string;
  company_name?: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  description?: string;
  remote?: boolean;
  job_type?: string;
  posted_at?: string;
  url?: string;
  tags?: string[];
}

// 数据源类型
export type DataSourceType = 'adzuna' | 'findwork' | 'indeed' | 'linkedin' | 'glassdoor';

// 数据源配置
export interface DataSourceConfig {
  name: string;
  apiKey: string;
  baseUrl: string;
  rateLimit?: {
    requests: number;
    period: number; // 毫秒
  };
  enabled: boolean;
  priority?: number; // 用于排序
}