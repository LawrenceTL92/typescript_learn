/**
 * 项目 17：书签管理前端 - 书签 API 服务
 *
 * 封装所有书签相关的 API 请求
 * 类似 Java 的 Repository / Service 层
 */
import { api } from './api';
import type { Bookmark, CreateBookmarkInput, UpdateBookmarkInput } from '../types/bookmark';

const BASE_PATH = '/api/bookmarks';

export const bookmarkService = {
  /** 获取所有书签 */
  getAll: () =>
    api.get<Bookmark[]>(BASE_PATH),

  /** 根据 ID 获取单个书签 */
  getById: (id: string) =>
    api.get<Bookmark>(`${BASE_PATH}/${id}`),

  /** 创建书签 */
  create: (input: CreateBookmarkInput) =>
    api.post<Bookmark>(BASE_PATH, input),

  /** 更新书签 */
  update: (id: string, input: UpdateBookmarkInput) =>
    api.put<Bookmark>(`${BASE_PATH}/${id}`, input),

  /** 删除书签 */
  delete: (id: string) =>
    api.delete(`${BASE_PATH}/${id}`),
};
