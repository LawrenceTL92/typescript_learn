# 数据持久化

> 面向 Java 工程师的 Node.js 数据库操作指南

---

## 1. JSON 文件存储

最简单的数据持久化方式 —— 直接用 JSON 文件。适合原型开发和极小型项目。

```typescript
import fs from "node:fs/promises";
import path from "node:path";

// 数据文件路径
const DATA_FILE = path.join(process.cwd(), "data", "bookmarks.json");

// 书签类型定义
interface Bookmark {
  id: string;
  title: string;
  url: string;
  createdAt: string;
}

// 读取数据
async function loadBookmarks(): Promise<Bookmark[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Bookmark[];
  } catch {
    return []; // 文件不存在时返回空数组
  }
}

// 保存数据
async function saveBookmarks(bookmarks: Bookmark[]): Promise<void> {
  const dir = path.dirname(DATA_FILE);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(bookmarks, null, 2), "utf-8");
}

// 使用示例
async function addBookmark(title: string, url: string): Promise<Bookmark> {
  const bookmarks = await loadBookmarks();

  const newBookmark: Bookmark = {
    id: crypto.randomUUID(),
    title,
    url,
    createdAt: new Date().toISOString(),
  };

  bookmarks.push(newBookmark);
  await saveBookmarks(bookmarks);
  return newBookmark;
}
```

### JSON 文件存储的局限

| 问题 | 说明 |
|------|------|
| 并发安全 | 多个请求同时读写会丢数据 |
| 性能 | 每次操作都要读取全部数据 |
| 查询能力 | 无索引，只能遍历 |
| 数据完整性 | 无约束、无事务 |

> 结论：JSON 文件只适合开发和学习阶段。正式项目请使用数据库。

---

## 2. SQLite 简介

SQLite 是一个嵌入式关系数据库，**无需安装服务器**，数据存储在单个文件中。对于学习和小型项目是完美选择。

### 与 Java 的对比

| 特性 | Java (MySQL/PostgreSQL) | Node.js (SQLite) |
|------|------------------------|-------------------|
| 安装 | 需要独立安装数据库服务器 | 无需安装，npm 包自带 |
| 连接 | JDBC URL + 驱动 | 直接打开文件 |
| 适用场景 | 生产环境 | 开发/学习/小型项目/嵌入式 |
| 并发 | 支持高并发 | 单写多读 |
| 功能 | 完整 SQL | 大部分 SQL，无存储过程 |

> 注意：SQLite 也可以用于生产环境（如移动应用、小型网站）。很多知名项目都在生产环境使用 SQLite。

---

## 3. better-sqlite3 直接操作

### 安装

```bash
npm install better-sqlite3
npm install -D @types/better-sqlite3
```

### 基本使用

```typescript
import Database from "better-sqlite3";

// 打开数据库（文件不存在会自动创建）
// 类似 Java: DriverManager.getConnection("jdbc:sqlite:mydb.sqlite")
const db = new Database("mydb.sqlite");

// 开启 WAL 模式（提升并发性能）
db.pragma("journal_mode = WAL");

// =============================
// 建表 —— 类似 Java JDBC 的 Statement.execute()
// =============================
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

// =============================
// 插入数据 —— 使用预编译语句（类似 Java PreparedStatement）
// =============================
const insertUser = db.prepare(`
  INSERT INTO users (name, email) VALUES (?, ?)
`);

// 执行插入
const result = insertUser.run("张三", "zhang@example.com");
console.log(`插入成功，ID: ${result.lastInsertRowid}`);

// =============================
// 查询数据
// =============================

// 查询单条 —— 类似 Java ResultSet.next() 取一条
const getUser = db.prepare(`SELECT * FROM users WHERE id = ?`);
const user = getUser.get(1) as { id: number; name: string; email: string } | undefined;
console.log(user); // { id: 1, name: '张三', email: 'zhang@example.com', ... }

// 查询多条 —— 类似 Java ResultSet 遍历所有结果
const getAllUsers = db.prepare(`SELECT * FROM users`);
const users = getAllUsers.all() as { id: number; name: string; email: string }[];
console.log(users);

// 带条件查询
const searchUsers = db.prepare(`SELECT * FROM users WHERE name LIKE ?`);
const results = searchUsers.all("%张%") as { id: number; name: string; email: string }[];

// =============================
// 更新和删除
// =============================
const updateUser = db.prepare(`UPDATE users SET name = ? WHERE id = ?`);
updateUser.run("张三丰", 1);

const deleteUser = db.prepare(`DELETE FROM users WHERE id = ?`);
deleteUser.run(1);
```

