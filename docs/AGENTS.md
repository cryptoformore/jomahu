# Project Directory Structure Principles

## 核心原则

### 1. 工作目录定位
**原则**: 所有源代码必须在项目根目录的src/目录下

**正确目录结构**:
```
/Users/william/Development/jomahu/
├── src/              # 所有源代码
├── docs/             # 功能文档
├── test/             # 测试计划（如有）
└── [配置文件]
```

**错误示例**:
```
/Users/william/Development/jobs/         # 错误！在项目外部创建
└── src/                      # 源代码位置错误
```

### 2. 文件组织原则

#### 2.1 按功能模块化
每个独立的功能应该在src/下有独立的目录：

```
src/
├── types/           # 数据类型定义
├── mappers/         # 数据映射器
├── integrations/    # 数据源集成
├── utils/           # 工具函数
├── components/      # UI组件
├── config/          # 配置文件
└── examples/        # 使用示例
```

#### 2.2 文档与代码对应
每个功能必须有对应的文档：

```
docs/
├── 01-data-modeling.md       # 对应 src/types/
├── 02-adzuna-integration.md # 对应 src/mappers/ (部分)
├── 03-keyword-aggregation.md  # 对应 src/utils/
└── 00-architecture.md         # 整体架构说明
```

### 3. 文档结构统一

每个功能文档必须遵循以下结构：

```markdown
# [Feature Name] Feature

## 概述
[功能简短描述，1-2句话]

## 功能描述
[详细描述，1-2段]

## 任务分解
### Task 1: [任务名称]
**目标**: [明确目标]
**实现**:
- [x] 具体实现1
- [x] 具体实现2
- [ ] 未实现项

**文件**: `src/路径/文件名`

[更多tasks...]

## 数据结构/接口
[相关的数据结构或接口定义]

## 使用示例
[代码示例]

## 关键特性
1. [特性1]
2. [特性2]
...

## 测试验证
- [ ] 测试项1
- [ ] 测试项2
...

## 后续任务
- [ ] 未来改进1
- [ ] 未来改进2
...
```

### 4. 代码位置规范

**绝对路径**:
- 项目根: `/Users/william/Development/jomahu/`
- 源代码: `/Users/william/Development/jomahu/src/`

**相对路径**:
- 永远使用相对路径导入
- 错误: `import from '../types/job.types'`
- 正确: `import from '@/types/job.types'` (配置tsconfig paths)

### 5. 创建新功能流程

#### 步骤1: 创建功能文档
1. 在`docs/`下创建`XX-feature-name.md`
2. 按模板编写任务分解
3. 定义数据结构和接口
4. 提供使用示例

#### 步骤2: 实现代码
1. 在`src/`的对应目录创建/更新文件
2. 确保文件在正确的位置
3. 遵循单一职责原则
4. 添加必要的错误处理

#### 步骤3: 更新架构文档
1. 如需要，更新`docs/00-architecture.md`
2. 记录新增模块和依赖关系

#### 步骤4: 测试验证
1. 编写单元测试
2. 运行测试确保功能正常
3. 验证与文档一致

### 6. 禁止的行为

❌ **禁止在项目外部创建代码**:
- 不要在`/Users/william/Development/`下创建新的`projects/`、`demo/`等目录
- 所有新代码必须在`jomahu/src/`下

❌ **禁止随意创建目录**:
- 不要创建临时目录存放代码
- 遵循项目的既定目录结构

❌ **禁止文档分散**:
- 不要在多个地方创建文档
- 统一放在`docs/`目录下

❌ **禁止文件混乱**:
- 不要把配置文件放在`src/`里面
- 不要把测试文件放在`docs/`里面

### 7. 目录清理原则

当发现目录结构混乱时：

1. **识别问题位置**
2. **移动到正确位置**
   - 源代码 → `src/`
   - 文档 → `docs/`
   - 测试 → `test/`
3. **删除错误位置**
   - 删除项目外的临时目录
   - 删除错误创建的文件
4. **验证结果**
   - 检查文件是否在正确位置
   - 确认导入路径正确

### 8. Git提交原则

每次提交应该包含：
- [ ] 功能文档（在docs/）
- [ ] 源代码（在src/）
- [ ] 更新的配置文件（在根目录）
- [ ] 清理错误目录的操作

## 快速参考

### 常见目录判断
```bash
# 检查当前目录
pwd

# 应该在项目根目录
ls -la /Users/william/Development/jomahu/

# 创建文件应该在src/下
echo "创建文件到: /Users/william/Development/jomahu/src/"

# 移动文件
mv /wrong/path/file.ts /Users/william/Development/jomahu/src/correct/path/file.ts
```

### 检查命令
```bash
# 验证文件在正确位置
find /Users/william/Development/jomahu/src/ -name "*.ts" | head -10

# 检查docs目录
ls -la /Users/william/Development/jomahu/docs/

# 查找错误目录
ls -la /Users/william/Development/ | grep -v "jomahu\|\.git\|node_modules"
```

## 违规后果

违反这些原则会导致：
- ❌ 代码混乱，难以维护
- ❌ 文档与代码不对应
- ❌ 导入路径错误
- ❌ 团队协作困难
- ❌ CI/CD流程失败

## 当前项目结构验证

```bash
# 验证当前结构
/Users/william/Development/jomahu/
├── src/                    # ✓ 必须在这里
│   ├── types/              # ✓ 模块化
│   ├── mappers/            # ✓ 模块化
│   ├── integrations/       # ✓ 模块化
│   ├── utils/              # ✓ 模块化
│   ├── components/         # ✓ 模块化
│   ├── config/             # ✓ 模块化
│   └── examples/           # ✓ 模块化
├── docs/                   # ✓ 必须在这里
└── [配置文件]              # ✓ 正确位置
```

## 记住

**永远记住**:
1. 工作目录 = `/Users/william/Development/jomahu/`
2. 源代码 = `src/` 子目录
3. 文档 = `docs/` 子目录
4. 创建文件前检查目录
5. 保持文档与代码对应
6. 遵循既定结构
7. 清理错误的文件位置