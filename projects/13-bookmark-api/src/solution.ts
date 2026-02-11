/**
 * 项目 13：RESTful 书签 API（参考答案）
 *
 * 使用 Express + TypeScript + zod 构建 RESTful API
 * 内存存储（Map），支持 CRUD、分页、过滤、搜索
 *
 * 运行方式：npx tsx watch src/solution.ts
 */

import express, { Request, Response, NextFunction } from "express";
import { z, ZodError, ZodSchema } from "zod";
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
// 自定义错误类
// =============================

class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code: string = "ERROR"
  ) {
    super(message);
    this.name = "AppError";
  }
}

class NotFoundError extends AppError {
  constructor(message = "资源不存在") {
    super(404, message, "NOT_FOUND");
  }
}

// =============================
// zod Schema 定义
// =============================

// 创建书签的校验 Schema
const createBookmarkSchema = z.object({
  title: z.string().min(1, "标题不能为空").max(200, "标题最多 200 个字符"),
  url: z.string().url("请提供合法的 URL"),
  description: z.string().max(500, "描述最多 500 个字符").optional(),
  tags: z.array(z.string().min(1).max(50)).default([]),
});

// 更新书签的校验 Schema（所有字段可选）
const updateBookmarkSchema = z.object({
  title: z.string().min(1, "标题不能为空").max(200, "标题最多 200 个字符").optional(),
  url: z.string().url("请提供合法的 URL").optional(),
  description: z.string().max(500, "描述最多 500 个字符").optional(),
  tags: z.array(z.string().min(1).max(50)).optional(),
});

// 查询参数 Schema
const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  tag: z.string().optional(),
  q: z.string().optional(),
});

// 从 Schema 推导类型
type CreateBookmarkInput = z.infer<typeof createBookmarkSchema>;
type UpdateBookmarkInput = z.infer<typeof updateBookmarkSchema>;
type QueryParams = z.infer<typeof querySchema>;

// =============================
// 数据存储层（内存存储）
// =============================

// 使用 Map 作为内存数据库，类似 Java ConcurrentHashMap
const bookmarks = new Map<string, Bookmark>();

/** 创建书签 */
function createBookmark(input: CreateBookmarkInput): Bookmark {
  const now = new Date().toISOString();
  const bookmark: Bookmark = {
    id: crypto.randomUUID(),
    title: input.title,
    url: input.url,
    description: input.description,
    tags: input.tags,
    createdAt: now,
    updatedAt: now,
  };
  bookmarks.set(bookmark.id, bookmark);
  return bookmark;
}

/** 获取所有书签（支持过滤、搜索、分页） */
function getBookmarks(query: QueryParams): {
  items: Bookmark[];
  total: number;
} {
  // 获取所有书签并转为数组
  let items = Array.from(bookmarks.values());

  // 按标签过滤
  if (query.tag) {
    const tag = query.tag.toLowerCase();
    items = items.filter((b) =>
      b.tags.some((t) => t.toLowerCase() === tag)
    );
  }

  // 关键词搜索（在 title 和 description 中搜索）
  if (query.q) {
    const keyword = query.q.toLowerCase();
    items = items.filter(
      (b) =>
        b.title.toLowerCase().includes(keyword) ||
        (b.description && b.description.toLowerCase().includes(keyword))
    );
  }

  // 按创建时间降序排列（最新的在前面）
  items.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const total = items.length;

  // 分页
  const start = (query.page - 1) * query.limit;
  const end = start + query.limit;
  items = items.slice(start, end);

  return { items, total };
}

/** 根据 ID 获取书签 */
function getBookmarkById(id: string): Bookmark | undefined {
  return bookmarks.get(id);
}

/** 更新书签 */
function updateBookmarkData(
  id: string,
  input: UpdateBookmarkInput
): Bookmark | undefined {
  const existing = bookmarks.get(id);
  if (!existing) return undefined;

  const updated: Bookmark = {
    ...existing,
    ...input,
    updatedAt: new Date().toISOString(),
  };
  bookmarks.set(id, updated);
  return updated;
}

/** 删除书签 */
function deleteBookmark(id: string): boolean {
  return bookmarks.delete(id);
}

// =============================
// 校验中间件
// =============================

/**
 * 通用 zod 校验中间件
 * 类似 Java Spring 的 @Valid 注解
 */
