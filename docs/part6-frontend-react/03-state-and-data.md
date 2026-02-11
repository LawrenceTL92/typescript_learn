# 状态管理与数据请求

> 第六部分 - 第 3 节 | 面向 Java 工程师的 React 状态管理与前后端通信

---

## 1. 组件间通信

### 1.1 Props 向下传递

React 的数据流是**单向的**：从父组件通过 Props 向下传递给子组件。

```typescript
// 父组件 → 子组件：通过 Props 传数据
interface UserCardProps {
  name: string;
  email: string;
}

function UserCard({ name, email }: UserCardProps) {
  return (
    <div className="card">
      <h3>{name}</h3>
      <p>{email}</p>
    </div>
  );
}

function UserList() {
  const users = [
    { id: 1, name: '张三', email: 'zhangsan@example.com' },
    { id: 2, name: '李四', email: 'lisi@example.com' },
  ];

  return (
    <div>
      {users.map(user => (
        <UserCard key={user.id} name={user.name} email={user.email} />
      ))}
    </div>
  );
}
```

### 1.2 回调向上传递

子组件通过调用父组件传入的**回调函数**，将数据传递回父组件。

```typescript
// 子组件通过回调向上通知
interface SearchBarProps {
  onSearch: (keyword: string) => void;
  placeholder?: string;
}

function SearchBar({ onSearch, placeholder = '搜索...' }: SearchBarProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(input);  // 调用父组件传入的回调
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder={placeholder}
      />
      <button type="submit">搜索</button>
    </form>
  );
}

// 父组件接收子组件的通知
function App() {
  const [results, setResults] = useState<string[]>([]);

  const handleSearch = async (keyword: string) => {
    console.log('搜索关键词:', keyword);
    // 调用 API 获取搜索结果...
    const data = await fetchSearchResults(keyword);
    setResults(data);
  };

  return (
    <div>
      <SearchBar onSearch={handleSearch} />
      <ul>
        {results.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}
```

**Java 类比：**

```java
// Props 向下 ≈ 构造函数注入
// 回调向上 ≈ Observer 模式 / 事件监听器

public class SearchBar {
    private final Consumer<String> onSearch;  // ≈ Props 中的回调函数

    public SearchBar(Consumer<String> onSearch) {
        this.onSearch = onSearch;
    }

    public void submit(String keyword) {
        onSearch.accept(keyword);  // 通知父组件
    }
}
```

### 1.3 Props Drilling 问题

当组件嵌套很深时，Props 需要一层层传递，非常繁琐：

```
App
  └── Layout          (传递 user)
        └── Sidebar   (传递 user)
              └── UserInfo   (实际使用 user)
```

```typescript
// Props Drilling：user 从 App 传到 Layout → Sidebar → UserInfo
// Layout 和 Sidebar 本身不需要 user，但为了传递给 UserInfo 不得不接收

// 这种情况下应该使用 Context 或状态管理库来避免
```

---

## 2. React Context（全局状态）

### 2.1 什么是 Context

Context 提供了一种"跨层级传递数据"的方式，不需要通过 Props 一层层传递。

**Java 类比：** Context ≈ Java CDI（上下文与依赖注入）/ Spring 的 ApplicationContext

```
Java CDI                          React Context
@ApplicationScoped Bean    →      Context Provider
@Inject                    →      useContext()
Bean 的作用域              →      Provider 的位置决定作用域
```

### 2.2 创建和使用 Context

```typescript
// src/contexts/AuthContext.tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

// 第一步：定义 Context 的数据类型
interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

interface User {
  id: number;
  username: string;
  role: 'admin' | 'user';
}

// 第二步：创建 Context（初始值为 null，用于检测是否在 Provider 内使用）
const AuthContext = createContext<AuthContextType | null>(null);

// 第三步：创建 Provider 组件（提供数据）
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string) => {
    // 调用登录 API
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('登录失败');
    }

    const userData: User = await response.json();
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
    // 清除 token 等操作...
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: user !== null, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 第四步：创建自定义 Hook（方便使用，并添加安全检查）
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内使用');
  }
  return context;
}
```

