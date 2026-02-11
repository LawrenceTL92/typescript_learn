# 项目 15：带认证的笔记 API

> 使用 Express + Prisma + JWT 构建完整的认证系统和笔记管理 API

## 学习目标

- 实现用户注册和登录（密码加密存储）
- 使用 JWT 进行 API 认证
- 实现认证中间件保护路由
- 确保数据隔离（每个用户只能操作自己的笔记）
- 综合运用 zod 校验、错误处理等最佳实践

## 数据模型

### User（用户）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (自增) | 主键 |
| name | String | 用户名 |
| email | String (unique) | 邮箱 |
| password | String | 密码（bcrypt 哈希） |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

### Note（笔记）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (自增) | 主键 |
| title | String | 标题 |
| content | String | 内容 |
| category | String? | 分类（可选） |
| tags | String | 标签（JSON 字符串，SQLite 无原生 JSON 数组） |
| userId | Int | 所属用户 ID |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

## API 接口

### 认证接口（无需 Token）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录（返回 JWT） |

### 笔记接口（需要 JWT Token）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/notes | 创建笔记 |
| GET | /api/notes | 获取当前用户的笔记列表 |
| GET | /api/notes/:id | 获取笔记详情（只能访问自己的） |
| PUT | /api/notes/:id | 更新笔记（只能更新自己的） |
| DELETE | /api/notes/:id | 删除笔记（只能删除自己的） |

### 用户接口（需要 JWT Token）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/users/me | 获取当前用户信息 |
| PUT | /api/users/me | 更新当前用户信息 |

### 查询参数（GET /api/notes）

| 参数 | 类型 | 说明 |
|------|------|------|
| category | string | 按分类过滤 |
| tag | string | 按标签过滤 |
| q | string | 搜索标题和内容 |
| page | number | 页码（默认 1） |
| limit | number | 每页条数（默认 10） |

### 请求/响应示例

**注册：**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "张三",
  "email": "zhang@example.com",
  "password": "MyPassword123"
}

# 响应 201
{
  "success": true,
  "data": {
    "user": { "id": 1, "name": "张三", "email": "zhang@example.com" },
    "token": "eyJhbGci..."
  }
}
```

**登录：**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "zhang@example.com",
  "password": "MyPassword123"
}

# 响应 200
{
  "success": true,
  "data": {
    "user": { "id": 1, "name": "张三", "email": "zhang@example.com" },
    "token": "eyJhbGci..."
  }
}
```

**创建笔记（需要 Token）：**
```bash
POST /api/notes
Authorization: Bearer eyJhbGci...
Content-Type: application/json

{
  "title": "TypeScript 学习笔记",
  "content": "今天学习了 Express...",
  "category": "技术",
  "tags": ["typescript", "express"]
}

# 响应 201
{
  "success": true,
  "data": {
    "id": 1,
    "title": "TypeScript 学习笔记",
    "content": "今天学习了 Express...",
    "category": "技术",
    "tags": ["typescript", "express"],
    "userId": 1,
    "createdAt": "2026-02-11T10:00:00.000Z",
    "updatedAt": "2026-02-11T10:00:00.000Z"
  }
}
```

## 技术栈

- Express + TypeScript
- Prisma ORM + SQLite
- jsonwebtoken（JWT 认证）
- bcrypt（密码加密）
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
```

## 测试接口

```bash
# 注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"张三","email":"zhang@example.com","password":"MyPassword123"}'

# 登录（保存返回的 token）
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"zhang@example.com","password":"MyPassword123"}' | jq -r '.data.token')

# 创建笔记
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"学习笔记","content":"今天学了JWT","category":"技术","tags":["jwt"]}'

# 获取笔记列表
curl http://localhost:3000/api/notes \
  -H "Authorization: Bearer $TOKEN"

# 获取当前用户信息
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer $TOKEN"

# 不带 Token 访问（应该返回 401）
curl http://localhost:3000/api/notes
```

## 实现提示

1. 先实现注册和登录接口
2. 实现认证中间件（解析和验证 JWT）
3. 在笔记路由上使用认证中间件
4. 确保每个笔记操作都检查 `userId` 匹配
5. SQLite 不支持数组类型，tags 用 JSON 字符串存储，读写时序列化/反序列化

## 安全注意事项

- 密码使用 bcrypt 哈希存储，永远不存明文
- JWT 密钥至少 32 个字符
- 登录失败不区分"用户不存在"和"密码错误"
- 响应中不返回密码字段

## 骨架代码

`src/index.ts` 提供了项目骨架和 TODO 注释，请补充完成。

## 参考答案

完成后可以参考 `src/solution.ts`。
