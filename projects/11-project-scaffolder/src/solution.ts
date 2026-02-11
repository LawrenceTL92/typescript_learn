/**
 * 项目 11：项目脚手架生成器 — 参考答案
 *
 * 功能：交互式创建项目，从内置模板生成文件，自动 git init 和 pnpm install
 *
 * 用法：
 *   npx tsx src/solution.ts
 *   npx tsx src/solution.ts --name my-app --template node-cli
 *   npx tsx src/solution.ts --name my-api --template express-api --no-install
 */

import { Command } from 'commander';
import { input, select, confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import ora from 'ora';
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

// ==================== 类型定义 ====================

type TemplateType = 'node-cli' | 'express-api' | 'react-app';

interface ProjectConfig {
  name: string;
  description: string;
  template: TemplateType;
  outputDir: string;
  initGit: boolean;
  installDeps: boolean;
}

interface TemplateVars {
  projectName: string;
  description: string;
  year: string;
  author: string;
}

// ==================== 模板定义 ====================

function getTemplates(): Record<TemplateType, Record<string, string>> {
  return {
    'node-cli': {
      'package.json': `{
  "name": "{{projectName}}",
  "version": "0.1.0",
  "description": "{{description}}",
  "type": "module",
  "bin": {
    "{{projectName}}": "./dist/index.js"
  },
  "files": ["dist"],
  "scripts": {
    "dev": "tsx src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "commander": "^12.0.0",
    "chalk": "^5.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.6.0"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}
`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true
  },
  "include": ["src/**/*"]
}
`,
      'src/index.ts': `#!/usr/bin/env node

/**
 * {{projectName}}
 * {{description}}
 */

import { Command } from 'commander';
import chalk from 'chalk';

const program = new Command();

program
  .name('{{projectName}}')
  .description('{{description}}')
  .version('0.1.0');

program
  .argument('[input]', '输入参数')
  .option('-v, --verbose', '详细输出')
  .action((input: string | undefined, options: { verbose?: boolean }) => {
    console.log(chalk.green('Hello from {{projectName}}!'));

    if (input) {
      console.log(\`输入: \${input}\`);
    }

    if (options.verbose) {
      console.log(chalk.gray('详细模式已开启'));
    }
  });

program.parse();
`,
      '.gitignore': `node_modules/
dist/
*.js
!*.config.js
.env
.env.local
`,
      'README.md': `# {{projectName}}

{{description}}

## 安装

\`\`\`bash
pnpm install
\`\`\`

## 开发

\`\`\`bash
pnpm dev
\`\`\`

## 构建

\`\`\`bash
pnpm build
\`\`\`

## 许可证

MIT (c) {{year}} {{author}}
`,
    },

    'express-api': {
      'package.json': `{
  "name": "{{projectName}}",
  "version": "0.1.0",
  "description": "{{description}}",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "express": "^4.21.0",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@types/express": "^5.0.0",
    "@types/cors": "^2.8.17",
    "tsx": "^4.0.0",
    "typescript": "^5.6.0"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}
`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true
  },
  "include": ["src/**/*"]
}
`,
      'src/index.ts': `/**
 * {{projectName}} — API 服务入口
 * {{description}}
 */

import express from 'express';
import cors from 'cors';
import { router } from './routes/index.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();
const PORT = parseInt(process.env.PORT ?? '3000', 10);

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api', router);

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use(errorHandler);

// 启动服务
app.listen(PORT, () => {
  console.log(\`{{projectName}} 服务已启动: http://localhost:\${PORT}\`);
  console.log(\`健康检查: http://localhost:\${PORT}/health\`);
});
`,
      'src/routes/index.ts': `/**
 * API 路由定义
 */

import { Router, type Request, type Response } from 'express';

export const router = Router();

// GET /api/hello
router.get('/hello', (_req: Request, res: Response) => {
  res.json({ message: 'Hello from {{projectName}}!' });
});

// TODO: 在这里添加更多路由
`,
      'src/middleware/error-handler.ts': `/**
 * 全局错误处理中间件
 */

import type { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('服务器错误:', err.message);

  res.status(500).json({
    error: {
      message: process.env.NODE_ENV === 'production'
        ? '服务器内部错误'
        : err.message,
    },
  });
}
`,
      '.env.example': `# 服务端口
PORT=3000

# 环境
NODE_ENV=development
`,
      '.gitignore': `node_modules/
dist/
*.js
!*.config.js
.env
.env.local
`,
      'README.md': `# {{projectName}}

{{description}}

## 安装

\`\`\`bash
pnpm install
\`\`\`

## 开发

\`\`\`bash
pnpm dev
\`\`\`

## API 文档

### GET /health

健康检查

### GET /api/hello

示例接口

## 许可证

MIT (c) {{year}} {{author}}
`,
    },

    'react-app': {
      'package.json': `{
  "name": "{{projectName}}",
  "version": "0.1.0",
  "description": "{{description}}",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0"
  }
}
`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"]
}
`,
      'vite.config.ts': `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`,
      'index.html': `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{projectName}}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
      'src/main.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App.js';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,
      'src/App.tsx': `/**
 * {{projectName}} — 主应用组件
 */

export function App() {
  return (
    <div className="app">
      <h1>{{projectName}}</h1>
      <p>{{description}}</p>
      <p>编辑 <code>src/App.tsx</code> 并保存以查看实时更新。</p>
    </div>
  );
}
`,
      'src/App.css': `/* {{projectName}} 全局样式 */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: #333;
}

.app {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

.app h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: #1a1a1a;
}

.app p {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.app code {
  background: #f4f4f4;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-size: 0.9em;
}
`,
      '.gitignore': `node_modules/
dist/
*.local
.env
.env.local
`,
      'README.md': `# {{projectName}}

{{description}}

## 安装

\`\`\`bash
pnpm install
\`\`\`

## 开发

\`\`\`bash
pnpm dev
\`\`\`

## 构建

\`\`\`bash
pnpm build
\`\`\`

## 许可证

MIT (c) {{year}} {{author}}
`,
    },
  };
}

// ==================== 核心功能 ====================

/** 替换模板变量 */
function replaceTemplateVars(content: string, vars: TemplateVars): string {
  return content.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    const value = vars[key as keyof TemplateVars];
    return value ?? match; // 未知变量保持原样
  });
}

