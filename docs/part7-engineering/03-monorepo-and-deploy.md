# Monorepo 与部署

> 第七部分 - 第 3 节 | 面向 Java 工程师的 TypeScript 学习指南

---

## 概览

在 Java 世界中，你可能用过 Maven 多模块项目来管理大型代码库。TypeScript 生态有类似但更灵活的方案：

| 概念 | Java 工具 | TypeScript/JS 工具 |
|------|----------|-------------------|
| 多模块项目 | Maven multi-module | pnpm workspace |
| 构建编排 | Maven reactor | Turborepo |
| 依赖管理 | Maven dependency | pnpm workspace protocol |
| 容器化 | Dockerfile + Jib | Dockerfile（多阶段构建） |
| 前端部署 | - | Vercel / Netlify |
| 后端部署 | Spring Boot + Docker | Railway / Fly.io |

---

## 1. Monorepo 概念

### 1.1 什么是 Monorepo

Monorepo（单一代码仓库）是将多个相关项目放在**同一个 Git 仓库**中管理的策略。

**Java 对比——Maven 多模块项目**：

```
<!-- Java Maven 多模块 -->
my-project/
├── pom.xml                 <!-- 父 POM -->
├── common/
│   └── pom.xml             <!-- 共享代码 -->
├── api/
│   └── pom.xml             <!-- 后端 API -->
└── web/
    └── pom.xml             <!-- 前端（如果用 Java 的话） -->
```

```
# TypeScript Monorepo
my-project/
├── package.json            # 根 package.json
├── pnpm-workspace.yaml     # workspace 配置（类似父 POM）
├── turbo.json              # 构建编排（类似 Maven reactor）
├── packages/
│   ├── shared/
│   │   └── package.json    # 共享代码包
│   ├── api/
│   │   └── package.json    # 后端 API
│   └── web/
│       └── package.json    # 前端应用
```

### 1.2 Monorepo 的优势

| 优势 | 说明 |
|------|------|
| 代码共享 | 前后端共享类型定义、工具函数、校验规则 |
| 原子提交 | 一次 commit 可以同时修改前端和后端 |
| 统一工具链 | 所有项目使用相同的 ESLint、Prettier、TypeScript 配置 |
| 依赖一致 | 统一管理依赖版本，避免版本冲突 |

---

## 2. pnpm workspace 配置

### 2.1 为什么用 pnpm

pnpm 是目前 Monorepo 的最佳包管理器选择：

| 特性 | npm workspaces | yarn workspaces | pnpm workspaces |
|------|---------------|-----------------|-----------------|
| 磁盘效率 | 差 | 一般 | 最好（硬链接） |
| 速度 | 慢 | 中 | 快 |
| 幽灵依赖 | 有 | 有 | 无（严格模式） |
| Monorepo 支持 | 基本 | 好 | 最好 |

> **幽灵依赖**：npm/yarn 的 node_modules 扁平结构会让你能 import 未声明的依赖（因为它被其他包间接安装了）。pnpm 的严格模式杜绝了这个问题。

### 2.2 初始化 pnpm workspace

```bash
# 安装 pnpm（如果没有）
npm install -g pnpm

# 初始化根项目
pnpm init
```

创建 `pnpm-workspace.yaml`：

```yaml
# pnpm-workspace.yaml
# 定义 workspace 中包含的包（类似 Maven 父 POM 的 <modules>）
packages:
  - 'packages/*'
```

### 2.3 创建子包

```bash
# 创建子包目录
mkdir -p packages/shared packages/api packages/web

# 在每个子包中初始化
cd packages/shared && pnpm init
cd packages/api && pnpm init
cd packages/web && pnpm init
```

每个子包的 `package.json` 需要有唯一的 `name`：

```json
// packages/shared/package.json
{
  "name": "@myapp/shared",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  }
}
```

```json
// packages/api/package.json
{
  "name": "@myapp/api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js"
  }
}
```

