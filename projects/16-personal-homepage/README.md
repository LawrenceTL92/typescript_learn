# 项目 16：静态个人主页

> 第六部分 - 实践项目 | Vite + 原生 TypeScript（不使用 React）

---

## 项目目标

用 Vite + 原生 TypeScript 构建一个静态个人主页，练习前端工具链和类型安全的 DOM 操作。

---

## 功能需求

### 基础功能

1. **个人简介区域**
   - 头像展示
   - 姓名和简介文字
   - 社交链接（GitHub、博客等）

2. **技能列表**
   - 用 TypeScript 动态渲染技能标签
   - 技能数据定义为类型安全的数组

3. **项目展示**
   - 以卡片布局展示个人项目
   - 包含项目名称、描述、技术栈、链接
   - 数据驱动渲染（不硬编码 HTML）

4. **响应式布局**
   - 桌面端和移动端自适应
   - 使用 CSS Grid 或 Flexbox

5. **暗色/亮色主题切换**
   - 点击按钮切换主题
   - 主题选择持久化到 localStorage
   - 使用 CSS 自定义属性（CSS Variables）实现

### 技术要求

- **Vite** 作为构建工具（使用 `vanilla-ts` 模板）
- **纯 TypeScript**，不使用 React 或其他框架
- 所有 DOM 操作使用类型安全的方式
- ESM 模块化组织代码
- 使用 CSS 自定义属性实现主题系统

---

## 项目结构

```
16-personal-homepage/
├── index.html           # 入口 HTML
├── package.json         # 项目配置
├── tsconfig.json        # TypeScript 配置
├── src/
│   ├── main.ts          # 入口文件
│   ├── style.css        # 全局样式
│   ├── data.ts          # 个人数据定义
│   ├── types.ts         # 类型定义
│   ├── theme.ts         # 主题切换逻辑
│   └── render.ts        # DOM 渲染函数
└── public/
    └── avatar.png       # 头像图片（自行放入）
```

---

## 实现提示

### 1. 类型定义

```typescript
// src/types.ts
export interface Profile {
  name: string;
  title: string;
  bio: string;
  avatar: string;
  links: SocialLink[];
}

export interface SocialLink {
  name: string;
  url: string;
  icon?: string;
}

export interface Skill {
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: string;
}

export interface Project {
  name: string;
  description: string;
  techStack: string[];
  url?: string;
  github?: string;
}

export type Theme = 'light' | 'dark';
```

### 2. 类型安全的 DOM 操作

```typescript
// 使用泛型获取 DOM 元素
function getElement<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) {
    throw new Error(`元素未找到: ${selector}`);
  }
  return el;
}

// 创建元素的辅助函数
function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: {
    className?: string;
    textContent?: string;
    innerHTML?: string;
  }
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (options?.className) el.className = options.className;
  if (options?.textContent) el.textContent = options.textContent;
  if (options?.innerHTML) el.innerHTML = options.innerHTML;
  return el;
}
```

### 3. 主题切换

```typescript
// 使用 CSS 自定义属性实现主题
// CSS 中定义：
// :root { --bg-color: #ffffff; --text-color: #333333; }
// [data-theme="dark"] { --bg-color: #1a1a2e; --text-color: #e0e0e0; }

function toggleTheme(): void {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
}
```

---

## 运行方式

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

---

## 扩展挑战

- [ ] 添加页面滚动动画效果（Intersection Observer）
- [ ] 添加打字机效果展示简介文字
- [ ] 使用 CSS Grid 实现瀑布流项目展示
- [ ] 添加 i18n 国际化支持（中/英切换）
- [ ] 接入 GitHub API 动态获取项目列表

---

## 学习要点

| 知识点 | 说明 |
|--------|------|
| Vite 开发工作流 | 创建项目、HMR 开发、生产构建 |
| TypeScript DOM 操作 | `querySelector<T>`、类型安全事件处理 |
| CSS 自定义属性 | 主题系统实现 |
| localStorage | 持久化用户偏好 |
| 响应式设计 | Media Queries、Flexbox/Grid |
| ESM 模块化 | 代码组织和导入导出 |