/** 验证项目名称 */
function validateProjectName(name: string): true | string {
  if (!name.trim()) {
    return '项目名称不能为空';
  }
  if (name.length > 214) {
    return '项目名称不能超过 214 个字符';
  }
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) {
    return '项目名称只能包含小写字母、数字、连字符(-)、下划线(_)和点(.)，且不能以特殊字符开头';
  }
  return true;
}

/** 检查目录是否已存在 */
async function dirExists(dirPath: string): Promise<boolean> {
  try {
    await access(dirPath);
    return true;
  } catch {
    return false;
  }
}

/** 获取 Git 用户名 */
async function getGitAuthor(): Promise<string> {
  try {
    const { stdout } = await execAsync('git config user.name');
    return stdout.trim() || 'Your Name';
  } catch {
    return 'Your Name';
  }
}

/** 交互式收集配置 */
async function collectConfig(defaults: Partial<ProjectConfig>): Promise<ProjectConfig> {
  console.log();
  console.log(chalk.bold('  项目脚手架生成器'));
  console.log(chalk.gray('  交互式创建新项目\n'));

  // 项目名称
  const name = defaults.name ?? await input({
    message: '项目名称:',
    default: 'my-project',
    validate: validateProjectName,
  });

  // 项目描述
  const description = defaults.description ?? await input({
    message: '项目描述:',
    default: `A ${name} project`,
  });

  // 模板类型
  const template = (defaults.template as TemplateType) ?? await select({
    message: '选择项目模板:',
    choices: [
      {
        name: 'node-cli     — Node.js 命令行工具',
        value: 'node-cli' as TemplateType,
      },
      {
        name: 'express-api  — Express REST API 服务',
        value: 'express-api' as TemplateType,
      },
      {
        name: 'react-app    — React 前端应用 (Vite)',
        value: 'react-app' as TemplateType,
      },
    ],
  });

  // Git 初始化
  const initGit = defaults.initGit ?? await confirm({
    message: '初始化 Git 仓库?',
    default: true,
  });

  // 安装依赖
  const installDeps = defaults.installDeps ?? await confirm({
    message: '自动安装依赖 (pnpm install)?',
    default: true,
  });

  return {
    name,
    description,
    template,
    outputDir: defaults.outputDir ?? '.',
    initGit,
    installDeps,
  };
}

