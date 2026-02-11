/**
 * 项目 20：为笔记 API 补充测试 — 完整答案
 *
 * 本文件包含所有测试的完整实现代码。
 * 实际使用时，这些代码应该分别放在 __tests__/ 目录下的各个测试文件中。
 *
 * 测试文件说明：
 * - __tests__/utils.test.ts    — 工具函数单元测试
 * - __tests__/auth.test.ts     — 认证中间件单元测试
 * - __tests__/service.test.ts  — 业务逻辑单元测试
 * - __tests__/api.test.ts      — API 集成测试
 */

// ============================================================
// 以下代码对应 __tests__/utils.test.ts
// ============================================================

/*
import { describe, it, expect } from 'vitest';
import {
  truncate,
  generateSlug,
  formatDate,
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  registerSchema,
  loginSchema,
  createNoteSchema,
  updateNoteSchema,
} from '../utils/helpers.js';

describe('工具函数', () => {
  // ----- truncate -----
  describe('truncate', () => {
    it('字符串短于 maxLength 时应原样返回', () => {
      expect(truncate('hello', 10)).toBe('hello');
    });

    it('字符串等于 maxLength 时应原样返回', () => {
      expect(truncate('hello', 5)).toBe('hello');
    });

    it('字符串超过 maxLength 时应截断并加省略号', () => {
      expect(truncate('hello world', 5)).toBe('hello...');
    });

    it('应处理空字符串', () => {
      expect(truncate('', 5)).toBe('');
    });
  });

  // ----- generateSlug -----
  describe('generateSlug', () => {
    it('应将空格转为连字符', () => {
      expect(generateSlug('Hello World')).toBe('hello-world');
    });

    it('应移除特殊字符', () => {
      expect(generateSlug('Hello, World! 2024')).toBe('hello-world-2024');
    });

    it('应合并多个连字符', () => {
      expect(generateSlug('hello   world---test')).toBe('hello-world-test');
    });

    it('应移除首尾连字符', () => {
      expect(generateSlug('  -hello- ')).toBe('hello');
    });

    it('应处理空字符串', () => {
      expect(generateSlug('')).toBe('');
    });

    it('应转为小写', () => {
      expect(generateSlug('HELLO')).toBe('hello');
    });
  });

  // ----- formatDate -----
  describe('formatDate', () => {
    it('应返回 ISO 格式字符串', () => {
      const date = new Date('2025-01-15T10:30:00Z');
      const result = formatDate(date);
      expect(result).toBe('2025-01-15T10:30:00.000Z');
    });
  });

  // ----- 密码工具 -----
  describe('密码哈希', () => {
    it('hashPassword 应返回哈希字符串', async () => {
      const hash = await hashPassword('mypassword');
      expect(hash).toBeDefined();
      expect(hash).not.toBe('mypassword');
      expect(hash.length).toBeGreaterThan(0);
    });

    it('verifyPassword 对正确密码应返回 true', async () => {
      const hash = await hashPassword('mypassword');
      const isValid = await verifyPassword('mypassword', hash);
      expect(isValid).toBe(true);
    });

    it('verifyPassword 对错误密码应返回 false', async () => {
      const hash = await hashPassword('mypassword');
      const isValid = await verifyPassword('wrongpassword', hash);
      expect(isValid).toBe(false);
    });
  });

  // ----- JWT 工具 -----
  describe('JWT', () => {
    it('generateToken 应返回字符串 token', () => {
      const token = generateToken({ userId: 1, email: 'test@test.com' });
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT 有 3 段
    });

    it('verifyToken 应能解析有效 token', () => {
      const payload = { userId: 1, email: 'test@test.com' };
      const token = generateToken(payload);
      const decoded = verifyToken(token);
      expect(decoded.userId).toBe(1);
      expect(decoded.email).toBe('test@test.com');
    });

    it('verifyToken 对无效 token 应抛出异常', () => {
      expect(() => verifyToken('invalid-token')).toThrow();
    });
  });
});

// ----- Schema 校验 -----
describe('输入校验 Schema', () => {
  describe('registerSchema', () => {
    it('合法输入应通过校验', () => {
      const result = registerSchema.safeParse({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123456',
      });
      expect(result.success).toBe(true);
    });

    it('名字为空时应拒绝', () => {
      const result = registerSchema.safeParse({
        name: '',
        email: 'alice@test.com',
        password: '123456',
      });
      expect(result.success).toBe(false);
    });

    it('邮箱格式错误时应拒绝', () => {
      const result = registerSchema.safeParse({
        name: 'Alice',
        email: 'not-an-email',
        password: '123456',
      });
      expect(result.success).toBe(false);
    });

    it('密码太短时应拒绝', () => {
      const result = registerSchema.safeParse({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('合法输入应通过校验', () => {
      const result = loginSchema.safeParse({
        email: 'alice@test.com',
        password: '123456',
      });
      expect(result.success).toBe(true);
    });

    it('密码为空时应拒绝', () => {
      const result = loginSchema.safeParse({
        email: 'alice@test.com',
        password: '',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('createNoteSchema', () => {
    it('合法输入应通过校验', () => {
      const result = createNoteSchema.safeParse({
        title: '测试标题',
        content: '测试内容',
      });
      expect(result.success).toBe(true);
    });

    it('标题为空时应拒绝', () => {
      const result = createNoteSchema.safeParse({
        title: '',
        content: '测试内容',
      });
      expect(result.success).toBe(false);
    });

    it('标题超过200字时应拒绝', () => {
      const result = createNoteSchema.safeParse({
        title: 'a'.repeat(201),
        content: '测试内容',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('updateNoteSchema', () => {
    it('部分更新应通过校验', () => {
      const result = updateNoteSchema.safeParse({ title: '新标题' });
      expect(result.success).toBe(true);
    });

    it('空对象应通过校验（不更新任何字段）', () => {
      const result = updateNoteSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });
});
*/

