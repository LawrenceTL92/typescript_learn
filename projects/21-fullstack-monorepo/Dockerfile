# 后端 API 的 Docker 多阶段构建
# 类似 Java 项目：先用 Maven 构建 JAR，再用 JRE 运行

# ===== 阶段 1：构建（Builder） =====
FROM node:20-alpine AS builder

# 安装 pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# 1. 先复制依赖描述文件（利用 Docker 缓存层）
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/api/package.json ./packages/api/

# 2. 安装所有依赖
RUN pnpm install --frozen-lockfile

# 3. 复制源代码
COPY tsconfig.base.json ./
COPY packages/shared/ ./packages/shared/
COPY packages/api/ ./packages/api/

# 4. 构建（Turborepo 会按依赖顺序：先 shared，再 api）
RUN pnpm turbo build --filter=@myapp/api

# ===== 阶段 2：运行（Runner） =====
FROM node:20-alpine AS runner

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# 只复制运行时需要的文件
COPY --from=builder /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./
COPY --from=builder /app/packages/shared/package.json ./packages/shared/
COPY --from=builder /app/packages/shared/dist/ ./packages/shared/dist/
COPY --from=builder /app/packages/api/package.json ./packages/api/
COPY --from=builder /app/packages/api/dist/ ./packages/api/dist/

# 只安装生产依赖（不安装 devDependencies）
RUN pnpm install --frozen-lockfile --prod

# 环境变量
ENV NODE_ENV=production
ENV PORT=3000

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --spider -q http://localhost:3000/health || exit 1

# 启动命令
CMD ["node", "packages/api/dist/index.js"]
