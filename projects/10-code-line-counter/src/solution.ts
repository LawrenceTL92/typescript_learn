/**
 * 项目 10：代码行数统计工具 — 参考答案
 *
 * 功能：扫描指定目录，按文件类型统计代码行数、注释行数、空行数
 *
 * 用法：
 *   npx tsx src/solution.ts [目录] [选项]
 *   npx tsx src/solution.ts ./src --format json
 *   npx tsx src/solution.ts --exclude test --ext .ts --ext .js
 */

import { readdir, readFile } from 'node:fs/promises';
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
  extensions: string[];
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
  '.turbo',
  '.vscode',
  '.idea',
];

// ==================== 注释规则配置 ====================

interface CommentRules {
  singleLineMarkers: string[];
  multiLineStart?: string;
  multiLineEnd?: string;
}

/**
 * 根据文件扩展名返回注释语法规则
 */
function getCommentRules(extension: string): CommentRules {
  switch (extension) {
    // C 风格注释：TypeScript, JavaScript, Java, C, C++, Go, Rust, Swift, Kotlin
    case '.ts':
    case '.tsx':
    case '.js':
    case '.jsx':
    case '.mjs':
    case '.cjs':
    case '.java':
    case '.c':
    case '.cpp':
    case '.h':
    case '.hpp':
    case '.go':
    case '.rs':
    case '.swift':
    case '.kt':
    case '.scala':
    case '.cs':
      return {
        singleLineMarkers: ['//'],
        multiLineStart: '/*',
        multiLineEnd: '*/',
      };

    // Hash 注释：Python, Ruby, Shell, YAML
    case '.py':
    case '.rb':
    case '.sh':
    case '.bash':
    case '.zsh':
    case '.yaml':
    case '.yml':
    case '.toml':
    case '.conf':
      return {
        singleLineMarkers: ['#'],
      };

    // CSS 风格注释
    case '.css':
    case '.scss':
    case '.sass':
    case '.less':
      return {
        singleLineMarkers: ['//'],
        multiLineStart: '/*',
        multiLineEnd: '*/',
      };

    // HTML/XML 注释
    case '.html':
    case '.htm':
    case '.xml':
    case '.svg':
    case '.vue':
      return {
        singleLineMarkers: [],
        multiLineStart: '<!--',
        multiLineEnd: '-->',
      };

    // SQL 注释
    case '.sql':
      return {
        singleLineMarkers: ['--'],
        multiLineStart: '/*',
        multiLineEnd: '*/',
      };

    // Lua 注释
    case '.lua':
      return {
        singleLineMarkers: ['--'],
        multiLineStart: '--[[',
        multiLineEnd: ']]',
      };

    // 默认：使用 C 风格注释
    default:
      return {
        singleLineMarkers: ['//'],
        multiLineStart: '/*',
        multiLineEnd: '*/',
      };
  }
}

// ==================== 命令行参数解析 ====================

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const options: CliOptions = {
    targetDir: '.',
    format: 'table',
    exclude: [],
    extensions: [],
  };

  let i = 0;
  while (i < args.length) {
    const arg = args[i];

    if (arg === '--format' && args[i + 1]) {
      const format = args[i + 1];
      if (format === 'json' || format === 'table') {
        options.format = format;
      } else {
        console.error(`无效的格式: ${format}，使用默认格式 table`);
      }
      i += 2;
    } else if (arg === '--exclude' && args[i + 1]) {
      options.exclude.push(args[i + 1]);
      i += 2;
    } else if (arg === '--ext' && args[i + 1]) {
      let ext = args[i + 1];
      if (!ext.startsWith('.')) ext = `.${ext}`;
      options.extensions.push(ext);
      i += 2;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (!arg.startsWith('-')) {
      options.targetDir = arg;
      i++;
    } else {
      console.error(`未知选项: ${arg}`);
      i++;
    }
  }

  // 合并排除列表
  options.exclude = [...DEFAULT_EXCLUDES, ...options.exclude];

  return options;
}

function printHelp(): void {
  console.log(`
代码行数统计工具

用法:
  npx tsx src/solution.ts [目录] [选项]

选项:
  --format <type>   输出格式: table (默认) 或 json
  --exclude <dir>   排除指定目录（可多次使用）
  --ext <ext>       只统计指定扩展名（可多次使用，如 --ext .ts --ext .js）
  -h, --help        显示帮助信息

示例:
  npx tsx src/solution.ts
  npx tsx src/solution.ts ./src --format json
  npx tsx src/solution.ts --exclude test --ext .ts --ext .js
  `);
}

