/**
 * 项目 14：待办事项 API（参考答案）
 *
 * 使用 Express + Prisma + SQLite 构建带数据库的 RESTful API
 * 三层数据模型：User -> TodoList -> TodoItem
 *
 * 准备工作：
 *   npm install
 *   npx prisma generate
 *   npx prisma migrate dev --name init
 *
 * 运行方式：npx tsx watch src/solution.ts
 */

import express, { Request, Response, NextFunction } from "express";
import { PrismaClient, Prisma } from "@prisma/client";
import { z, ZodError, ZodSchema } from "zod";

// =============================
// 初始化
// =============================
const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// 请求日志
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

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
  constructor(resource: string) {
    super(404, `${resource}不存在`, "NOT_FOUND");
  }
}

// =============================
// zod Schema 定义
// =============================

// 用户
const createUserSchema = z.object({
  name: z.string().min(1, "名称不能为空").max(50, "名称最多 50 个字符"),
  email: z.string().email("邮箱格式不正确"),
});

// 清单
const createListSchema = z.object({
  title: z.string().min(1, "标题不能为空").max(100, "标题最多 100 个字符"),
  description: z.string().max(500, "描述最多 500 个字符").optional(),
});

const updateListSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
});

// 待办项
const statusEnum = z.enum(["pending", "in_progress", "done"]);
const priorityEnum = z.enum(["low", "medium", "high"]);

const createItemSchema = z.object({
  title: z.string().min(1, "标题不能为空").max(200, "标题最多 200 个字符"),
  description: z.string().max(1000).optional(),
  priority: priorityEnum.default("medium"),
  dueDate: z.string().datetime().optional(),
});

const updateItemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  dueDate: z.string().datetime().nullable().optional(),
});

const updateStatusSchema = z.object({
  status: statusEnum,
});

// 查询参数
const itemQuerySchema = z.object({
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// =============================
// 校验中间件
// =============================

function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "请求参数校验失败",
            details: err.errors.map((e) => ({
              field: e.path.join("."),
              message: e.message,
            })),
          },
        });
        return;
      }
      next(err);
    }
  };
}

// =============================
// 用户路由
// =============================

// POST /api/users —— 创建用户
app.post(
  "/api/users",
  validate(createUserSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.create({
        data: req.body,
      });
      res.status(201).json({ success: true, data: user });
    } catch (err) {
      // Prisma 唯一约束错误
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        res.status(409).json({
          success: false,
          error: { code: "DUPLICATE", message: "邮箱已存在" },
        });
        return;
      }
      next(err);
    }
  }
);

// GET /api/users —— 获取用户列表
app.get("/api/users", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: { select: { lists: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id —— 获取用户详情
app.get("/api/users/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: { code: "INVALID_ID", message: "ID 必须是数字" },
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        lists: {
          include: {
            _count: { select: { items: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "用户不存在" },
      });
      return;
    }

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

// =============================
// 清单路由
// =============================

// POST /api/users/:userId/lists —— 创建清单
app.post(
  "/api/users/:userId/lists",
  validate(createListSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = Number(req.params.userId);

      // 检查用户是否存在
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "用户不存在" },
        });
        return;
      }

      const list = await prisma.todoList.create({
        data: {
          ...req.body,
          userId,
        },
      });

      res.status(201).json({ success: true, data: list });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/users/:userId/lists —— 获取用户的所有清单
app.get(
  "/api/users/:userId/lists",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = Number(req.params.userId);

      const lists = await prisma.todoList.findMany({
        where: { userId },
        include: {
          _count: { select: { items: true } },
        },
        orderBy: { updatedAt: "desc" },
      });

      res.json({ success: true, data: lists });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/lists/:id —— 获取清单详情（包含待办项）
app.get("/api/lists/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);

    const list = await prisma.todoList.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true } },
        items: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!list) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "清单不存在" },
      });
      return;
    }

    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
});

// PUT /api/lists/:id —— 更新清单
app.put(
  "/api/lists/:id",
  validate(updateListSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      const list = await prisma.todoList.update({
        where: { id },
        data: req.body,
      });

      res.json({ success: true, data: list });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "清单不存在" },
        });
        return;
      }
      next(err);
    }
  }
);

// DELETE /api/lists/:id —— 删除清单（级联删除待办项）
app.delete("/api/lists/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);

    await prisma.todoList.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "清单不存在" },
      });
      return;
    }
    next(err);
  }
});

