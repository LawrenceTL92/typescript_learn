# API 规范与安全

> 面向 Java 工程师的 Node.js API 安全实践

---

## 1. zod 运行时类型校验

### 为什么需要运行时校验？

TypeScript 的类型只在**编译时**有效，运行时类型信息会被完全擦除。这意味着：

```typescript
// 这个接口只在编译时存在
interface CreateUserBody {
  name: string;
  email: string;
  age: number;
}

// 运行时 req.body 可以是任何东西！
app.post("/api/users", (req, res) => {
  const body = req.body as CreateUserBody; // 这只是类型断言，不做任何校验
  // body.name 可能是 undefined、数字、甚至是恶意脚本！
});
```

Java 通过 `javax.validation`（Bean Validation）在运行时校验请求参数。TypeScript 世界用 **zod** 来实现同样的功能。

### 对比 Java Bean Validation

| Java (Bean Validation) | TypeScript (zod) |
|----------------------|-----------------|
| `@NotNull` | `.string()` (默认非空) |
| `@NotBlank` | `.string().min(1)` |
| `@Size(min=2, max=50)` | `.string().min(2).max(50)` |
| `@Email` | `.string().email()` |
| `@Min(0)` | `.number().min(0)` |
| `@Pattern(regexp="...")` | `.string().regex(/.../)`  |
| `@Valid` (嵌套校验) | `.object({...})` 嵌套 |
| `ConstraintViolationException` | `ZodError` |

### 安装

```bash
npm install zod
```

### 定义 Schema

```typescript
import { z } from "zod";

// =============================
// Java 写法：
// public class CreateUserDTO {
//     @NotBlank(message = "名称不能为空")
//     @Size(min = 2, max = 50, message = "名称长度 2-50")
//     private String name;
//
//     @NotBlank @Email(message = "邮箱格式不正确")
//     private String email;
//
//     @NotNull @Min(0) @Max(150)
//     private Integer age;
//
//     @Size(max = 200)
//     private String bio;  // 可选字段
// }
// =============================

// zod 写法：
const createUserSchema = z.object({
  name: z.string()
    .min(2, "名称至少 2 个字符")
    .max(50, "名称最多 50 个字符"),
  email: z.string()
    .email("邮箱格式不正确"),
  age: z.number()
    .int("年龄必须是整数")
    .min(0, "年龄不能为负数")
    .max(150, "年龄不合理"),
  bio: z.string()
    .max(200, "简介最多 200 个字符")
    .optional(),  // 可选字段，类似 Java 不加 @NotNull
});

// 更新时只需要部分字段 —— 类似 Java 创建一个 UpdateUserDTO
const updateUserSchema = createUserSchema.partial();  // 所有字段变为可选
// 等价于：z.object({ name?: string; email?: string; age?: number; bio?: string; })

// 也可以只让部分字段可选
const patchUserSchema = createUserSchema.partial().required({ name: true });
// name 必填，其他字段可选
```

### 常用 Schema 类型

```typescript
import { z } from "zod";

// 基础类型
const stringSchema = z.string();
const numberSchema = z.number();
const booleanSchema = z.boolean();
const dateSchema = z.date();

// 字符串校验
const emailSchema = z.string().email();
const urlSchema = z.string().url();
const uuidSchema = z.string().uuid();
const minMaxSchema = z.string().min(1).max(100);
const regexSchema = z.string().regex(/^[a-z]+$/);
const trimSchema = z.string().trim(); // 自动去除首尾空格

// 数字校验
const positiveSchema = z.number().positive();
const intSchema = z.number().int();
const rangeSchema = z.number().min(1).max(100);

// 数组
const tagsSchema = z.array(z.string()).min(1).max(10);
// Java: @Size(min=1, max=10) List<@NotBlank String> tags;

// 枚举
const roleSchema = z.enum(["admin", "user", "guest"]);
// Java: public enum Role { ADMIN, USER, GUEST }

// 联合类型
const statusSchema = z.union([
  z.literal("active"),
  z.literal("inactive"),
  z.literal("banned"),
]);

// 嵌套对象
const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  zipCode: z.string().regex(/^\d{6}$/),
});

const userSchema = z.object({
  name: z.string(),
  address: addressSchema,  // 嵌套，类似 Java @Valid
});

// 带默认值
const configSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().min(1).max(100).default(10),
  sort: z.enum(["asc", "desc"]).default("desc"),
});

// 自定义校验
const passwordSchema = z.string()
  .min(8, "密码至少 8 个字符")
  .regex(/[A-Z]/, "密码必须包含大写字母")
  .regex(/[a-z]/, "密码必须包含小写字母")
  .regex(/[0-9]/, "密码必须包含数字");

// 条件校验（refine）
const dateRangeSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
}).refine(
  (data) => new Date(data.endDate) > new Date(data.startDate),
  { message: "结束日期必须晚于开始日期" }
);
```

