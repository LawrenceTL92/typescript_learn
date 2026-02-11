/**
 * 项目 18：待办事项前端 - 任务相关类型
 *
 * 与项目 14 的后端类型保持一致
 */

/** 任务 */
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  listId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/** 创建任务输入 */
export interface CreateTaskInput {
  title: string;
  listId: string;
}

/** 更新任务输入 */
export interface UpdateTaskInput {
  title?: string;
  completed?: boolean;
  order?: number;
}

/** 任务过滤器 */
export type TaskFilter = 'all' | 'active' | 'completed';
