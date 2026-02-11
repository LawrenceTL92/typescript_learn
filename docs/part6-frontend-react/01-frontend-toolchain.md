# 前端工具链

> 第六部分 - 第 1 节 | 面向 Java 工程师的前端开发入门

---

## 1. 前端开发与后端的区别

### 两个不同的运行环境

作为 Java 工程师，你已经习惯了"写代码 → 编译 → 在服务器上运行"的模式。前端开发的核心区别在于：**你的代码最终运行在用户的浏览器里，而不是服务器上。**

```
后端（你熟悉的）：
  Java/TS 代码 → 编译 → 服务器（JVM / Node.js）执行
  ✅ 你控制运行环境
  ✅ 可以访问文件系统、数据库
  ✅ 统一的 Node.js 版本

前端（新领域）：
  TS/JSX 代码 → 构建工具转换 → 浏览器下载并执行
  ⚠️ 用户的浏览器版本各不相同
  ⚠️ 不能访问文件系统
  ⚠️ 需要考虑网络传输大小
```

### 浏览器环境 vs Node.js 环境

| 特性 | Node.js（后端） | 浏览器（前端） |
|------|----------------|---------------|
| 全局对象 | `global` / `globalThis` | `window` / `globalThis` |
| 模块系统 | ESM / CommonJS 原生支持 | ESM（需要 `<script type="module">`） |
| 文件访问 | `fs` 模块，自由读写 | 无文件系统（只有 File API 用于用户上传） |
| 网络请求 | `http` 模块 / `fetch` | `fetch` / `XMLHttpRequest` |
| DOM 操作 | 无 DOM | `document.querySelector()` 等 |
| TypeScript | `tsx`/`ts-node` 直接运行 | 不支持，必须先编译为 JS |
| JSX | 不原生支持 | 不原生支持，需要编译 |

**Java 工程师的理解方式：**
- Node.js 后端 ≈ Java 后端（Spring Boot 跑在服务器上）
- 浏览器前端 ≈ Android 客户端（代码下载到用户设备上运行）

---

## 2. 为什么需要构建工具

### 浏览器的限制

浏览器原生只能执行 JavaScript，不能直接运行以下内容：

```
❌ TypeScript    → 浏览器不认识 .ts 文件
❌ JSX/TSX       → 浏览器不认识 <Component /> 语法
❌ CSS Modules   → 浏览器不支持 import styles from './x.module.css'
❌ npm 包        → 浏览器不认识 import React from 'react'
❌ 新语法        → 旧浏览器不支持 ?. ?? 等新语法
```

### 构建工具做什么

构建工具的核心工作就是**把你写的源代码转换成浏览器能运行的文件**：

```
源代码                          构建产物
├── src/                        ├── dist/
│   ├── App.tsx (TypeScript)    │   ├── index.html
│   ├── utils.ts                │   ├── assets/
│   ├── style.module.css        │   │   ├── index-a1b2c3.js  (所有 JS 合并、压缩)
│   └── logo.svg                │   │   ├── index-d4e5f6.css (所有 CSS 合并、压缩)
│                               │   │   └── logo-g7h8i9.svg
└── package.json                └──
```

**Java 工程师的类比：**

| 构建步骤 | Java (Maven) | 前端 (Vite) |
|---------|-------------|-------------|
| 编译 | `javac` → `.class` | `esbuild/SWC` → `.js` |
| 打包 | `jar`/`war` 打包 | 合并为几个 JS/CSS 文件 |
| 优化 | ProGuard 混淆 | 代码压缩、Tree Shaking |
| 资源处理 | `resources/` 复制 | 图片压缩、CSS 处理 |
| 产物 | `target/app.jar` | `dist/` 目录 |
| 部署 | Tomcat / 容器 | Nginx / CDN |

---

## 3. Vite 详解

### 什么是 Vite

**Vite**（读音类似法语"快"）是现代前端的主流构建工具，由 Vue.js 的作者尤雨溪开发。

**Java 类比：** Vite ≈ Maven + 内嵌 Tomcat（构建 + 开发服务器一体化）

