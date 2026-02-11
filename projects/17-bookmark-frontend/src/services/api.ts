/**
 * 项目 17：书签管理前端 - 通用 API 请求封装
 *
 * 类似 Java 的 RestTemplate / WebClient
 * 提供类型安全的 HTTP 请求方法
 */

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

/** 通用请求函数 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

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

  delete: <T = void>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),
};
