# 项目 20：为笔记 API 补充测试

> 第七部分 - 工程化与综合实践 | 测试

## 项目目标

为项目 15（带认证的笔记 API）编写完整的测试套件，包括单元测试和集成测试，覆盖率目标 >80%。

**Java 对比**：类似为 Spring Boot 应用编写 JUnit + Mockito 单元测试，以及 MockMvc / RestAssured 集成测试。

## 功能需求

### 单元测试

1. **工具函数测试**
   - 密码哈希和验证
   - JWT 生成和解析
   - 输入校验（zod schema）
   - 辅助工具函数

2. **认证中间件测试**（Mock request/response）
   - 无 token 时返回 401
   - token 格式错误时返回 401
   - token 过期时返回 401
   - token 有效时调用 next()

3. **业务逻辑测试**
   - 用户注册（重复邮箱检查）
   - 用户登录（密码验证）
   - 笔记 CRUD 操作
   - 权限检查（只能操作自己的笔记）

### 集成测试

4. **API 端点测试**（supertest）
   - POST /api/auth/register — 用户注册
   - POST /api/auth/login — 用户登录
   - POST /api/notes — 创建笔记（需认证）
   - GET /api/notes — 获取笔记列表（需认证）
   - GET /api/notes/:id — 获取单个笔记
   - PUT /api/notes/:id — 更新笔记
   - DELETE /api/notes/:id — 删除笔记
   - 完整的注册 -> 登录 -> CRUD 流程

5. **测试数据库**
   - 使用 SQLite 内存模式（`:memory:`）
   - 每个测试前清空数据
   - 不影响开发数据库

### Mock 外部依赖

6. **需要 Mock 的模块**
   - JWT（jsonwebtoken）
   - bcrypt（密码哈希）
   - 数据库操作（单元测试中）

## 技术栈

- **Vitest** — 测试框架
- **supertest** — HTTP 接口测试
- **vi.fn() / vi.mock()** — Mock 工具
- **@vitest/coverage-v8** — 测试覆盖率

## 项目结构

```
20-notes-api-tests/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── src/
│   ├── index.ts              # 骨架：测试结构和提示
│   ├── solution.ts           # 答案：完整测试实现
│   ├── app.ts                # 被测试的 Express 应用（简化版）
│   ├── utils/
│   │   └── helpers.ts        # 被测试的工具函数
│   ├── middleware/
│   │   └── auth.ts           # 被测试的认证中间件
│   ├── services/
│   │   └── note-service.ts   # 被测试的业务逻辑
│   └── __tests__/
│       ├── utils.test.ts     # 工具函数测试
│       ├── auth.test.ts      # 中间件测试
│       ├── service.test.ts   # 业务逻辑测试
│       └── api.test.ts       # 集成测试
```

## 测试覆盖率目标

| 指标 | 目标 |
|------|------|
| Statements | > 80% |
| Branches | > 80% |
| Functions | > 80% |
| Lines | > 80% |

## 提示

1. 单元测试中使用 `vi.mock()` 隔离外部依赖
2. 集成测试中使用真实的 SQLite 内存数据库
3. 每个测试文件的 `beforeEach` 中重置状态
4. 使用 `vi.mocked()` 获得正确的 Mock 类型
5. 异步测试记得 `await` 和使用 `rejects` 断言

## 参考文档

- [Vitest 文档](https://vitest.dev/)
- [supertest](https://github.com/ladjs/supertest)
- [Testing Express with Vitest](https://vitest.dev/guide/)