### 请求体校验

```typescript
import express, { Request, Response, NextFunction } from "express";
import { z, ZodError, ZodSchema } from "zod";

const app = express();
app.use(express.json());

// =============================
// 校验中间件工厂
// 类似 Java Spring 的 @Valid 注解功能
// =============================
function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // parse 会抛出 ZodError 如果校验失败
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

// 也可以分别校验 params、query、body
function validateRequest(schemas: {
  params?: ZodSchema;
  query?: ZodSchema;
  body?: ZodSchema;
}) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schemas.params) req.params = schemas.params.parse(req.params) as any;
      if (schemas.query) req.query = schemas.query.parse(req.query) as any;
      if (schemas.body) req.body = schemas.body.parse(req.body);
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
// 使用示例
// =============================

const createUserSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  age: z.number().int().min(0).max(150),
});

// 使用校验中间件 —— 类似在 Spring Controller 参数上加 @Valid
app.post("/api/users", validate(createUserSchema), (req: Request, res: Response) => {
  // 到达这里时，req.body 已经通过校验
  // 而且类型是安全的！
  const { name, email, age } = req.body;
  res.status(201).json({ id: 1, name, email, age });
});

// 如果校验失败，返回示例：
// {
//   "success": false,
//   "error": {
//     "code": "VALIDATION_ERROR",
//     "message": "请求参数校验失败",
//     "details": [
//       { "field": "name", "message": "名称至少 2 个字符" },
//       { "field": "email", "message": "邮箱格式不正确" }
//     ]
//   }
// }
```

### zod 与 TypeScript 类型的联动

zod 最强大的特性之一：**从 schema 自动推导 TypeScript 类型**。

```typescript
import { z } from "zod";

// 定义 schema
const bookmarkSchema = z.object({
  title: z.string().min(1).max(200),
  url: z.string().url(),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

// 从 schema 推导出 TypeScript 类型 —— 无需手动定义 interface！
type CreateBookmarkInput = z.infer<typeof bookmarkSchema>;
// 等价于：
// interface CreateBookmarkInput {
//   title: string;
//   url: string;
//   description?: string;
//   tags: string[];
// }

// 也可以推导出输出类型（经过 transform/default 处理后的类型）
type BookmarkOutput = z.output<typeof bookmarkSchema>;

// 实际使用
function createBookmark(input: CreateBookmarkInput) {
  // input.title — string
  // input.url — string
  // input.description — string | undefined
  // input.tags — string[]
  console.log(input);
}

// 校验 + 类型转换
const result = bookmarkSchema.safeParse({
  title: "TypeScript 官网",
  url: "https://www.typescriptlang.org",
});

if (result.success) {
  const bookmark = result.data; // 类型为 CreateBookmarkInput
  createBookmark(bookmark);
} else {
  console.error(result.error.errors);
}
```

---

## 2. JWT 认证

### JWT 原理

JWT（JSON Web Token）是一种轻量的认证方案，广泛用于 API 认证。

```
JWT 结构：
┌──────────┐  ┌───────────┐  ┌───────────┐
│  Header  │.│  Payload  │.│ Signature │
│ (头部)    │  │ (载荷)     │  │ (签名)     │
└──────────┘  └───────────┘  └───────────┘

Header:  { "alg": "HS256", "typ": "JWT" }       → Base64 编码
Payload: { "userId": 1, "email": "a@b.com" }    → Base64 编码
Signature: HMAC-SHA256(header.payload, SECRET)   → 验证完整性
```

### 对比 Spring Security