```json
// packages/web/package.json
{
  "name": "@myapp/web",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "vite build",
    "dev": "vite"
  }
}
```

### 2.4 包之间的依赖

使用 `workspace:*` 协议声明内部依赖（类似 Maven 的模块间引用）：

```bash
# 在 api 包中添加对 shared 包的依赖
pnpm --filter @myapp/api add @myapp/shared@workspace:*

# 在 web 包中添加对 shared 包的依赖
pnpm --filter @myapp/web add @myapp/shared@workspace:*
```

这会在 `packages/api/package.json` 中添加：

```json
{
  "dependencies": {
    "@myapp/shared": "workspace:*"
  }
}
```

**Java 对比**：类似 Maven 中子模块间的依赖：

```xml
<!-- Java Maven -->
<dependency>
  <groupId>com.myapp</groupId>
  <artifactId>common</artifactId>
  <version>${project.version}</version>
</dependency>
```

### 2.5 共享代码包（shared package）

```typescript
// packages/shared/src/index.ts
// 导出所有共享内容

export * from './types/index.js';
export * from './schemas/index.js';
export * from './utils/index.js';
```

```typescript
// packages/shared/src/types/index.ts
// 前后端共享的类型定义

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

// API 请求/响应类型
export interface CreateNoteRequest {
  title: string;
  content: string;
}

export interface UpdateNoteRequest {
  title?: string;
  content?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

```typescript
// packages/shared/src/schemas/index.ts
// 使用 zod 定义运行时校验规则（前后端共用）
import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题不能超过200字'),
  content: z.string().min(1, '内容不能为空'),
});

export const updateNoteSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '密码至少6位'),
});

export const registerSchema = loginSchema.extend({
  name: z.string().min(1, '名字不能为空').max(50),
});

// 从 zod schema 推导出 TypeScript 类型
export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
```

```typescript
// packages/shared/src/utils/index.ts
// 共享工具函数

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}
```

在其他包中使用共享代码：

```typescript
// packages/api/src/routes/notes.ts
import { createNoteSchema } from '@myapp/shared';
import type { Note, ApiResponse } from '@myapp/shared';

// 使用 zod schema 校验请求体
const parsed = createNoteSchema.safeParse(req.body);
if (!parsed.success) {
  // 校验失败
}
```

```typescript
// packages/web/src/components/NoteCard.tsx
import type { Note } from '@myapp/shared';
import { formatDate, truncate } from '@myapp/shared';

function NoteCard({ note }: { note: Note }) {
  return (
    <div>
      <h3>{note.title}</h3>
      <p>{truncate(note.content, 100)}</p>
      <time>{formatDate(note.createdAt)}</time>
    </div>
  );
}
```

### 2.6 常用 pnpm workspace 命令

```bash
# 安装所有包的依赖
pnpm install

# 给根项目安装依赖
pnpm add -D typescript -w

# 给特定包安装依赖
pnpm --filter @myapp/api add express
pnpm --filter @myapp/api add -D @types/express

# 在特定包中运行脚本
pnpm --filter @myapp/api dev
pnpm --filter @myapp/web build

# 在所有包中运行脚本
pnpm -r run build

# 在所有包中运行脚本（并行）
pnpm -r --parallel run dev
```

---

## 3. Turborepo 构建编排

### 3.1 Turborepo 是什么

[Turborepo](https://turbo.build/repo) 是一个高性能的 Monorepo 构建系统，负责：

- **任务编排**：根据依赖关系确定构建顺序
- **缓存**：已构建过的包不会重复构建
- **并行执行**：无依赖关系的任务并行执行

**Java 对比**：Maven reactor 也能根据模块依赖顺序构建，但 Turborepo 的缓存更智能。

### 3.2 安装和配置

```bash
# 在根项目安装
pnpm add -D turbo -w
```

创建 `turbo.json`：

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "test": {
      "dependsOn": ["build"]
    },
    "typecheck": {
      "dependsOn": ["^build"]
    }
  }
}
```

**配置详解**：