```typescript
// src/main.tsx — 在顶层包裹 Provider
import { AuthProvider } from './contexts/AuthContext';

function main() {
  const root = ReactDOM.createRoot(document.getElementById('root')!);
  root.render(
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}
```

```typescript
// 任何子组件中都可以直接使用，无需层层传递
function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();

  return (
    <nav>
      {isLoggedIn ? (
        <>
          <span>欢迎, {user!.username}</span>
          <button onClick={logout}>退出登录</button>
        </>
      ) : (
        <a href="/login">登录</a>
      )}
    </nav>
  );
}

function UserProfile() {
  const { user } = useAuth();

  if (!user) return <p>请先登录</p>;

  return (
    <div>
      <h2>{user.username}</h2>
      <p>角色: {user.role}</p>
    </div>
  );
}
```

### 2.3 主题 Context 示例

```typescript
// src/contexts/ThemeContext.tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <div className={`app-${theme}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme 必须在 ThemeProvider 内使用');
  }
  return context;
}
```

### 2.4 何时用 Context vs Props

| 场景 | 推荐方案 | 原因 |
|------|---------|------|
| 父子组件传值 | Props | 简单直接，数据流清晰 |
| 跨 2-3 层传值 | Props（或 Context） | Props 还可以接受 |
| 全局状态（主题、语言、用户信息） | Context | 避免 Props Drilling |
| 复杂状态逻辑（多个关联状态） | 状态管理库（Zustand） | Context 不擅长复杂状态 |
| 高频更新的状态 | 状态管理库 | Context 更新会导致所有消费者重新渲染 |

---

## 3. 数据请求

### 3.1 fetch API + async/await

```typescript
// 最基础的请求方式
async function fetchBookmarks(): Promise<Bookmark[]> {
  const response = await fetch('http://localhost:8080/api/bookmarks');

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data: Bookmark[] = await response.json();
  return data;
}
```

### 3.2 封装通用请求函数

```typescript
// src/services/api.ts — 类型安全的请求封装

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

// API 错误类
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

// 通用请求函数
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  // 默认 headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // 添加认证 token（如果有的话）
  const token = localStorage.getItem('auth_token');
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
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

// 导出便捷方法（类似 Java 的 RestTemplate / WebClient）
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
```

```typescript
// src/services/bookmarkService.ts — 具体业务的 API 服务
import { api } from './api';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  tags: string[];
  createdAt: string;
}

export interface CreateBookmarkInput {
  title: string;
  url: string;
  description?: string;
  tags?: string[];
}

// 类似 Java 的 Repository / Service 层
export const bookmarkService = {
  // 获取所有书签
  getAll: () =>
    api.get<Bookmark[]>('/api/bookmarks'),

  // 根据 ID 获取
  getById: (id: string) =>
    api.get<Bookmark>(`/api/bookmarks/${id}`),

  // 创建书签
  create: (input: CreateBookmarkInput) =>
    api.post<Bookmark>('/api/bookmarks', input),

  // 更新书签
  update: (id: string, input: Partial<CreateBookmarkInput>) =>
    api.put<Bookmark>(`/api/bookmarks/${id}`, input),

  // 删除书签
  delete: (id: string) =>
    api.delete(`/api/bookmarks/${id}`),

  // 按标签搜索
  searchByTag: (tag: string) =>
    api.get<Bookmark[]>(`/api/bookmarks?tag=${encodeURIComponent(tag)}`),
};
```

**Java 类比：**

```java
// Java 的 Service / Repository
@Service
public class BookmarkService {
    private final RestTemplate restTemplate;

    public List<Bookmark> getAll() {
        return restTemplate.getForObject("/api/bookmarks", List.class);
    }

    public Bookmark create(CreateBookmarkInput input) {
        return restTemplate.postForObject("/api/bookmarks", input, Bookmark.class);
    }
}
```

### 3.3 请求状态管理

每个 API 请求都有三种状态：loading（加载中）、error（错误）、data（成功数据）。

```typescript
import { useState, useEffect } from 'react';
import { bookmarkService, type Bookmark } from '../services/bookmarkService';

