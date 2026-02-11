/**
 * 项目 18：待办事项前端 - 通用 API 请求封装
 *
 * 自动携带认证 token
 * 处理 token 过期等错误
 */

const TOKEN_KEY = 'auth_token';

/** API 错误类 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message?: string,
  ) {
    super(message ?? `API 请求失败: ${status} ${statusText}`);
    this.name = 'ApiError';
  }
}

/** 获取存储的 token */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** 保存 token */
export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

/** 清除 token */
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** 通用请求函数 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {}),
  };

  // 自动添加认证 token
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  // 401 未授权 → token 过期或无效
  if (response.status === 401) {
    clearToken();
    // 可以在这里触发跳转到登录页
    throw new ApiError(401, 'Unauthorized', '登录已过期，请重新登录');
  }

  if (!response.ok) {
    throw new ApiError(response.status, response.statusText);
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

/** 导出便捷方法 */
export const api = {
  get: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'GET' }),

  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  patch: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  delete: <T = void>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),
};