| 字段 | 说明 | Maven 对比 |
|------|------|-----------|
| `dependsOn: ["^build"]` | 先构建依赖的上游包 | Maven reactor 的模块顺序 |
| `outputs: ["dist/**"]` | 缓存这些输出文件 | 无直接对比（Maven 不缓存） |
| `cache: false` | 不缓存（dev 服务器不需要缓存） | - |
| `persistent: true` | 长时间运行的任务（如 dev 服务器） | - |

### 3.3 任务依赖和缓存

`dependsOn` 中的 `^` 前缀表示"上游依赖"：

```json
{
  "tasks": {
    "build": {
      // ^build 表示：先构建所有依赖包的 build
      // 例如：api 依赖 shared，则先 build shared，再 build api
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test": {
      // 无 ^ 前缀，表示当前包的 build 任务必须先完成
      "dependsOn": ["build"],
      "outputs": ["coverage/**"]
    },
    "deploy": {
      // 混合：先确保上游 build 完成，且当前包 test 和 lint 通过
      "dependsOn": ["^build", "test", "lint"]
    }
  }
}
```

**缓存机制**：

```bash
# 第一次构建：正常执行，结果被缓存
pnpm turbo build
# => @myapp/shared:build - cache miss, executing...
# => @myapp/api:build - cache miss, executing...
# => @myapp/web:build - cache miss, executing...

# 第二次构建（代码未改动）：命中缓存，瞬间完成
pnpm turbo build
# => @myapp/shared:build - cache hit, replaying output...
# => @myapp/api:build - cache hit, replaying output...
# => @myapp/web:build - cache hit, replaying output...

# 只改了 api 的代码：只重新构建 api
pnpm turbo build
# => @myapp/shared:build - cache hit
# => @myapp/api:build - cache miss, executing...
# => @myapp/web:build - cache hit
```

### 3.4 并行构建

```bash
# 同时启动所有包的 dev 服务器
pnpm turbo dev

# 并行运行 lint
pnpm turbo lint
```

在 `package.json` 根目录添加脚本：

```json
{
  "scripts": {
    "build": "turbo build",
    "dev": "turbo dev",
    "lint": "turbo lint",
    "test": "turbo test",
    "typecheck": "turbo typecheck"
  }
}
```

---

## 4. 前后端类型共享实战

### 4.1 共享 types 包

这是 TypeScript Monorepo 最大的优势——前后端共享类型，消除接口对接时的类型不一致。

**典型问题（没有类型共享时）**：

```typescript
// 后端定义
interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: Date;  // 后端用 Date 对象
}

// 前端定义（手动维护，容易不一致）
interface Note {
  id: number;
  title: string;
  body: string;     // 字段名不同！
  created_at: string; // 类型也不同！
}
```

**有类型共享后**：

```typescript
// packages/shared/src/types/note.ts — 唯一的类型定义
export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string; // JSON 序列化后是 string
}

// 后端和前端都 import 同一个类型
import type { Note } from '@myapp/shared';
```

### 4.2 zod schema 共享

zod schema 可以同时用于：
- **后端**：API 请求体校验
- **前端**：表单校验

```typescript
// packages/shared/src/schemas/note.ts
import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z.string()
    .min(1, '标题不能为空')
    .max(200, '标题不能超过200字'),
  content: z.string()
    .min(1, '内容不能为空')
    .max(10000, '内容不能超过10000字'),
});

// 自动推导出 TypeScript 类型
export type CreateNoteInput = z.infer<typeof createNoteSchema>;
```

```typescript
// packages/api/src/routes/notes.ts — 后端使用
import { createNoteSchema } from '@myapp/shared';

app.post('/api/notes', (req, res) => {
  const result = createNoteSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: result.error.flatten() });
  }
  // result.data 已经是正确的类型
  const note = await noteService.create(result.data);
  res.status(201).json(note);
});
```

