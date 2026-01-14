# Adzuna Integration Feature

## 概述

实现Adzuna API的集成，包括数据获取、格式映射和关键词提取。

## 功能描述

从Adzuna职位API获取数据，将其转换为统一的JobResult格式，并自动提取职位关键词用于聚合和展示。

## 任务分解

### Task 1: 创建Adzuna映射器类
**目标**: 实现Adzuna API响应到JobResult的转换逻辑

**实现**:
- [x] 创建`AdzunaMapper`类
- [x] 实现`toJobResult()`静态方法 - 批量转换
- [x] 实现`mapSingleJob()`私有方法 - 单个职位转换
- [x] 实现`mapLocation()`私有方法 - 位置信息映射
- [x] 实现`mapSalary()`私有方法 - 薪资信息映射

**文件**: `src/mappers/job.mapper.ts`

### Task 2: 提取Adzuna关键词
**目标**: 从Adzuna数据结构中提取关键词

**实现**:
- [x] 实现`extractKeywords()`方法
- [x] 从`category.tag`提取主要关键词
- [x] 从`category.label`提取分类关键词
- [x] 从职位标题提取技术关键词

**文件**: `src/mappers/job.mapper.ts`

### Task 3: 技术关键词识别
**目标**: 自动识别职位标题中的技术栈关键词

**实现**:
- [x] 定义技术栈分类字典
  - [x] 前端：react、vue、angular、javascript、typescript等
  - [x] 后端：node.js、python、java、c#、.net等
  - [x] 数据库：sql、mysql、postgresql、mongodb等
  - [x] 云服务：aws、azure、gcp、docker、kubernetes等
  - [x] DevOps：ci/cd、jenkins、ansible等
  - [x] 移动端：ios、android、react native等
  - [x] 测试：jest、mocha、cypress等
  - [x] 方法论：agile、scrum、tdd等
- [x] 实现`extractTechKeywords()`方法
- [x] 支持大小写不敏感匹配
- [x] 去重返回结果

**文件**: `src/mappers/job.mapper.ts`

### Task 4: 提取经验级别和工作类型
**目标**: 识别职位标题中的经验级别和工作类型

**实现**:
- [x] 提取经验级别关键词（junior、senior、lead、principal等）
- [x] 提取工作类型关键词（remote、hybrid、onsite、contract等）
- [x] 集成到关键词提取流程中

**文件**: `src/mappers/job.mapper.ts`

### Task 5: 创建Adzuna数据源类
**目标**: 实现Adzuna API调用逻辑

**实现**:
- [x] 创建`AdzunaDataSource`类继承`BaseDataSource`
- [x] 实现`fetchJobs()`方法
- [x] 支持搜索参数：keywords、location、category、salary等
- [x] 使用映射器转换API响应
- [x] 处理API错误和异常

**文件**: `src/integrations/data.sources.ts`

## 数据映射详情

### 输入格式（Adzuna API）
```json
{
  "mean": 134916.4,
  "results": [
    {
      "redirect_url": "https://www.adzuna.com/land/ad/5550606922",
      "salary_min": 56559.93,
      "title": "Senior JavaScript Developer (React)",
      "created": "2025-12-20T20:18:12Z",
      "category": {
        "tag": "it-jobs",
        "label": "IT Jobs"
      },
      "adref": "eyJhbGciOiJIUzI1NiJ9...",
      "location": {
        "area": ["US", "New Jersey", "Hudson County", "Summit Avenue"],
        "display_name": "Summit Avenue, Hudson County"
      },
      "longitude": -74.026551,
      "salary_is_predicted": "1",
      "id": "5550606922",
      "salary_max": 56559.93,
      "company": {
        "display_name": "EPAM Systems"
      }
    }
  ]
}
```

### 输出格式（JobResult）
```typescript
{
  id: "5550606922",
  title: "Senior JavaScript Developer (React)",
  company: "EPAM Systems",
  location: {
    country: "US",
    state: "New Jersey",
    city: "Hudson County",
    address: "Summit Avenue",
    display: "Summit Avenue, Hudson County",
    coordinates: { longitude: -74.026551 }
  },
  salary: {
    min: 56559.93,
    max: 56559.93,
    currency: "USD",
    isPredicted: true,
    period: "year",
    average: 56559.93
  },
  postedDate: new Date("2025-12-20T20:18:12Z"),
  category: "IT Jobs",
  keywords: ["it jobs", "react", "javascript", "senior"], // 提取的关键词
  source: "adzuna",
  url: "https://www.adzuna.com/land/ad/5550606922",
  sourceSpecific: {
    adref: "eyJhbGciOiJIUzI1NiJ9...",
    categoryTag: "it-jobs",
    longitude: -74.026551
  }
}
```

## 使用示例

```typescript
import { AdzunaMapper } from '../mappers/job.mapper';
import { AdzunaDataSource } from '../integrations/data.sources';

// 映射Adzuna数据
const adzunaData: AdzunaResponse = {
  mean: 134916.4,
  results: [...]
};

const jobs = AdzunaMapper.toJobResult(adzunaData);
console.log(`Mapped ${jobs.length} jobs`);

// 使用数据源获取数据
const dataSource = new AdzunaDataSource({
  name: 'adzuna',
  apiKey: process.env.ADZUNA_API_KEY,
  baseUrl: 'https://api.adzuna.com',
  enabled: true
});

const result = await dataSource.fetchJobs({
  keywords: 'JavaScript Developer React',
  location: 'New York',
  limit: 20
});

console.log(`Found ${result.jobs.length} jobs from Adzuna`);
```

## 关键特性

1. **自动关键词提取** - 从category.tag和职位标题提取技术关键词
2. **位置结构化** - 将area数组转换为结构化的LocationInfo
3. **薪资预测标识** - 标记是否为预测薪资
4. **原始数据保留** - 保留sourceSpecific字段用于调试和扩展

## 测试验证

- [ ] 单个职位映射正确
- [ ] 批量映射功能正常
- [ ] 关键词提取准确
- [ ] API调用成功
- [ ] 错误处理正确
- [ ] 速率限制遵守

## 后续任务

- [ ] 添加更多Adzuna API参数支持（如contract、part-time等）
- [ ] 优化关键词提取算法
- [ ] 添加缓存机制减少API调用
- [ ] 实现增量更新（仅获取新职位）