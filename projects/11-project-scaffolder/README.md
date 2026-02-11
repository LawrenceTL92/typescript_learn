# 项目 11：项目脚手架生成器

> 第四部分：Node.js 工具开发实践 — CLI 框架与交互式输入

## 项目目标

构建一个交互式 CLI 工具，通过问答方式收集用户需求，从内置模板生成完整的项目结构，并自动初始化 Git 仓库和安装依赖。类似 `create-vite`、`create-next-app` 等脚手架工具。

## 核心知识点

- commander 命令行框架
- @inquirer/prompts 交互式输入
- chalk 彩色终端输出
- ora 加载动画
- fs/promises 文件操作
- child_process 执行外部命令
- 模板变量替换

## 功能需求

### 基本功能

1. **交互式询问**：
   - 项目名称（验证合法性）
   - 项目描述
   - 模板类型选择：`node-cli` / `express-api` / `react-app`
2. **从内置模板复制文件**：每种模板有对应的文件结构
3. **模板变量替换**：将 `{{projectName}}`、`{{description}}` 等替换为实际值
4. **自动初始化 Git 仓库**：`git init` + 初始提交
5. **自动安装依赖**：`pnpm install`
6. **支持非交互模式**：`--template` 和 `--name` 参数跳过交互

### 命令行接口

```bash
# 交互式模式（默认）
npx tsx src/index.ts

# 非交互式模式
npx tsx src/index.ts --name my-app --template node-cli

# 指定输出目录
npx tsx src/index.ts --name my-app --template express-api --output ./projects

# 跳过 git init
npx tsx src/index.ts --name my-app --template node-cli --no-git

# 跳过安装依赖
npx tsx src/index.ts --name my-app --template node-cli --no-install
```

### 模板结构

**node-cli 模板：**

```
{{projectName}}/
├── package.json
├── tsconfig.json
├── src/
│   └── index.ts
├── .gitignore
└── README.md
```

**express-api 模板：**

```
{{projectName}}/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── index.ts
│   └── middleware/
│       └── error-handler.ts
├── .gitignore
├── .env.example
└── README.md
```

**react-app 模板：**

```
{{projectName}}/
├── package.json
├── tsconfig.json
├── index.html
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   └── App.css
├── .gitignore
└── README.md
```

### 模板变量

在模板文件中使用以下变量，生成时自动替换：

| 变量 | 含义 | 示例 |
|------|------|------|
| `{{projectName}}` | 项目名称 | `my-awesome-app` |
| `{{description}}` | 项目描述 | `A CLI tool for...` |
| `{{year}}` | 当前年份 | `2024` |
| `{{author}}` | 作者名 | 从 git config 读取 |

## 实现提示

### 1. 模板存储方式

模板可以硬编码在 TypeScript 代码中（使用 Map 或对象存储文件内容），这样无需管理外部模板目录：

```typescript
const templates: Record<string, Record<string, string>> = {
  'node-cli': {
    'package.json': `{
  "name": "{{projectName}}",
  "version": "0.1.0",
  ...
}`,
    'src/index.ts': `#!/usr/bin/env node
console.log('Hello from {{projectName}}!');
`,
  },
  // ...
};
```

### 2. 项目名验证规则

```typescript
// npm 包名规则：
// - 小写字母、数字、连字符、下划线
// - 不能以 . 或 _ 开头
// - 长度 1-214
const isValidName = /^[a-z0-9][a-z0-9._-]*$/.test(name) && name.length <= 214;
```

### 3. 文件写入需要先创建目录

```typescript
// 写入 src/routes/index.ts 前，需要先确保 src/routes/ 目录存在
await mkdir(path.dirname(filePath), { recursive: true });
await writeFile(filePath, content, 'utf-8');
```

## 开发步骤

1. 定义模板数据结构和内容
2. 实现 commander 命令和选项定义
3. 实现 @inquirer/prompts 交互式询问
4. 实现模板变量替换函数
5. 实现文件生成（创建目录 + 写入文件）
6. 实现 git init + 初始提交
7. 实现 pnpm install
8. 添加 ora spinner 和 chalk 彩色输出
9. 测试：在临时目录中生成项目并验证

## 运行方式

```bash
# 安装依赖
pnpm install

# 运行骨架代码
npx tsx src/index.ts

# 运行参考答案
npx tsx src/solution.ts
npx tsx src/solution.ts --name test-app --template node-cli
```