### 事务处理

```typescript
// better-sqlite3 的事务 —— 对比 Java 的 Connection.setAutoCommit(false)
const insertMany = db.transaction((users: { name: string; email: string }[]) => {
  const insert = db.prepare(`INSERT INTO users (name, email) VALUES (?, ?)`);
  for (const user of users) {
    insert.run(user.name, user.email);
  }
});

// 调用事务函数 —— 任何一条失败都会自动回滚
try {
  insertMany([
    { name: "李四", email: "li@example.com" },
    { name: "王五", email: "wang@example.com" },
    { name: "赵六", email: "zhao@example.com" },
  ]);
  console.log("批量插入成功");
} catch (err) {
  console.error("事务回滚:", err);
}
```

### 类型安全的封装

```typescript
// 给 better-sqlite3 加上类型安全
interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

// 封装查询函数
function getUserById(id: number): User | undefined {
  const stmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
  return stmt.get(id) as User | undefined;
}

function getAllUsers(): User[] {
  const stmt = db.prepare(`SELECT * FROM users ORDER BY id DESC`);
  return stmt.all() as User[];
}

function createUser(name: string, email: string): User {
  const stmt = db.prepare(`
    INSERT INTO users (name, email) VALUES (?, ?)
    RETURNING *
  `);
  return stmt.get(name, email) as User;
}
```

### 与 Java JDBC 的对比

```java
// Java JDBC 方式
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:mydb.sqlite")) {
    PreparedStatement stmt = conn.prepareStatement("SELECT * FROM users WHERE id = ?");
    stmt.setInt(1, userId);
    ResultSet rs = stmt.executeQuery();
    if (rs.next()) {
        String name = rs.getString("name");
        String email = rs.getString("email");
    }
}
```

```typescript
// better-sqlite3 方式 —— 更简洁
const stmt = db.prepare("SELECT * FROM users WHERE id = ?");
const user = stmt.get(userId) as User | undefined;
```

---

## 4. ORM 选型：Prisma vs Drizzle

在 Java 世界里，JPA/Hibernate 是事实上的 ORM 标准。TypeScript 世界有两个主流 ORM：

| 特性 | Prisma | Drizzle |
|------|--------|---------|
| 理念 | Schema-first（先定义模型） | SQL-first（贴近 SQL） |
| 类型安全 | 基于 schema 生成类型 | 基于 TypeScript 推断 |
| 学习曲线 | 中等（有自己的 Schema 语言） | 平缓（像写 SQL） |
| 查询 API | 自创的链式 API | 类 SQL 的 TypeScript API |
| 迁移 | 内置 `prisma migrate` | 内置 `drizzle-kit` |
| 性能 | 有查询引擎层，略有开销 | 极轻量，接近原生 SQL |
| 生态 | 成熟，文档完善，社区大 | 较新，快速增长中 |
| Java 对标 | 更像 JPA/Hibernate | 更像 MyBatis/jOOQ |

> **推荐**：初学者建议从 Prisma 开始。它的 Schema 定义和 JPA 的 Entity 注解非常相似，Java 工程师上手很快。

---

## 5. Prisma 详解

### 安装

```bash
# 安装 Prisma CLI 和客户端
npm install prisma -D
npm install @prisma/client

# 初始化 Prisma（生成 prisma/ 目录和 .env 文件）
npx prisma init --datasource-provider sqlite
```

初始化后的目录结构：

```
project/
├── prisma/
│   └── schema.prisma    # 数据模型定义文件
├── .env                 # 数据库连接字符串
└── ...
```

### Schema 定义

