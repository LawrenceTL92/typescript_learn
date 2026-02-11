/**
 * 项目 18：待办事项前端 - 任务 API 服务
 */
import { api } from './api';
import type { Task, CreateTaskInput, UpdateTaskInput } from '../types/task';

export const taskService = {
  /** 获取指定列表下的所有任务 */
  getByListId: (listId: string) =>
    api.get<Task[]>(`/api/lists/${listId}/tasks`),

  /** 获取所有任务 */
  getAll: () =>
    api.get<Task[]>('/api/tasks'),

  /** 创建任务 */
  create: (input: CreateTaskInput) =>
    api.post<Task>('/api/tasks', input),

  /** 更新任务 */
  update: (id: string, input: UpdateTaskInput) =>
    api.patch<Task>(`/api/tasks/${id}`, input),

  /** 删除任务 */
  delete: (id: string) =>
    api.delete(`/api/tasks/${id}`),
};
