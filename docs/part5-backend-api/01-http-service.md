# HTTP 服务基础

> 面向 Java 工程师的 Node.js 后端开发入门

---

## 1. Node.js 原生 http 模块

在使用框架之前，先了解 Node.js 底层如何处理 HTTP 请求。这就像 Java 工程师在学 Spring Boot 之前理解 Servlet 一样。

### 最简单的 HTTP 服务器

```typescript
import http from "node:http";

// 创建 HTTP 服务器 —— 类似 Java 的 HttpServlet
const server = http.createServer((req, res) => {
  // req: IncomingMessage —— 类似 Java HttpServletRequest
  // res: ServerResponse  —— 类似 Java HttpServletResponse

  const { method, url, headers } = req;

  // 设置响应头
  res.setHeader("Content-Type", "application/json");

  // 路由分发（纯手工）
  if (method === "GET" && url === "/api/hello") {
    res.statusCode = 200;
    res.end(JSON.stringify({ message: "Hello, World!" }));
  } else if (method === "GET" && url === "/api/time") {
    res.statusCode = 200;
    res.end(JSON.stringify({ time: new Date().toISOString() }));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: "Not Found" }));
  }
});

server.listen(3000, () => {
  console.log("服务器运行在 http://localhost:3000");
});
```

### 手动解析请求体

原生 http 模块需要手动收集请求体数据：

```typescript
import http from "node:http";

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/data") {
    // 请求体是流式的，需要手动拼接 —— 和 Java 的 InputStream 类似
    const chunks: Buffer[] = [];

    req.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });

    req.on("end", () => {
      const body = Buffer.concat(chunks).toString("utf-8");
      const data = JSON.parse(body);

      res.setHeader("Content-Type", "application/json");
      res.statusCode = 201;
      res.end(JSON.stringify({ received: data }));
    });

    req.on("error", (err) => {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: "请求解析失败" }));
    });
  }
});

server.listen(3000);
```

### 与 Java 对比

| 概念 | Java (Servlet) | Node.js (http) |
|------|----------------|----------------|
| 请求对象 | `HttpServletRequest` | `http.IncomingMessage` |
| 响应对象 | `HttpServletResponse` | `http.ServerResponse` |
| 读取请求体 | `request.getReader()` | 监听 `data` 事件拼接 |
| 路由分发 | 在 `web.xml` 或注解中配置 | 手动 `if/else` 判断 |
| 线程模型 | 一个请求一个线程 | 单线程事件循环 |

> **结论**：原生 http 模块太底层了。正如 Java 工程师不会直接用 Servlet 写业务代码一样，Node.js 工程师也会选择框架。Express 就是 Node.js 世界的 "Spring MVC"。

---

## 2. Express 框架简介

### Express vs Spring Boot

| 特性 | Spring Boot | Express |
|------|------------|---------|
| 定位 | 全功能企业级框架 | 轻量 HTTP 框架 |
| 路由 | 注解驱动 `@RequestMapping` | 函数式 `app.get()` |
| 中间件 | Filter / Interceptor | middleware 函数 |
| DI 容器 | Spring IoC 内置 | 无，按需选择 |
| 学习曲线 | 较陡（约定多） | 平缓（API 少） |
| 包大小 | 庞大 | ~2MB |

### 安装和基础配置

```bash
# 创建项目
mkdir my-api && cd my-api
npm init -y

# 安装 Express 和 TypeScript 相关依赖
npm install express
npm install -D typescript @types/express @types/node tsx

# 初始化 tsconfig.json
npx tsc --init
```

推荐的 `tsconfig.json` 配置：

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

推荐的 `package.json` scripts：

```json
{
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

### 最小可运行的 Express 应用

```typescript
// src/index.ts
import express from "express";

const app = express();
const PORT = 3000;

// 解析 JSON 请求体 —— 类似 Spring Boot 自动配置的 Jackson
app.use(express.json());