// =============================
// 待办项路由
// =============================

// POST /api/lists/:listId/items —— 创建待办项
app.post(
  "/api/lists/:listId/items",
  validate(createItemSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listId = Number(req.params.listId);

      // 检查清单是否存在
      const list = await prisma.todoList.findUnique({ where: { id: listId } });
      if (!list) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "清单不存在" },
        });
        return;
      }

      const item = await prisma.todoItem.create({
        data: {
          title: req.body.title,
          description: req.body.description,
          priority: req.body.priority,
          dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
          listId,
        },
      });

      res.status(201).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/lists/:listId/items —— 获取清单的待办项（支持过滤和分页）
app.get(
  "/api/lists/:listId/items",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listId = Number(req.params.listId);

      // 校验查询参数
      const queryResult = itemQuerySchema.safeParse(req.query);
      if (!queryResult.success) {
        res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "查询参数格式错误",
            details: queryResult.error.errors,
          },
        });
        return;
      }

      const { status, priority, page, limit } = queryResult.data;
      const skip = (page - 1) * limit;

      // 构建过滤条件
      const where: Prisma.TodoItemWhereInput = { listId };
      if (status) where.status = status;
      if (priority) where.priority = priority;

      // 并行查询数据和总数
      const [items, total] = await Promise.all([
        prisma.todoItem.findMany({
          where,
          skip,
          take: limit,
          orderBy: [
            { priority: "desc" }, // 高优先级在前
            { createdAt: "desc" },
          ],
        }),
        prisma.todoItem.count({ where }),
      ]);

      res.json({
        success: true,
        data: items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/items/:id —— 获取待办项详情
app.get("/api/items/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);

    const item = await prisma.todoItem.findUnique({
      where: { id },
      include: {
        list: { select: { id: true, title: true } },
      },
    });

    if (!item) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "待办项不存在" },
      });
      return;
    }

    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

// PUT /api/items/:id —— 更新待办项
app.put(
  "/api/items/:id",
  validate(updateItemSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      // 处理 dueDate
      const data: any = { ...req.body };
      if (data.dueDate !== undefined) {
        data.dueDate = data.dueDate ? new Date(data.dueDate) : null;
      }

      const item = await prisma.todoItem.update({
        where: { id },
        data,
      });

      res.json({ success: true, data: item });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "待办项不存在" },
        });
        return;
      }
      next(err);
    }
  }
);

// PATCH /api/items/:id/status —— 更新待办项状态
app.patch(
  "/api/items/:id/status",
  validate(updateStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      const item = await prisma.todoItem.update({
        where: { id },
        data: { status: req.body.status },
      });

      res.json({ success: true, data: item });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "待办项不存在" },
        });
        return;
      }
      next(err);
    }
  }
);

// DELETE /api/items/:id —— 删除待办项
app.delete("/api/items/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);

    await prisma.todoItem.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "待办项不存在" },
      });
      return;
    }
    next(err);
  }
});

// =============================
// 404 处理
// =============================
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: `路由 ${req.method} ${req.url} 不存在`,
    },
  });
});

// =============================
// 全局错误处理中间件
// =============================
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error(`[Error] ${req.method} ${req.url}:`, err);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message },
    });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      error: { code: "INVALID_JSON", message: "请求体不是有效的 JSON" },
    });
    return;
  }

  res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "服务器内部错误" },
  });
});

// =============================
// 启动服务器
// =============================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`待办事项 API 运行在 http://localhost:${PORT}`);
  console.log("");
  console.log("用户接口:");
  console.log(`  POST   /api/users`);
  console.log(`  GET    /api/users`);
  console.log(`  GET    /api/users/:id`);
  console.log("");
  console.log("清单接口:");
  console.log(`  POST   /api/users/:userId/lists`);
  console.log(`  GET    /api/users/:userId/lists`);
  console.log(`  GET    /api/lists/:id`);
  console.log(`  PUT    /api/lists/:id`);
  console.log(`  DELETE /api/lists/:id`);
  console.log("");
  console.log("待办项接口:");
  console.log(`  POST   /api/lists/:listId/items`);
  console.log(`  GET    /api/lists/:listId/items`);
  console.log(`  GET    /api/items/:id`);
  console.log(`  PUT    /api/items/:id`);
  console.log(`  PATCH  /api/items/:id/status`);
  console.log(`  DELETE /api/items/:id`);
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