function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const response: ErrorResponse = {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "请求参数校验失败",
            details: err.errors.map((e) => ({
              field: e.path.join("."),
              message: e.message,
            })),
          },
        };
        res.status(400).json(response);
        return;
      }
      next(err);
    }
  };
}

// =============================
// Express 应用配置
// =============================

const app = express();

// 解析 JSON 请求体
app.use(express.json());

// 请求日志（简易版）
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// =============================
// 路由定义
// =============================

// POST /api/bookmarks —— 创建书签
app.post(
  "/api/bookmarks",
  validate(createBookmarkSchema),
  (req: Request, res: Response) => {
    const bookmark = createBookmark(req.body as CreateBookmarkInput);

    const response: SuccessResponse<Bookmark> = {
      success: true,
      data: bookmark,
    };

    res.status(201).json(response);
  }
);

// GET /api/bookmarks —— 获取书签列表
app.get("/api/bookmarks", (req: Request, res: Response, next: NextFunction) => {
  try {
    // 校验查询参数
    const query = querySchema.parse(req.query);

    const { items, total } = getBookmarks(query);

    const response: SuccessResponse<Bookmark[]> = {
      success: true,
      data: items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };

    res.json(response);
  } catch (err) {
    if (err instanceof ZodError) {
      const response: ErrorResponse = {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "查询参数格式错误",
          details: err.errors.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        },
      };
      res.status(400).json(response);
      return;
    }
    next(err);
  }
});

// GET /api/bookmarks/:id —— 获取单个书签
app.get("/api/bookmarks/:id", (req: Request, res: Response) => {
  const bookmark = getBookmarkById(req.params.id);

  if (!bookmark) {
    const response: ErrorResponse = {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "书签不存在",
      },
    };
    res.status(404).json(response);
    return;
  }

  const response: SuccessResponse<Bookmark> = {
    success: true,
    data: bookmark,
  };

  res.json(response);
});

// PUT /api/bookmarks/:id —— 更新书签
app.put(
  "/api/bookmarks/:id",
  validate(updateBookmarkSchema),
  (req: Request, res: Response) => {
    const bookmark = updateBookmarkData(
      req.params.id,
      req.body as UpdateBookmarkInput
    );

    if (!bookmark) {
      const response: ErrorResponse = {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "书签不存在",
        },
      };
      res.status(404).json(response);
      return;
    }

    const response: SuccessResponse<Bookmark> = {
      success: true,
      data: bookmark,
    };

    res.json(response);
  }
);

// DELETE /api/bookmarks/:id —— 删除书签
app.delete("/api/bookmarks/:id", (req: Request, res: Response) => {
  const deleted = deleteBookmark(req.params.id);

  if (!deleted) {
    const response: ErrorResponse = {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "书签不存在",
      },
    };
    res.status(404).json(response);
    return;
  }

  res.status(204).send();
});

// =============================
// 404 处理
// =============================
app.use((req: Request, res: Response) => {
  const response: ErrorResponse = {
    success: false,
    error: {
      code: "NOT_FOUND",
      message: `路由 ${req.method} ${req.url} 不存在`,
    },
  };
  res.status(404).json(response);
});

// =============================
// 全局错误处理中间件
// =============================
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error(`[Error] ${req.method} ${req.url}:`, err);

  if (err instanceof AppError) {
    const response: ErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
      },
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // JSON 解析错误
  if (err instanceof SyntaxError && "body" in err) {
    const response: ErrorResponse = {
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "请求体不是有效的 JSON",
      },
    };
    res.status(400).json(response);
    return;
  }

  // 未知错误
  const response: ErrorResponse = {
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "服务器内部错误",
    },
  };
  res.status(500).json(response);
});

// =============================
// 启动服务器
// =============================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`书签 API 运行在 http://localhost:${PORT}`);
  console.log("");
  console.log("可用接口:");
  console.log(`  POST   http://localhost:${PORT}/api/bookmarks`);
  console.log(`  GET    http://localhost:${PORT}/api/bookmarks`);
  console.log(`  GET    http://localhost:${PORT}/api/bookmarks/:id`);
  console.log(`  PUT    http://localhost:${PORT}/api/bookmarks/:id`);
  console.log(`  DELETE http://localhost:${PORT}/api/bookmarks/:id`);
  console.log("");
  console.log("示例:");
  console.log(
    `  curl -X POST http://localhost:${PORT}/api/bookmarks -H "Content-Type: application/json" -d '{"title":"TypeScript","url":"https://www.typescriptlang.org","tags":["ts"]}'`
  );
});