// 最简单的路由
app.get("/", (req, res) => {
  res.json({ message: "Hello, Express!" });
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
```

运行：

```bash
npx tsx src/index.ts
# 或开发模式（文件变更自动重启）
npx tsx watch src/index.ts
```

---

## 3. 路由定义

### 基础路由

```typescript
import express, { Request, Response } from "express";

const app = express();
app.use(express.json());

// =============================
// Java Spring Boot 对比
// =============================
// @RestController
// @RequestMapping("/api/users")
// public class UserController {
//
//     @GetMapping
//     public List<User> getUsers() { ... }
//
//     @GetMapping("/{id}")
//     public User getUser(@PathVariable Long id) { ... }
//
//     @PostMapping
//     public User createUser(@RequestBody UserDTO dto) { ... }
//
//     @PutMapping("/{id}")
//     public User updateUser(@PathVariable Long id, @RequestBody UserDTO dto) { ... }
//
//     @DeleteMapping("/{id}")
//     public void deleteUser(@PathVariable Long id) { ... }
// }

// =============================
// Express 等价写法
// =============================

// GET /api/users —— 获取用户列表
app.get("/api/users", (req: Request, res: Response) => {
  res.json([{ id: 1, name: "张三" }]);
});

// GET /api/users/:id —— 获取单个用户（:id 是路径参数，类似 Spring 的 {id}）
app.get("/api/users/:id", (req: Request, res: Response) => {
  const { id } = req.params; // 路径参数，类型为 string
  res.json({ id: Number(id), name: "张三" });
});

// POST /api/users —— 创建用户
app.post("/api/users", (req: Request, res: Response) => {
  const body = req.body; // 请求体，类似 @RequestBody
  res.status(201).json({ id: 1, ...body });
});

// PUT /api/users/:id —— 更新用户
app.put("/api/users/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const body = req.body;
  res.json({ id: Number(id), ...body });
});

// DELETE /api/users/:id —— 删除用户
app.delete("/api/users/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  res.status(204).send();
});
```

### 路由分组（Router）

当路由变多时，Express 用 Router 来组织路由，类似 Spring 中按 Controller 分文件。

```typescript
// src/routes/users.ts
import { Router, Request, Response } from "express";

const router = Router();

// 这里的路径是相对于挂载路径的
// 挂载到 /api/users 后，"/" 就是 GET /api/users
router.get("/", (req: Request, res: Response) => {
  res.json([{ id: 1, name: "张三" }]);
});

router.get("/:id", (req: Request, res: Response) => {
  res.json({ id: req.params.id });
});

router.post("/", (req: Request, res: Response) => {
  res.status(201).json(req.body);
});

export default router;
```

```typescript
// src/index.ts
import express from "express";
import usersRouter from "./routes/users.js";
import booksRouter from "./routes/books.js";

const app = express();
app.use(express.json());

// 挂载路由 —— 类似 Spring 的 @RequestMapping("/api/users") 前缀
app.use("/api/users", usersRouter);
app.use("/api/books", booksRouter);

app.listen(3000);
```

### 查询参数

```typescript
// GET /api/users?page=1&limit=10&name=张
// 对比 Spring: @RequestParam("page") int page
app.get("/api/users", (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;   // 查询参数都是 string | undefined
  const limit = Number(req.query.limit) || 10;
  const name = req.query.name as string | undefined;

  console.log(`分页: page=${page}, limit=${limit}, name=${name}`);
  res.json({ page, limit, name });
});
```

---

## 4. 中间件概念

中间件是 Express 最核心的概念。**每个中间件就是一个函数**，它可以访问请求对象、响应对象，以及调用 `next()` 传递给下一个中间件。

### 与 Java 的对比

| 概念 | Java Spring | Express |
|------|------------|---------|
| 前置处理 | Filter / HandlerInterceptor | 中间件 `(req, res, next)` |
| 后置处理 | HandlerInterceptor `afterCompletion` | 中间件中在 `next()` 之后执行 |
| 异常处理 | `@ExceptionHandler` | 错误中间件 `(err, req, res, next)` |
| 执行顺序 | Filter Chain | 注册顺序（先注册先执行） |

### 中间件类型

```typescript
import express, { Request, Response, NextFunction } from "express";

const app = express();

// =============================
// 1. 应用级中间件（对所有请求生效）
// 类似 Java Filter，在 web.xml 或 @WebFilter 配置
// =============================
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next(); // 必须调用 next()，否则请求会挂起
});

// =============================
// 2. 内置中间件
// =============================
app.use(express.json());       // 解析 JSON 请求体，类似 Jackson
app.use(express.urlencoded({ extended: true })); // 解析表单数据

// =============================
// 3. 路由级中间件（只对特定路由生效）
// 类似 Spring Interceptor 的 pathPatterns 配置
// =============================
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization;
  if (!token) {
    res.status(401).json({ error: "未认证" });
    return;
  }
  // 校验 token...
  next();
}

// 只在 /api/protected 路由上使用认证中间件
app.get("/api/protected", requireAuth, (req: Request, res: Response) => {
  res.json({ message: "你已通过认证" });
});

// 对一组路由使用中间件
app.use("/api/admin", requireAuth); // /api/admin 下所有路由都需要认证