/** 生成项目文件 */
async function generateFiles(
  config: ProjectConfig,
  vars: TemplateVars
): Promise<string> {
  const templates = getTemplates();
  const templateFiles = templates[config.template];

  if (!templateFiles) {
    throw new Error(`未知模板类型: ${config.template}`);
  }

  const projectDir = path.resolve(config.outputDir, config.name);

  // 检查目录是否已存在
  if (await dirExists(projectDir)) {
    throw new Error(`目录已存在: ${projectDir}`);
  }

  // 创建项目目录
  await mkdir(projectDir, { recursive: true });

  // 遍历模板文件，替换变量，写入文件
  for (const [relativePath, content] of Object.entries(templateFiles)) {
    const filePath = path.join(projectDir, relativePath);
    const dirPath = path.dirname(filePath);

    // 确保目录存在
    await mkdir(dirPath, { recursive: true });

    // 替换模板变量
    const processedContent = replaceTemplateVars(content, vars);

    // 写入文件
    await writeFile(filePath, processedContent, 'utf-8');
  }

  return projectDir;
}

/** 初始化 Git */
async function initGit(projectDir: string): Promise<void> {
  await execAsync('git init', { cwd: projectDir });
  await execAsync('git add -A', { cwd: projectDir });
  await execAsync('git commit -m "Initial commit"', { cwd: projectDir });
}

/** 安装依赖 */
async function installDependencies(projectDir: string): Promise<void> {
  // 优先使用 pnpm，如果没有则使用 npm
  try {
    await execAsync('pnpm --version');
    await execAsync('pnpm install', { cwd: projectDir, timeout: 120000 });
  } catch {
    await execAsync('npm install', { cwd: projectDir, timeout: 120000 });
  }
}

// ==================== 命令行定义 ====================

const program = new Command();

program
  .name('scaffolder')
  .description('项目脚手架生成器 — 交互式创建新项目')
  .version('1.0.0')
  .option('-n, --name <name>', '项目名称')
  .option('-t, --template <type>', '模板类型 (node-cli/express-api/react-app)')
  .option('-d, --description <desc>', '项目描述')
  .option('-o, --output <dir>', '输出目录', '.')
  .option('--no-git', '跳过 git init')
  .option('--no-install', '跳过安装依赖')
  .action(async (options) => {
    try {
      // 构建默认配置
      const defaults: Partial<ProjectConfig> = {};
      if (options.name) defaults.name = options.name;
      if (options.template) defaults.template = options.template;
      if (options.description) defaults.description = options.description;
      if (options.output) defaults.outputDir = options.output;
      if (options.git === false) defaults.initGit = false;
      if (options.install === false) defaults.installDeps = false;

      // 收集配置（交互式补充缺失项）
      const config = await collectConfig(defaults);

      // 获取模板变量
      const author = await getGitAuthor();
      const vars: TemplateVars = {
        projectName: config.name,
        description: config.description,
        year: new Date().getFullYear().toString(),
        author,
      };

      console.log();

      // 生成文件
      const spinner = ora('正在生成项目文件...').start();
      let projectDir: string;
      try {
        projectDir = await generateFiles(config, vars);
        const templates = getTemplates();
        const fileCount = Object.keys(templates[config.template]).length;
        spinner.succeed(`项目文件生成完成 (${fileCount} 个文件)`);
      } catch (error) {
        spinner.fail('文件生成失败');
        throw error;
      }

      // Git 初始化
      if (config.initGit) {
        const gitSpinner = ora('正在初始化 Git 仓库...').start();
        try {
          await initGit(projectDir);
          gitSpinner.succeed('Git 仓库初始化完成');
        } catch {
          gitSpinner.warn('Git 初始化失败（可以稍后手动执行 git init）');
        }
      }

      // 安装依赖
      if (config.installDeps) {
        const installSpinner = ora('正在安装依赖...').start();
        try {
          await installDependencies(projectDir);
          installSpinner.succeed('依赖安装完成');
        } catch {
          installSpinner.warn('依赖安装失败（可以稍后手动执行 pnpm install）');
        }
      }

      // 完成提示
      console.log();
      console.log(chalk.green.bold('  项目创建成功!'));
      console.log();
      console.log('  接下来:');
      console.log(chalk.cyan(`    cd ${config.name}`));

      if (!config.installDeps) {
        console.log(chalk.cyan('    pnpm install'));
      }

      // 根据模板类型给出不同提示
      switch (config.template) {
        case 'node-cli':
          console.log(chalk.cyan('    pnpm dev'));
          break;
        case 'express-api':
          console.log(chalk.cyan('    pnpm dev'));
          console.log(chalk.gray('    # API 将在 http://localhost:3000 启动'));
          break;
        case 'react-app':
          console.log(chalk.cyan('    pnpm dev'));
          console.log(chalk.gray('    # 开发服务器将在 http://localhost:5173 启动'));
          break;
      }

      console.log();
    } catch (error) {
      console.error(chalk.red(`\n错误: ${(error as Error).message}`));
      process.exit(1);
    }
  });

program.parse();