```
Maven 工作流：
  mvn compile → mvn package → java -jar app.jar
  每次改代码都要重新编译打包，很慢

Vite 工作流：
  开发时：启动 dev server → 按需编译，改代码即时生效（HMR）
  上线时：vite build → 输出优化后的静态文件
```

### 3.1 创建 Vite 项目

```bash
# 创建一个 React + TypeScript 项目
npm create vite@latest my-react-app -- --template react-ts

# 进入目录并安装依赖
cd my-react-app
npm install

# 启动开发服务器
npm run dev
```

创建后的项目结构：

```
my-react-app/
├── index.html              # 入口 HTML（注意：在根目录，不在 public 中）
├── package.json
├── tsconfig.json            # TypeScript 配置
├── tsconfig.node.json       # Node.js 环境的 TS 配置（Vite 配置文件用）
├── vite.config.ts           # Vite 配置文件
├── public/                  # 静态资源（不经过构建处理）
│   └── vite.svg
└── src/
    ├── main.tsx             # 应用入口
    ├── App.tsx              # 根组件
    ├── App.css
    ├── index.css
    └── vite-env.d.ts        # Vite 类型声明
```

**对比 Maven 项目结构：**

```
Java 项目              →  Vite 前端项目
pom.xml               →  package.json
src/main/java/         →  src/
src/main/resources/    →  public/
target/                →  dist/
mvnw                   →  （npm 自带）
```

### 3.2 开发服务器与 HMR

启动 `npm run dev` 后，Vite 会：

1. **启动开发服务器**（默认 `http://localhost:5173`）
2. **按需编译**：浏览器请求哪个文件，才编译哪个文件（不像 Webpack 一开始全部打包）
3. **HMR（Hot Module Replacement）**：修改代码后，浏览器**不刷新页面**就能看到变化

```typescript
// 修改这个组件的文字，保存后浏览器立刻更新，且页面状态保持不变
function App() {
  return <h1>Hello World</h1>;  // 改成 "你好世界"，瞬间生效
}
```

**Java 对比：**
- 传统 Java：改代码 → 重新编译 → 重启服务器 → 刷新浏览器（几十秒）
- Spring DevTools：改代码 → 自动重启（几秒）
- Vite HMR：改代码 → 浏览器立即更新（几十毫秒）

### 3.3 生产构建

```bash
# 构建生产版本
npm run build

# 预览生产构建结果
npm run preview
```

构建产物在 `dist/` 目录中：

```
dist/
├── index.html                      # 优化后的 HTML
└── assets/
    ├── index-BdH2kRsG.js           # 压缩后的 JS（带 hash 用于缓存）
    ├── index-CxRqMzL4.css          # 压缩后的 CSS
    └── logo-DqmKxK7P.svg           # 处理后的资源
```

**生产构建做了什么：**
- TypeScript → JavaScript 编译
- JSX → JavaScript 转换
- 代码压缩（Minification）
- Tree Shaking（移除未使用的代码，类似 Java 的 ProGuard）
- 代码分割（Code Splitting）
- 资源文件名加 hash（利于浏览器缓存）

### 3.4 配置文件 vite.config.ts

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  // 插件列表
  plugins: [
    react(),  // React 支持（JSX 转换、HMR 等）
  ],

  // 开发服务器配置
  server: {
    port: 3000,       // 端口号（默认 5173）
    open: true,        // 启动后自动打开浏览器
    // API 代理 —— 解决开发时跨域问题
    proxy: {
      '/api': {
        target: 'http://localhost:8080',  // 后端 API 地址
        changeOrigin: true,
      },
    },
  },

  // 构建配置
  build: {
    outDir: 'dist',          // 输出目录
    sourcemap: true,          // 生成 source map（便于调试线上问题）
  },

  // 路径别名（类似 Java 的包路径简写）
  resolve: {
    alias: {
      '@': '/src',            // import xx from '@/components/Button'
    },
  },
});
```

**Java 工程师重点理解 — API 代理：**

开发前端时，前端跑在 `localhost:3000`，后端跑在 `localhost:8080`。浏览器的**同源策略**会阻止跨域请求。Vite 的 `proxy` 配置相当于一个开发时反向代理：

```
浏览器请求 http://localhost:3000/api/bookmarks
    ↓ Vite 代理转发
