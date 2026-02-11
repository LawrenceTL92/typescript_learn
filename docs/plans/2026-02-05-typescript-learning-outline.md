# TypeScript 学习提纲

> 面向有经验的 Java 工程师，目标：全栈开发 + CLI 工具开发

## 学习策略

- **路径**：语法驱动 + 项目实践结合
- **节奏**：每天 1-2 小时，稳步推进
- **方式**：每个知识模块配套小项目巩固

---

## 第一部分：现代 JavaScript 基础

### 知识点

**1. 运行环境与工具链**
- Node.js 安装与配置
- npm/pnpm 包管理
- `package.json` 项目结构
- 模块系统 ESM (`import`/`export`)

**2. 核心语法差异（对比 Java）**
- `let`/`const` 变量声明
- 箭头函数 `=>`
- 对象与数组操作
- 解构赋值、展开运算符 `...`

**3. 异步编程模型**
- Promise 与 async/await
- 事件循环原理
- 并发控制（`Promise.all` / `Promise.race`）

### 实践项目

| 项目 | 描述 | 核心知识点 |
|------|------|-----------|
| 项目 1：目录树生成器 | 输入目录路径，输出类似 `tree` 命令的目录结构 | 文件系统、递归 |
| 项目 2：JSON 配置合并工具 | 读取多个 JSON 配置文件，深度合并后输出 | 对象操作、解构 |
| 项目 3：批量文件重命名器 | 扫描目录，按规则批量重命名文件 | async/await、文件操作 |

---

## 第二部分：TypeScript 基础语法

### 知识点

**1. 环境搭建与基础类型**
- TypeScript 编译器 `tsc` 安装配置
- `tsconfig.json` 配置项（重点：`strict: true`）
- 基础类型：`string`、`number`、`boolean`、`null`、`undefined`
- 数组与元组：`string[]`、`[string, number]`
- 类型推断：什么时候需要显式标注

**2. 函数与对象类型**
- 函数参数和返回值类型
- 可选参数 `?` 与默认值
- `interface` 定义对象结构
- `type` 别名 vs `interface`（何时用哪个）

**3. 联合类型与类型收窄**
- 联合类型 `string | number`
- 字面量类型 `'success' | 'error'`
- 类型收窄（`typeof`、`in`、自定义类型守卫）
- `never` 用于穷尽检查

### 实践项目

| 项目 | 描述 | 核心知识点 |
|------|------|-----------|
| 项目 4：Markdown 待办解析器 | 解析 `- [ ] 任务` 格式，输出结构化待办列表 | 基础类型、interface |
| 项目 5：命令行参数解析器 | 解析 `--name=value` 格式参数，返回强类型配置 | 函数类型、对象类型 |
| 项目 6：简易计算器 CLI | 支持四则运算，用联合类型约束操作类型 | 联合类型、类型收窄 |

---

## 第三部分：TypeScript 类型系统进阶

### 知识点

**1. 泛型基础**
- 泛型函数 `function identity<T>(arg: T): T`
- 泛型接口与类型别名
- 泛型约束 `extends`
- 常见场景：容器类型、工具函数

**2. 内置工具类型**
- `Partial<T>`、`Required<T>`、`Readonly<T>`
- `Pick<T, K>`、`Omit<T, K>`
- `Record<K, V>`、`ReturnType<T>`、`Parameters<T>`
- 实际应用：API 响应类型、表单状态

**3. 高级类型技巧**
- 条件类型 `T extends U ? X : Y`
- 映射类型 `{ [K in keyof T]: ... }`
- 模板字面量类型 `` `${string}-${number}` ``
- `infer` 关键字提取类型

### 实践项目

| 项目 | 描述 | 核心知识点 |
|------|------|-----------|
| 项目 7：通用数据缓存模块 | 泛型缓存类，支持过期时间 | 泛型、约束 |
| 项目 8：对象 diff 工具 | 比较两个对象，返回差异字段 | 工具类型 |
| 项目 9：类型安全的事件发射器 | 事件名和回调参数类型绑定 | 条件类型、映射类型 |

---

## 第四部分：Node.js 工具开发实践

### 知识点

**1. Node.js 核心模块**
- 文件系统 `fs/promises`（异步文件操作）
- 路径处理 `path`
- 子进程 `child_process`（调用外部命令）
- 环境变量与配置 `process.env`

**2. CLI 工具开发**
- 命令行框架 `commander` 或 `yargs`
- 交互式输入 `inquirer` / `prompts`
- 彩色输出 `chalk`
- 打包为可执行文件 `pkg` / `esbuild`

**3. 文件处理与自动化**
- 文件监听 `chokidar`
- 文本解析（正则、简单 parser）
- 调用 Git 命令

### 实践项目

| 项目 | 描述 | 核心知识点 |
|------|------|-----------|
| 项目 10：代码行数统计工具 | 按文件类型统计代码行数 | Node.js 核心模块 |
| 项目 11：项目脚手架生成器 | 交互式创建项目，模板复制替换 | CLI 框架、交互输入 |
| 项目 12：Git 提交日志整理器 | 按 Conventional Commits 分类，生成 CHANGELOG | 文件处理、Git 操作 |

---

## 第五部分：后端 API 开发

### 知识点

**1. HTTP 服务基础**
- 原生 `http` 模块（了解原理）
- Express 框架基础（路由、中间件）
- 请求/响应类型定义
- 错误处理中间件