```typescript
// packages/web/src/components/NoteForm.tsx — 前端使用
import { createNoteSchema, type CreateNoteInput } from '@myapp/shared';

function NoteForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (data: CreateNoteInput) => {
    // 前端也可以用同样的 schema 校验
    const result = createNoteSchema.safeParse(data);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === 'string') {
          fieldErrors[field] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }
    // 发送请求...
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* 表单内容 */}
    </form>
  );
}
```

---

## 5. Docker 容器化

### 5.1 为什么用 Docker

Docker 让你的应用可以在任何环境中一致运行——本地、测试服务器、生产环境。

**Java 对比**：Java 项目也用 Docker，概念完全一样。不同的是 Java 打包出 JAR 文件，Node.js 打包出 `dist/` 目录。

### 5.2 单应用 Dockerfile

```dockerfile
# packages/api/Dockerfile
# ===== 阶段 1：构建 =====
FROM node:20-alpine AS builder

# 安装 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# 复制依赖相关文件
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/api/package.json ./packages/api/

# 安装依赖（利用 Docker 缓存层）
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY packages/shared/ ./packages/shared/
COPY packages/api/ ./packages/api/
COPY tsconfig.base.json ./

# 构建
RUN pnpm turbo build --filter=@myapp/api

# ===== 阶段 2：运行 =====
FROM node:20-alpine AS runner

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# 只复制运行时需要的文件
COPY --from=builder /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./
COPY --from=builder /app/packages/shared/package.json ./packages/shared/
COPY --from=builder /app/packages/shared/dist/ ./packages/shared/dist/
COPY --from=builder /app/packages/api/package.json ./packages/api/
COPY --from=builder /app/packages/api/dist/ ./packages/api/dist/

# 只安装生产依赖
RUN pnpm install --frozen-lockfile --prod

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# 启动应用
CMD ["node", "packages/api/dist/index.js"]
```

**Java 对比——多阶段构建**：

```dockerfile
# Java 的多阶段构建
FROM maven:3.9-eclipse-temurin-21 AS builder
COPY . .
RUN mvn package -DskipTests

FROM eclipse-temurin:21-jre-alpine
COPY --from=builder /app/target/*.jar app.jar
CMD ["java", "-jar", "app.jar"]
```

原理相同：
1. **构建阶段**：安装完整工具链，编译代码
2. **运行阶段**：只包含运行时需要的内容，镜像更小

### 5.3 前端 Dockerfile

