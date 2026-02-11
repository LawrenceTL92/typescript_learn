/**
 * 项目 10：代码行数统计工具 — 骨架代码
 *
 * 功能：扫描指定目录，按文件类型统计代码行数、注释行数、空行数
 *
 * 提示：
 * - 使用 fs/promises 的 readdir + readFile 递归遍历目录
 * - 使用 path 模块处理文件路径和扩展名
 * - 注意多行注释的状态跟踪
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

// ==================== 类型定义 ====================

/** 单个文件的统计结果 */
interface FileStats {
  filePath: string;
  extension: string;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalLines: number;
}

/** 按扩展名汇总的统计结果 */
interface SummaryByExtension {
  extension: string;
  fileCount: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalLines: number;
}

/** 命令行选项 */
interface CliOptions {
  targetDir: string;
  format: 'table' | 'json';
  exclude: string[];
  extensions: string[];  // 只统计这些扩展名，空数组表示全部
}

// ==================== 默认排除目录 ====================

const DEFAULT_EXCLUDES = [
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
  '.next',
  '.cache',
  '__pycache__',
];

// ==================== 注释规则配置 ====================

/** 根据文件扩展名返回注释语法规则 */
interface CommentRules {
  singleLineMarkers: string[];   // 单行注释标记，如 ['//']
  multiLineStart?: string;       // 多行注释开始，如 '/*'
  multiLineEnd?: string;         // 多行注释结束，如 '*/'
}

function getCommentRules(extension: string): CommentRules {
  // TODO: 根据扩展名返回对应的注释规则
  // .ts, .tsx, .js, .jsx, .java, .c, .cpp, .go, .rs, .swift → // 和 /* */
  // .py, .rb, .sh, .bash, .yaml, .yml → #
  // .html, .xml → <!-- -->
  // .css, .scss → /* */
  // 其他 → 默认使用 // 和 /* */
  throw new Error('TODO: 实现 getCommentRules');
}

// ==================== 核心功能 ====================

/**
 * 解析命令行参数
 *
 * 提示：
 * - process.argv[2] 通常是目标目录
 * - --format json/table 指定输出格式
 * - --exclude dir1 --exclude dir2 排除目录
 * - --ext .ts --ext .js 指定扩展名
 */
function parseArgs(): CliOptions {
  // TODO: 解析 process.argv，返回 CliOptions
  throw new Error('TODO: 实现 parseArgs');
}

/**
 * 递归遍历目录，收集所有文件路径
 *
 * 提示：
 * - 使用 readdir({ withFileTypes: true }) 获取文件类型
 * - 跳过 exclude 列表中的目录
 * - 如果指定了 extensions，只收集匹配的文件
 */
async function collectFiles(
  dirPath: string,
  exclude: string[],
  extensions: string[]
): Promise<string[]> {
  // TODO: 递归遍历目录，返回所有匹配文件的绝对路径
  throw new Error('TODO: 实现 collectFiles');
}

/**
 * 分析单个文件的代码行、注释行、空行
 *
 * 提示：
 * - 逐行分析，注意多行注释的状态跟踪（用一个 boolean 变量）
 * - 空行判定：line.trim() === ''
 * - 单行注释：去掉前导空白后以注释标记开头
 * - 多行注释：遇到开始标记进入注释状态，遇到结束标记退出
 * - 代码行中包含注释的情况（如 const x = 1; // 说明）算代码行
 */
async function analyzeFile(filePath: string): Promise<FileStats> {
  // TODO: 读取文件内容，逐行分析，返回 FileStats
  throw new Error('TODO: 实现 analyzeFile');
}

/**
 * 按扩展名汇总统计结果
 */
function summarizeByExtension(fileStats: FileStats[]): SummaryByExtension[] {
  // TODO: 使用 Map 按扩展名分组汇总
  throw new Error('TODO: 实现 summarizeByExtension');
}

/**
 * 以表格形式输出统计报告
 *
 * 提示：
 * - 使用 String.padStart/padEnd 对齐列
 * - 数字用千分位格式化（如 1,562）
 * - 最后一行输出合计
 */
function printTable(summary: SummaryByExtension[]): void {
  // TODO: 格式化表格输出
  throw new Error('TODO: 实现 printTable');
}

/**
 * 以 JSON 格式输出统计报告
 */
function printJson(summary: SummaryByExtension[]): void {
  // TODO: JSON.stringify 输出
  throw new Error('TODO: 实现 printJson');
}

// ==================== 主函数 ====================

async function main(): Promise<void> {
  // TODO: 串联以上所有函数
  // 1. 解析命令行参数
  // 2. 收集文件列表
  // 3. 逐个分析文件
  // 4. 汇总统计
  // 5. 根据 format 选项输出结果
  console.log('TODO: 实现主函数');
}

main().catch((error) => {
  console.error('错误:', (error as Error).message);
  process.exit(1);
});