| Java (Spring Security) | Node.js (Express + jsonwebtoken) |
|----------------------|-------------------------------|
| `SecurityFilterChain` | 认证中间件 |
| `UserDetailsService` | 直接查数据库 |
| `BCryptPasswordEncoder` | `bcrypt` 库 |
| `JwtTokenProvider` | `jsonwebtoken` 库 |
| `@PreAuthorize` | 自定义权限中间件 |
| 自动配置 | 手动配置 |

### 安装

```bash
npm install jsonwebtoken bcrypt
npm install -D @types/jsonwebtoken @types/bcrypt
```

### jsonwebtoken 库使用

```typescript
import jwt from "jsonwebtoken";

// JWT 密钥 —— 生产环境必须用环境变量
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const JWT_EXPIRES_IN = "24h"; // Token 有效期

// =============================
// 生成 Token
// =============================
interface TokenPayload {
  userId: number;
  email: string;
  role: "admin" | "user";
}

function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: "my-api",        // 签发者
    audience: "my-app",      // 受众
  });
}

// 使用示例
const token = generateToken({
  userId: 1,
  email: "zhang@example.com",
  role: "user",
});
console.log(token);
// 输出: eyJhbGciOiJIUzI1NiIs...

// =============================
// 验证 Token
// =============================
function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: "my-api",
      audience: "my-app",
    });
    return decoded as TokenPayload;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new Error("Token 已过期");
    }
    if (err instanceof jwt.JsonWebTokenError) {
      throw new Error("Token 无效");
    }
    throw err;
  }
}

// 使用示例
try {
  const payload = verifyToken(token);
  console.log(payload.userId); // 1
  console.log(payload.email);  // zhang@example.com
} catch (err) {
  console.error("认证失败:", (err as Error).message);
}
```

### 认证中间件

```typescript
// src/middleware/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

interface TokenPayload {
  userId: number;
  email: string;
  role: "admin" | "user";
}

// 扩展 Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

// =============================
// 认证中间件 —— 类似 Spring Security 的 JwtAuthenticationFilter
// =============================
export function authenticate(req: Request, res: Response, next: NextFunction) {
  // 从 Authorization header 获取 token
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      error: { code: "UNAUTHORIZED", message: "缺少认证 Token" },
    });
    return;
  }

  const token = authHeader.substring(7); // 去掉 "Bearer " 前缀

  try {
    const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
    req.user = payload; // 将用户信息附加到请求对象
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
// 权限中间件 —— 类似 Spring @PreAuthorize("hasRole('ADMIN')")
// =============================
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "未认证" },
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: { code: "FORBIDDEN", message: "权限不足" },
      });
      return;
    }

    next();
  };
}
```

### 完整的认证流程

```typescript
// src/routes/auth.ts
import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// 注册 Schema
const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(8),
});

// 登录 Schema
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// =============================
// 注册接口
// Java 对比: @PostMapping("/auth/register")
// =============================
router.post("/register", async (req: Request, res: Response) => {
  // 1. 校验请求体
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        details: parsed.error.errors,
      },
    });
    return;
  }

  const { name, email, password } = parsed.data;

  // 2. 检查邮箱是否已存在
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({
      success: false,
      error: { code: "EMAIL_EXISTS", message: "邮箱已被注册" },
    });
    return;
  }

  // 3. 密码哈希 —— 类似 Java BCryptPasswordEncoder.encode()
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  // 4. 创建用户
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  // 5. 生成 Token
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: "user" },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.status(201).json({
    success: true,
    data: { user, token },
  });
});

// =============================
// 登录接口
// Java 对比: @PostMapping("/auth/login")
// =============================
router.post("/login", async (req: Request, res: Response) => {
  // 1. 校验请求体
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", details: parsed.error.errors },
    });
    return;
  }

  const { email, password } = parsed.data;

  // 2. 查找用户
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // 安全最佳实践：不要提示"用户不存在"，统一返回"邮箱或密码错误"
    res.status(401).json({
      success: false,
      error: { code: "INVALID_CREDENTIALS", message: "邮箱或密码错误" },
    });
    return;
  }

  // 3. 验证密码 —— 类似 Java BCryptPasswordEncoder.matches()
  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    res.status(401).json({
      success: false,
      error: { code: "INVALID_CREDENTIALS", message: "邮箱或密码错误" },
    });
    return;
  }

  // 4. 生成 Token
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: "user" },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.json({
    success: true,
    data: {
      user: { id: user.id, name: user.name, email: user.email },
      token,
    },
  });
});

export default router;
```