后端接收 http://localhost:8080/api/bookmarks
```

这类似 Nginx 的 `proxy_pass` 配置，但只在开发环境使用。

---

## 4. CSS 方案选型

### 4.1 原生 CSS

最基础的方式，直接在组件中导入 CSS 文件：

```css
/* src/App.css */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
}

.title {
  font-size: 24px;
  color: #333;
}
```

```typescript
// src/App.tsx
import './App.css';

function App() {
  return (
    <div className="container">
      <h1 className="title">Hello</h1>
    </div>
  );
}
```

**问题：** 类名是全局的，大型项目中容易冲突。就像 Java 中不用包名直接定义类名一样危险。

### 4.2 CSS Modules

CSS Modules 自动给类名加上唯一的 hash 后缀，避免冲突：

```css
/* src/App.module.css */
.container {
  max-width: 1200px;
  margin: 0 auto;
}

.title {
  font-size: 24px;
  color: #333;
}
```

```typescript
// src/App.tsx
import styles from './App.module.css';

function App() {
  return (
    // styles.container 实际值类似 "_container_1a2b3"
    <div className={styles.container}>
      <h1 className={styles.title}>Hello</h1>
    </div>
  );
}
```

**Java 类比：** CSS Modules ≈ Java 的包机制，把类名限定在模块作用域内。

**TypeScript 类型支持：**

```typescript
// src/vite-env.d.ts 或 src/types/css.d.ts
// 告诉 TypeScript .module.css 文件导出的是什么类型
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
```

### 4.3 Tailwind CSS（实用优先）

Tailwind CSS 是"实用优先"（Utility-First）的 CSS 框架，直接在 HTML/JSX 中用预定义的类名：

```bash
# 安装 Tailwind CSS（Vite 项目）
npm install -D tailwindcss @tailwindcss/vite
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
});
```

```css
/* src/index.css */
@import "tailwindcss";
```

```typescript
// src/App.tsx — 使用 Tailwind 类名
function App() {
  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-gray-800">Hello</h1>
      <p className="mt-2 text-gray-600">这是一段描述文字</p>
      <button className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
        点击我
      </button>
    </div>
  );
}
```

**Tailwind 类名快速理解：**

| 类名 | 含义 | CSS 等价 |
|------|------|----------|
| `p-4` | padding: 1rem | `padding: 16px` |
| `mt-2` | margin-top: 0.5rem | `margin-top: 8px` |
| `text-2xl` | 字号 1.5rem | `font-size: 24px` |
| `font-bold` | 粗体 | `font-weight: bold` |
| `bg-blue-500` | 蓝色背景 | `background-color: #3b82f6` |
| `hover:bg-blue-600` | 悬停变深蓝 | `:hover { background-color: #2563eb }` |
| `flex items-center` | 弹性布局居中 | `display: flex; align-items: center` |
| `rounded` | 圆角 | `border-radius: 0.25rem` |

### 4.4 CSS-in-JS（了解即可）

CSS-in-JS 是在 JavaScript 中编写 CSS 的方案。代表库有 `styled-components`、`emotion`。

```typescript
// styled-components 示例（了解语法即可）
import styled from 'styled-components';

const Title = styled.h1`
  font-size: 24px;
  color: ${props => props.primary ? '#007bff' : '#333'};
`;

function App() {
  return <Title primary>Hello</Title>;
}
```

**当前趋势：** CSS-in-JS 在性能方面有争议（运行时计算样式），社区正在转向 Tailwind CSS 或 CSS Modules 等零运行时方案。**建议新项目优先选择 Tailwind CSS 或 CSS Modules。**

### CSS 方案选型建议

