# Data Modeling Feature

## 概述

定义统一的数据模型，支持多个数据源的职位信息标准化和集成。

## 功能描述

创建统一的数据结构接口，用于表示职位信息、位置、薪资等，确保所有数据源使用相同的数据格式。

## 任务分解

### Task 1: 定义核心数据类型
**目标**: 创建JobResult和相关的核心数据接口

**实现**:
- [x] 定义`JobResult`接口 - 统一的职位结果格式
- [x] 定义`LocationInfo`接口 - 标准化位置信息
- [x] 定义`SalaryInfo`接口 - 标准化薪资信息
- [x] 定义`DataSourceType`类型 - 数据源枚举

**文件**: `src/types/job.types.ts`

### Task 2: 定义数据源特定类型
**目标**: 为每个数据源定义API响应结构

**实现**:
- [x] 定义`AdzunaResponse`和`AdzunaJob`接口
- [x] 定义`FindWorkResponse`和`FindWorkJob`接口（基于推测）
- [x] 定义`DataSourceConfig`配置接口

**文件**: `src/types/job.types.ts`

### Task 3: 扩展JobResult字段
**目标**: 支持新字段如关键词、标签等

**实现**:
- [x] 添加`keywords?: string[]`字段 - 职位关键词数组
- [x] 添加`tags?: string[]`字段 - 职位标签
- [x] 添加`remote?: boolean`字段 - 远程工作标识
- [x] 添加`experienceLevel?: string`字段 - 经验级别
- [x] 添加`type?: string`字段 - 工作类型

**文件**: `src/types/job.types.ts`

## 数据结构详情

### JobResult
```typescript
interface JobResult {
  // 基本字段
  id: string;
  title: string;
  company: string;
  location: LocationInfo;
  salary?: SalaryInfo;
  description?: string;
  postedDate?: Date;
  category?: string;
  keywords?: string[]; // 新增：用于页面展示和聚合
  
  // 元数据
  source: string;
  originalData: any;
  url?: string;
  tags?: string[];
  type?: string;
  remote?: boolean;
  experienceLevel?: string;
  
  // 数据源特定字段
  sourceSpecific?: {
    [key: string]: any;
  };
}
```

### LocationInfo
```typescript
interface LocationInfo {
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
```

### SalaryInfo
```typescript
interface SalaryInfo {
  min?: number;
  max?: number;
  currency?: string;
  isPredicted?: boolean;
  period?: 'year' | 'month' | 'hour' | 'week';
  average?: number;
}
```

## 使用示例

```typescript
import { JobResult } from '../types/job.types';

const job: JobResult = {
  id: '12345',
  title: 'Senior Software Engineer',
  company: 'Tech Corp',
  location: {
    country: 'US',
    state: 'California',
    city: 'San Francisco',
    display: 'San Francisco, CA'
  },
  salary: {
    min: 120000,
    max: 150000,
    currency: 'USD',
    period: 'year',
    isPredicted: false
  },
  keywords: ['javascript', 'react', 'node.js', 'typescript'],
  source: 'adzuna',
  url: 'https://example.com/job/12345',
  postedDate: new Date('2025-01-15')
};
```

## 测试验证

- [ ] TypeScript类型检查通过
- [ ] 接口与实际数据结构匹配
- [ ] 所有可选字段正确标记
- [ ] 数据源特定字段正确映射

## 后续任务

- [ ] 添加更多JobResult字段（如招聘者信息、技能要求）
- [ ] 定义更多数据源类型（Indeed、LinkedIn等）
- [ ] 添加数据验证schema
- [ ] 创建数据转换单元测试