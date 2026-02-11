# 项目 12：Git 提交日志整理器

> 第四部分：Node.js 工具开发实践 — 文件处理与自动化

## 项目目标

构建一个 CLI 工具，读取 Git 提交记录，按 Conventional Commits 规范分类，生成格式化的 CHANGELOG.md 内容。支持版本范围过滤、日期范围过滤，并能自动识别 Breaking Changes。

## 核心知识点

- child_process 调用 Git 命令
- 正则表达式解析 Conventional Commits 格式
- 文本生成与格式化
- 命令行参数处理（commander）
- 日期处理与过滤

## 功能需求

### 基本功能

1. **读取 Git 提交记录**：调用 `git log` 获取提交信息
2. **按 Conventional Commits 分类**：
   - `feat`: 新功能
   - `fix`: Bug 修复
   - `docs`: 文档更新
   - `refactor`: 代码重构
   - `test`: 测试相关
   - `chore`: 构建/工具链/杂项
   - `perf`: 性能优化
   - `style`: 代码风格（不影响功能）
   - `ci`: CI/CD 相关
3. **生成 CHANGELOG 格式输出**：标准 Markdown 格式
4. **版本范围过滤**：支持指定两个 tag 之间的提交
5. **日期范围过滤**：支持 `--since` 和 `--until` 参数
6. **自动识别 Breaking Changes**：
   - 提交消息包含 `BREAKING CHANGE:` 的正文
   - 类型后面有 `!` 标记（如 `feat!: ...`）

### 命令行接口

```bash
# 生成最近所有提交的 changelog
npx tsx src/index.ts

# 指定提交数量
npx tsx src/index.ts --count 50

# 指定版本范围（两个 tag 之间）
npx tsx src/index.ts --from v1.0.0 --to v2.0.0

# 日期范围
npx tsx src/index.ts --since 2024-01-01 --until 2024-06-30

# 指定 Git 仓库路径
npx tsx src/index.ts --repo /path/to/repo

# 输出到文件
npx tsx src/index.ts --output CHANGELOG.md

# 指定版本号标题
npx tsx src/index.ts --version 2.1.0
```

### 输出示例

```markdown
# Changelog

## [2.1.0] - 2024-03-15

### Breaking Changes

- **api**: 移除了 v1 版本的认证接口 (#45)

### Features

- **auth**: 添加 OAuth2 登录支持 (#42)
- **ui**: 新增暗色主题切换 (#38)

### Bug Fixes

- **database**: 修复连接池泄漏问题 (#41)
- **api**: 修复分页参数验证错误 (#39)

### Documentation

- **readme**: 更新 API 文档和示例

### Refactoring

- **core**: 将配置管理模块重构为单例模式 (#40)
```

## 实现提示

### 1. Conventional Commits 格式

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

正则表达式参考：

```typescript
// 匹配: feat(auth): 添加登录功能
// 匹配: fix!: 修复关键 bug
// 匹配: docs: 更新 README
const commitRegex = /^(?<type>\w+)(?<breaking>!)?(?:\((?<scope>[^)]+)\))?:\s(?<description>.+)$/;
```

### 2. Git log 命令

```bash
# 获取格式化的提交记录
git log --format="%H|||%h|||%an|||%ae|||%aI|||%s|||%b<<<END>>>"

# 指定范围
git log v1.0.0..v2.0.0 --format="..."

# 指定日期
git log --since="2024-01-01" --until="2024-06-30" --format="..."
```

### 3. Breaking Changes 检测

```typescript
// 检测方式 1：类型后有 ! 标记
// feat!: 重大变更
// fix(api)!: 破坏性修复

// 检测方式 2：提交 body 中包含 BREAKING CHANGE
// feat(auth): 重构认证模块
//
// BREAKING CHANGE: 移除了旧版 token 验证方式
```

### 4. 核心类型定义

```typescript
interface GitCommit {
  hash: string;
  shortHash: string;
  author: string;
  email: string;
  date: string;
  subject: string;
  body: string;
}

interface ParsedCommit extends GitCommit {
  type: string;
  scope?: string;
  description: string;
  isBreakingChange: boolean;
  breakingChangeNote?: string;
}
```

## 开发步骤

1. 实现 commander 命令行选项定义
2. 实现 `git log` 命令构建和执行
3. 实现提交记录解析（分割字段）
4. 实现 Conventional Commits 格式解析（正则）
5. 实现 Breaking Changes 检测
6. 实现按类型分组
7. 实现 Markdown 格式输出
8. 实现文件写入（可选）
9. 测试：在真实 Git 仓库上运行

## 运行方式

```bash
# 安装依赖
pnpm install

# 运行骨架代码（需要在 Git 仓库中运行）
npx tsx src/index.ts

# 运行参考答案
npx tsx src/solution.ts
npx tsx src/solution.ts --count 30 --version 1.0.0
npx tsx src/solution.ts --since 2024-01-01 --output CHANGELOG.md
```
