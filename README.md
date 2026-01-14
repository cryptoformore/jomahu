# Job Data Integration System

一个完整的职位数据集成系统，支持从多个数据源（Adzuna、FindWork等）获取职位数据，进行统一格式化、关键词聚合和页面展示。

## 项目概况

- **项目名称**: Job Data Integration System
- **项目路径**: `/Users/william/Development/jomahu/`
- **开发框架**: Next.js + React + TypeScript
- **主要功能**: 多数据源职位聚合、关键词分析、智能搜索

## 核心功能

### 1. 数据源集成
- 支持多个数据源并行获取职位数据
- 统一的API调用接口
- 速率限制和重试机制
- 错误隔离和处理

### 2. 数据映射
- 自动提取和标准化职位信息
- 支持不同数据源格式转换
- 保留原始数据用于调试
- 数据清洗和验证

### 3. 关键词聚合
- 自动从Adzuna category.tag提取关键词
- 从职位标题智能识别技术栈
- 关键词频率统计和趋势分析
- 支持基于关键词的职位搜索和过滤

### 4. 页面展示
- 职位列表和卡片展示
- 关键词云可视化
- 关键词统计图表
- 交互式过滤器
- 响应式设计

## 项目结构

```
/Users/william/Development/jomahu/
├── src/                          # 源代码目录（所有代码必须在此）
│   ├── types/
│   │   └── job.types.ts          # 数据类型定义
│   ├── mappers/
│   │   └── job.mapper.ts         # 数据映射器
│   ├── integrations/
│   │   └── data.sources.ts       # 数据源集成
│   ├── utils/
│   │   └── keyword.aggregator.ts  # 关键词聚合工具
│   ├── components/
│   │   └── JobComponents.tsx   # React展示组件
│   ├── config/
│   │   └── data.sources.ts       # 配置文件
│   └── examples/
│       └── usage.examples.ts       # 使用示例
├── docs/                         # 功能文档目录（文档必须在此）
│   ├── AGENTS.md                  # 目录结构原则（重要！）
│   ├── 00-architecture.md           # 整体架构说明
│   ├── 01-data-modeling.md         # 数据建模功能文档
│   ├── 02-adzuna-integration.md     # Adzuna集成功能文档
│   └── 03-keyword-aggregation.md    # 关键词聚合功能文档
├── test/                         # 测试计划（如有）
├── package.json                   # 项目依赖
├── tsconfig.json                  # TypeScript配置
└── README.md                     # 项目说明
```

## 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 配置环境变量
```bash
# 创建.env文件
ADZUNA_API_KEY=your_adzuna_api_key
FINDWORK_API_KEY=your_findwork_api_key
```

### 运行开发服务器
```bash
npm run dev
```

### 运行测试
```bash
npm run test
```

## 功能特性

### 数据源支持
- ✅ Adzuna API集成
- ✅ FindWork API集成（架构就绪）
- 🔄 Indeed API（计划中）
- 🔄 LinkedIn API（计划中）
- 🔄 Glassdoor API（计划中）

### 数据处理
- ✅ 自动关键词提取
- ✅ 智能关键词分类（前端、后端、数据库、云服务等）
- ✅ 薪资信息解析
- ✅ 位置信息标准化
- ✅ 数据去重
- ✅ 智能排序

### 关键词功能
- ✅ 自动提取（从category.tag、title）
- ✅ 频率统计
- ✅ 趋势识别
- ✅ 分类聚合
- ✅ 交互式云
- ✅ 搜索过滤
- ✅ 分布可视化

### 页面组件
- ✅ JobCard（职位卡片）
- ✅ JobList（职位列表）
- ✅ KeywordCloud（关键词云）
- ✅ KeywordStats（统计图表）
- ✅ KeywordFilter（关键词过滤器）

## 文档索引

1. **[架构说明](docs/00-architecture.md)** - 整体系统架构和设计原则
2. **[数据建模](docs/01-data-modeling.md)** - 数据类型定义和使用
3. **[Adzuna集成](docs/02-adzuna-integration.md)** - Adzuna API集成详情
4. **[关键词聚合](docs/03-keyword-aggregation.md)** - 关键词提取和分析功能
5. **[目录规范](docs/AGENTS.md)** - 项目目录结构和组织原则

## 技术栈

```
Frontend: React.js + TypeScript
Backend: Next.js
Data Sources: Adzuna, FindWork
Testing: Vitest
Tooling: ESLint, Prettier
Deployment: Vercel (推荐)
```

## API端点

```
/api/jobs/search        # 职位搜索接口
/api/jobs/keywords     # 关键词分析接口（待实现）
/api/jobs/export        # 数据导出接口（待实现）
```

## 环境变量

```bash
# 数据源API密钥
ADZUNA_API_KEY=...
FINDWORK_API_KEY=...

# 应用配置
NODE_ENV=development
NEXT_PUBLIC_API_URL=...
```

## 常见任务

### 添加新数据源
1. 在`src/types/job.types.ts`定义响应类型
2. 在`src/mappers/job.mapper.ts`创建映射器类
3. 在`src/integrations/data.sources.ts`实现数据源类
4. 在`src/config/data.sources.ts`添加配置
5. 在`docs/`创建功能文档
6. 更新`docs/00-architecture.md`

### 添加新功能
1. 更新相关数据类型
2. 实现功能逻辑
3. 创建或更新组件
4. 添加单元测试
5. 更新使用示例
6. 创建或更新功能文档

## 开发工作流

### 功能开发流程
```
1. 创建功能文档 (docs/XX-feature-name.md)
   ↓
2. 实现数据类型和接口
   ↓
3. 实现核心逻辑
   ↓
4. 创建React组件
   ↓
5. 编写使用示例
   ↓
6. 添加单元测试
   ↓
7. 运行测试验证
   ↓
8. 更新架构文档
```

### Bug修复流程
```
1. 复现问题
   ↓
2. 定位根本原因
   ↓
3. 修复代码
   ↓
4. 运行相关测试
   ↓
5. 更新文档（如果影响API）
```

## 性能优化

- 并行调用多个数据源
- 关键词去重和缓存
- 组件按需渲染
- API响应分页处理
- 前端代码分割和懒加载

## 安全考虑

- API密钥环境变量管理
- 输入数据验证和清理
- 错误信息不暴露敏感信息
- HTTPS API通信

## 贡献指南

### 提交前检查
- [ ] 代码在`src/`目录下？
- [ ] 遵循现有代码风格？
- [ ] 更新或创建相关文档？
- [ ] 添加必要的测试？
- [ ] 更新README.md？

### Pull Request要求
- 清晰的PR标题和描述
- 关联相关功能文档
- 所有CI检查通过
- 代码审查完成
- 性能影响评估

## License

MIT

## 联系方式

- 项目问题: 通过GitHub Issues
- 技术讨论: 通过GitHub Discussions
- 安全漏洞: 通过私有渠道报告