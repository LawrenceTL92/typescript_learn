/**
 * @myapp/api — 笔记应用后端入口
 *
 * 演示如何在 Monorepo 中使用共享类型和校验规则。
 * 通过 @myapp/shared 导入前后端共用的类型定义和 zod schema。
 */

import express from 'express';
import {
  createNoteSchema,
  loginSchema,
  registerSchema,
} from '@myapp/shared';
import type {
  Note,
  User,
  AuthResponse,
  CreateNoteRequest,
} from '@myapp/shared';

const app = express();
app.use(express.json());

const PORT = parseInt(process.env.PORT ?? '3000', 10);

// ---------- 健康检查 ----------
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---------- 示例路由 ----------
// 以下是骨架代码，展示如何使用共享类型
// 完整实现请参考项目 15 的笔记 API

app.post('/api/auth/register', (req, res) => {
  // 使用共享的 zod schema 校验请求体
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? '校验失败' });
    return;
  }

  // TODO: 实现注册逻辑（参考项目 15）
  // const { name, email, password } = parsed.data;

  res.status(501).json({ message: '待实现：用户注册' });
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? '校验失败' });
    return;
  }

  // TODO: 实现登录逻辑
  res.status(501).json({ message: '待实现：用户登录' });
});

app.get('/api/notes', (_req, res) => {
  // 返回类型是 Note[]，由 @myapp/shared 定义
  const notes: Note[] = [];

  // TODO: 从数据库获取笔记
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const parsed = createNoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? '校验失败' });
    return;
  }

  // TODO: 创建笔记
  res.status(501).json({ message: '待实现：创建笔记' });
});

// ---------- 启动服务器 ----------
app.listen(PORT, () => {
  console.log(`[API] 服务器启动在 http://localhost:${PORT}`);
  console.log(`[API] 健康检查: http://localhost:${PORT}/health`);
});

export { app };