// =============================
// 4. 错误处理中间件（四个参数）
// 类似 Spring @ExceptionHandler
// =============================
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("错误:", err.message);
  res.status(500).json({ error: "服务器内部错误" });
});
```

### 中间件执行流程

```
请求到达
  │
  ▼
[中间件 1: 日志] ──next()──▶ [中间件 2: JSON 解析] ──next()──▶ [路由处理] ── 响应
  │                            │                                 │
  │                            │                                 │(出错时)
  │                            │                                 ▼
  │                            │                          [错误中间件]
  │                            │                                 │
  ▼                            ▼                                 ▼
                                                              响应客户端
```

### 常用的自定义中间件

```typescript
// 请求耗时统计
function timing(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  // 监听响应结束事件
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} - ${res.statusCode} [${duration}ms]`);
  });

  next();
}

// 请求 ID（方便日志追踪，类似 Spring MDC）
function requestId(req: Request, res: Response, next: NextFunction) {
  const id = req.headers["x-request-id"] as string || crypto.randomUUID();
  res.setHeader("X-Request-Id", id);
  // 将 requestId 附加到 req 上，后续中间件可以使用
  (req as any).requestId = id;
  next();
}

app.use(timing);
app.use(requestId);
```

---

## 5. Express + TypeScript 类型配置

### @types/express 类型定义

`@types/express` 提供了完整的类型定义，但默认的 `Request` 类型比较宽松。通过泛型参数可以让路由处理更加类型安全。

```typescript
import { Request, Response } from "express";

// Request 泛型参数：Request<Params, ResBody, ReqBody, Query>
// 对比 Java: 通过 @PathVariable、@RequestBody、@RequestParam 获得类型安全

// 定义各部分的类型
interface UserParams {
  id: string;
}

interface CreateUserBody {
  name: string;
  email: string;
  age: number;
}

interface UserQuery {
  page?: string;
  limit?: string;
  sort?: "name" | "age";
}

interface UserResponse {
  id: number;
  name: string;
  email: string;
  age: number;
}

// 类型安全的路由处理
app.get(
  "/api/users/:id",
  (req: Request<UserParams>, res: Response<UserResponse>) => {
    const id = Number(req.params.id); // params.id 是 string 类型
    res.json({ id, name: "张三", email: "zhang@example.com", age: 25 });
  }
);

app.post(
  "/api/users",
  (req: Request<{}, UserResponse, CreateUserBody>, res: Response<UserResponse>) => {
    const { name, email, age } = req.body; // body 有完整类型提示
    res.status(201).json({ id: 1, name, email, age });
  }
);

app.get(
  "/api/users",
  (req: Request<{}, UserResponse[], {}, UserQuery>, res: Response<UserResponse[]>) => {
    const { page, limit, sort } = req.query; // query 有类型提示
    res.json([]);
  }
);
```

### 扩展 Request 类型

在认证场景中，经常需要在 `req` 上附加用户信息。TypeScript 通过声明合并来实现：

```typescript
// src/types/express.d.ts
// 扩展 Express 的 Request 接口 —— 类似 Java 在 HttpServletRequest 上设置 attribute
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        role: "admin" | "user";
      };
      requestId?: string;
    }
  }
}

export {};
```

使用扩展后的类型：

```typescript
// src/middleware/auth.ts
import { Request, Response, NextFunction } from "express";

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  // 解析 token，获取用户信息...
  req.user = { id: 1, email: "zhang@example.com", role: "admin" };
  // 现在 req.user 有完整的类型提示！
  next();
}

// src/routes/profile.ts
app.get("/api/profile", authMiddleware, (req: Request, res: Response) => {
  // req.user 有类型提示，IDE 自动补全
  if (req.user) {
    res.json({ email: req.user.email, role: req.user.role });
  }
});
```

### 类型安全的路由处理器工厂

封装一个通用的路由处理器类型，减少重复代码：

```typescript
// src/types/handler.ts
import { Request, Response, NextFunction } from "express";

// 定义异步路由处理器类型
type AsyncHandler<
  Params = {},
  ResBody = any,
  ReqBody = {},
  Query = {}
> = (
  req: Request<Params, ResBody, ReqBody, Query>,
  res: Response<ResBody>,
  next: NextFunction
) => Promise<void>;

// 包装异步处理器，自动捕获异常
// 类似 Spring 中 @ExceptionHandler 自动捕获 Controller 异常
function asyncHandler<P = {}, ResB = any, ReqB = {}, Q = {}>(
  handler: AsyncHandler<P, ResB, ReqB, Q>
) {
  return (req: Request<P, ResB, ReqB, Q>, res: Response<ResB>, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

// 使用示例
app.get(
  "/api/users/:id",
  asyncHandler<UserParams, UserResponse>(async (req, res) => {
    const id = Number(req.params.id);
    // 即使这里抛出异常，也会被 asyncHandler 捕获并传递给错误中间件
    const user = await findUserById(id);
    if (!user) {
      throw new NotFoundError("用户不存在");
    }
    res.json(user);
  })
);
```

