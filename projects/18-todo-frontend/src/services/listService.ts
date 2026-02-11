/**
 * 项目 18：待办事项前端 - 待办列表 API 服务
 */
import { api } from './api';
import type { TodoList, CreateListInput } from '../types/list';

export const listService = {
  /** 获取当前用户的所有列表 */
  getAll: () =>
    api.get<TodoList[]>('/api/lists'),

  /** 创建列表 */
  create: (input: CreateListInput) =>
    api.post<TodoList>('/api/lists', input),

  /** 删除列表 */
  delete: (id: string) =>
    api.delete(`/api/lists/${id}`),
};
