/**
 * 项目 15：带认证的笔记 API（参考答案）
 *
 * 使用 Express + Prisma + JWT + bcrypt 构建完整认证系统
 * 用户注册/登录 + JWT 认证 + 笔记 CRUD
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

// 请求日志
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// =============================
// 扩展 Express Request 类型
// =============================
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

// =============================
// zod Schema 定义
// =============================

// 注册
const registerSchema = z.object({
  name: z.string().min(2, "名称至少 2 个字符").max(50, "名称最多 50 个字符"),
  email: z.string().email("邮箱格式不正确"),
  password: z
    .string()
    .min(8, "密码至少 8 个字符")
    .max(100, "密码最多 100 个字符"),
});

// 登录
const loginSchema = z.object({
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(1, "密码不能为空"),
});

// 更新用户
const updateUserSchema = z.object({
  name: z.string().min(2).max(50).optional(),
});

// 创建笔记
const createNoteSchema = z.object({
  title: z.string().min(1, "标题不能为空").max(200, "标题最多 200 个字符"),
  content: z.string().min(1, "内容不能为空"),
  category: z.string().max(50, "分类最多 50 个字符").optional(),
  tags: z.array(z.string().max(30)).default([]),
});

// 更新笔记
const updateNoteSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  category: z.string().max(50).nullable().optional(),
  tags: z.array(z.string().max(30)).optional(),
});

// 笔记查询参数
const noteQuerySchema = z.object({
  category: z.string().optional(),
  tag: z.string().optional(),
  q: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

// =============================
// 辅助函数
// =============================

/** 生成 JWT Token */
function generateToken(userId: number, email: string): string {
  return jwt.sign({ userId, email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/** 校验中间件 */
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

/**
 * 序列化笔记：将数据库中的 tags JSON 字符串转为数组
 * SQLite 不支持原生数组，所以用 JSON 字符串存储
 */
function serializeNote(note: {
  id: number;
  title: string;
  content: string;
  category: string | null;
  tags: string;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...note,
    tags: JSON.parse(note.tags) as string[],
  };
}

// =============================
// 认证中间件
// =============================

/**
 * JWT 认证中间件
 * 从 Authorization: Bearer <token> 中解析用户信息
 * 类似 Java Spring Security 的 JwtAuthenticationFilter
 */
function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      error: { code: "UNAUTHORIZED", message: "缺少认证 Token" },
    });
    return;
  }

  const token = authHeader.substring(7);

  try {
    const payload = jwt.verify(token, JWT_SECRET) as {
      userId: number;
      email: string;
    };
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: { code: "TOKEN_EXPIRED", message: "Token 已过期，请重新登录" },
      });
      return;
    }
    res.status(401).json({
      success: false,
      error: { code: "INVALID_TOKEN", message: "Token 无效" },
    });
  }
}

// =============================
// 认证路由
// =============================

// POST /api/auth/register —— 用户注册
app.post(
  "/api/auth/register",
  validate(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password } = req.body;

      // 检查邮箱是否已存在
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        res.status(409).json({
          success: false,
          error: { code: "EMAIL_EXISTS", message: "邮箱已被注册" },
        });
        return;
      }

      // 密码哈希
      const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

      // 创建用户
      const user = await prisma.user.create({
        data: { name, email, password: hashedPassword },
        select: { id: true, name: true, email: true, createdAt: true },
      });

      // 生成 Token
      const token = generateToken(user.id, user.email);

      res.status(201).json({
        success: true,
        data: { user, token },
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login —— 用户登录
app.post(
  "/api/auth/login",
  validate(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      // 查找用户
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        // 安全最佳实践：不区分"用户不存在"和"密码错误"
        res.status(401).json({
          success: false,
          error: { code: "INVALID_CREDENTIALS", message: "邮箱或密码错误" },
        });
        return;
      }

      // 验证密码
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        res.status(401).json({
          success: false,
          error: { code: "INVALID_CREDENTIALS", message: "邮箱或密码错误" },
        });
        return;
      }

      // 生成 Token
      const token = generateToken(user.id, user.email);

      res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
          },
          token,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// =============================
// 用户路由（需要认证）
// =============================

// GET /api/users/me —— 获取当前用户信息
app.get(
  "/api/users/me",
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { notes: true } },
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
  }
);