| 方案 | 适用场景 | 优缺点 |
|------|---------|--------|
| 原生 CSS | 小型项目、Demo | 简单，但类名易冲突 |
| CSS Modules | 中型项目 | 模块化，学习成本低 |
| Tailwind CSS | 中大型项目（推荐） | 开发效率高，需要记忆类名 |
| CSS-in-JS | 高度动态样式 | 运行时开销，不推荐新项目 |

---

## 5. 前端项目结构组织最佳实践

### 基础项目结构

```
src/
├── main.tsx                 # 应用入口（类比 Java 的 main 方法）
├── App.tsx                  # 根组件
├── components/              # 通用组件（类比 Java 的 common 包）
│   ├── Button.tsx
│   ├── Modal.tsx
│   └── Layout/
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── index.ts         # 统一导出
├── pages/                   # 页面组件（类比 Java 的 Controller）
│   ├── Home.tsx
│   ├── About.tsx
│   └── NotFound.tsx
├── hooks/                   # 自定义 Hook（类比 Java 的 Service）
│   ├── useAuth.ts
│   └── useBookmarks.ts
├── types/                   # 类型定义（类比 Java 的 Model/DTO）
│   ├── bookmark.ts
│   └── user.ts
├── services/                # API 请求封装（类比 Java 的 Repository）
│   ├── api.ts               # 通用请求函数
│   └── bookmarkService.ts
├── utils/                   # 工具函数
│   └── format.ts
└── assets/                  # 静态资源（图片、字体）
    └── logo.svg
```

**Java 工程师的映射理解：**

```
Java Spring 项目             →  React 前端项目
Controller                   →  pages/ (页面组件)
Service                      →  hooks/ (业务逻辑)
Repository                   →  services/ (API 请求)
DTO / Model                  →  types/ (类型定义)
common / util                →  components/ + utils/
```

### 组件文件组织

```typescript
// 方式一：单文件组件（推荐简单组件）
// src/components/Button.tsx
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return (
    <button className={`btn btn-${variant}`} onClick={onClick}>
      {label}
    </button>
  );
}
```

```typescript
// 方式二：文件夹组件（推荐复杂组件）
// src/components/Modal/
// ├── Modal.tsx        # 组件实现
// ├── Modal.module.css # 组件样式
// ├── Modal.test.tsx   # 组件测试
// └── index.ts         # 统一导出

// src/components/Modal/index.ts
export { Modal } from './Modal';
export type { ModalProps } from './Modal';
```

### 统一导出（Barrel Export）

```typescript
// src/components/index.ts — 统一导出所有组件
export { Button } from './Button';
export { Modal } from './Modal';
export { Header } from './Layout/Header';
export { Footer } from './Layout/Footer';

// 使用时可以从一个路径导入多个组件
import { Button, Modal, Header } from '@/components';
```

**Java 类比：** 这类似于 Java 的 `package-info.java` 或者在包级别提供统一的公开 API。

---

## 6. 环境变量在前端的使用

### 浏览器环境变量的特殊性

后端的环境变量（`process.env`）只在服务器端可用。前端代码运行在浏览器中，不能访问 `process.env`。Vite 提供了 `import.meta.env` 来在前端使用环境变量。

**安全警告：** 前端环境变量会被打包到 JS 文件中，用户可以在浏览器开发者工具中看到。**绝对不要在前端放密钥、密码等敏感信息！**

### 使用方式

创建 `.env` 文件：

```bash
# .env — 所有环境
VITE_APP_TITLE=我的应用
VITE_API_BASE_URL=http://localhost:8080

# .env.development — 开发环境
VITE_API_BASE_URL=http://localhost:8080

# .env.production — 生产环境
VITE_API_BASE_URL=https://api.example.com
```

**重要规则：** Vite 中只有以 `VITE_` 开头的变量才会暴露给前端代码。这是一个安全设计。

```typescript
// 在代码中使用
console.log(import.meta.env.VITE_APP_TITLE);     // "我的应用"
console.log(import.meta.env.VITE_API_BASE_URL);   // "http://localhost:8080"
console.log(import.meta.env.MODE);                 // "development" 或 "production"
console.log(import.meta.env.DEV);                  // true（开发模式）
console.log(import.meta.env.PROD);                 // false（开发模式）
```

