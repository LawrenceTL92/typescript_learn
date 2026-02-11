/**
 * API 集成测试
 * 使用 supertest 测试完整的 HTTP 请求/响应链路
 * 每个测试创建独立的 app 实例，保证测试隔离
 */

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
  // 健康检查
  // ========================
  describe('GET /health', () => {
    it('应返回 ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });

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

    it('邮箱格式错误时应返回 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Alice', email: 'not-email', password: '123456' });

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

      const noteId = createRes.body.id as number;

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

      const noteId = createRes.body.id as number;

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

    it('无效的 ID 应返回 400', async () => {
      const token = await registerAndGetToken();

      const res = await request(app)
        .get('/api/notes/abc')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/notes/:id', () => {
    it('应更新笔记', async () => {
      const token = await registerAndGetToken();

      const createRes = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: '原标题', content: '原内容' });

      const noteId = createRes.body.id as number;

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

      const noteId = createRes.body.id as number;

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

      const noteId = createRes.body.id as number;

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

      const noteId = createRes.body.id as number;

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

      const noteId = createRes.body.id as number;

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

    it('笔记不存在时应返回 404', async () => {
      const token = await registerAndGetToken();

      const res = await request(app)
        .delete('/api/notes/999')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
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

      // 2. 登录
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