// ============================================================
// 以下代码对应 __tests__/auth.test.ts
// ============================================================

/*
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.js';

// Mock 整个 helpers 模块（隔离 JWT 依赖）
vi.mock('../utils/helpers.js', () => ({
  verifyToken: vi.fn(),
}));

// 导入被 mock 的函数
import { verifyToken } from '../utils/helpers.js';
// 导入被测试的中间件
import { authMiddleware } from '../middleware/auth.js';

describe('authMiddleware', () => {
  let mockReq: Partial<AuthenticatedRequest>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();

    mockReq = {
      headers: {},
    };

    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };

    mockNext = vi.fn();
  });

  it('没有 Authorization header 时应返回 401', () => {
    mockReq.headers = {};

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ error: '未提供认证信息' });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('Authorization 不是 Bearer 格式时应返回 401', () => {
    mockReq.headers = { authorization: 'Basic abc123' };

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: '认证格式错误，需要 Bearer token',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('Bearer 后面没有 token 时应返回 401', () => {
    mockReq.headers = { authorization: 'Bearer ' };

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('token 有效时应调用 next() 并设置 req.user', () => {
    const mockPayload = { userId: 1, email: 'test@test.com' };
    mockReq.headers = { authorization: 'Bearer valid-token' };
    vi.mocked(verifyToken).mockReturnValue(mockPayload);

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(verifyToken).toHaveBeenCalledWith('valid-token');
    expect(mockReq.user).toEqual(mockPayload);
    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('token 无效时应返回 401', () => {
    mockReq.headers = { authorization: 'Bearer invalid-token' };
    vi.mocked(verifyToken).mockImplementation(() => {
      throw new Error('jwt malformed');
    });

    authMiddleware(
      mockReq as AuthenticatedRequest,
      mockRes as Response,
      mockNext,
    );

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Token 无效或已过期' });
    expect(mockNext).not.toHaveBeenCalled();
  });
});
*/

// ============================================================
// 以下代码对应 __tests__/service.test.ts
// ============================================================

