/**
 * 业务逻辑单元测试
 * 使用 vi.fn() 创建 Mock Repository，测试 NoteService 的各种场景
 */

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

    it('更新内容为空白时应抛出 ValidationError', () => {
      mockNoteRepo.findById.mockReturnValue(sampleNote);

      expect(() =>
        noteService.updateNote(1, { content: '   ' }, 1),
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