// PUT /api/users/me —— 更新当前用户信息
app.put(
  "/api/users/me",
  authenticate,
  validate(updateUserSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.update({
        where: { id: req.user!.userId },
        data: req.body,
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      res.json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  }
);

// =============================
// 笔记路由（需要认证）
// =============================

// POST /api/notes —— 创建笔记
app.post(
  "/api/notes",
  authenticate,
  validate(createNoteSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, content, category, tags } = req.body;

      const note = await prisma.note.create({
        data: {
          title,
          content,
          category: category || null,
          tags: JSON.stringify(tags), // 数组转 JSON 字符串
          userId: req.user!.userId,
        },
      });

      res.status(201).json({
        success: true,
        data: serializeNote(note),
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/notes —— 获取当前用户的笔记列表
app.get(
  "/api/notes",
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 校验查询参数
      const queryResult = noteQuerySchema.safeParse(req.query);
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

      const { category, tag, q, page, limit } = queryResult.data;
      const skip = (page - 1) * limit;

      // 构建查询条件 —— 只查询当前用户的笔记
      const where: Prisma.NoteWhereInput = {
        userId: req.user!.userId,
      };

      // 按分类过滤
      if (category) {
        where.category = category;
      }

      // 按标签过滤（在 JSON 字符串中搜索）
      if (tag) {
        where.tags = { contains: `"${tag}"` };
      }

      // 关键词搜索
      if (q) {
        where.OR = [
          { title: { contains: q } },
          { content: { contains: q } },
        ];
      }

      // 并行查询数据和总数
      const [notes, total] = await Promise.all([
        prisma.note.findMany({
          where,
          skip,
          take: limit,
          orderBy: { updatedAt: "desc" },
        }),
        prisma.note.count({ where }),
      ]);

      res.json({
        success: true,
        data: notes.map(serializeNote),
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

// GET /api/notes/:id —— 获取笔记详情
app.get(
  "/api/notes/:id",
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: { code: "INVALID_ID", message: "ID 必须是数字" },
        });
        return;
      }

      const note = await prisma.note.findUnique({ where: { id } });

      if (!note) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "笔记不存在" },
        });
        return;
      }

      // 权限检查：只能查看自己的笔记
      if (note.userId !== req.user!.userId) {
        res.status(403).json({
          success: false,
          error: { code: "FORBIDDEN", message: "无权访问该笔记" },
        });
        return;
      }

      res.json({ success: true, data: serializeNote(note) });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/notes/:id —— 更新笔记
app.put(
  "/api/notes/:id",
  authenticate,
  validate(updateNoteSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: { code: "INVALID_ID", message: "ID 必须是数字" },
        });
        return;
      }

      // 先查询笔记，检查是否存在且属于当前用户
      const existing = await prisma.note.findUnique({ where: { id } });

      if (!existing) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "笔记不存在" },
        });
        return;
      }

      if (existing.userId !== req.user!.userId) {
        res.status(403).json({
          success: false,
          error: { code: "FORBIDDEN", message: "无权修改该笔记" },
        });
        return;
      }

      // 构建更新数据
      const updateData: Prisma.NoteUpdateInput = {};
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.content !== undefined) updateData.content = req.body.content;
      if (req.body.category !== undefined) updateData.category = req.body.category;
      if (req.body.tags !== undefined) updateData.tags = JSON.stringify(req.body.tags);

      const note = await prisma.note.update({
        where: { id },
        data: updateData,
      });

      res.json({ success: true, data: serializeNote(note) });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/notes/:id —— 删除笔记
app.delete(
  "/api/notes/:id",
  authenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: { code: "INVALID_ID", message: "ID 必须是数字" },
        });
        return;
      }

      // 查询笔记，检查权限
      const existing = await prisma.note.findUnique({ where: { id } });

      if (!existing) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "笔记不存在" },
        });
        return;
      }

      if (existing.userId !== req.user!.userId) {
        res.status(403).json({
          success: false,
          error: { code: "FORBIDDEN", message: "无权删除该笔记" },
        });
        return;
      }

      await prisma.note.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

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
app.listen(PORT, () => {
  console.log(`笔记 API 运行在 http://localhost:${PORT}`);
  console.log("");
  console.log("认证接口（无需 Token）:");
  console.log(`  POST /api/auth/register   注册`);
  console.log(`  POST /api/auth/login      登录`);
  console.log("");
  console.log("用户接口（需要 Token）:");
  console.log(`  GET  /api/users/me        获取当前用户`);
  console.log(`  PUT  /api/users/me        更新当前用户`);
  console.log("");
  console.log("笔记接口（需要 Token）:");
  console.log(`  POST   /api/notes         创建笔记`);
  console.log(`  GET    /api/notes         获取笔记列表`);
  console.log(`  GET    /api/notes/:id     获取笔记详情`);
  console.log(`  PUT    /api/notes/:id     更新笔记`);
  console.log(`  DELETE /api/notes/:id     删除笔记`);
  console.log("");
  console.log("示例:");
  console.log(
    `  curl -X POST http://localhost:${PORT}/api/auth/register -H "Content-Type: application/json" -d '{"name":"张三","email":"zhang@example.com","password":"MyPassword123"}'`
  );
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