```dockerfile
# packages/web/Dockerfile
# ===== 阶段 1：构建 =====
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/web/package.json ./packages/web/

RUN pnpm install --frozen-lockfile

COPY packages/shared/ ./packages/shared/
COPY packages/web/ ./packages/web/
COPY tsconfig.base.json ./

# 构建前端（生成静态文件）
RUN pnpm turbo build --filter=@myapp/web

# ===== 阶段 2：使用 Nginx 提供静态文件 =====
FROM nginx:alpine AS runner

# 复制构建产物到 Nginx 目录
COPY --from=builder /app/packages/web/dist/ /usr/share/nginx/html/

# 复制 Nginx 配置（处理 SPA 路由）
COPY packages/web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

前端 Nginx 配置：

```nginx
# packages/web/nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # SPA 路由支持：所有路径都返回 index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理（可选，也可以用环境变量配置前端直连 API）
    location /api/ {
        proxy_pass http://api:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 5.4 docker-compose 前后端编排

`docker-compose.yml` 将所有服务组合在一起，一键启动整个应用：

```yaml
# docker-compose.yml
services:
  # 后端 API 服务
  api:
    build:
      context: .
      dockerfile: packages/api/Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=file:/data/notes.db
      - JWT_SECRET=${JWT_SECRET:-your-secret-key-change-in-production}
      - PORT=3000
    volumes:
      - api-data:/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "--spider", "-q", "http://localhost:3000/health"]
      interval: 30s
      timeout: 5s
      retries: 3

  # 前端 Web 服务
  web:
    build:
      context: .
      dockerfile: packages/web/Dockerfile
    ports:
      - "80:80"
    depends_on:
      api:
        condition: service_healthy
    restart: unless-stopped

volumes:
  api-data:
```

**使用**：

```bash
# 构建并启动所有服务
docker compose up --build

# 后台运行
docker compose up -d --build

# 查看日志
docker compose logs -f api

# 停止
docker compose down

# 停止并删除数据
docker compose down -v
```

### 5.5 开发环境的 docker-compose

生产用 Docker，开发时可以用另一个 compose 文件：

```yaml
# docker-compose.dev.yml
services:
  api:
    build:
      context: .
      dockerfile: packages/api/Dockerfile.dev
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=file:./dev.db
      - JWT_SECRET=dev-secret
    volumes:
      - ./packages/api/src:/app/packages/api/src    # 源码映射，热重载
      - ./packages/shared/src:/app/packages/shared/src
    command: pnpm --filter @myapp/api dev

  web:
    build:
      context: .
      dockerfile: packages/web/Dockerfile.dev
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:3000
    volumes:
      - ./packages/web/src:/app/packages/web/src
      - ./packages/shared/src:/app/packages/shared/src
    command: pnpm --filter @myapp/web dev
```

```bash
# 使用开发环境 compose
docker compose -f docker-compose.dev.yml up
```

### 5.6 .dockerignore

```
# .dockerignore
node_modules
dist
.git
.gitignore
*.md
.env
.env.local
coverage
.turbo
```

---

## 6. 部署方案简介

### 6.1 Vercel（前端部署）

[Vercel](https://vercel.com/) 是前端项目最流行的部署平台，特点：

- 自动部署（推送到 GitHub 即部署）
- 全球 CDN
- 支持 Monorepo
- 免费额度充足

**部署步骤**：

1. 将代码推送到 GitHub
2. 在 Vercel 创建项目，连接仓库
3. 配置构建设置：

```
Framework Preset: Vite
Root Directory: packages/web
Build Command: cd ../.. && pnpm turbo build --filter=@myapp/web
Output Directory: dist
Install Command: pnpm install
```

或者在项目根目录添加 `vercel.json`：

```json
{
  "buildCommand": "pnpm turbo build --filter=@myapp/web",
  "outputDirectory": "packages/web/dist",
  "installCommand": "pnpm install",
  "framework": "vite"
}
```

### 6.2 Railway / Fly.io（后端部署）

**Railway** 部署：

1. 连接 GitHub 仓库
2. 选择 Dockerfile 部署
3. 配置环境变量（DATABASE_URL, JWT_SECRET 等）
4. 自动构建部署

**Fly.io** 部署：

```bash
# 安装 flyctl
curl -L https://fly.io/install.sh | sh

# 初始化
fly launch

# 设置环境变量
fly secrets set JWT_SECRET=your-production-secret
fly secrets set DATABASE_URL=file:/data/notes.db

# 部署
fly deploy
```

`fly.toml` 配置示例：

```toml
# fly.toml
app = "my-notes-api"
primary_region = "nrt"  # 东京区域

[build]
  dockerfile = "packages/api/Dockerfile"

[env]
  PORT = "3000"
  NODE_ENV = "production"

[http_service]
  internal_port = 3000
  force_https = true

[[vm]]
  size = "shared-cpu-1x"
  memory = "256mb"

[mounts]
  source = "data"
  destination = "/data"
```

### 6.3 自部署方案

如果你有自己的服务器（VPS / 云主机）：

```bash
# 1. 服务器上安装 Docker
curl -fsSL https://get.docker.com | sh

# 2. 克隆代码
git clone https://github.com/your-repo/my-notes-app.git
cd my-notes-app

# 3. 创建环境变量文件
cat > .env << EOF
JWT_SECRET=your-production-secret
DATABASE_URL=file:/data/notes.db
NODE_ENV=production
EOF

# 4. 构建并启动
docker compose up -d --build

# 5. 配置 Nginx 反向代理（如果需要域名和 HTTPS）
# 可以用 Caddy 作为更简单的替代：
# caddy reverse-proxy --from yourdomain.com --to localhost:80
```

### 6.4 部署方案对比

| 方案 | 适合场景 | 费用 | 复杂度 |
|------|---------|------|--------|
| **Vercel** | 前端 / SSR | 免费起步 | 低 |
| **Railway** | 后端 / 数据库 | 免费试用 | 低 |
| **Fly.io** | 后端（需要全球部署） | 免费额度 | 中 |
| **自部署 (VPS)** | 完全控制 | $5-20/月 | 高 |
| **云服务 (AWS/GCP)** | 企业级 | 按用量 | 高 |

---

## 7. 完整 Monorepo 项目结构

```
my-fullstack-app/
├── package.json              # 根配置
├── pnpm-workspace.yaml       # workspace 定义
├── turbo.json                # 构建编排
├── tsconfig.base.json        # 共享 TypeScript 配置
├── .gitignore
├── .prettierrc
├── eslint.config.js          # 共享 ESLint 配置
├── docker-compose.yml        # 生产环境编排
├── docker-compose.dev.yml    # 开发环境编排
├── .dockerignore
│
├── packages/
│   ├── shared/               # 共享代码包
│   │   ├── package.json
│   │   ├── tsconfig.json     # extends ../tsconfig.base.json
│   │   └── src/
│   │       ├── index.ts      # 导出入口
│   │       ├── types/        # 共享类型
│   │       ├── schemas/      # zod 校验规则
│   │       └── utils/        # 工具函数
│   │
│   ├── api/                  # 后端 API
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   └── src/
│   │       ├── index.ts      # 入口
│   │       ├── routes/       # 路由
│   │       ├── middleware/   # 中间件
│   │       ├── services/     # 业务逻辑
│   │       └── db/           # 数据库
│   │
│   └── web/                  # 前端应用
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── Dockerfile
│       ├── nginx.conf
│       ├── index.html
│       └── src/
│           ├── main.tsx      # 入口
│           ├── App.tsx
│           ├── components/   # 组件
│           ├── hooks/        # 自定义 Hook
│           ├── pages/        # 页面
│           └── api/          # API 调用
│
└── .github/
    └── workflows/
        └── ci.yml            # GitHub Actions CI
```

### 7.1 根 tsconfig.base.json

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "verbatimModuleSyntax": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "skipLibCheck": true
  }
}
```

子包的 tsconfig.json 继承它：

```json
// packages/shared/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