---

## 6. 错误处理中间件

### 自定义错误类

```typescript
// src/errors.ts
// 类似 Java 中继承 RuntimeException 创建自定义异常

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "资源不存在") {
    super(404, message, "NOT_FOUND");
  }
}

export class BadRequestError extends AppError {
  constructor(message = "请求参数错误") {
    super(400, message, "BAD_REQUEST");
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "未授权") {
    super(401, message, "UNAUTHORIZED");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "无权限") {
    super(403, message, "FORBIDDEN");
  }
}
```

### 全局错误处理中间件

```typescript
// src/middleware/errorHandler.ts
import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors.js";

// 统一错误响应格式
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// 错误处理中间件必须有 4 个参数
// 类似 Spring @ControllerAdvice + @ExceptionHandler
export function errorHandler(
  err: Error,
  req: Request,
  res: Response<ErrorResponse>,
  next: NextFunction
) {
  console.error(`[Error] ${req.method} ${req.url}:`, err);

  // 已知的业务错误
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code || "ERROR",
        message: err.message,
      },
    });
    return;
  }

  // JSON 解析错误
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "请求体不是有效的 JSON",
      },
    });
    return;
  }

  // 未知错误 —— 不暴露内部信息
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "服务器内部错误",
    },
  });
}
```

```typescript
// src/index.ts —— 完整示例
import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { NotFoundError } from "./errors.js";

const app = express();
app.use(express.json());

// 路由
app.get("/api/users/:id", async (req, res, next) => {
  try {
    const user = await findUser(Number(req.params.id));
    if (!user) {
      throw new NotFoundError("用户不存在");
    }
    res.json(user);
  } catch (err) {
    next(err); // 将错误传递给错误处理中间件
  }
});

// 404 处理 —— 放在所有路由之后
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: `路由 ${req.method} ${req.url} 不存在` },
  });
});

// 错误处理中间件 —— 必须放在最后
app.use(errorHandler);

app.listen(3000);
```

### 对比 Spring Boot 的错误处理

```java
// Java Spring Boot 方式
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(404).body(new ErrorResponse("NOT_FOUND", ex.getMessage()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneral(Exception ex) {
        return ResponseEntity.status(500).body(new ErrorResponse("ERROR", "Internal Server Error"));
    }
}
```

```typescript
// Express 等价写法 —— 就是上面的 errorHandler 中间件
// 关键区别：
// 1. Spring 用注解 + 异常类型匹配，Express 用 if/instanceof 判断
// 2. Spring 自动捕获 Controller 异常，Express 需要手动 next(err) 或用 asyncHandler
// 3. Spring 可以直接抛异常，Express async 路由需要 try/catch
```

---

## 7. CORS 配置

跨域资源共享（CORS）在前后端分离开发中必不可少。

### 使用 cors 中间件

```bash
npm install cors
npm install -D @types/cors
```

```typescript
import express from "express";
import cors from "cors";

const app = express();

// =============================
// 方式 1：允许所有跨域请求（开发环境）
// =============================
app.use(cors());

// =============================
// 方式 2：精细配置（生产环境推荐）
// =============================
app.use(cors({
  origin: ["http://localhost:5173", "https://myapp.com"], // 允许的源
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],     // 允许的方法
  allowedHeaders: ["Content-Type", "Authorization"],       // 允许的请求头
  credentials: true,                                       // 允许携带 Cookie
  maxAge: 86400,                                           // 预检请求缓存时间（秒）
}));

// =============================
// 方式 3：动态配置
// =============================
const allowedOrigins = ["http://localhost:5173", "https://myapp.com"];

app.use(cors({
  origin: (origin, callback) => {
    // 允许无 origin 的请求（如 Postman、curl）
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS 不允许的源"));
    }
  },
}));
```

### 对比 Spring Boot CORS 配置

```java
// Java Spring Boot
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowCredentials(true);
    }
}
```

---

## 8. 请求日志 morgan

### 安装和使用

```bash
npm install morgan
npm install -D @types/morgan
```

