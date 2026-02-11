# 前端 Web 的 Docker 多阶段构建

# ===== 阶段 1：构建 =====
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# 复制依赖描述文件
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/web/package.json ./packages/web/

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY tsconfig.base.json ./
COPY packages/shared/ ./packages/shared/
COPY packages/web/ ./packages/web/

# 构建前端（生成静态文件）
RUN pnpm turbo build --filter=@myapp/web

# ===== 阶段 2：使用 Nginx 提供静态文件 =====
FROM nginx:alpine AS runner

# 复制构建产物
COPY --from=builder /app/packages/web/dist/ /usr/share/nginx/html/

# 复制 Nginx 配置
COPY packages/web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