// ==================== 文件收集 ====================

async function collectFiles(
  dirPath: string,
  exclude: string[],
  extensions: string[]
): Promise<string[]> {
  const files: string[] = [];

  async function walk(currentDir: string): Promise<void> {
    let entries;
    try {
      entries = await readdir(currentDir, { withFileTypes: true });
    } catch {
      // 权限不足等情况，跳过该目录
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        // 跳过排除的目录
        if (exclude.includes(entry.name)) continue;
        await walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name);
        // 如果没有扩展名，跳过
        if (!ext) continue;
        // 如果指定了扩展名过滤，检查是否匹配
        if (extensions.length > 0 && !extensions.includes(ext)) continue;
        files.push(fullPath);
      }
    }
  }

  await walk(dirPath);
  return files;
}

// ==================== 文件分析 ====================

async function analyzeFile(filePath: string): Promise<FileStats> {
  const extension = path.extname(filePath);
  const rules = getCommentRules(extension);

  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch {
    // 无法读取的文件（二进制等），返回零统计
    return {
      filePath,
      extension,
      codeLines: 0,
      commentLines: 0,
      blankLines: 0,
      totalLines: 0,
    };
  }

  const lines = content.split('\n');
  let codeLines = 0;
  let commentLines = 0;
  let blankLines = 0;
  let inMultiLineComment = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // 1. 空行判定
    if (trimmed === '') {
      blankLines++;
      continue;
    }

    // 2. 在多行注释块内
    if (inMultiLineComment) {
      commentLines++;
      // 检查多行注释是否结束
      if (rules.multiLineEnd && trimmed.includes(rules.multiLineEnd)) {
        inMultiLineComment = false;
      }
      continue;
    }

    // 3. 多行注释开始
    if (rules.multiLineStart && trimmed.startsWith(rules.multiLineStart)) {
      commentLines++;
      // 检查是否在同一行结束（如 /* ... */）
      if (
        rules.multiLineEnd &&
        trimmed.includes(rules.multiLineEnd) &&
        trimmed.indexOf(rules.multiLineEnd) > trimmed.indexOf(rules.multiLineStart)
      ) {
        // 单行内的多行注释，不进入多行注释状态
      } else {
        inMultiLineComment = true;
      }
      continue;
    }

    // 4. 单行注释
    const isSingleLineComment = rules.singleLineMarkers.some((marker) =>
      trimmed.startsWith(marker)
    );
    if (isSingleLineComment) {
      commentLines++;
      continue;
    }

    // 5. 检查行中间是否包含多行注释开始（如 const x = 1; /* ... */）
    // 这种情况算作代码行
    if (rules.multiLineStart && trimmed.includes(rules.multiLineStart)) {
      codeLines++;
      // 但如果多行注释没有在这一行结束，进入多行注释状态
      if (
        rules.multiLineEnd &&
        !trimmed.includes(rules.multiLineEnd)
      ) {
        inMultiLineComment = true;
      }
      continue;
    }

    // 6. 代码行
    codeLines++;
  }

  return {
    filePath,
    extension,
    codeLines,
    commentLines,
    blankLines,
    totalLines: codeLines + commentLines + blankLines,
  };
}

// ==================== 汇总统计 ====================

function summarizeByExtension(fileStats: FileStats[]): SummaryByExtension[] {
  const map = new Map<string, SummaryByExtension>();

  for (const fs of fileStats) {
    const existing = map.get(fs.extension) ?? {
      extension: fs.extension,
      fileCount: 0,
      codeLines: 0,
      commentLines: 0,
      blankLines: 0,
      totalLines: 0,
    };

    existing.fileCount++;
    existing.codeLines += fs.codeLines;
    existing.commentLines += fs.commentLines;
    existing.blankLines += fs.blankLines;
    existing.totalLines += fs.totalLines;

    map.set(fs.extension, existing);
  }

  // 按代码行数降序排列
  return [...map.values()].sort((a, b) => b.codeLines - a.codeLines);
}

// ==================== 输出格式化 ====================

/** 数字千分位格式化 */
function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