Prisma 使用自己的 Schema 语言来定义数据模型，类似 JPA 的 `@Entity` 注解。

```prisma
// prisma/schema.prisma

// 数据源配置 —— 类似 Java application.properties 中的 spring.datasource.url
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")  // 从 .env 读取
}

// 客户端生成器
generator client {
  provider = "prisma-client-js"
}

// =============================
// 模型定义 —— 对比 JPA @Entity
// =============================

// Java JPA 写法：
// @Entity
// @Table(name = "users")
// public class User {
//     @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;
//
//     @Column(nullable = false)
//     private String name;
//
//     @Column(nullable = false, unique = true)
//     private String email;
//
//     @OneToMany(mappedBy = "author")
//     private List<Post> posts;
// }

// Prisma 写法：
model User {
  id        Int      @id @default(autoincrement())  // @Id @GeneratedValue
  name      String                                   // @Column(nullable = false)
  email     String   @unique                         // @Column(unique = true)
  password  String
  createdAt DateTime @default(now())                 // @CreatedDate
  updatedAt DateTime @updatedAt                      // @LastModifiedDate

  // 关联关系 —— 类似 @OneToMany
  posts     Post[]
  profile   Profile?

  @@map("users")  // 映射到 users 表，类似 @Table(name = "users")
}

model Profile {
  id     Int    @id @default(autoincrement())
  bio    String?
  avatar String?

  // 一对一关联 —— 类似 @OneToOne
  user   User   @relation(fields: [userId], references: [id])
  userId Int    @unique

  @@map("profiles")
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String?
  published Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // 多对一关联 —— 类似 @ManyToOne
  author    User     @relation(fields: [authorId], references: [id])
  authorId  Int

  // 多对多关联 —— 类似 @ManyToMany
  tags      Tag[]

  @@map("posts")
}

model Tag {
  id    Int    @id @default(autoincrement())
  name  String @unique

  // 多对多的另一端
  posts Post[]

  @@map("tags")
}
```

### Prisma 字段类型对照

| Prisma 类型 | Java 类型 | JPA 注解 | 说明 |
|-------------|-----------|----------|------|
| `Int` | `Integer` / `Long` | `@Column` | 整数 |
| `String` | `String` | `@Column` | 字符串 |
| `Boolean` | `Boolean` | `@Column` | 布尔 |
| `Float` | `Double` | `@Column` | 浮点数 |
| `DateTime` | `LocalDateTime` | `@Column` | 日期时间 |
| `Json` | `Object` | `@Column` | JSON 数据 |
| `@id` | | `@Id` | 主键 |
| `@default(autoincrement())` | | `@GeneratedValue` | 自增 |
| `@unique` | | `@Column(unique=true)` | 唯一约束 |
| `@relation` | | `@ManyToOne` 等 | 关联关系 |
| `?`（可选） | | `@Column(nullable=true)` | 可空字段 |
| `@updatedAt` | | `@LastModifiedDate` | 自动更新时间 |

### 数据库迁移

```bash
# 创建并应用迁移 —— 类似 Java Flyway 的 migrate
npx prisma migrate dev --name init

# 上面的命令会：
# 1. 对比 schema.prisma 与当前数据库的差异
# 2. 生成 SQL 迁移文件（在 prisma/migrations/ 目录下）
# 3. 执行迁移
# 4. 重新生成 Prisma Client

# 查看迁移状态 —— 类似 flyway info
npx prisma migrate status

# 重置数据库（删除所有数据并重新迁移）
npx prisma migrate reset

# 生产环境部署迁移
npx prisma migrate deploy
```

迁移文件结构：

```
prisma/
├── migrations/
│   ├── 20260211_init/
│   │   └── migration.sql    # 自动生成的 SQL
│   └── migration_lock.toml
└── schema.prisma
```

### 对比 Flyway/Liquibase

| 操作 | Flyway (Java) | Prisma |
|------|--------------|--------|
| 创建迁移 | 手动编写 SQL 文件 `V1__init.sql` | `prisma migrate dev --name init` 自动生成 |
| 应用迁移 | `flyway migrate` | `prisma migrate dev` |
| 查看状态 | `flyway info` | `prisma migrate status` |
| 回滚 | `flyway undo`（付费功能） | 修改 schema 后创建新迁移 |
| 数据库交互工具 | 无 | `npx prisma studio`（Web UI） |

