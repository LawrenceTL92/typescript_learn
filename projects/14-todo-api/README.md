# 项目 14：待办事项 API（带数据库）

> 使用 Express + Prisma + SQLite 构建带数据持久化的 RESTful API

## 学习目标

- 掌握 Prisma ORM 的基础使用
- 理解数据库迁移（Migration）的概念
- 实现三层数据模型的关联关系
- 使用 zod 做请求校验
- 按状态和优先级过滤数据

## 数据模型

三层关联关系：User -> TodoList -> TodoItem

```
User (用户)
├── TodoList (待办清单)
│   ├── TodoItem (待办项)
│   ├── TodoItem
│   └── TodoItem
├── TodoList
│   ├── TodoItem
│   └── TodoItem
└── ...
```

### User（用户）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (自增) | 主键 |
| name | String | 用户名 |
| email | String (unique) | 邮箱 |
| createdAt | DateTime | 创建时间 |

### TodoList（待办清单）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (自增) | 主键 |
| title | String | 清单标题 |
| description | String? | 描述（可选） |
| userId | Int | 所属用户 ID |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

### TodoItem（待办项）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (自增) | 主键 |
| title | String | 标题 |
| description | String? | 描述（可选） |
| status | String | 状态：pending / in_progress / done |
| priority | String | 优先级：low / medium / high |
| dueDate | DateTime? | 截止日期（可选） |
| listId | Int | 所属清单 ID |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

## API 接口

### 用户

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/users | 创建用户 |
| GET | /api/users | 获取用户列表 |
| GET | /api/users/:id | 获取用户详情（含清单） |

### 待办清单

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/users/:userId/lists | 创建清单 |
| GET | /api/users/:userId/lists | 获取用户的所有清单 |
| GET | /api/lists/:id | 获取清单详情（含待办项） |
| PUT | /api/lists/:id | 更新清单 |
| DELETE | /api/lists/:id | 删除清单（级联删除待办项） |

### 待办项

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/lists/:listId/items | 创建待办项 |
| GET | /api/lists/:listId/items | 获取清单的待办项（支持过滤） |
| GET | /api/items/:id | 获取待办项详情 |
| PUT | /api/items/:id | 更新待办项 |
| PATCH | /api/items/:id/status | 更新待办项状态 |
| DELETE | /api/items/:id | 删除待办项 |

### 查询参数（GET /api/lists/:listId/items）

| 参数 | 类型 | 说明 |
|------|------|------|
| status | string | 按状态过滤：pending / in_progress / done |
| priority | string | 按优先级过滤：low / medium / high |
| page | number | 页码（默认 1） |
| limit | number | 每页条数（默认 20） |

## 技术栈

- Express + TypeScript
- Prisma ORM + SQLite
- zod（请求校验）
- tsx（开发运行）

## 开始开发

```bash
# 1. 安装依赖
npm install

# 2. 生成 Prisma Client
npx prisma generate

# 3. 创建数据库并执行迁移
npx prisma migrate dev --name init

# 4. 启动开发服务器
npm run dev

# 5.（可选）打开 Prisma Studio 查看数据
npx prisma studio
```

## 测试接口

```bash
# 创建用户
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"张三","email":"zhang@example.com"}'

# 为用户创建清单
curl -X POST http://localhost:3000/api/users/1/lists \
  -H "Content-Type: application/json" \
  -d '{"title":"工作任务"}'

# 创建待办项
curl -X POST http://localhost:3000/api/lists/1/items \
  -H "Content-Type: application/json" \
  -d '{"title":"学习 Prisma","priority":"high"}'

# 按状态过滤
curl "http://localhost:3000/api/lists/1/items?status=pending"

# 更新状态
curl -X PATCH http://localhost:3000/api/items/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'
```

## 实现提示

1. 先完成 `prisma/schema.prisma` 中的模型定义
2. 运行 `npx prisma migrate dev --name init` 创建数据库
3. 从用户路由开始，逐步实现清单和待办项路由
4. 注意关联查询的使用（include）
5. 使用 zod 校验所有输入

## 骨架代码

`src/index.ts` 提供了项目骨架和 TODO 注释，请补充完成。

## 参考答案

完成后可以参考 `src/solution.ts`。