function BookmarkList() {
  // 三种状态
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBookmarks() {
      try {
        setLoading(true);
        setError(null);
        const data = await bookmarkService.getAll();
        setBookmarks(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载失败');
      } finally {
        setLoading(false);
      }
    }

    loadBookmarks();
  }, []);

  // 根据状态渲染不同 UI
  if (loading) return <div>加载中...</div>;
  if (error) return <div className="error">错误: {error}</div>;
  if (bookmarks.length === 0) return <div>暂无书签</div>;

  return (
    <ul>
      {bookmarks.map(bookmark => (
        <li key={bookmark.id}>
          <a href={bookmark.url}>{bookmark.title}</a>
          <span>{bookmark.tags.join(', ')}</span>
        </li>
      ))}
    </ul>
  );
}
```

### 3.4 自定义 useFetch Hook

把请求状态逻辑封装为可复用的 Hook：

```typescript
// src/hooks/useFetch.ts
import { useState, useEffect, useCallback } from 'react';

interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * 通用数据请求 Hook
 * Java 类比：类似一个带缓存和状态管理的 Service 包装器
 */
function useFetch<T>(fetcher: () => Promise<T>, deps: unknown[] = []): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : '请求失败');
    } finally {
      setLoading(false);
    }
  }, deps);  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, loading, error, refetch: execute };
}

export { useFetch };
```

```typescript
// 使用 useFetch Hook — 代码变得非常简洁
import { useFetch } from '../hooks/useFetch';
import { bookmarkService, type Bookmark } from '../services/bookmarkService';

function BookmarkList() {
  const { data: bookmarks, loading, error, refetch } = useFetch<Bookmark[]>(
    () => bookmarkService.getAll()
  );

  if (loading) return <div>加载中...</div>;
  if (error) return <div>错误: {error} <button onClick={refetch}>重试</button></div>;

  return (
    <div>
      <button onClick={refetch}>刷新</button>
      <ul>
        {bookmarks?.map(bookmark => (
          <li key={bookmark.id}>{bookmark.title}</li>
        ))}
      </ul>
    </div>
  );
}
```

```typescript
// 带参数的 useFetch 用法
function BookmarkDetail({ id }: { id: string }) {
  const { data: bookmark, loading, error } = useFetch<Bookmark>(
    () => bookmarkService.getById(id),
    [id]  // id 变化时重新请求
  );

  if (loading) return <div>加载中...</div>;
  if (error) return <div>错误: {error}</div>;
  if (!bookmark) return <div>书签不存在</div>;

  return (
    <article>
      <h2>{bookmark.title}</h2>
      <p>{bookmark.description}</p>
      <a href={bookmark.url}>访问链接</a>
      <div>标签: {bookmark.tags.join(', ')}</div>
    </article>
  );
}
```

---

## 4. 状态管理库

### 4.1 为什么需要状态管理库

当应用变复杂时，Context 的局限性开始显现：

```
Context 的问题：
1. Provider value 变化时，所有消费者都会重新渲染
2. 多个 Context 嵌套时代码变得丑陋（Provider Hell）
3. 没有内置的异步处理、中间件等机制
```

### 4.2 Zustand（推荐）

Zustand 是一个极简的 React 状态管理库，API 非常直观。

```bash
npm install zustand
```

**Java 类比：** Zustand Store ≈ Spring 的 `@Service` 单例 Bean

```typescript
// src/stores/bookmarkStore.ts
import { create } from 'zustand';
import { bookmarkService, type Bookmark, type CreateBookmarkInput } from '../services/bookmarkService';

// 定义 Store 的类型
interface BookmarkState {
  // 状态
  bookmarks: Bookmark[];
  loading: boolean;
  error: string | null;
  filterTag: string | null;

  // 动作（类似 Java Service 的方法）
  fetchBookmarks: () => Promise<void>;
  addBookmark: (input: CreateBookmarkInput) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
  setFilterTag: (tag: string | null) => void;
}

