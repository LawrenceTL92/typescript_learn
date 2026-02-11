# 项目 21：全栈 Monorepo 重构

> 第七部分 - 工程化与综合实践 | Monorepo 与部署

## 项目目标

将之前的笔记应用（API + 前端）重构为 Monorepo 架构，实现前后端代码共享、统一构建、Docker 容器化部署。

**Java 对比**：类似将一个 Spring Boot 应用拆分为 Maven 多模块项目，共享 common 模块，统一构建和部署。

## Monorepo 结构

```
21-fullstack-monorepo/
├── package.json              # 根 package.json
├── pnpm-workspace.yaml       # workspace 配置
├── turbo.json                # Turborepo 构建编排
├── tsconfig.base.json        # 共享 TypeScript 配置
├── docker-compose.yml        # 生产环境 Docker 编排
├── Dockerfile                # 后端 API Dockerfile
├── .dockerignore
├── .gitignore
│
└── packages/
    ├── shared/               # 共享类型和工具
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/
    │       ├── index.ts      # 导出入口
    │       ├── types.ts      # 共享类型定义
    │       ├── schemas.ts    # zod 校验规则（前后端共用）
    │       └── utils.ts      # 共享工具函数
    │
    ├── api/                  # 后端 API（基于项目 15）
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/
    │       └── index.ts      # API 入口
    │
    └── web/                  # 前端应用（基于项目 18 风格）
        ├── package.json
        ├── tsconfig.json
        └── src/
            └── main.ts       # 前端入口
```

## 功能需求

### 1. pnpm workspace 配置
- `pnpm-workspace.yaml` 定义子包
- 子包之间通过 `workspace:*` 协议依赖
- 统一安装所有依赖

### 2. 共享类型包（@myapp/shared）
- 前后端共用的 TypeScript 类型定义
- zod schema 共享（API 校验 + 表单校验）
- 工具函数共享

### 3. Turborepo 构建编排
- `turbo.json` 定义任务依赖关系
- `turbo build` 按依赖顺序构建（先 shared，再 api/web）
- `turbo dev` 同时启动前后端开发服务器
- 构建缓存（不重复构建未变更的包）

### 4. Docker 容器化
- 多阶段构建（builder + runner）
- `docker-compose.yml` 一键启动前后端
- 生产环境优化（只安装生产依赖）

## 技术栈

| 工具 | 用途 |
|------|------|
| pnpm | 包管理器 + workspace |
| Turborepo | 构建编排 |
| TypeScript | 类型系统 |
| zod | 运行时校验 |
| Express | 后端框架 |
| Docker | 容器化 |
| docker-compose | 多服务编排 |

## 快速上手

```bash
# 安装所有依赖
pnpm install

# 同时启动前后端开发服务器
pnpm dev

# 构建所有包
pnpm build

# 类型检查
pnpm typecheck

# Docker 启动
docker compose up --build
```

## 学习收获

- 掌握 pnpm workspace 的 Monorepo 管理
- 理解 Turborepo 的任务编排和缓存机制
- 学会前后端类型共享的最佳实践
- 掌握 Docker 多阶段构建和 docker-compose 编排

## 参考文档

- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Turborepo 文档](https://turbo.build/repo/docs)
- [Docker 多阶段构建](https://docs.docker.com/build/building/multi-stage/)
- [docker-compose](https://docs.docker.com/compose/)