### CRUD 操作

```typescript
// src/index.ts
import { PrismaClient } from "@prisma/client";

// 创建 Prisma 客户端 —— 类似 Java 的 EntityManager
const prisma = new PrismaClient();

async function main() {
  // =============================
  // 创建 (Create)
  // =============================

  // Java JPA: userRepository.save(new User("张三", "zhang@example.com"))
  const user = await prisma.user.create({
    data: {
      name: "张三",
      email: "zhang@example.com",
      password: "hashed_password",
    },
  });
  console.log("创建用户:", user);
  // 返回: { id: 1, name: '张三', email: 'zhang@example.com', ... }

  // 创建时包含关联数据（嵌套创建）
  // Java JPA 中需要先创建 User，再创建 Post，设置外键
  const userWithPosts = await prisma.user.create({
    data: {
      name: "李四",
      email: "li@example.com",
      password: "hashed_password",
      posts: {
        create: [
          { title: "第一篇文章", content: "Hello World" },
          { title: "第二篇文章", content: "TypeScript 入门" },
        ],
      },
      profile: {
        create: { bio: "全栈工程师" },
      },
    },
    // 指定返回哪些关联数据 —— 类似 JPA 的 FetchType.EAGER
    include: {
      posts: true,
      profile: true,
    },
  });

  // =============================
  // 查询 (Read)
  // =============================

  // 查询单条 —— 类似 JPA findById()
  const foundUser = await prisma.user.findUnique({
    where: { id: 1 },
  });

  // 按唯一字段查询
  const foundByEmail = await prisma.user.findUnique({
    where: { email: "zhang@example.com" },
  });

  // 查询第一条匹配 —— 类似 JPA findFirst()
  const firstUser = await prisma.user.findFirst({
    where: { name: { contains: "张" } },
  });

  // 查询多条 —— 类似 JPA findAll()
  const allUsers = await prisma.user.findMany();

  // 条件查询 —— 类似 JPA Specification / QueryDSL
  const filteredUsers = await prisma.user.findMany({
    where: {
      AND: [
        { name: { contains: "张" } },
        { email: { endsWith: "@example.com" } },
      ],
    },
    orderBy: { createdAt: "desc" },  // 排序
    skip: 0,                          // 跳过（分页偏移）
    take: 10,                         // 获取条数（分页大小）
  });

  // 查询并包含关联数据 —— 类似 JPA 的 JOIN FETCH
  const userWithRelations = await prisma.user.findUnique({
    where: { id: 1 },
    include: {
      posts: {
        where: { published: true },   // 过滤关联数据
        orderBy: { createdAt: "desc" },
      },
      profile: true,
    },
  });

  // 只选择需要的字段 —— 类似 JPA 的投影查询
  const userNames = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      // 不包含 password
    },
  });

  // 聚合查询
  const userCount = await prisma.user.count();
  const stats = await prisma.user.aggregate({
    _count: true,
    _max: { createdAt: true },
    _min: { createdAt: true },
  });

  // =============================
  // 更新 (Update)
  // =============================

  // 更新单条 —— 类似 JPA save() 更新
  const updatedUser = await prisma.user.update({
    where: { id: 1 },
    data: { name: "张三丰" },
  });

  // 更新或创建（Upsert）—— 类似 JPA 的 saveOrUpdate
  const upsertedUser = await prisma.user.upsert({
    where: { email: "new@example.com" },
    update: { name: "已存在，更新" },
    create: { name: "不存在，创建", email: "new@example.com", password: "hash" },
  });

  // 批量更新
  const batchUpdate = await prisma.post.updateMany({
    where: { authorId: 1 },
    data: { published: true },
  });
  console.log(`更新了 ${batchUpdate.count} 条记录`);

  // =============================
  // 删除 (Delete)
  // =============================

  // 删除单条
  const deletedUser = await prisma.user.delete({
    where: { id: 1 },
  });

  // 批量删除
  const batchDelete = await prisma.post.deleteMany({
    where: { published: false },
  });

  // 级联删除（需要在 schema 中配置 onDelete）
}

main()
  .catch(console.error)
  .finally(async () => {
    // 关闭连接 —— 类似 Java 关闭 EntityManager
    await prisma.$disconnect();
  });
```