/*
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  NoteService,
  NotFoundError,
  ForbiddenError,
  ValidationError,
} from '../services/note-service.js';
import type { NoteRepository, Note } from '../services/note-service.js';

describe('NoteService', () => {
  let noteService: NoteService;
  let mockNoteRepo: { [K in keyof NoteRepository]: ReturnType<typeof vi.fn> };

  const sampleNote: Note = {
    id: 1,
    title: '测试笔记',
    content: '测试内容',
    userId: 1,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  };

  beforeEach(() => {
    // 创建 mock repository（类似 Mockito 的 @Mock）
    mockNoteRepo = {
      findByUserId: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    // 注入 mock（类似 @InjectMocks）
    noteService = new NoteService(mockNoteRepo);
  });

  // ----- getUserNotes -----
  describe('getUserNotes', () => {
    it('应返回用户的所有笔记', () => {
      const notes = [sampleNote, { ...sampleNote, id: 2, title: '笔记2' }];
      mockNoteRepo.findByUserId.mockReturnValue(notes);

      const result = noteService.getUserNotes(1);

      expect(result).toEqual(notes);
      expect(mockNoteRepo.findByUserId).toHaveBeenCalledWith(1);
    });

    it('用户没有笔记时应返回空数组', () => {
      mockNoteRepo.findByUserId.mockReturnValue([]);

      const result = noteService.getUserNotes(1);

      expect(result).toEqual([]);
    });
  });

  // ----- getNoteById -----
  describe('getNoteById', () => {
    it('应返回指定笔记', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote);

      const result = noteService.getNoteById(1, 1);

      expect(result).toEqual(sampleNote);
    });

    it('笔记不存在时应抛出 NotFoundError', () => {
      mockNoteRepo.findById.mockReturnValue(undefined);

      expect(() => noteService.getNoteById(999, 1)).toThrow(NotFoundError);
      expect(() => noteService.getNoteById(999, 1)).toThrow('笔记 999 不存在');
    });

    it('访问他人笔记时应抛出 ForbiddenError', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote); // userId = 1

      expect(() => noteService.getNoteById(1, 2)).toThrow(ForbiddenError);
      expect(() => noteService.getNoteById(1, 2)).toThrow('无权访问此笔记');
    });
  });

  // ----- createNote -----
  describe('createNote', () => {
    it('应创建并返回笔记', () => {
      mockNoteRepo.create.mockReturnValue({ ...sampleNote, id: 1 });

      const result = noteService.createNote(
        { title: '测试笔记', content: '测试内容' },
        1,
      );

      expect(result.id).toBe(1);
      expect(result.title).toBe('测试笔记');
      expect(mockNoteRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: '测试笔记',
          content: '测试内容',
          userId: 1,
        }),
      );
    });

    it('标题为空白时应抛出 ValidationError', () => {
      expect(() =>
        noteService.createNote({ title: '   ', content: '内容' }, 1),
      ).toThrow(ValidationError);
    });

    it('内容为空白时应抛出 ValidationError', () => {
      expect(() =>
        noteService.createNote({ title: '标题', content: '   ' }, 1),
      ).toThrow(ValidationError);
    });

    it('应去除标题和内容的首尾空格', () => {
      mockNoteRepo.create.mockImplementation((data) => ({
        ...data,
        id: 1,
      }));

      const result = noteService.createNote(
        { title: '  测试标题  ', content: '  测试内容  ' },
        1,
      );

      expect(result.title).toBe('测试标题');
      expect(result.content).toBe('测试内容');
    });
  });

  // ----- updateNote -----
  describe('updateNote', () => {
    it('应更新并返回笔记', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote);
      mockNoteRepo.update.mockReturnValue({
        ...sampleNote,
        title: '新标题',
      });

      const result = noteService.updateNote(1, { title: '新标题' }, 1);

      expect(result.title).toBe('新标题');
      expect(mockNoteRepo.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ title: '新标题' }),
      );
    });

    it('笔记不存在时应抛出 NotFoundError', () => {
      mockNoteRepo.findById.mockReturnValue(undefined);

      expect(() =>
        noteService.updateNote(999, { title: '新标题' }, 1),
      ).toThrow(NotFoundError);
    });

    it('修改他人笔记时应抛出 ForbiddenError', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote); // userId = 1

      expect(() =>
        noteService.updateNote(1, { title: '新标题' }, 2),
      ).toThrow(ForbiddenError);
    });

    it('更新标题为空白时应抛出 ValidationError', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote);

      expect(() =>
        noteService.updateNote(1, { title: '   ' }, 1),
      ).toThrow(ValidationError);
    });
  });

  // ----- deleteNote -----
  describe('deleteNote', () => {
    it('应删除笔记', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote);
      mockNoteRepo.delete.mockReturnValue(true);

      noteService.deleteNote(1, 1);

      expect(mockNoteRepo.delete).toHaveBeenCalledWith(1);
    });

    it('笔记不存在时应抛出 NotFoundError', () => {
      mockNoteRepo.findById.mockReturnValue(undefined);

      expect(() => noteService.deleteNote(999, 1)).toThrow(NotFoundError);
    });

    it('删除他人笔记时应抛出 ForbiddenError', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote); // userId = 1

      expect(() => noteService.deleteNote(1, 2)).toThrow(ForbiddenError);
    });
  });
});
*/