```typescript
import express from "express";
import morgan from "morgan";

const app = express();

// =============================
// 预定义格式
// =============================

// dev 格式：带颜色，适合开发环境
// 输出示例：GET /api/users 200 12.345 ms - 512
app.use(morgan("dev"));

// combined 格式：Apache 标准日志格式，适合生产环境
// 输出示例：::1 - - [11/Feb/2026:10:00:00 +0000] "GET /api/users HTTP/1.1" 200 512
app.use(morgan("combined"));

// tiny 格式：极简
// 输出示例：GET /api/users 200 512 - 12.345 ms
app.use(morgan("tiny"));

// =============================
// 自定义格式
// =============================
morgan.token("request-id", (req) => (req as any).requestId || "-");

app.use(morgan(":request-id :method :url :status :response-time ms"));

// =============================
// 写入文件
// =============================
import fs from "node:fs";
import path from "node:path";

const accessLogStream = fs.createWriteStream(
  path.join(process.cwd(), "access.log"),
  { flags: "a" } // append 模式
);

app.use(morgan("combined", { stream: accessLogStream }));
```

### 对比 Java

在 Spring Boot 中，请求日志通常通过配置 `logging.level` 或自定义 Filter 实现。morgan 的角色类似 Spring 的 `CommonsRequestLoggingFilter`。

---

## 9. 完整示例：项目结构

一个规范的 Express + TypeScript 项目结构：

```
my-api/
├── src/
│   ├── index.ts              # 应用入口
│   ├── app.ts                # Express 应用配置
│   ├── routes/               # 路由层（类似 Spring Controller）
│   │   ├── users.ts
│   │   └── books.ts
│   ├── middleware/            # 中间件（类似 Spring Filter）
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   └── validate.ts
│   ├── services/             # 业务逻辑层（类似 Spring Service）
│   │   ├── userService.ts
│   │   └── bookService.ts
│   ├── types/                # 类型定义
│   │   ├── express.d.ts
│   │   └── index.ts
│   └── errors.ts             # 自定义错误
├── package.json
├── tsconfig.json
└── .env
```

### 完整应用示例

```typescript
// src/app.ts
import express from "express";
import cors from "cors";
import morgan from "morgan";
import usersRouter from "./routes/users.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  // =============================
  // 中间件配置（顺序很重要！）
  // =============================

  // 1. 请求日志
  app.use(morgan("dev"));

  // 2. CORS
  app.use(cors());

  // 3. 请求体解析
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // =============================
  // 路由注册
  // =============================
  app.use("/api/users", usersRouter);

  // 健康检查端点
  app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // =============================
  // 404 处理
  // =============================
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: `路由 ${req.method} ${req.url} 不存在` },
    });
  });

  // =============================
  // 错误处理中间件（必须放在最后）
  // =============================
  app.use(errorHandler);

  return app;
}
```

```typescript
// src/index.ts
import { createApp } from "./app.js";

const app = createApp();
const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📝 环境: ${process.env.NODE_ENV || "development"}`);
});
```

---

## 10. 小结

| Express 概念 | Java Spring Boot 对应 | 说明 |
|-------------|----------------------|------|
| `app.use()` | `@Bean FilterRegistrationBean` | 注册全局中间件 |
| `Router` | `@RestController` | 路由分组 |
| `app.get()` / `app.post()` | `@GetMapping` / `@PostMapping` | 路由定义 |
| `req.params` | `@PathVariable` | 路径参数 |
| `req.query` | `@RequestParam` | 查询参数 |
| `req.body` | `@RequestBody` | 请求体 |
| `res.json()` | `ResponseEntity.ok()` | JSON 响应 |
| `res.status(201)` | `ResponseEntity.status(201)` | 设置状态码 |
| 中间件函数 | Filter / Interceptor | 请求预处理 |
| 错误中间件 | `@ExceptionHandler` | 异常处理 |
| `cors()` | `WebMvcConfigurer.addCorsMappings` | 跨域配置 |
| `morgan()` | `CommonsRequestLoggingFilter` | 请求日志 |

### 关键区别总结

1. **Spring 是约定大于配置**，Express 是手动组装。Spring Boot 开箱即用，Express 需要自己安装中间件。
2. **Spring 用注解声明式编程**，Express 用函数式编程。路由、参数绑定等在 Spring 中用注解，在 Express 中用函数调用。
3. **Spring 有 DI 容器**，Express 没有。如果需要依赖注入，可以考虑 NestJS（它就是 "Node.js 版的 Spring"）。
4. **Spring 是多线程模型**，Express 是单线程事件循环。Express 天然适合 I/O 密集型场景，但 CPU 密集型任务需要额外处理。

> **下一章**：我们将学习如何把数据持久化到数据库，使用 Prisma ORM 来获得类似 JPA 的开发体验。