### Prisma 查询条件对照

| 操作 | Java JPA/QueryDSL | Prisma |
|------|-------------------|--------|
| 等于 | `user.name.eq("张三")` | `{ name: "张三" }` |
| 包含 | `user.name.contains("张")` | `{ name: { contains: "张" } }` |
| 开头 | `user.name.startsWith("张")` | `{ name: { startsWith: "张" } }` |
| 大于 | `user.age.gt(18)` | `{ age: { gt: 18 } }` |
| IN | `user.id.in(1, 2, 3)` | `{ id: { in: [1, 2, 3] } }` |
| AND | `.and(...)` | `{ AND: [...] }` |
| OR | `.or(...)` | `{ OR: [...] }` |
| NOT | `.not(...)` | `{ NOT: { ... } }` |
| 空值 | `user.name.isNull()` | `{ name: null }` |
| 排序 | `Sort.by("name").ascending()` | `{ orderBy: { name: "asc" } }` |
| 分页 | `PageRequest.of(0, 10)` | `{ skip: 0, take: 10 }` |

### 类型安全的查询 API

Prisma 最大的优势是**根据 schema 自动生成类型**。每次修改 `schema.prisma` 并运行 `npx prisma generate` 后，Prisma Client 会自动更新类型定义。

```typescript
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// 1. 自动推断返回类型
const user = await prisma.user.findUnique({ where: { id: 1 } });
// user 的类型自动推断为 User | null
// IDE 可以自动补全 user.name, user.email 等

// 2. 使用 include 时返回类型自动包含关联
const userWithPosts = await prisma.user.findUnique({
  where: { id: 1 },
  include: { posts: true },
});
// userWithPosts 的类型自动包含 posts: Post[]

// 3. 使用 select 时返回类型只包含选择的字段
const partial = await prisma.user.findUnique({
  where: { id: 1 },
  select: { name: true, email: true },
});
// partial 的类型自动为 { name: string; email: string } | null

// 4. 使用 Prisma 生成的类型
type UserCreateInput = Prisma.UserCreateInput;
// 等价于：{ name: string; email: string; password: string; posts?: ... }

type UserWhereInput = Prisma.UserWhereInput;
// 等价于：{ id?: number; name?: string | StringFilter; ... }

// 5. 复杂查询的类型安全
// 如果写错字段名或类型，编译时就会报错！
const result = await prisma.user.findMany({
  where: {
    // name: 123,  // 编译错误！name 必须是 string
    name: { contains: "张" }, // 正确
  },
});
```

### 在 Express 中使用 Prisma

```typescript
// src/index.ts
import express, { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// 获取所有用户（带分页）
app.get("/api/users", async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: limit,
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count(),
  ]);

  res.json({
    data: users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// 根据 ID 获取用户（包含文章）
app.get("/api/users/:id", async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      posts: { orderBy: { createdAt: "desc" } },
      profile: true,
    },
  });

  if (!user) {
    res.status(404).json({ error: "用户不存在" });
    return;
  }

  res.json(user);
});

// 创建用户
app.post("/api/users", async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.create({
      data: req.body,
    });
    res.status(201).json(user);
  } catch (err) {
    if (err instanceof Error && err.message.includes("Unique constraint")) {
      res.status(409).json({ error: "邮箱已存在" });
      return;
    }
    throw err;
  }
});

// 优雅关闭
process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(3000);
```

---

## 6. 事务处理

### Prisma 事务

