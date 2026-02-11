/**
 * 项目 18：待办事项前端 - 列表相关类型
 *
 * 与项目 14 的后端类型保持一致
 */

/** 待办列表 */
export interface TodoList {
  id: string;
  name: string;
  userId: string;
  taskCount: number;
  createdAt: string;
}

/** 创建列表输入 */
export interface CreateListInput {
  name: string;
}
