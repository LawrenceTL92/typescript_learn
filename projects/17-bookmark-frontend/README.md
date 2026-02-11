# 项目 17：书签管理前端

> 第六部分 - 实践项目 | Vite + React + TypeScript

---

## 项目目标

用 Vite + React + TypeScript 构建一个书签管理前端应用，对接项目 13 的书签 API。
练习 React 组件化开发、Hooks、类型安全的前后端交互。

---

## 功能需求

### 核心功能

1. **书签列表展示**
   - 卡片布局展示书签
   - 显示标题、URL、描述、标签、创建时间
   - 空状态提示

2. **添加书签**
   - 表单输入：标题、URL、描述、标签
   - 表单验证（标题和 URL 必填）
   - 提交后刷新列表

3. **编辑/删除书签**
   - 编辑：点击编辑按钮，表单回填数据
   - 删除：确认后删除，乐观更新

4. **按标签过滤**
   - 展示所有标签列表
   - 点击标签过滤书签
   - 支持清除过滤

5. **搜索功能**
   - 按标题或 URL 搜索
   - 输入防抖（300ms）
   - 高亮匹配文字（扩展）

### 技术要求

- Vite + React + TypeScript
- 组件拆分清晰
- 自定义 Hook 封装业务逻辑
- 类型安全的 API 请求

---

## 组件设计

```
App
├── SearchBar          — 搜索输入框
├── TagFilter          — 标签过滤器
├── BookmarkList       — 书签列表容器
│   └── BookmarkCard   — 单个书签卡片（展示、删除、编辑入口）
├── BookmarkForm       — 添加/编辑书签表单（可复用）
└── LoadingSpinner     — 加载状态指示器
```

---

## 项目结构

```
17-bookmark-frontend/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                 # 应用入口
    ├── App.tsx                  # 根组件
    ├── index.css                # 全局样式
    ├── types/
    │   └── bookmark.ts          # 书签相关类型定义
    ├── services/
    │   ├── api.ts               # 通用请求封装
    │   └── bookmarkService.ts   # 书签 API 服务
    ├── hooks/
    │   ├── useBookmarks.ts      # 书签数据管理 Hook
    │   └── useDebounce.ts       # 防抖 Hook
    └── components/
        ├── BookmarkCard.tsx     # 书签卡片组件
        ├── BookmarkForm.tsx     # 书签表单组件
        ├── SearchBar.tsx        # 搜索栏组件
        └── TagFilter.tsx        # 标签过滤组件
```

---

## API 接口（对接项目 13）

假设项目 13 的 API 地址为 `http://localhost:3000`：

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/bookmarks` | 获取所有书签 |
| GET | `/api/bookmarks/:id` | 获取单个书签 |
| POST | `/api/bookmarks` | 创建书签 |
| PUT | `/api/bookmarks/:id` | 更新书签 |
| DELETE | `/api/bookmarks/:id` | 删除书签 |

---

## 实现提示

### 1. 自定义 Hook: useBookmarks

```typescript
// src/hooks/useBookmarks.ts
export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 加载书签列表
  const fetchBookmarks = async () => { /* ... */ };
  // 添加书签
  const addBookmark = async (input: CreateBookmarkInput) => { /* ... */ };
  // 更新书签
  const updateBookmark = async (id: string, input: Partial<CreateBookmarkInput>) => { /* ... */ };
  // 删除书签
  const deleteBookmark = async (id: string) => { /* ... */ };

  useEffect(() => { fetchBookmarks(); }, []);

  return { bookmarks, loading, error, addBookmark, updateBookmark, deleteBookmark, refresh: fetchBookmarks };
}
```

### 2. 组件 Props 类型

```typescript
// BookmarkCard
interface BookmarkCardProps {
  bookmark: Bookmark;
  onEdit: (bookmark: Bookmark) => void;
  onDelete: (id: string) => void;
}

// BookmarkForm
interface BookmarkFormProps {
  initialData?: Bookmark;  // 编辑模式时传入
  onSubmit: (input: CreateBookmarkInput) => Promise<void>;
  onCancel?: () => void;
}

// SearchBar
interface SearchBarProps {
  onSearch: (keyword: string) => void;
}

// TagFilter
interface TagFilterProps {
  tags: string[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
}
```

---

## 运行方式

```bash
# 安装依赖
npm install

# 启动开发服务器（确保项目 13 的 API 也在运行）
npm run dev

# 生产构建
npm run build
```

---

## 扩展挑战

- [ ] 添加书签收藏/置顶功能
- [ ] 实现拖拽排序（react-beautiful-dnd）
- [ ] 添加书签分组/文件夹功能
- [ ] 导入/导出书签（JSON 格式）
- [ ] 使用 Zustand 替代自定义 Hook 管理状态

---

## 学习要点

| 知识点 | 说明 |
|--------|------|
| React 函数组件 | Props 类型定义、组件拆分 |
| 自定义 Hook | 封装业务逻辑（useBookmarks） |
| 表单处理 | 受控组件、表单验证 |
| API 请求 | fetch 封装、错误处理 |
| 条件渲染 | loading / error / empty / data 状态 |
| 列表渲染 | key、过滤、搜索 |
