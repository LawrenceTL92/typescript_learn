# 项目 18：待办事项前端（完整全栈）

> 第六部分 - 实践项目 | Vite + React + TypeScript + Zustand + React Router

---

## 项目目标

用 Vite + React + TypeScript 构建一个完整的待办事项前端应用，对接项目 14 的待办 API。
这是一个完整的全栈应用前端，综合运用本部分学到的所有知识。

---

## 功能需求

### 核心功能

1. **用户登录界面**
   - 登录表单（用户名 + 密码）
   - 登录状态持久化（token 存 localStorage）
   - 未登录时自动跳转到登录页

2. **待办列表管理**
   - 创建新列表
   - 切换列表（侧边栏）
   - 删除列表
   - 默认列表（"未分类"）

3. **任务 CRUD**
   - 添加任务（输入框 + 回车提交）
   - 切换完成状态（复选框）
   - 编辑任务（双击编辑、回车保存、Esc 取消）
   - 删除任务

4. **按状态过滤**
   - 全部 / 未完成 / 已完成
   - 显示各状态的数量

5. **拖拽排序（可选扩展）**
   - 任务可拖拽调整顺序
   - 排序结果持久化

### 技术要求

- Vite + React + TypeScript
- **Zustand** 或 **Context** 管理全局状态
- **React Router** 实现页面路由
- 前后端**共享类型定义**
- 类型安全的 API 请求

---

## 页面路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/login` | 登录页 | 未登录时显示 |
| `/` | 主页 | 待办列表（需要登录） |
| `/lists/:listId` | 指定列表 | 显示某个列表的任务 |

---

## 组件设计

```
App
├── LoginPage           — 登录页面
└── MainLayout          — 主布局（需要登录）
    ├── Sidebar          — 侧边栏
    │   ├── UserInfo     — 用户信息 + 退出按钮
    │   └── ListNav      — 列表导航
    │       └── ListItem — 单个列表项
    └── TaskPanel        — 任务面板
        ├── TaskInput    — 新任务输入框
        ├── TaskFilter   — 状态过滤器
        └── TaskList     — 任务列表
            └── TaskItem — 单个任务项
```

---

## 项目结构

```
18-todo-frontend/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                 # 应用入口
    ├── App.tsx                  # 根组件（路由配置）
    ├── index.css                # 全局样式
    ├── types/                   # 前后端共享类型
    │   ├── user.ts
    │   ├── list.ts
    │   └── task.ts
    ├── services/                # API 服务层
    │   ├── api.ts               # 通用请求（带 token）
    │   ├── authService.ts       # 认证 API
    │   ├── listService.ts       # 列表 API
    │   └── taskService.ts       # 任务 API
    ├── stores/                  # Zustand 状态管理
    │   ├── authStore.ts         # 认证状态
    │   └── todoStore.ts         # 待办状态
    ├── hooks/                   # 自定义 Hook
    │   └── useAuth.ts           # 认证守卫
    ├── pages/                   # 页面组件
    │   ├── LoginPage.tsx
    │   └── MainLayout.tsx
    └── components/              # UI 组件
        ├── Sidebar.tsx
        ├── TaskInput.tsx
        ├── TaskFilter.tsx
        ├── TaskList.tsx
        └── TaskItem.tsx
```

---

## 实现提示

### 1. 前后端共享类型

```typescript
// src/types/task.ts — 与项目 14 的类型保持一致
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  listId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  listId: string;
}

export type TaskFilter = 'all' | 'active' | 'completed';
```

### 2. Zustand Store

```typescript
// src/stores/authStore.ts
import { create } from 'zustand';

interface AuthState {
  token: string | null;
  user: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoggedIn: false,
  login: async (username, password) => { /* ... */ },
  logout: () => { /* ... */ },
  checkAuth: () => { /* ... */ },
}));
```

### 3. React Router 配置

```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<TaskPanel />} />
          <Route path="lists/:listId" element={<TaskPanel />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### 4. 路由守卫

```typescript
// 保护需要登录的路由
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore(state => state.isLoggedIn);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
```

---

## 运行方式

```bash
# 安装依赖
npm install

# 启动开发服务器（确保项目 14 的 API 也在运行）
npm run dev

# 生产构建
npm run build
```

---

## 扩展挑战

- [ ] 添加拖拽排序功能（@hello-pangea/dnd）
- [ ] 添加任务截止日期
- [ ] 添加任务优先级标记
- [ ] 实现 PWA 离线支持
- [ ] 添加键盘快捷键支持
- [ ] 实现暗色主题

---

## 学习要点

| 知识点 | 说明 |
|--------|------|
| React Router | 页面路由、路由守卫、URL 参数 |
| Zustand | 全局状态管理（auth、todo） |
| 类型共享 | 前后端使用相同的类型定义 |
| Token 认证 | JWT 存储、请求自动携带、过期处理 |
| 组件拆分 | 页面组件 vs UI 组件 |
| 表单交互 | 输入框提交、双击编辑、键盘事件 |
