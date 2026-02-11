/**
 * 项目 17：书签管理前端 - 类型定义
 *
 * 这些类型应与项目 13（书签 API）的类型保持一致
 * 在实际项目中，可以通过共享类型包或 Zod Schema 实现类型共享
 */

/** 书签实体 */
export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string | null;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
}

/** 创建书签的输入 */
export interface CreateBookmarkInput {
  title: string;
  url: string;
  description?: string;
  tags?: string[];
}

/** 更新书签的输入（所有字段可选） */
export type UpdateBookmarkInput = Partial<CreateBookmarkInput>;