// 创建 Store
export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  // 初始状态
  bookmarks: [],
  loading: false,
  error: null,
  filterTag: null,

  // 获取书签列表
  fetchBookmarks: async () => {
    set({ loading: true, error: null });
    try {
      const bookmarks = await bookmarkService.getAll();
      set({ bookmarks, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '加载失败',
        loading: false,
      });
    }
  },

  // 添加书签
  addBookmark: async (input) => {
    try {
      const newBookmark = await bookmarkService.create(input);
      set(state => ({
        bookmarks: [...state.bookmarks, newBookmark],
      }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '添加失败' });
    }
  },

  // 删除书签
  deleteBookmark: async (id) => {
    try {
      await bookmarkService.delete(id);
      set(state => ({
        bookmarks: state.bookmarks.filter(b => b.id !== id),
      }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '删除失败' });
    }
  },

  // 设置过滤标签
  setFilterTag: (tag) => {
    set({ filterTag: tag });
  },
}));
```

```typescript
// 在组件中使用 Zustand Store — 比 Context 简洁得多
function BookmarkList() {
  // 从 Store 中选取需要的状态和动作
  const bookmarks = useBookmarkStore(state => state.bookmarks);
  const loading = useBookmarkStore(state => state.loading);
  const error = useBookmarkStore(state => state.error);
  const filterTag = useBookmarkStore(state => state.filterTag);
  const fetchBookmarks = useBookmarkStore(state => state.fetchBookmarks);
  const deleteBookmark = useBookmarkStore(state => state.deleteBookmark);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  // 派生状态：过滤后的书签
  const filteredBookmarks = filterTag
    ? bookmarks.filter(b => b.tags.includes(filterTag))
    : bookmarks;

  if (loading) return <div>加载中...</div>;
  if (error) return <div>错误: {error}</div>;

  return (
    <ul>
      {filteredBookmarks.map(bookmark => (
        <li key={bookmark.id}>
          <span>{bookmark.title}</span>
          <button onClick={() => deleteBookmark(bookmark.id)}>删除</button>
        </li>
      ))}
    </ul>
  );
}

