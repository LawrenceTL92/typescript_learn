# 项目 13：RESTful 书签 API

> 使用 Express + TypeScript 构建你的第一个 RESTful API

## 学习目标

- 掌握 Express + TypeScript 的基础配置
- 理解 RESTful API 设计规范
- 使用 zod 做请求体校验
- 实现统一的错误响应格式
- 实现分页和过滤功能

## 项目需求

### 数据模型

书签（Bookmark）包含以下字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string (UUID) | 唯一标识 |
| title | string | 标题（必填，1-200 字符） |
| url | string | 链接地址（必填，合法 URL） |
| description | string? | 描述（可选，最多 500 字符） |
| tags | string[] | 标签列表（默认空数组） |
| createdAt | string (ISO) | 创建时间 |
| updatedAt | string (ISO) | 更新时间 |

### API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/bookmarks | 创建书签 |
| GET | /api/bookmarks | 获取书签列表（支持分页、过滤、搜索） |
| GET | /api/bookmarks/:id | 获取单个书签 |
| PUT | /api/bookmarks/:id | 更新书签 |
| DELETE | /api/bookmarks/:id | 删除书签 |

### 查询参数

GET /api/bookmarks 支持以下查询参数：

| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码（默认 1） |
| limit | number | 每页条数（默认 10，最大 100） |
| tag | string | 按标签过滤 |
| q | string | 关键词搜索（搜索 title 和 description） |

### 响应格式

成功响应：

```json
{
  "success": true,
  "data": { ... }
}
```

列表响应（带分页）：

```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

错误响应：

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "书签不存在"
  }
}
```

校验错误响应：

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请求参数校验失败",
    "details": [
      { "field": "url", "message": "请提供合法的 URL" }
    ]
  }
}
```

## 技术栈

- Express + TypeScript
- zod（请求校验）
- 内存存储（Map）
- tsx（开发运行）

## 开始开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 编译
npm run build
```

## 测试接口

```bash
# 创建书签
curl -X POST http://localhost:3000/api/bookmarks \
  -H "Content-Type: application/json" \
  -d '{"title":"TypeScript 官网","url":"https://www.typescriptlang.org","tags":["typescript","docs"]}'

# 获取书签列表
curl http://localhost:3000/api/bookmarks

# 按标签过滤
curl "http://localhost:3000/api/bookmarks?tag=typescript"

# 关键词搜索
curl "http://localhost:3000/api/bookmarks?q=TypeScript"

# 分页
curl "http://localhost:3000/api/bookmarks?page=1&limit=5"

# 获取单个书签
curl http://localhost:3000/api/bookmarks/<id>

# 更新书签
curl -X PUT http://localhost:3000/api/bookmarks/<id> \
  -H "Content-Type: application/json" \
  -d '{"title":"TS 官网（更新）"}'

# 删除书签
curl -X DELETE http://localhost:3000/api/bookmarks/<id>
```

## 实现提示

1. 先创建数据存储层（内存 Map），定义增删改查函数
2. 然后创建路由，使用 zod 校验请求体
3. 实现分页和过滤逻辑
4. 最后添加统一的错误处理中间件

## 骨架代码

`src/index.ts` 提供了项目骨架和 TODO 注释，请补充完成。

## 参考答案

完成后可以参考 `src/solution.ts`。