### 在路由中使用认证

```typescript
// src/routes/notes.ts
import { Router, Request, Response } from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// 所有笔记路由都需要认证
router.use(authenticate);

// 获取当前用户的笔记 —— 每个用户只能看到自己的笔记
router.get("/", async (req: Request, res: Response) => {
  const notes = await prisma.note.findMany({
    where: { userId: req.user!.userId }, // req.user 由认证中间件设置
    orderBy: { updatedAt: "desc" },
  });
  res.json({ success: true, data: notes });
});

// 创建笔记
router.post("/", async (req: Request, res: Response) => {
  const note = await prisma.note.create({
    data: {
      ...req.body,
      userId: req.user!.userId, // 自动关联到当前用户
    },
  });
  res.status(201).json({ success: true, data: note });
});

// 管理员专用路由
router.get("/admin/all", requireRole("admin"), async (req: Request, res: Response) => {
  const allNotes = await prisma.note.findMany({
    include: { user: { select: { name: true, email: true } } },
  });
  res.json({ success: true, data: allNotes });
});

export default router;
```

### Token 刷新策略

```typescript
// 方案：Access Token + Refresh Token 双 Token 机制
// 类似 Java Spring Security OAuth2 的做法

const ACCESS_TOKEN_EXPIRES = "15m";   // Access Token 15 分钟过期
const REFRESH_TOKEN_EXPIRES = "7d";   // Refresh Token 7 天过期

// 登录时返回两个 Token
function generateTokenPair(payload: TokenPayload) {
  const accessToken = jwt.sign(payload, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES,
  });

  const refreshToken = jwt.sign(
    { userId: payload.userId, type: "refresh" },
    JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES }
  );

  return { accessToken, refreshToken };
}

// 刷新 Token 接口
router.post("/refresh", async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    res.status(400).json({ error: "缺少 refreshToken" });
    return;
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as {
      userId: number;
      type: string;
    };

    if (decoded.type !== "refresh") {
      res.status(401).json({ error: "无效的 Token 类型" });
      return;
    }

    // 查找用户并生成新的 Token 对
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      res.status(401).json({ error: "用户不存在" });
      return;
    }

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: "user",
    });

    res.json({ success: true, data: tokens });
  } catch {
    res.status(401).json({ error: "Refresh Token 无效或已过期" });
  }
});
```

---

## 3. 环境变量管理 dotenv

### 安装和使用

```bash
npm install dotenv
```

```typescript
// src/index.ts —— 在应用最顶部导入
import "dotenv/config";
// 或者：
// import dotenv from "dotenv";
// dotenv.config();

// 现在可以通过 process.env 访问 .env 文件中的变量
console.log(process.env.DATABASE_URL);
console.log(process.env.JWT_SECRET);
console.log(process.env.PORT);
```

```bash
# .env —— 本地开发环境变量（不要提交到 Git！）
DATABASE_URL="file:./dev.db"
JWT_SECRET="my-super-secret-key-at-least-32-characters-long"
PORT=3000
BCRYPT_ROUNDS=10
NODE_ENV=development
```

```bash
# .env.example —— 提交到 Git，作为模板
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-me-in-production"
PORT=3000
BCRYPT_ROUNDS=10
NODE_ENV=development
```

### 类型安全的环境变量

```typescript
// src/config.ts
import { z } from "zod";

// 用 zod 校验环境变量 —— 应用启动时立即报错，而非运行时出现莫名错误
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL 不能为空"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET 至少 32 个字符"),
  PORT: z.coerce.number().default(3000),           // 自动将字符串转为数字
  BCRYPT_ROUNDS: z.coerce.number().default(10),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

// 校验并导出配置
function validateEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error("环境变量校验失败:");
    for (const error of result.error.errors) {
      console.error(`  - ${error.path.join(".")}: ${error.message}`);
    }
    process.exit(1);
  }

  return result.data;
}

export const config = validateEnv();

// 使用时有完整的类型提示
// config.PORT     → number
// config.NODE_ENV → "development" | "production" | "test"
```

```typescript
// src/index.ts
import "dotenv/config";
import { config } from "./config.js";

app.listen(config.PORT, () => {
  console.log(`服务器运行在端口 ${config.PORT}`);
  console.log(`环境: ${config.NODE_ENV}`);
});
```