**2. 数据持久化**
- 文件存储 JSON（简单场景）
- SQLite + `better-sqlite3`（轻量数据库）
- ORM 选型：Prisma / Drizzle（类型安全的数据库操作）
- 数据库迁移概念

**3. API 规范与安全**
- 输入校验 `zod`（运行时类型检查）
- JWT 认证基础
- 环境变量管理 `dotenv`
- API 文档生成

### 实践项目

| 项目 | 描述 | 核心知识点 |
|------|------|-----------|
| 项目 13：RESTful 书签 API | CRUD 接口，内存存储 | Express、类型定义 |
| 项目 14：待办事项 API | Prisma + SQLite，三层数据关系 | ORM、数据库 |
| 项目 15：带认证的笔记 API | 用户系统 + JWT + 权限校验 | 认证、安全 |

---

## 第六部分：前端基础与 React

### 知识点

**1. 前端工具链**
- 构建工具 Vite（开发服务器 + 打包）
- 模块化 CSS（CSS Modules / Tailwind）
- 前端项目结构组织
- 浏览器与 Node.js 环境差异

**2. React + TypeScript**
- JSX/TSX 语法
- 函数组件与 Props 类型定义
- Hooks：`useState`、`useEffect`、`useRef`
- 自定义 Hook 封装
- 事件处理类型

**3. 状态管理与数据请求**
- React Context 基础
- 数据请求 `fetch` / `axios`
- 状态库选型了解（Zustand / Jotai）
- 前后端类型共享策略

### 实践项目

| 项目 | 描述 | 核心知识点 |
|------|------|-----------|
| 项目 16：静态个人主页 | Vite + 原生 TS，无框架 | 前端工具链 |
| 项目 17：书签管理前端 | 对接项目 13 API | React 基础 |
| 项目 18：待办事项前端 | 对接项目 14 API，完整全栈应用 | 状态管理、类型共享 |

---

## 第七部分：工程化与综合实践

### 知识点

**1. 代码质量工具**
- ESLint 配置与规则定制
- Prettier 格式化
- TypeScript 严格模式最佳配置
- Git hooks（husky + lint-staged）

**2. 测试**
- 单元测试 Vitest（Jest 兼容，速度更快）
- 测试类型定义与 Mock
- 测试覆盖率
- 简单的 E2E 概念（Playwright）

**3. Monorepo 与部署**
- Monorepo 工具（pnpm workspace / Turborepo）
- 前后端代码共享（共享类型、工具函数）
- Docker 容器化
- 简单部署方案（Vercel / Railway）

### 实践项目

| 项目 | 描述 | 核心知识点 |
|------|------|-----------|
| 项目 19：团队规范配置包 | 可发布的 npm 包，预设 ESLint/Prettier/tsconfig | 代码质量工具 |
| 项目 20：为项目 15 补充测试 | 笔记 API 的单元测试和集成测试 | 测试框架 |
| 项目 21：全栈 Monorepo 重构 | 整合笔记应用，共享类型，Docker 打包 | Monorepo、部署 |

---

## 项目总览

| # | 项目名称 | 所属部分 | 核心技能 |
|---|---------|---------|---------|
| 1 | 目录树生成器 | JS 基础 | 文件系统、递归 |
| 2 | JSON 配置合并工具 | JS 基础 | 对象操作 |
| 3 | 批量文件重命名器 | JS 基础 | async/await |
| 4 | Markdown 待办解析器 | TS 基础 | interface |
| 5 | 命令行参数解析器 | TS 基础 | 函数类型 |
| 6 | 简易计算器 CLI | TS 基础 | 联合类型 |
| 7 | 通用数据缓存模块 | TS 进阶 | 泛型 |
| 8 | 对象 diff 工具 | TS 进阶 | 工具类型 |
| 9 | 类型安全的事件发射器 | TS 进阶 | 条件/映射类型 |
| 10 | 代码行数统计工具 | Node.js | 核心模块 |
| 11 | 项目脚手架生成器 | Node.js | CLI 框架 |
| 12 | Git 提交日志整理器 | Node.js | 自动化 |
| 13 | RESTful 书签 API | 后端 | Express |
| 14 | 待办事项 API | 后端 | Prisma/ORM |
| 15 | 带认证的笔记 API | 后端 | JWT 认证 |
| 16 | 静态个人主页 | 前端 | Vite |
| 17 | 书签管理前端 | 前端 | React 基础 |
| 18 | 待办事项前端 | 前端 | 全栈整合 |
| 19 | 团队规范配置包 | 工程化 | ESLint/Prettier |
| 20 | 笔记 API 测试 | 工程化 | Vitest |
| 21 | 全栈 Monorepo | 工程化 | Monorepo/Docker |

---

## 推荐资源

### 官方文档
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [Node.js 文档](https://nodejs.org/docs/latest/api/)
- [React 文档](https://react.dev/)

### 练习平台
- [Type Challenges](https://github.com/type-challenges/type-challenges) - 类型体操练习
- [Exercism TypeScript Track](https://exercism.org/tracks/typescript) - 编程练习

### 工具
- VS Code + TypeScript 插件
- [ts-node](https://github.com/TypeStrong/ts-node) - 直接运行 TS 文件
- [tsx](https://github.com/esbuild-kit/tsx) - 更快的 ts-node 替代
