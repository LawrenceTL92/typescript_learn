/**
 * 项目 20：为笔记 API 补充测试 — 骨架
 *
 * 本文件是测试项目的入口说明文件。
 * 实际的测试代码在 src/__tests__/ 目录下。
 *
 * 测试文件结构：
 * - __tests__/utils.test.ts    — 工具函数单元测试
 * - __tests__/auth.test.ts     — 认证中间件单元测试
 * - __tests__/service.test.ts  — 业务逻辑单元测试
 * - __tests__/api.test.ts      — API 集成测试
 *
 * 运行测试：
 *   npm test              — 运行所有测试
 *   npm run test:watch    — 监听模式
 *   npm run test:coverage — 生成覆盖率报告
 *
 * 练习提示：
 *
 * 1. 从 utils.test.ts 开始，为工具函数编写基础单元测试
 *    - 测试 truncate、generateSlug、formatDate 等纯函数
 *    - 测试 zod schema 的校验逻辑
 *
 * 2. 然后编写 auth.test.ts，学习 Mock 技术
 *    - 使用 vi.mock() mock 掉 JWT 模块
 *    - 创建 mock 的 Request/Response 对象
 *    - 测试各种认证场景
 *
 * 3. 编写 service.test.ts，学习 Mock 数据库接口
 *    - 使用 vi.fn() 创建 mock repository
 *    - 测试业务逻辑和权限检查
 *    - 测试错误情况
 *
 * 4. 最后编写 api.test.ts，学习集成测试
 *    - 使用 supertest 测试完整的 HTTP 请求/响应
 *    - 测试注册 -> 登录 -> CRUD 完整流程
 *    - 测试权限隔离（用户只能访问自己的笔记）
 *
 * 完成所有测试后，运行 npm run test:coverage 检查覆盖率是否达到 80%
 */

// 以下是 __tests__/utils.test.ts 的骨架示例，
// 你可以参考这个格式在 __tests__/ 目录下创建完整的测试文件。

/*
// __tests__/utils.test.ts 骨架

import { describe, it, expect } from 'vitest';
import { truncate, generateSlug, formatDate } from '../utils/helpers.js';
import { registerSchema, createNoteSchema } from '../utils/helpers.js';

describe('工具函数', () => {
  describe('truncate', () => {
    it('字符串短于 maxLength 时应原样返回', () => {
      // TODO: 编写测试
    });

    it('字符串超过 maxLength 时应截断并加省略号', () => {
      // TODO: 编写测试
    });
  });

  describe('generateSlug', () => {
    it('应将空格转为连字符', () => {
      // TODO: 编写测试
    });

    // TODO: 更多测试用例...
  });
});

describe('输入校验 Schema', () => {
  describe('registerSchema', () => {
    it('合法输入应通过校验', () => {
      // TODO: 使用 safeParse 测试
    });

    it('邮箱格式错误时应拒绝', () => {
      // TODO: 测试
    });

    // TODO: 更多测试用例...
  });
});
*/

/*
// __tests__/auth.test.ts 骨架

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.js';

// TODO: Mock verifyToken 函数
// vi.mock('../utils/helpers.js', () => ({
//   verifyToken: vi.fn(),
// }));

describe('authMiddleware', () => {
  let mockReq: Partial<AuthenticatedRequest>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    // TODO: 初始化 mock 对象
  });

  it('没有 Authorization header 时应返回 401', () => {
    // TODO: 编写测试
  });

  // TODO: 更多测试用例...
});
*/

/*
// __tests__/service.test.ts 骨架

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NoteService } from '../services/note-service.js';
import type { NoteRepository } from '../services/note-service.js';

describe('NoteService', () => {
  let noteService: NoteService;
  let mockNoteRepo: { [K in keyof NoteRepository]: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    // TODO: 创建 mock repository
    // TODO: 创建 NoteService 实例
  });

  describe('createNote', () => {
    it('应该创建并返回笔记', () => {
      // TODO: 编写测试
    });

    // TODO: 更多测试用例...
  });
});
*/

/*
// __tests__/api.test.ts 骨架

import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

describe('笔记 API 集成测试', () => {
  let app: ReturnType<typeof createApp>['app'];
  let userRepo: ReturnType<typeof createApp>['userRepo'];
  let noteRepo: ReturnType<typeof createApp>['noteRepo'];

  beforeEach(() => {
    // TODO: 创建新的 app 实例（每个测试独立数据）
  });

  describe('POST /api/auth/register', () => {
    it('应该注册新用户并返回 token', async () => {
      // TODO: 使用 supertest 测试
    });

    // TODO: 更多测试用例...
  });
});
*/

export {};
