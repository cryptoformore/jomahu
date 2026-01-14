# Keyword Aggregation Feature

## 概述

实现职位关键词的聚合分析功能，包括关键词提取、统计、分类和趋势分析，支持页面展示和用户交互。

## 功能描述

从多个数据源的职位数据中自动提取关键词，进行统计分析和可视化展示，支持用户基于关键词进行职位搜索和过滤。

## 任务分解

### Task 1: 创建关键词聚合器
**目标**: 实现关键词的聚合分析核心逻辑

**实现**:
- [x] 创建`KeywordAggregator`类
- [x] 实现`aggregateKeywords()`方法 - 统计所有关键词
- [x] 实现`categorizeKeywords()`方法 - 按分类组织关键词
- [x] 实现`findTrendingKeywords()`方法 - 识别趋势关键词
- [x] 实现`searchByKeyword()`方法 - 基于关键词搜索职位
- [x] 实现`getKeywordDistribution()`方法 - 计算关键词分布百分比

**文件**: `src/utils/keyword.aggregator.ts`

### Task 2: 关键词分类逻辑
**目标**: 实现关键词自动分类系统

**实现**:
- [x] 定义分类字典
  - [x] 前端：react、vue、angular等
  - [x] 后端：node.js、python、java等
  - [x] 数据库：sql、mysql、postgresql等
  - [x] 云服务：aws、azure、gcp、docker等
  - [x] DevOps：ci/cd、jenkins等
  - [x] 移动端：ios、android等
  - [x] 测试：jest、mocha等
  - [x] 方法论：agile、scrum等
  - [x] 经验级别：junior、senior等
  - [x] 工作类型：remote、contract等
  - [x] 通用：developer、engineer等
- [x] 支持多分类关键词
- [x] 未分类关键词归入"other"类别

**文件**: `src/utils/keyword.aggregator.ts`

### Task 3: 创建关键词展示组件
**目标**: 创建React组件用于关键词可视化

**实现**:
- [x] 创建`KeywordTag`组件 - 单个关键词标签显示
- [x] 创建`KeywordCloud`组件 - 关键词云展示
- [x] 创建`KeywordStats`组件 - 关键词统计图表
- [x] 创建`KeywordFilter`组件 - 基于关键词的过滤器
- [x] 更新`JobCard`组件 - 展示职位的关键词标签
- [x] 更新`JobList`组件 - 支持关键词展示

**文件**: `src/components/JobComponents.tsx`

### Task 4: 集成到搜索流程
**目标**: 在职位搜索和展示中集成关键词功能

**实现**:
- [x] 在搜索结果中自动生成关键词分析
- [x] 支持基于关键词的职位过滤
- [x] 提供关键词云展示
- [x] 显示关键词统计和分布
- [x] 支持点击关键词进行相关搜索

**文件**: `src/examples/usage.examples.ts`

## 数据结构

### KeywordAnalytics
```typescript
interface KeywordAnalytics {
  totalKeywords: number;         // 总关键词数
  totalJobs: number;             // 总职位数
  topKeywords: KeywordAggregation[];     // 热门关键词（前20）
  keywordsByCategory: { [category: string]: KeywordAggregation[] }; // 按分类的关键词
  trendingKeywords: KeywordAggregation[];   // 趋势关键词（前10）
  uniqueKeywords: string[];        // 所有关键词列表
}
```

### KeywordAggregation
```typescript
interface KeywordAggregation {
  keyword: string;        // 关键词文本
  count: number;            // 出现次数
  frequency: number;         // 出现频率（百分比）
  jobs: JobResult[];      // 包含此关键词的职位
  sources: string[];        // 关键词来源的数据源
}
```

## 使用示例

### 基本聚合
```typescript
import { KeywordAggregator } from '../utils/keyword.aggregator';

const analytics = KeywordAggregator.aggregateKeywords(jobs);

console.log(`总关键词数: ${analytics.totalKeywords}`);
console.log(`热门关键词: ${analytics.topKeywords.map(k => k.keyword).join(', ')}`);

// 获取趋势关键词
console.log('趋势关键词:');
analytics.trendingKeywords.forEach(keyword => {
  console.log(`${keyword.keyword}: ${keyword.count} 次出现在 ${keyword.sources.length} 个数据源`);
});

// 按分类查看关键词
Object.entries(analytics.keywordsByCategory).forEach(([category, keywords]) => {
  console.log(`${category}: ${keywords.map(k => k.keyword).join(', ')}`);
});
```

### 关键词搜索
```typescript
// 按关键词搜索职位
const reactJobs = KeywordAggregator.searchByKeyword(jobs, 'react');

// 多关键词过滤
const filteredJobs = jobs.filter(job => {
  return job.keywords?.some(keyword => 
    selectedKeywords.includes(keyword.toLowerCase())
  );
});
```

### 页面组件使用
```typescript
import { KeywordCloud, KeywordStats, KeywordFilter } from '../components/JobComponents';

<KeywordCloud 
  analytics={keywordAnalytics}
  onKeywordClick={(keyword) => handleKeywordSearch(keyword)}
/>

<KeywordStats analytics={keywordAnalytics} />

<KeywordFilter 
  analytics={keywordAnalytics}
  selectedKeywords={selectedKeywords}
  onKeywordSelect={(keywords) => filterJobsByKeywords(keywords)}
/>
```

## 关键特性

1. **自动提取** - 从Adzuna的category.tag和职位标题自动提取技术关键词
2. **频率统计** - 计算每个关键词的出现次数和百分比
3. **趋势识别** - 基于出现次数和数据源多样性识别趋势
4. **智能分类** - 自动按技术栈分类（前端、后端、数据库等）
5. **交互式云** - 关键词云支持点击交互进行搜索
6. **数据过滤** - 支持多选关键词过滤职位
7. **可视化统计** - 提供关键词分布图表和分析
8. **去重处理** - 自动去除重复关键词
9. **大小调整** - 根据频率调整关键词显示大小
10. **实时分析** - 支持实时关键词统计更新

## 测试验证

- [ ] 单个关键词聚合正确
- [ ] 多数据源关键词合并准确
- [ ] 分类逻辑正确
- [ ] 趋势识别算法准确
- [ ] 组件渲染正确
- [ ] 搜索过滤功能正常
- [ ] 性能优化（大量关键词）

## 后续任务

- [ ] 添加更多关键词分类（如软技能、行业术语）
- [ ] 实现关键词相关性分析
- [ ] 添加关键词时间趋势（按时间分析关键词变化）
- [ ] 优化关键词提取算法（使用NLP/机器学习）
- [ ] 添加关键词权重系统（不同关键词重要性加权）