/**
 * 笔记服务 — 被测试的业务逻辑
 * 包含笔记的 CRUD 操作和权限检查
 */

// ============================================================
// 类型定义
// ============================================================

export interface Note {
  id: number;
  title: string;
  content: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteInput {
  title: string;
  content: string;
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

// ============================================================
// 数据库接口（便于 Mock）
// ============================================================

export interface NoteRepository {
  findByUserId(userId: number): Note[];
  findById(id: number): Note | undefined;
  create(note: Omit<Note, 'id'>): Note;
  update(id: number, data: Partial<Note>): Note | undefined;
  delete(id: number): boolean;
}

export interface UserRepository {
  findByEmail(email: string): User | undefined;
  findById(id: number): User | undefined;
  create(user: Omit<User, 'id'>): User;
}

// ============================================================
// 笔记服务
// ============================================================

export class NoteService {
  constructor(private noteRepo: NoteRepository) {}

  /** 获取用户的所有笔记 */
  getUserNotes(userId: number): Note[] {
    return this.noteRepo.findByUserId(userId);
  }

  /** 获取单个笔记（带权限检查） */
  getNoteById(noteId: number, userId: number): Note {
    const note = this.noteRepo.findById(noteId);

    if (!note) {
      throw new NotFoundError(`笔记 ${noteId} 不存在`);
    }

    if (note.userId !== userId) {
      throw new ForbiddenError('无权访问此笔记');
    }

    return note;
  }

  /** 创建笔记 */
  createNote(input: CreateNoteInput, userId: number): Note {
    if (!input.title.trim()) {
      throw new ValidationError('标题不能为空');
    }

    if (!input.content.trim()) {
      throw new ValidationError('内容不能为空');
    }

    const now = new Date().toISOString();
    return this.noteRepo.create({
      title: input.title.trim(),
      content: input.content.trim(),
      userId,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** 更新笔记（带权限检查） */
  updateNote(noteId: number, input: UpdateNoteInput, userId: number): Note {
    const note = this.noteRepo.findById(noteId);

    if (!note) {
      throw new NotFoundError(`笔记 ${noteId} 不存在`);
    }

    if (note.userId !== userId) {
      throw new ForbiddenError('无权修改此笔记');
    }

    const updateData: Partial<Note> = {
      updatedAt: new Date().toISOString(),
    };

    if (input.title !== undefined) {
      if (!input.title.trim()) {
        throw new ValidationError('标题不能为空');
      }
      updateData.title = input.title.trim();
    }

    if (input.content !== undefined) {
      if (!input.content.trim()) {
        throw new ValidationError('内容不能为空');
      }
      updateData.content = input.content.trim();
    }

    const updated = this.noteRepo.update(noteId, updateData);
    if (!updated) {
      throw new NotFoundError(`笔记 ${noteId} 不存在`);
    }

    return updated;
  }

  /** 删除笔记（带权限检查） */
  deleteNote(noteId: number, userId: number): void {
    const note = this.noteRepo.findById(noteId);

    if (!note) {
      throw new NotFoundError(`笔记 ${noteId} 不存在`);
    }

    if (note.userId !== userId) {
      throw new ForbiddenError('无权删除此笔记');
    }

    this.noteRepo.delete(noteId);
  }
}

// ============================================================
// 自定义错误类
// ============================================================

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(message, 403);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}
