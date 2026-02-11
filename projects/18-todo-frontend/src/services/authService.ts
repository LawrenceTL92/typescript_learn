/**
 * 项目 18：待办事项前端 - 认证 API 服务
 */
import { api } from './api';
import type { LoginInput, LoginResponse, User } from '../types/user';

export const authService = {
  /** 登录 */
  login: (input: LoginInput) =>
    api.post<LoginResponse>('/api/auth/login', input),

  /** 注册 */
  register: (input: LoginInput) =>
    api.post<LoginResponse>('/api/auth/register', input),

  /** 获取当前用户信息 */
  getProfile: () =>
    api.get<User>('/api/auth/profile'),
};
