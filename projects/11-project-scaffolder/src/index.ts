/**
 * 项目 11：项目脚手架生成器 — 骨架代码
 *
 * 功能：交互式创建项目，从内置模板生成文件，自动 git init 和 pnpm install
 *
 * 提示：
 * - 使用 commander 定义命令行选项
 * - 使用 @inquirer/prompts 实现交互式问答
 * - 使用 chalk 和 ora 美化输出
 * - 使用 fs/promises 写入文件
 * - 使用 child_process 执行 git init 和 pnpm install
 */

import { Command } from 'commander';
import { input, select, confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import ora from 'ora';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

// ==================== 类型定义 ====================

/** 支持的模板类型 */
type TemplateType = 'node-cli' | 'express-api' | 'react-app';

/** 项目配置（从交互或命令行参数收集） */
interface ProjectConfig {
  name: string;
  description: string;
  template: TemplateType;
  outputDir: string;
  initGit: boolean;
  installDeps: boolean;
}

/** 模板变量 */
interface TemplateVars {
  projectName: string;
  description: string;
  year: string;
  author: string;
}

// ==================== 模板定义 ====================

/**
 * 内置模板：每种模板类型对应一组文件
 * key 是文件的相对路径，value 是文件内容（包含 {{变量}} 占位符）
 */
function getTemplates(): Record<TemplateType, Record<string, string>> {
  // TODO: 定义三种模板的文件内容
  // 每种模板至少包含：
  // - package.json（包含 {{projectName}} 和 {{description}}）
  // - tsconfig.json
  // - src/index.ts（或 src/main.tsx）
  // - .gitignore
  // - README.md

  // 示例结构：
  // return {
  //   'node-cli': {
  //     'package.json': `{\n  "name": "{{projectName}}"...\n}`,
  //     'tsconfig.json': `{...}`,
  //     'src/index.ts': `#!/usr/bin/env node\nconsole.log('Hello from {{projectName}}');`,
  //     '.gitignore': `node_modules/\ndist/\n`,
  //     'README.md': `# {{projectName}}\n\n{{description}}`,
  //   },
  //   'express-api': { ... },
  //   'react-app': { ... },
  // };

  throw new Error('TODO: 实现模板定义');
}

// ==================== 核心功能 ====================

/**
 * 替换模板变量
 *
 * 提示：将 content 中的 {{projectName}}、{{description}} 等替换为实际值
 * 可以用正则 /\{\{(\w+)\}\}/g 匹配所有变量
 */
function replaceTemplateVars(content: string, vars: TemplateVars): string {
  // TODO: 实现模板变量替换
  throw new Error('TODO: 实现 replaceTemplateVars');
}

/**
 * 验证项目名称是否合法
 *
 * 提示：npm 包名规则 — 小写字母、数字、连字符
 */
function validateProjectName(name: string): true | string {
  // TODO: 返回 true 表示合法，返回错误信息字符串表示不合法
  throw new Error('TODO: 实现 validateProjectName');
}

/**
 * 交互式收集项目配置
 *
 * 提示：
 * - 使用 input() 获取项目名称和描述
 * - 使用 select() 选择模板类型
 * - 使用 confirm() 确认 git init 和安装依赖
 */
async function collectConfig(defaults: Partial<ProjectConfig>): Promise<ProjectConfig> {
  // TODO: 如果 defaults 中已有值，跳过对应的交互
  throw new Error('TODO: 实现 collectConfig');
}

/**
 * 获取 git 用户名（从 git config 读取）
 */
async function getGitAuthor(): Promise<string> {
  // TODO: 执行 git config user.name 获取用户名
  throw new Error('TODO: 实现 getGitAuthor');
}

/**
 * 生成项目文件
 *
 * 提示：
 * 1. 创建项目根目录
 * 2. 遍历模板中的每个文件
 * 3. 替换模板变量
 * 4. 创建必要的子目录（mkdir recursive）
 * 5. 写入文件
 */
async function generateFiles(
  config: ProjectConfig,
  vars: TemplateVars
): Promise<void> {
  // TODO: 实现文件生成
  throw new Error('TODO: 实现 generateFiles');
}

/**
 * 初始化 Git 仓库
 *
 * 提示：在项目目录中执行 git init && git add -A && git commit -m "Initial commit"
 */
async function initGit(projectDir: string): Promise<void> {
  // TODO: 实现 git 初始化
  throw new Error('TODO: 实现 initGit');
}

/**
 * 安装依赖
 *
 * 提示：在项目目录中执行 pnpm install
 */
async function installDependencies(projectDir: string): Promise<void> {
  // TODO: 实现依赖安装
  throw new Error('TODO: 实现 installDependencies');
}

// ==================== 命令行定义 ====================

const program = new Command();

program
  .name('scaffolder')
  .description('项目脚手架生成器')
  .version('1.0.0')
  .option('-n, --name <name>', '项目名称')
  .option('-t, --template <type>', '模板类型 (node-cli/express-api/react-app)')
  .option('-d, --description <desc>', '项目描述')
  .option('-o, --output <dir>', '输出目录', '.')
  .option('--no-git', '跳过 git init')
  .option('--no-install', '跳过安装依赖')
  .action(async (options) => {
    // TODO: 实现主流程
    // 1. 从 options 构建默认配置
    // 2. 调用 collectConfig 收集完整配置（交互式补充缺失项）
    // 3. 获取模板变量（projectName, description, year, author）
    // 4. 调用 generateFiles 生成文件
    // 5. 根据配置决定是否 git init
    // 6. 根据配置决定是否安装依赖
    // 7. 打印成功信息和下一步提示
    console.log('TODO: 实现主流程');
  });

program.parse();
