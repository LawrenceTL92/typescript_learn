/**
 * 项目 17：书签管理前端 - 书签数据管理 Hook
 *
 * 封装书签的 CRUD 操作和状态管理
 * 类似 Java 的 Service 层，但集成了状态管理
 */
import { useState, useEffect, useCallback } from 'react';
import { bookmarkService } from '../services/bookmarkService';
import type { Bookmark, CreateBookmarkInput, UpdateBookmarkInput } from '../types/bookmark';

interface UseBookmarksResult {
  /** 书签列表 */
  bookmarks: Bookmark[];
  /** 是否正在加载 */
  loading: boolean;
  /** 错误信息 */
  error: string | null;
  /** 添加书签 */
  addBookmark: (input: CreateBookmarkInput) => Promise<void>;
  /** 更新书签 */
  updateBookmark: (id: string, input: UpdateBookmarkInput) => Promise<void>;
  /** 删除书签 */
  deleteBookmark: (id: string) => Promise<void>;
  /** 刷新列表 */
  refresh: () => Promise<void>;
}

export function useBookmarks(): UseBookmarksResult {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /** 加载书签列表 */
  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookmarkService.getAll();
      setBookmarks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载书签失败');
    } finally {
      setLoading(false);
    }
  }, []);

  /** 添加书签 */
  const addBookmark = useCallback(async (input: CreateBookmarkInput) => {
    const newBookmark = await bookmarkService.create(input);
    setBookmarks(prev => [...prev, newBookmark]);
  }, []);

  /** 更新书签 */
  const updateBookmark = useCallback(async (id: string, input: UpdateBookmarkInput) => {
    const updated = await bookmarkService.update(id, input);
    setBookmarks(prev =>
      prev.map(b => (b.id === id ? updated : b)),
    );
  }, []);

  /** 删除书签 */
  const deleteBookmark = useCallback(async (id: string) => {
    await bookmarkService.delete(id);
    setBookmarks(prev => prev.filter(b => b.id !== id));
  }, []);

  // 组件挂载时加载数据
  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    bookmarks,
    loading,
    error,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    refresh,
  };
}