// 另一个组件也可以使用同一个 Store
function TagFilter() {
  const bookmarks = useBookmarkStore(state => state.bookmarks);
  const filterTag = useBookmarkStore(state => state.filterTag);
  const setFilterTag = useBookmarkStore(state => state.setFilterTag);

  // 提取所有不重复的标签
  const allTags = [...new Set(bookmarks.flatMap(b => b.tags))];

  return (
    <div>
      <button
        onClick={() => setFilterTag(null)}
        style={{ fontWeight: filterTag === null ? 'bold' : 'normal' }}
      >
        全部
      </button>
      {allTags.map(tag => (
        <button
          key={tag}
          onClick={() => setFilterTag(tag)}
          style={{ fontWeight: filterTag === tag ? 'bold' : 'normal' }}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
```

### 4.3 Zustand vs Context 对比

| 特性 | React Context | Zustand |
|------|--------------|---------|
| 安装 | 内置，无需安装 | `npm install zustand` |
| 样板代码 | 较多（Provider、Hook） | 极少 |
| 性能 | Provider 更新时所有消费者重渲染 | 只有使用的字段变化才重渲染 |
| 异步操作 | 需要自己处理 | 内置支持 |
| DevTools | 无 | 有中间件支持 |
| 适用场景 | 简单全局状态 | 复杂业务状态 |
| 学习曲线 | 低 | 低 |

---

## 5. 前后端类型共享策略

### 5.1 问题：前后端类型不一致

```
后端 API 返回：  { "id": 1, "title": "书签", "created_at": "2024-01-01" }
前端类型定义：  { id: number; title: string; createdAt: string }

如果后端字段名改了，前端不知道 → 运行时才发现 bug
```

### 5.2 策略一：共享类型定义文件

在 Monorepo 中，前后端可以共享同一份类型定义。

```
monorepo/
├── packages/
│   ├── shared-types/        # 共享类型包
│   │   ├── package.json
│   │   └── src/
│   │       ├── bookmark.ts  # 书签相关类型
│   │       ├── todo.ts      # 待办相关类型
│   │       └── index.ts     # 统一导出
│   ├── backend/             # 后端项目
│   │   └── package.json     # 依赖 shared-types
│   └── frontend/            # 前端项目
│       └── package.json     # 依赖 shared-types
```

```typescript
// packages/shared-types/src/bookmark.ts

/** 书签实体 */
export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string | null;
  tags: string[];
  createdAt: string;  // ISO 8601 日期字符串
  updatedAt: string;
}

/** 创建书签的输入 */
export interface CreateBookmarkInput {
  title: string;
  url: string;
  description?: string;
  tags?: string[];
}

/** 更新书签的输入 */
export type UpdateBookmarkInput = Partial<CreateBookmarkInput>;

/** API 响应的通用包装 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

/** 分页参数 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/** 分页结果 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

```typescript
// 后端使用
import type { Bookmark, CreateBookmarkInput, ApiResponse } from '@my-app/shared-types';

app.post('/api/bookmarks', (req, res) => {
  const input: CreateBookmarkInput = req.body;
  const bookmark: Bookmark = createBookmark(input);
  const response: ApiResponse<Bookmark> = { success: true, data: bookmark };
  res.json(response);
});

// 前端使用
import type { Bookmark, ApiResponse } from '@my-app/shared-types';

async function fetchBookmarks(): Promise<Bookmark[]> {
  const res = await fetch('/api/bookmarks');
  const body: ApiResponse<Bookmark[]> = await res.json();
  return body.data;
}
```

### 5.3 策略二：Zod Schema 生成类型

Zod 可以同时定义验证规则和 TypeScript 类型，实现"一处定义，处处使用"。

```bash
npm install zod
```

```typescript
// packages/shared-types/src/schemas/bookmark.ts
import { z } from 'zod';

// 定义 Schema（既是验证器，也能生成类型）
export const BookmarkSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  url: z.string().url(),
  description: z.string().nullable(),
  tags: z.array(z.string()),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateBookmarkSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200, '标题最多 200 字'),
  url: z.string().url('请输入有效的 URL'),
  description: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
});

// 从 Schema 自动生成 TypeScript 类型
export type Bookmark = z.infer<typeof BookmarkSchema>;
export type CreateBookmarkInput = z.infer<typeof CreateBookmarkSchema>;
```

```typescript
// 后端使用：验证请求体
import { CreateBookmarkSchema } from '@my-app/shared-types';

app.post('/api/bookmarks', (req, res) => {
  // Zod 验证：如果失败会抛出详细错误
  const result = CreateBookmarkSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: result.error.format(),
    });
  }

  // result.data 类型自动为 CreateBookmarkInput
  const bookmark = createBookmark(result.data);
  res.json({ success: true, data: bookmark });
});
```

```typescript
// 前端使用：验证 API 响应
import { BookmarkSchema } from '@my-app/shared-types';
import { z } from 'zod';

async function fetchBookmarks(): Promise<Bookmark[]> {
  const res = await fetch('/api/bookmarks');
  const json = await res.json();

  // 验证响应数据是否符合预期类型
  const bookmarks = z.array(BookmarkSchema).parse(json.data);
  return bookmarks;
}
```

**Java 类比：**

```java
// Zod ≈ Java Bean Validation (@Valid, @NotNull, @Size)
// 但 Zod 同时生成类型定义，而 Java 的 Validation 只是在已有类型上加注解

public class CreateBookmarkInput {
    @NotBlank @Size(max = 200)
    private String title;

    @NotNull @URL
    private String url;

    private String description;
    private List<String> tags;
}
```

### 5.4 类型共享策略对比

| 策略 | 优点 | 缺点 | 适用场景 |
|------|------|------|---------|
| 共享类型文件 | 简单直接 | 没有运行时验证 | 小型项目、Monorepo |
| Zod Schema | 类型安全 + 运行时验证 | 需要额外学习 | 中大型项目（推荐） |
| OpenAPI 生成 | 与语言无关 | 配置复杂 | 前后端分离的大型项目 |

---

## 6. 综合示例：书签管理应用的数据层

```typescript
// src/types/bookmark.ts — 类型定义
export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string | null;
  tags: string[];
  createdAt: string;
}

export interface CreateBookmarkInput {
  title: string;
  url: string;
  description?: string;
  tags?: string[];
}
```

```typescript
// src/services/api.ts — API 请求封装
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    throw new ApiError(response.status, `请求失败: ${response.statusText}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
```

```typescript
// src/services/bookmarkService.ts — 书签 Service
import { request } from './api';
import type { Bookmark, CreateBookmarkInput } from '../types/bookmark';

export const bookmarkService = {
  getAll: () => request<Bookmark[]>('/api/bookmarks'),
  create: (input: CreateBookmarkInput) =>
    request<Bookmark>('/api/bookmarks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  update: (id: string, input: Partial<CreateBookmarkInput>) =>
    request<Bookmark>(`/api/bookmarks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  delete: (id: string) =>
    request<void>(`/api/bookmarks/${id}`, { method: 'DELETE' }),
};
```

```typescript
// src/hooks/useBookmarks.ts — 自定义 Hook（封装业务逻辑）
import { useState, useEffect, useCallback } from 'react';
import { bookmarkService } from '../services/bookmarkService';
import type { Bookmark, CreateBookmarkInput } from '../types/bookmark';

interface UseBookmarksResult {
  bookmarks: Bookmark[];
  loading: boolean;
  error: string | null;
  addBookmark: (input: CreateBookmarkInput) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useBookmarks(): UseBookmarksResult {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookmarkService.getAll();
      setBookmarks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const addBookmark = useCallback(async (input: CreateBookmarkInput) => {
    const newBookmark = await bookmarkService.create(input);
    setBookmarks(prev => [...prev, newBookmark]);
  }, []);

  const deleteBookmark = useCallback(async (id: string) => {
    await bookmarkService.delete(id);
    setBookmarks(prev => prev.filter(b => b.id !== id));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { bookmarks, loading, error, addBookmark, deleteBookmark, refresh };
}
```

```typescript
// src/App.tsx — 使用上述 Hook 的组件
import { useState } from 'react';
import { useBookmarks } from './hooks/useBookmarks';
import type { CreateBookmarkInput } from './types/bookmark';

function App() {
  const { bookmarks, loading, error, addBookmark, deleteBookmark, refresh } = useBookmarks();
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !url) return;
    const input: CreateBookmarkInput = { title, url };
    await addBookmark(input);
    setTitle('');
    setUrl('');
  };

  if (loading) return <div>加载中...</div>;
  if (error) return <div>错误: {error} <button onClick={refresh}>重试</button></div>;

  return (
    <div>
      <h1>书签管理</h1>

      <form onSubmit={handleAdd}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="标题" />
        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="URL" />
        <button type="submit">添加</button>
      </form>

      <ul>
        {bookmarks.map(bookmark => (
          <li key={bookmark.id}>
            <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
              {bookmark.title}
            </a>
            <button onClick={() => deleteBookmark(bookmark.id)}>删除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
```

---

## 总结对照表

| 概念 | Java 世界 | React 世界 |
|------|----------|-----------|
| 组件通信 | 方法调用、事件监听 | Props + 回调 |
| 全局状态 | CDI / Spring Context | React Context |
| 状态管理 | @Service 单例 Bean | Zustand Store |
| HTTP 请求 | RestTemplate / WebClient | fetch / axios |
| 请求封装 | Repository 层 | services/ + 自定义 Hook |
| 输入验证 | Bean Validation (@Valid) | Zod Schema |
| 类型共享 | 共享 JAR 包 | 共享类型包 / Zod |
| 依赖注入 | @Inject / @Autowired | Props / Context / Store |

---

## 动手练习

1. 创建一个 `ThemeContext`，实现全局主题切换（亮色/暗色）
2. 封装 `api.ts` 通用请求函数，对接项目 13 的书签 API
3. 实现 `useFetch` 自定义 Hook，处理 loading/error/data 三种状态
4. 用 Zustand 创建一个简单的购物车 Store（添加、删除、计算总价）
5. 用 Zod 定义一个表单的 Schema，并在提交时验证数据
