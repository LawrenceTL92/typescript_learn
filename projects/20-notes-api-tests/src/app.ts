/**
 * Express 应用 — 被测试的 API（简化版）
 * 提供用户注册/登录和笔记 CRUD 接口
 */

import express from 'express';
import { authMiddleware } from './middleware/auth.js';
import type { AuthenticatedRequest } from './middleware/auth.js';
import {
  hashPassword,
  verifyPassword,
  generateToken,
  registerSchema,
  loginSchema,
  createNoteSchema,
  updateNoteSchema,
} from './utils/helpers.js';
import {
  NoteService,
  AppError,
} from './services/note-service.js';
import type {
  Note,
  User,
  NoteRepository,
  UserRepository,
} from './services/note-service.js';

// ============================================================
// 内存数据库（简化版，用于测试演示）
// ============================================================

class InMemoryUserRepo implements UserRepository {
  private users: User[] = [];
  private nextId = 1;

  findByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email);
  }

  findById(id: number): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  create(user: Omit<User, 'id'>): User {
    const newUser: User = { ...user, id: this.nextId++ };
    this.users.push(newUser);
    return newUser;
  }

  clear(): void {
    this.users = [];
    this.nextId = 1;
  }
}

class InMemoryNoteRepo implements NoteRepository {
  private notes: Note[] = [];
  private nextId = 1;

  findByUserId(userId: number): Note[] {
    return this.notes.filter((n) => n.userId === userId);
  }

  findById(id: number): Note | undefined {
    return this.notes.find((n) => n.id === id);
  }

  create(note: Omit<Note, 'id'>): Note {
    const newNote: Note = { ...note, id: this.nextId++ };
    this.notes.push(newNote);
    return newNote;
  }

  update(id: number, data: Partial<Note>): Note | undefined {
    const index = this.notes.findIndex((n) => n.id === id);
    if (index === -1) return undefined;
    const existing = this.notes[index];
    if (!existing) return undefined;
    const updated = { ...existing, ...data };
    this.notes[index] = updated;
    return updated;
  }

  delete(id: number): boolean {
    const index = this.notes.findIndex((n) => n.id === id);
    if (index === -1) return false;
    this.notes.splice(index, 1);
    return true;
  }

  clear(): void {
    this.notes = [];
    this.nextId = 1;
  }
}

// ============================================================
// 创建 Express 应用
// ============================================================

export function createApp() {
  const app = express();
  app.use(express.json());

  const userRepo = new InMemoryUserRepo();
  const noteRepo = new InMemoryNoteRepo();
  const noteService = new NoteService(noteRepo);

  // ---------- 健康检查 ----------
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // ---------- 认证路由 ----------

  // 用户注册
  app.post('/api/auth/register', async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? '输入校验失败' });
        return;
      }

      const { name, email, password } = parsed.data;

      // 检查邮箱是否已注册
      if (userRepo.findByEmail(email)) {
        res.status(409).json({ error: '邮箱已注册' });
        return;
      }

      // 创建用户
      const passwordHash = await hashPassword(password);
      const user = userRepo.create({
        name,
        email,
        passwordHash,
        createdAt: new Date().toISOString(),
      });

      // 生成 token
      const token = generateToken({ userId: user.id, email: user.email });

      res.status(201).json({
        user: { id: user.id, name: user.name, email: user.email },
        token,
      });
    } catch (error) {
      res.status(500).json({ error: '服务器内部错误' });
    }
  });

  // 用户登录
  app.post('/api/auth/login', async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? '输入校验失败' });
        return;
      }

      const { email, password } = parsed.data;

      const user = userRepo.findByEmail(email);
      if (!user) {
        res.status(401).json({ error: '邮箱或密码错误' });
        return;
      }

      const isValid = await verifyPassword(password, user.passwordHash);
      if (!isValid) {
        res.status(401).json({ error: '邮箱或密码错误' });
        return;
      }

      const token = generateToken({ userId: user.id, email: user.email });

      res.json({
        user: { id: user.id, name: user.name, email: user.email },
        token,
      });
    } catch (error) {
      res.status(500).json({ error: '服务器内部错误' });
    }
  });

  // ---------- 笔记路由（需要认证） ----------

  // 获取当前用户的笔记列表
  app.get('/api/notes', authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const notes = noteService.getUserNotes(req.user!.userId);
      res.json(notes);
    } catch (error) {
      handleError(res, error);
    }
  });

  // 获取单个笔记
  app.get('/api/notes/:id', authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const noteId = parseInt(req.params.id ?? '', 10);
      if (isNaN(noteId)) {
        res.status(400).json({ error: '无效的笔记 ID' });
        return;
      }
      const note = noteService.getNoteById(noteId, req.user!.userId);
      res.json(note);
    } catch (error) {
      handleError(res, error);
    }
  });

  // 创建笔记
  app.post('/api/notes', authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const parsed = createNoteSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? '输入校验失败' });
        return;
      }
      const note = noteService.createNote(parsed.data, req.user!.userId);
      res.status(201).json(note);
    } catch (error) {
      handleError(res, error);
    }
  });

  // 更新笔记
  app.put('/api/notes/:id', authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const noteId = parseInt(req.params.id ?? '', 10);
      if (isNaN(noteId)) {
        res.status(400).json({ error: '无效的笔记 ID' });
        return;
      }
      const parsed = updateNoteSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? '输入校验失败' });
        return;
      }
      const note = noteService.updateNote(noteId, parsed.data, req.user!.userId);
      res.json(note);
    } catch (error) {
      handleError(res, error);
    }
  });

  // 删除笔记
  app.delete('/api/notes/:id', authMiddleware, (req: AuthenticatedRequest, res) => {
    try {
      const noteId = parseInt(req.params.id ?? '', 10);
      if (isNaN(noteId)) {
        res.status(400).json({ error: '无效的笔记 ID' });
        return;
      }
      noteService.deleteNote(noteId, req.user!.userId);
      res.status(204).send();
    } catch (error) {
      handleError(res, error);
    }
  });

  // ---------- 错误处理 ----------
  function handleError(res: express.Response, error: unknown) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ error: error.message });
    } else {
      res.status(500).json({ error: '服务器内部错误' });
    }
  }

  // 返回 app 和 repos（方便测试中清理数据）
  return { app, userRepo, noteRepo };
}