/** 打印表格 */
function printTable(summary: SummaryByExtension[]): void {
  if (summary.length === 0) {
    console.log('未找到任何源代码文件');
    return;
  }

  // 计算每列的最大宽度
  const colWidths = {
    ext: Math.max(6, ...summary.map((s) => s.extension.length)) + 2,
    files: Math.max(4, ...summary.map((s) => formatNumber(s.fileCount).length)) + 2,
    code: Math.max(4, ...summary.map((s) => formatNumber(s.codeLines).length)) + 2,
    comment: Math.max(4, ...summary.map((s) => formatNumber(s.commentLines).length)) + 2,
    blank: Math.max(4, ...summary.map((s) => formatNumber(s.blankLines).length)) + 2,
  };

  // 表头
  const header =
    '  ' +
    '扩展名'.padEnd(colWidths.ext) +
    '文件数'.padStart(colWidths.files) +
    '代码行'.padStart(colWidths.code) +
    '注释行'.padStart(colWidths.comment) +
    '空行'.padStart(colWidths.blank);

  const totalWidth = colWidths.ext + colWidths.files + colWidths.code + colWidths.comment + colWidths.blank + 2;
  const separator = '  ' + '-'.repeat(totalWidth);

  console.log();
  console.log(header);
  console.log(separator);

  // 数据行
  let totalFiles = 0;
  let totalCode = 0;
  let totalComment = 0;
  let totalBlank = 0;

  for (const s of summary) {
    totalFiles += s.fileCount;
    totalCode += s.codeLines;
    totalComment += s.commentLines;
    totalBlank += s.blankLines;

    console.log(
      '  ' +
      s.extension.padEnd(colWidths.ext) +
      formatNumber(s.fileCount).padStart(colWidths.files) +
      formatNumber(s.codeLines).padStart(colWidths.code) +
      formatNumber(s.commentLines).padStart(colWidths.comment) +
      formatNumber(s.blankLines).padStart(colWidths.blank)
    );
  }

  // 合计行
  console.log(separator);
  console.log(
    '  ' +
    '合计'.padEnd(colWidths.ext) +
    formatNumber(totalFiles).padStart(colWidths.files) +
    formatNumber(totalCode).padStart(colWidths.code) +
    formatNumber(totalComment).padStart(colWidths.comment) +
    formatNumber(totalBlank).padStart(colWidths.blank)
  );
  console.log();
  console.log(`  总计: ${formatNumber(totalCode + totalComment + totalBlank)} 行`);
  console.log();
}

/** 打印 JSON */
function printJson(summary: SummaryByExtension[]): void {
  const totalFiles = summary.reduce((sum, s) => sum + s.fileCount, 0);
  const totalCode = summary.reduce((sum, s) => sum + s.codeLines, 0);
  const totalComment = summary.reduce((sum, s) => sum + s.commentLines, 0);
  const totalBlank = summary.reduce((sum, s) => sum + s.blankLines, 0);

  const output = {
    summary: summary.map((s) => ({
      extension: s.extension,
      fileCount: s.fileCount,
      codeLines: s.codeLines,
      commentLines: s.commentLines,
      blankLines: s.blankLines,
      totalLines: s.totalLines,
    })),
    total: {
      fileCount: totalFiles,
      codeLines: totalCode,
      commentLines: totalComment,
      blankLines: totalBlank,
      totalLines: totalCode + totalComment + totalBlank,
    },
  };

  console.log(JSON.stringify(output, null, 2));
}

// ==================== 主函数 ====================

async function main(): Promise<void> {
  const options = parseArgs();
  const absDir = path.resolve(options.targetDir);

  console.log(`\n扫描目录: ${absDir}`);

  // 收集文件
  const files = await collectFiles(absDir, options.exclude, options.extensions);

  if (files.length === 0) {
    console.log('\n未找到任何源代码文件');
    return;
  }

  console.log(`找到 ${files.length} 个文件，正在分析...\n`);

  // 逐个分析文件
  const fileStats: FileStats[] = [];
  for (const file of files) {
    const stats = await analyzeFile(file);
    if (stats.totalLines > 0) {
      fileStats.push(stats);
    }
  }

  // 汇总统计
  const summary = summarizeByExtension(fileStats);

  // 输出结果
  if (options.format === 'json') {
    printJson(summary);
  } else {
    printTable(summary);
  }
}

main().catch((error) => {
  console.error('错误:', (error as Error).message);
  process.exit(1);
});