### TypeScript 类型支持

```typescript
// src/vite-env.d.ts — 为环境变量添加类型定义
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_API_BASE_URL: string;
  // 更多环境变量...
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### 实际使用示例

```typescript
// src/services/api.ts
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function fetchBookmarks(): Promise<Bookmark[]> {
  const response = await fetch(`${BASE_URL}/api/bookmarks`);
  if (!response.ok) {
    throw new Error(`API 请求失败: ${response.status}`);
  }
  return response.json();
}
```

**Java 类比：**

```
Java                                    前端 (Vite)
application.properties                  .env
application-dev.properties              .env.development
application-prod.properties             .env.production
@Value("${app.title}")                  import.meta.env.VITE_APP_TITLE
Spring Profile (dev/prod)               import.meta.env.MODE
```

---

## 7. 完整示例：从零创建一个 Vite + TypeScript 项目

### 步骤一：创建项目

```bash
# 创建纯 TypeScript 项目（不使用框架）
npm create vite@latest my-site -- --template vanilla-ts
cd my-site
npm install
```

### 步骤二：项目结构

```
my-site/
├── index.html           # 入口 HTML
├── package.json
├── tsconfig.json
├── vite.config.ts       # （如需自定义配置则创建）
├── public/
│   └── favicon.svg
└── src/
    ├── main.ts           # 入口 TypeScript
    ├── style.css         # 全局样式
    └── types.ts          # 类型定义
```

### 步骤三：入口 HTML

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>我的网站</title>
</head>
<body>
  <div id="app"></div>
  <!-- Vite 会自动处理这个 script 标签 -->
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

### 步骤四：TypeScript 入口

```typescript
// src/types.ts
export interface SiteConfig {
  title: string;
  description: string;
  links: Array<{
    name: string;
    url: string;
    icon?: string;
  }>;
}

// src/main.ts
import './style.css';
import type { SiteConfig } from './types';

const config: SiteConfig = {
  title: '张三的个人主页',
  description: '全栈工程师 | TypeScript 爱好者',
  links: [
    { name: 'GitHub', url: 'https://github.com/zhangsan' },
    { name: '博客', url: 'https://blog.zhangsan.dev' },
  ],
};

function render(config: SiteConfig): void {
  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) return;

  app.innerHTML = `
    <header>
      <h1>${config.title}</h1>
      <p>${config.description}</p>
    </header>
    <nav>
      ${config.links
        .map(link => `<a href="${link.url}" target="_blank">${link.name}</a>`)
        .join('')}
    </nav>
  `;
}

render(config);
```

### 步骤五：运行和构建

```bash
# 开发模式（HMR 热更新）
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

---

## 总结对照表

| 概念 | Java 世界 | 前端世界 |
|------|----------|---------|
| 构建工具 | Maven / Gradle | Vite |
| 编译 | javac → .class | esbuild/SWC → .js |
| 开发服务器 | Spring Boot DevTools | Vite Dev Server (HMR) |
| 产物 | .jar / .war | dist/ (HTML + JS + CSS) |
| 部署 | Tomcat / Docker | Nginx / CDN |
| 依赖管理 | pom.xml | package.json |
| 环境变量 | application.properties | .env + import.meta.env |
| 代码组织 | 包 (package) | 目录 + Barrel Export |
| CSS 隔离 | 不适用 | CSS Modules / Tailwind |
| 构建配置 | pom.xml 插件 | vite.config.ts |

---

## 动手练习

1. 用 `npm create vite@latest` 创建一个 `vanilla-ts` 模板项目，启动开发服务器
2. 修改 `src/main.ts` 中的文字，观察 HMR 热更新效果
3. 执行 `npm run build`，查看 `dist/` 目录中的构建产物
4. 创建 `.env` 文件，尝试使用 `import.meta.env.VITE_` 前缀的环境变量
5. 尝试配置 `vite.config.ts` 中的 `server.port` 修改开发端口
