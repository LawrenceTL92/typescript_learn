/**
 * 前后端共享的类型定义
 *
 * 这些类型在前端和后端都会使用，确保接口对接时类型一致。
 * 类似 Java 中的 common 模块里的 DTO 类。
 */

// ============================================================
// 用户相关类型
// ============================================================

/** 用户信息（不包含密码） */
export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

/** JWT Token 的 payload */
export interface JwtPayload {
  userId: number;
  email: string;
}

// ============================================================
// 笔记相关类型
// ============================================================

/** 笔记 */
export interface Note {
  id: number;
  title: string;
  content: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

/** 创建笔记请求 */
export interface CreateNoteRequest {
  title: string;
  content: string;
}

/** 更新笔记请求 */
export interface UpdateNoteRequest {
  title?: string;
  content?: string;
}

// ============================================================
// 认证相关类型
// ============================================================

/** 注册请求 */
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

/** 登录请求 */
export interface LoginRequest {
  email: string;
  password: string;
}

/** 认证响应 */
export interface AuthResponse {
  user: User;
  token: string;
}

// ============================================================
// 通用 API 响应类型
// ============================================================

/** 成功响应 */
export interface ApiResponse<T> {
  success: true;
  data: T;
}

/** 错误响应 */
export interface ApiErrorResponse {
  success: false;
  error: string;
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** 分页请求参数 */
export interface PaginationParams {
  page?: number;
  pageSize?: number;
}