// ============================================================
// 以下代码对应 __tests__/api.test.ts
// ============================================================

/*
import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

describe('笔记 API 集成测试', () => {
  let app: ReturnType<typeof createApp>['app'];

  beforeEach(() => {
    // 每个测试创建全新的 app 实例（独立的内存数据库）
    const instance = createApp();
    app = instance.app;
  });

  // 辅助函数：注册用户并获取 token
  async function registerAndGetToken(
    data = { name: 'Alice', email: 'alice@test.com', password: '123456' },
  ): Promise<string> {
    const res = await request(app)
      .post('/api/auth/register')
      .send(data);
    return res.body.token as string;
  }

  // ========================
  // 认证相关测试
  // ========================
  describe('POST /api/auth/register', () => {
    it('应注册新用户并返回 token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Alice', email: 'alice@test.com', password: '123456' });

      expect(res.status).toBe(201);
      expect(res.body.user).toMatchObject({
        name: 'Alice',
        email: 'alice@test.com',
      });
      expect(res.body.token).toBeDefined();
      expect(typeof res.body.token).toBe('string');
    });

    it('邮箱已注册时应返回 409', async () => {
      // 先注册一次
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Alice', email: 'alice@test.com', password: '123456' });

      // 再用相同邮箱注册
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Bob', email: 'alice@test.com', password: '654321' });

      expect(res.status).toBe(409);
      expect(res.body.error).toBe('邮箱已注册');
    });

    it('缺少必填字段时应返回 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'alice@test.com' }); // 缺少 name 和 password

      expect(res.status).toBe(400);
    });

    it('密码太短时应返回 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Alice', email: 'alice@test.com', password: '123' });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('应登录成功并返回 token', async () => {
      // 先注册
      await registerAndGetToken();

      // 登录
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alice@test.com', password: '123456' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('alice@test.com');
    });

    it('密码错误时应返回 401', async () => {
      await registerAndGetToken();

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alice@test.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('邮箱或密码错误');
    });

    it('用户不存在时应返回 401', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@test.com', password: '123456' });

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('邮箱或密码错误');
    });
  });

  // ========================
  // 笔记 CRUD 测试
  // ========================
  describe('POST /api/notes', () => {
    it('应创建笔记', async () => {
      const token = await registerAndGetToken();

      const res = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '测试笔记', content: '测试内容' });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        title: '测试笔记',
        content: '测试内容',
      });
      expect(res.body.id).toBeDefined();
    });

    it('未认证时应返回 401', async () => {
      const res = await request(app)
        .post('/api/notes')
        .send({ title: '测试', content: '内容' });

      expect(res.status).toBe(401);
    });

    it('缺少标题时应返回 400', async () => {
      const token = await registerAndGetToken();

      const res = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: '只有内容' });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/notes', () => {
    it('应返回当前用户的笔记列表', async () => {
      const token = await registerAndGetToken();

      // 创建两条笔记
      await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '笔记1', content: '内容1' });

      await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '笔记2', content: '内容2' });

      // 获取列表
      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].title).toBe('笔记1');
      expect(res.body[1].title).toBe('笔记2');
    });

    it('不同用户的笔记应隔离', async () => {
      // 用户 A 创建笔记
      const tokenA = await registerAndGetToken({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123456',
      });
      await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Alice 的笔记', content: '私密内容' });

      // 用户 B 查询
      const tokenB = await registerAndGetToken({
        name: 'Bob',
        email: 'bob@test.com',
        password: '654321',
      });
      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(0); // Bob 看不到 Alice 的笔记
    });
  });

  describe('GET /api/notes/:id', () => {
    it('应返回指定笔记', async () => {
      const token = await registerAndGetToken();

      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '测试笔记', content: '测试内容' });

      const noteId = createRes.body.id;

      const res = await request(app)
        .get(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('测试笔记');
    });

    it('笔记不存在时应返回 404', async () => {
      const token = await registerAndGetToken();

      const res = await request(app)
        .get('/api/notes/999')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });

    it('访问他人笔记时应返回 403', async () => {
      // Alice 创建笔记
      const tokenA = await registerAndGetToken({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123456',
      });
      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: 'Alice 的笔记', content: '私密' });

      const noteId = createRes.body.id;

      // Bob 试图访问
      const tokenB = await registerAndGetToken({
        name: 'Bob',
        email: 'bob@test.com',
        password: '654321',
      });
      const res = await request(app)
        .get(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/notes/:id', () => {
    it('应更新笔记', async () => {
      const token = await registerAndGetToken();

      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '原标题', content: '原内容' });

      const noteId = createRes.body.id;

      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '新标题', content: '新内容' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('新标题');
      expect(res.body.content).toBe('新内容');
    });

    it('只更新标题时内容不变', async () => {
      const token = await registerAndGetToken();

      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '原标题', content: '原内容' });

      const noteId = createRes.body.id;

      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '新标题' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('新标题');
      expect(res.body.content).toBe('原内容');
    });

    it('修改他人笔记时应返回 403', async () => {
      const tokenA = await registerAndGetToken({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123456',
      });
      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: '标题', content: '内容' });

      const noteId = createRes.body.id;

      const tokenB = await registerAndGetToken({
        name: 'Bob',
        email: 'bob@test.com',
        password: '654321',
      });

      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ title: '被篡改的标题' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/notes/:id', () => {
    it('应删除笔记', async () => {
      const token = await registerAndGetToken();

      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '待删除', content: '内容' });

      const noteId = createRes.body.id;

      const deleteRes = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(deleteRes.status).toBe(204);

      // 确认已删除
      const getRes = await request(app)
        .get(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(getRes.status).toBe(404);
    });

    it('删除他人笔记时应返回 403', async () => {
      const tokenA = await registerAndGetToken({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123456',
      });
      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ title: '标题', content: '内容' });

      const noteId = createRes.body.id;

      const tokenB = await registerAndGetToken({
        name: 'Bob',
        email: 'bob@test.com',
        password: '654321',
      });

      const res = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(res.status).toBe(403);
    });
  });

  // ========================
  // 完整流程测试
  // ========================
  describe('完整用户流程', () => {
    it('注册 -> 登录 -> 创建 -> 查看 -> 更新 -> 删除', async () => {
      // 1. 注册
      const registerRes = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Alice', email: 'alice@test.com', password: '123456' });
      expect(registerRes.status).toBe(201);
      const token = registerRes.body.token as string;

      // 2. 登录（用同一个账号）
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'alice@test.com', password: '123456' });
      expect(loginRes.status).toBe(200);

      // 3. 创建笔记
      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '我的第一篇笔记', content: 'Hello World!' });
      expect(createRes.status).toBe(201);
      const noteId = createRes.body.id as number;

      // 4. 查看笔记列表
      const listRes = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body).toHaveLength(1);

      // 5. 查看单个笔记
      const getRes = await request(app)
        .get(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.title).toBe('我的第一篇笔记');

      // 6. 更新笔记
      const updateRes = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '更新后的标题' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.title).toBe('更新后的标题');

      // 7. 删除笔记
      const deleteRes = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(deleteRes.status).toBe(204);

      // 8. 确认已删除
      const finalListRes = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);
      expect(finalListRes.status).toBe(200);
      expect(finalListRes.body).toHaveLength(0);
    });
  });
});
*/

export {};
