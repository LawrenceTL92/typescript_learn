/**
 * 项目 13：RESTful 书签 API（骨架代码）
 *
 * 使用 Express + TypeScript + zod 构建 RESTful API
 * 内存存储（Map），支持 CRUD、分页、过滤、搜索
 *
 * 运行方式：npx tsx watch src/index.ts
 */

import express, { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";
import crypto from "node:crypto";

// =============================
// 类型定义
// =============================

/** 书签数据结构 */
interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

/** 统一成功响应 */
interface SuccessResponse<T> {
  success: true;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** 统一错误响应 */
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// =============================
// zod Schema 定义
// =============================

// TODO: 定义创建书签的 Schema
// 要求：
// - title: 字符串，1-200 字符
// - url: 合法 URL
// - description: 可选字符串，最多 500 字符
// - tags: 字符串数组，默认空数组
const createBookmarkSchema = z.object({
  // 在这里定义...
});

// TODO: 定义更新书签的 Schema（所有字段可选）
const updateBookmarkSchema = z.object({
  // 在这里定义...
});

// TODO: 定义查询参数 Schema
const querySchema = z.object({
  // page, limit, tag, q
});

// =============================
// 数据存储层（内存存储）
// =============================

// 使用 Map 作为内存数据库
const bookmarks = new Map<string, Bookmark>();

// TODO: 实现数据操作函数

/** 创建书签 */
function createBookmark(input: z.infer<typeof createBookmarkSchema>): Bookmark {
  // TODO: 生成 ID、设置时间戳，存入 Map
  throw new Error("请实现 createBookmark 函数");
}

/** 获取所有书签（支持过滤和分页） */
function getBookmarks(query: {
  page: number;
  limit: number;
  tag?: string;
  q?: string;
}): { items: Bookmark[]; total: number } {
  // TODO: 从 Map 获取数据，应用过滤、搜索、分页
  throw new Error("请实现 getBookmarks 函数");
}

/** 根据 ID 获取书签 */
function getBookmarkById(id: string): Bookmark | undefined {
  // TODO: 从 Map 获取
  throw new Error("请实现 getBookmarkById 函数");
}

/** 更新书签 */
function updateBookmark(
  id: string,
  input: z.infer<typeof updateBookmarkSchema>
): Bookmark | undefined {
  // TODO: 更新字段和 updatedAt
  throw new Error("请实现 updateBookmark 函数");
}

/** 删除书签 */
function deleteBookmark(id: string): boolean {
  // TODO: 从 Map 删除
  throw new Error("请实现 deleteBookmark 函数");
}

// =============================
// 校验中间件
// =============================

// TODO: 实现 zod 校验中间件
// function validate(schema: z.ZodSchema) { ... }

// =============================
// Express 应用
// =============================

const app = express();
app.use(express.json());

// TODO: 实现以下路由

// POST /api/bookmarks —— 创建书签
app.post("/api/bookmarks", (req: Request, res: Response) => {
  // TODO: 校验请求体，创建书签，返回 201
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/bookmarks —— 获取书签列表（支持分页、过滤、搜索）
app.get("/api/bookmarks", (req: Request, res: Response) => {
  // TODO: 解析查询参数，获取书签列表
  res.status(501).json({ error: "Not Implemented" });
});

// GET /api/bookmarks/:id —— 获取单个书签
app.get("/api/bookmarks/:id", (req: Request, res: Response) => {
  // TODO: 根据 ID 获取书签，不存在返回 404
  res.status(501).json({ error: "Not Implemented" });
});

// PUT /api/bookmarks/:id —— 更新书签
app.put("/api/bookmarks/:id", (req: Request, res: Response) => {
  // TODO: 校验请求体，更新书签，不存在返回 404
  res.status(501).json({ error: "Not Implemented" });
});

// DELETE /api/bookmarks/:id —— 删除书签
app.delete("/api/bookmarks/:id", (req: Request, res: Response) => {
  // TODO: 删除书签，不存在返回 404
  res.status(501).json({ error: "Not Implemented" });
});

// TODO: 404 处理

// TODO: 全局错误处理中间件

// =============================
// 启动服务器
// =============================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`书签 API 运行在 http://localhost:${PORT}`);
  console.log(`测试: curl http://localhost:${PORT}/api/bookmarks`);
});
