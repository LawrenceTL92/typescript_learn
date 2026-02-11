/**
 * 项目 18：待办事项前端 - 用户相关类型
 *
 * 与项目 14 的后端类型保持一致
 */

/** 用户信息 */
export interface User {
  id: string;
  username: string;
  createdAt: string;
}

/** 登录请求 */
export interface LoginInput {
  username: string;
  password: string;
}

/** 登录响应 */
export interface LoginResponse {
  token: string;
  user: User;
}