### 对比 Java

在 Java Spring Boot 中，环境变量通过 `application.properties` 或 `application.yml` 管理，使用 `@Value` 或 `@ConfigurationProperties` 注入。

```java
// Java Spring Boot
@Component
@ConfigurationProperties(prefix = "app")
public class AppConfig {
    private String jwtSecret;
    private int bcryptRounds;
    // getters, setters...
}
```

```typescript
// TypeScript 等价写法就是上面的 config.ts
```

---

## 4. 密码哈希 bcrypt

### 基本使用

```typescript
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10; // 迭代次数，越大越安全但越慢

// =============================
// 哈希密码（注册时）
// Java: BCryptPasswordEncoder.encode(rawPassword)
// =============================
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

const hashed = await hashPassword("my-password");
console.log(hashed);
// 输出: $2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

// =============================
// 验证密码（登录时）
// Java: BCryptPasswordEncoder.matches(rawPassword, encodedPassword)
// =============================
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

const isMatch = await verifyPassword("my-password", hashed);
console.log(isMatch); // true

const isWrong = await verifyPassword("wrong-password", hashed);
console.log(isWrong); // false
```

### 安全建议

| 建议 | 说明 |
|------|------|
| Salt Rounds 至少 10 | 低于 10 容易被暴力破解 |
| 永远不要存储明文密码 | 数据库中只存哈希值 |
| 不要自己实现哈希 | 使用成熟的库如 bcrypt |
| 登录失败不要区分原因 | 统一返回"邮箱或密码错误" |

---

## 5. API 文档生成

### swagger-jsdoc + swagger-ui-express

```bash
npm install swagger-jsdoc swagger-ui-express
npm install -D @types/swagger-jsdoc @types/swagger-ui-express
```

```typescript
// src/swagger.ts
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "我的 API",
      version: "1.0.0",
      description: "API 文档",
    },
    servers: [
      { url: "http://localhost:3000", description: "开发服务器" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  // 扫描路由文件中的 JSDoc 注释
  apis: ["./src/routes/*.ts"],
};

const swaggerSpec = swaggerJSDoc(options);

export function setupSwagger(app: Express) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  console.log("API 文档: http://localhost:3000/api-docs");
}
```

```typescript
// src/routes/users.ts —— 在路由上方添加 JSDoc 注释

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: 获取用户列表
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: 成功返回用户列表
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 */
router.get("/", async (req, res) => {
  // ...
});

/**
 * @openapi
 * /api/users:
 *   post:
 *     summary: 创建用户
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUser'
 *     responses:
 *       201:
 *         description: 用户创建成功
 *       400:
 *         description: 请求参数错误
 */
router.post("/", authenticate, async (req, res) => {
  // ...
});
```

```typescript
// src/index.ts
import { createApp } from "./app.js";
import { setupSwagger } from "./swagger.js";

const app = createApp();
setupSwagger(app);

app.listen(3000);
```

### 对比 Java Swagger

Java 中通常使用 `springdoc-openapi` 或 `springfox`，通过注解自动生成文档。Express 的方式稍显手动，但也能达到同样效果。

```java
// Java Spring Boot + springdoc
@Operation(summary = "获取用户列表")
@GetMapping("/api/users")
public Page<User> getUsers(
    @Parameter(description = "页码") @RequestParam(defaultValue = "1") int page,
    @Parameter(description = "每页条数") @RequestParam(defaultValue = "10") int limit
) { ... }
```

---

## 6. 常见安全实践

### helmet —— HTTP 安全头

```bash
npm install helmet
```

```typescript
import express from "express";
import helmet from "helmet";

const app = express();

// helmet 一行代码设置多个安全相关的 HTTP 头
// 类似 Java Spring Security 的 headers() 配置
app.use(helmet());

// helmet 默认设置：
// X-Content-Type-Options: nosniff          —— 防止 MIME 类型嗅探
// X-Frame-Options: SAMEORIGIN              —— 防止点击劫持
// Strict-Transport-Security: ...           —— 强制 HTTPS
// X-XSS-Protection: 0                      —— 禁用旧版 XSS 过滤器
// Content-Security-Policy: ...             —— 内容安全策略
// ...更多

// 自定义配置
app.use(helmet({
  contentSecurityPolicy: false, // API 服务器通常不需要 CSP
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
```