```typescript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// =============================
// 方式 1：交互式事务（推荐）
// 类似 Java @Transactional 注解的效果
// =============================
async function transferCredits(fromUserId: number, toUserId: number, amount: number) {
  // prisma.$transaction 内的所有操作在同一个事务中
  // 任何错误都会自动回滚
  const result = await prisma.$transaction(async (tx) => {
    // tx 是事务上下文中的 Prisma Client
    // 类似 Java 中 @Transactional 方法内使用的 EntityManager

    // 扣减来源用户积分
    const from = await tx.user.update({
      where: { id: fromUserId },
      data: { credits: { decrement: amount } },
    });

    // 检查余额是否足够
    if (from.credits < 0) {
      throw new Error("积分不足");  // 抛出异常，事务自动回滚
    }

    // 增加目标用户积分
    const to = await tx.user.update({
      where: { id: toUserId },
      data: { credits: { increment: amount } },
    });

    return { from, to };
  });

  return result;
}

// =============================
// 方式 2：批量操作事务
// 多个独立操作在同一事务中执行
// =============================
async function setupNewUser(name: string, email: string) {
  const [user, defaultList] = await prisma.$transaction([
    prisma.user.create({
      data: { name, email, password: "hashed" },
    }),
    prisma.todoList.create({
      data: {
        title: "默认清单",
        userId: 0, // 注意：批量事务中无法引用前一个操作的结果
      },
    }),
  ]);

  return { user, defaultList };
}
```

### 对比 Java 事务

```java
// Java Spring @Transactional
@Service
public class TransferService {

    @Transactional
    public void transfer(Long fromId, Long toId, int amount) {
        User from = userRepository.findById(fromId).orElseThrow();
        from.setCredits(from.getCredits() - amount);

        if (from.getCredits() < 0) {
            throw new InsufficientCreditsException();  // 自动回滚
        }

        User to = userRepository.findById(toId).orElseThrow();
        to.setCredits(to.getCredits() + amount);

        userRepository.save(from);
        userRepository.save(to);
    }
}
```

```typescript
// Express + Prisma 等价写法
async function transfer(fromId: number, toId: number, amount: number) {
  return prisma.$transaction(async (tx) => {
    const from = await tx.user.update({
      where: { id: fromId },
      data: { credits: { decrement: amount } },
    });

    if (from.credits < 0) {
      throw new Error("积分不足"); // 自动回滚
    }

    await tx.user.update({
      where: { id: toId },
      data: { credits: { increment: amount } },
    });
  });
}
```

---

## 7. Prisma Studio

Prisma 提供了一个内置的数据库管理界面，方便开发时查看和编辑数据。

```bash
# 启动 Prisma Studio —— 在浏览器中打开数据库管理界面
npx prisma studio
# 默认在 http://localhost:5555 打开
```

这类似于 Java 开发中使用的 DBeaver、DataGrip 等数据库客户端工具，但直接集成在 Prisma 工具链中。

---

## 8. 小结

### 数据持久化方案对比

| 方案 | 复杂度 | 类型安全 | 适用场景 | Java 对标 |
|------|--------|---------|---------|----------|
| JSON 文件 | 极低 | 手动 | 原型/学习 | Properties 文件 |
| better-sqlite3 | 低 | 手动类型断言 | 小型项目 | JDBC |
| Prisma | 中 | 自动生成 | 中大型项目 | JPA/Hibernate |
| Drizzle | 中 | TypeScript 推断 | 性能敏感 | MyBatis/jOOQ |

### 推荐学习路径

1. **先用 JSON 文件**理解数据流（项目 13）
2. **然后用 Prisma + SQLite**体验类型安全的 ORM（项目 14、15）
3. **生产环境**可以轻松切换到 PostgreSQL（只需改 `datasource` 配置）

### Prisma 常用命令速查

```bash
# 初始化
npx prisma init --datasource-provider sqlite

# 创建/应用迁移
npx prisma migrate dev --name <迁移名称>

# 重新生成 Client 类型
npx prisma generate

# 打开数据库管理 UI
npx prisma studio

# 重置数据库
npx prisma migrate reset

# 查看迁移状态
npx prisma migrate status

# 直接同步 schema 到数据库（不生成迁移文件，开发用）
npx prisma db push
```

> **下一章**：我们将学习如何为 API 添加输入校验、JWT 认证和安全防护。
