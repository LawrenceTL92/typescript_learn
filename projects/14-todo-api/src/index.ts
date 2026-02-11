/**
 * 项目 14：待办事项 API（骨架代码）
 *
 * 使用 Express + Prisma + SQLite 构建带数据库的 RESTful API
 * 三层数据模型：User -> TodoList -> TodoItem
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

// =============================
// 初始化
// =============================
const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// =============================
// zod Schema 定义
// =============================

// TODO: 定义用户相关 Schema
const createUserSchema = z.object({
  // name, email
});

// TODO: 定义清单相关 Schema
const createListSchema = z.object({
  // title, description
});

const updateListSchema = z.object({
  // title, description（都可选）
});

// TODO: 定义待办项相关 Schema
const createItemSchema = z.object({
  // title, description, priority, dueDate
});

const updateItemSchema = z.object({
  // title, description, status, priority, dueDate（都可选）
});

const updateStatusSchema = z.object({
  // status: pending | in_progress | done
});

// TODO: 定义查询参数 Schema
const itemQuerySchema = z.object({
  // status, priority, page, limit
});

// =============================
// 校验中间件
// =============================

// TODO: 实现 validate 中间件
// function validate(schema: ZodSchema) { ... }

// =============================
// 用户路由
// =============================

// POST /api/users —— 创建用户
app.post("/api/users", async (req: Request, res: Response) => {
  // TODO: 校验请求体，使用 prisma.user.create 创建用户
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/users —— 获取用户列表
app.get("/api/users", async (req: Request, res: Response) => {
  // TODO: 使用 prisma.user.findMany 获取所有用户
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/users/:id —— 获取用户详情（包含清单数量）
app.get("/api/users/:id", async (req: Request, res: Response) => {
  // TODO: 使用 prisma.user.findUnique 获取用户，include lists
  res.status(501).json({ error: "Not Implemented" });
});

// =============================
// 清单路由
// =============================

// POST /api/users/:userId/lists —— 创建清单
app.post("/api/users/:userId/lists", async (req: Request, res: Response) => {
  // TODO: 先检查用户是否存在，再创建清单
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/users/:userId/lists —— 获取用户的所有清单
app.get("/api/users/:userId/lists", async (req: Request, res: Response) => {
  // TODO: 获取用户的所有清单，include items count
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/lists/:id —— 获取清单详情（包含待办项）
app.get("/api/lists/:id", async (req: Request, res: Response) => {
  // TODO: 获取清单详情，include items
  res.status(501).json({ error: "Not Implemented" });
});

// PUT /api/lists/:id —— 更新清单
app.put("/api/lists/:id", async (req: Request, res: Response) => {
  // TODO: 校验请求体，更新清单
  res.status(501).json({ error: "Not Implemented" });
});

// DELETE /api/lists/:id —— 删除清单（级联删除待办项）
app.delete("/api/lists/:id", async (req: Request, res: Response) => {
  // TODO: 删除清单（Prisma 会级联删除待办项）
  res.status(501).json({ error: "Not Implemented" });
});

// =============================
// 待办项路由
// =============================

// POST /api/lists/:listId/items —— 创建待办项
app.post("/api/lists/:listId/items", async (req: Request, res: Response) => {
  // TODO: 先检查清单是否存在，再创建待办项
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/lists/:listId/items —— 获取清单的待办项（支持过滤）
app.get("/api/lists/:listId/items", async (req: Request, res: Response) => {
  // TODO: 获取待办项，支持按 status/priority 过滤，支持分页
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/items/:id —— 获取待办项详情
app.get("/api/items/:id", async (req: Request, res: Response) => {
  // TODO: 获取单个待办项
  res.status(501).json({ error: "Not Implemented" });
});

// PUT /api/items/:id —— 更新待办项
app.put("/api/items/:id", async (req: Request, res: Response) => {
  // TODO: 校验请求体，更新待办项
  res.status(501).json({ error: "Not Implemented" });
});

// PATCH /api/items/:id/status —— 更新待办项状态
app.patch("/api/items/:id/status", async (req: Request, res: Response) => {
  // TODO: 只更新 status 字段
  res.status(501).json({ error: "Not Implemented" });
});

// DELETE /api/items/:id —— 删除待办项
app.delete("/api/items/:id", async (req: Request, res: Response) => {
  // TODO: 删除待办项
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
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`待办事项 API 运行在 http://localhost:${PORT}`);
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
