/**
 * 项目 18：待办事项前端 - 认证状态管理 (Zustand)
 *
 * 管理用户登录状态、token 持久化
 * 类似 Java Spring Security 的 SecurityContext
 */
import { create } from 'zustand';
import { authService } from '../services/authService';
import { saveToken, clearToken, getToken } from '../services/api';
import type { User } from '../types/user';

interface AuthState {
  /** 当前用户 */
  user: User | null;
  /** 是否已登录 */
  isLoggedIn: boolean;
  /** 是否正在加载（检查 token） */
  loading: boolean;
  /** 错误信息 */
  error: string | null;

  /** 登录 */
  login: (username: string, password: string) => Promise<void>;
  /** 退出登录 */
  logout: () => void;
  /** 检查认证状态（从 localStorage 恢复） */
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoggedIn: false,
  loading: true,
  error: null,

  login: async (username, password) => {
    try {
      set({ error: null, loading: true });
      const { token, user } = await authService.login({ username, password });
      saveToken(token);
      set({ user, isLoggedIn: true, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '登录失败',
        loading: false,
      });
      throw err;
    }
  },

  logout: () => {
    clearToken();
    set({ user: null, isLoggedIn: false, error: null });
  },

  checkAuth: () => {
    const token = getToken();
    if (token) {
      // token 存在，尝试获取用户信息
      authService
        .getProfile()
        .then(user => {
          set({ user, isLoggedIn: true, loading: false });
        })
        .catch(() => {
          // token 无效或过期
          clearToken();
          set({ user: null, isLoggedIn: false, loading: false });
        });
    } else {
      set({ loading: false });
    }
  },
}));