### 7.2 GitHub Actions CI

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  ci:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Type check
        run: pnpm turbo typecheck

      - name: Lint
        run: pnpm turbo lint

      - name: Test
        run: pnpm turbo test

      - name: Build
        run: pnpm turbo build
```

---

## 小结

| 工具 | 职责 | Java 对比 |
|------|------|----------|
| **pnpm workspace** | 多包管理 | Maven multi-module |
| **Turborepo** | 构建编排和缓存 | Maven reactor |
| **workspace:*** | 内部包依赖 | Maven 子模块依赖 |
| **Docker 多阶段构建** | 容器化打包 | Docker + Jib |
| **docker-compose** | 多服务编排 | docker-compose（相同） |
| **Vercel** | 前端部署 | 无对比（Java 通常不部署前端） |
| **Railway / Fly.io** | 后端部署 | Heroku / AWS ECS |

**Monorepo 的核心价值**：
1. **类型安全的全栈开发**——前后端共享类型，修改接口时编译器会告诉你所有需要改动的地方
2. **统一的代码质量**——共享 ESLint、Prettier、tsconfig 配置
3. **高效的构建**——Turborepo 缓存，只重新构建变更的部分
4. **简化的部署**——docker-compose 一键启动完整环境

> 这是第七部分的最后一节。你已经掌握了 TypeScript 全栈开发所需的所有工程化知识。接下来请通过项目 19-21 来实践这些内容。
