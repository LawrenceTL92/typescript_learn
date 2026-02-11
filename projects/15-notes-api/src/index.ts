/**
 * 项目 15：带认证的笔记 API（骨架代码）
 *
 * 使用 Express + Prisma + JWT + bcrypt 构建完整认证系统
 * 用户注册/登录 + JWT 认证 + 笔记 CRUD
 *
 * 准备工作：
 *   npm install
 *   npx prisma generate
 *   npx prisma migrate dev --name init
 *
 * 运行方式：npx tsx watch src/index.ts
 */

import express, { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import { z, ZodError, ZodSchema } from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// =============================
// 配置常量
// =============================
const JWT_SECRET = "your-secret-key-change-in-production-at-least-32-chars!";
const JWT_EXPIRES_IN = "24h";
const BCRYPT_ROUNDS = 10;
const PORT = 3000;

// =============================
// 初始化
// =============================
const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// =============================
// 扩展 Express Request 类型
// =============================
// 在认证中间件中将用户信息附加到 req 上
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        email: string;
      };
    }
  }
}

// =============================
// zod Schema 定义
// =============================

// TODO: 定义注册 Schema
const registerSchema = z.object({
  // name, email, password(至少8个字符)
});

// TODO: 定义登录 Schema
const loginSchema = z.object({
  // email, password
});

// TODO: 定义创建笔记 Schema
const createNoteSchema = z.object({
  // title, content, category(可选), tags(默认空数组)
});

// TODO: 定义更新笔记 Schema
const updateNoteSchema = z.object({
  // title, content, category, tags（都可选）
});

// TODO: 定义查询参数 Schema
const noteQuerySchema = z.object({
  // category, tag, q, page, limit
});

// =============================
// 辅助函数
// =============================

// TODO: 实现 generateToken 函数
// function generateToken(userId: number, email: string): string { ... }

// TODO: 实现校验中间件
// function validate(schema: ZodSchema) { ... }

// =============================
// 认证中间件
// =============================

// TODO: 实现认证中间件
// 从 Authorization: Bearer <token> 中提取并验证 JWT
// 验证成功后将用户信息附加到 req.user
function authenticate(req: Request, res: Response, next: NextFunction) {
  // TODO: 实现
  res.status(501).json({ error: "认证中间件未实现" });
}

// =============================
// 认证路由
// =============================

// POST /api/auth/register —— 用户注册
app.post("/api/auth/register", async (req: Request, res: Response) => {
  // TODO:
  // 1. 校验请求体
  // 2. 检查邮箱是否已存在
  // 3. 密码 bcrypt 加密
  // 4. 创建用户
  // 5. 生成 JWT
  // 6. 返回用户信息和 Token（不返回密码）
  res.status(501).json({ error: "Not Implemented" });
});

// POST /api/auth/login —— 用户登录
app.post("/api/auth/login", async (req: Request, res: Response) => {
  // TODO:
  // 1. 校验请求体
  // 2. 查找用户
  // 3. 验证密码（bcrypt.compare）
  // 4. 生成 JWT
  // 5. 返回用户信息和 Token
  res.status(501).json({ error: "Not Implemented" });
});

// =============================
// 用户路由（需要认证）
// =============================

// GET /api/users/me —— 获取当前用户信息
app.get("/api/users/me", authenticate, async (req: Request, res: Response) => {
  // TODO: 根据 req.user.userId 获取用户信息
  res.status(501).json({ error: "Not Implemented" });
});

// PUT /api/users/me —— 更新当前用户信息
app.put("/api/users/me", authenticate, async (req: Request, res: Response) => {
  // TODO: 更新当前用户的 name（不允许更新 email 和 password）
  res.status(501).json({ error: "Not Implemented" });
});

// =============================
// 笔记路由（需要认证）
// =============================

// POST /api/notes —— 创建笔记
app.post("/api/notes", authenticate, async (req: Request, res: Response) => {
  // TODO:
  // 1. 校验请求体
  // 2. 创建笔记，userId 从 req.user 获取
  // 3. tags 数组转为 JSON 字符串存储
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/notes —— 获取当前用户的笔记列表
app.get("/api/notes", authenticate, async (req: Request, res: Response) => {
  // TODO:
  // 1. 只查询当前用户的笔记（where: { userId: req.user.userId }）
  // 2. 支持按 category、tag、关键词过滤
  // 3. 支持分页
  // 4. tags 从 JSON 字符串转回数组
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/notes/:id —— 获取笔记详情
app.get("/api/notes/:id", authenticate, async (req: Request, res: Response) => {
  // TODO:
  // 1. 查询笔记
  // 2. 检查笔记是否属于当前用户
  // 3. 返回笔记详情
  res.status(501).json({ error: "Not Implemented" });
});

// PUT /api/notes/:id —— 更新笔记
app.put("/api/notes/:id", authenticate, async (req: Request, res: Response) => {
  // TODO:
  // 1. 校验请求体
  // 2. 检查笔记是否存在且属于当前用户
  // 3. 更新笔记
  res.status(501).json({ error: "Not Implemented" });
});

// DELETE /api/notes/:id —— 删除笔记
app.delete("/api/notes/:id", authenticate, async (req: Request, res: Response) => {
  // TODO:
  // 1. 检查笔记是否存在且属于当前用户
  // 2. 删除笔记
  res.status(501).json({ error: "Not Implemented" });
});

// =============================
// 404 和错误处理
// =============================

// TODO: 添加 404 处理
// TODO: 添加全局错误处理中间件

// =============================
// 启动服务器
// =============================
app.listen(PORT, () => {
  console.log(`笔记 API 运行在 http://localhost:${PORT}`);
});

// 优雅关闭
process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