### express-rate-limit —— 请求限流

```bash
npm install express-rate-limit
```

```typescript
import rateLimit from "express-rate-limit";

// =============================
// 全局限流
// 类似 Java Spring 中用 Bucket4j 或 Guava RateLimiter
// =============================
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟窗口
  max: 100,                   // 每个 IP 最多 100 次请求
  message: {
    success: false,
    error: { code: "RATE_LIMITED", message: "请求过于频繁，请稍后再试" },
  },
  standardHeaders: true,      // 返回 RateLimit-* 头
  legacyHeaders: false,
});

app.use(globalLimiter);

// =============================
// 登录接口限流（更严格）
// =============================
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,                     // 15 分钟内最多尝试 5 次
  message: {
    success: false,
    error: { code: "TOO_MANY_ATTEMPTS", message: "登录尝试次数过多" },
  },
});

app.use("/api/auth/login", loginLimiter);

// =============================
// 注册接口限流
// =============================
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,  // 1 小时
  max: 3,                     // 最多注册 3 个账号
  message: {
    success: false,
    error: { code: "REGISTER_LIMITED", message: "注册次数超限" },
  },
});

app.use("/api/auth/register", registerLimiter);
```

### 输入清理

```typescript
// 防止 NoSQL 注入和 XSS
// 由于我们使用 Prisma（参数化查询），SQL 注入已经被防止
// 但仍需注意 XSS

// 方法 1：使用 zod 的 .trim() 和 .transform()
const safeStringSchema = z.string()
  .trim()
  .transform((val) => val.replace(/[<>]/g, "")); // 移除 HTML 标签

// 方法 2：输出时转义
// 对于 API 来说，JSON 响应天然防止 XSS
// 但如果渲染 HTML，需要使用转义库
```

---

## 7. 完整安全配置示例

```typescript
// src/app.ts —— 综合配置
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { errorHandler } from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.js";
import notesRouter from "./routes/notes.js";
import { authenticate } from "./middleware/auth.js";
import { config } from "./config.js";

export function createApp() {
  const app = express();

  // ===== 安全中间件 =====
  app.use(helmet());
  app.use(cors({
    origin: config.NODE_ENV === "production"
      ? ["https://myapp.com"]
      : ["http://localhost:5173"],
    credentials: true,
  }));
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  }));

  // ===== 解析中间件 =====
  app.use(express.json({ limit: "1mb" })); // 限制请求体大小
  app.use(morgan(config.NODE_ENV === "production" ? "combined" : "dev"));

  // ===== 公开路由 =====
  app.use("/api/auth", authRouter);

  // ===== 需要认证的路由 =====
  app.use("/api/notes", authenticate, notesRouter);

  // ===== 健康检查 =====
  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // ===== 404 处理 =====
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: `${req.method} ${req.url} 不存在` },
    });
  });

  // ===== 错误处理 =====
  app.use(errorHandler);

  return app;
}
```

---

## 8. 小结

### 安全检查清单

| 检查项 | 工具/方法 | Java 对标 |
|--------|----------|----------|
| 请求校验 | zod | Bean Validation |
| 密码加密 | bcrypt | BCryptPasswordEncoder |
| JWT 认证 | jsonwebtoken | Spring Security JWT |
| HTTP 安全头 | helmet | Spring Security headers() |
| 请求限流 | express-rate-limit | Bucket4j |
| CORS 配置 | cors | WebMvcConfigurer |
| 环境变量 | dotenv + zod | application.properties |
| SQL 注入防护 | Prisma（参数化查询） | JPA（参数化查询） |
| API 文档 | swagger-jsdoc | springdoc-openapi |

### 核心要点

1. **TypeScript 类型不等于运行时校验**：必须用 zod 等库做运行时校验。
2. **永远不存明文密码**：使用 bcrypt 哈希存储。
3. **JWT 密钥要足够长且保密**：至少 32 个字符，存在环境变量中。
4. **分层防御**：helmet + rate-limit + CORS + 认证 + 权限，每层都不可少。
5. **统一错误格式**：所有 API 响应保持一致的 JSON 结构。

> **接下来**：在后续的项目实践中，你将把这些知识综合运用到三个实战项目中。
