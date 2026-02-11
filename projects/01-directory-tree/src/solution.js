/**
 * 项目 1：目录树生成器 — 参考答案
 *
 * 实现一个类似 Unix tree 命令的工具
 * 输入目录路径，输出格式化的树形目录结构
 *
 * 用法: node src/solution.js [目录路径]
 * 示例: node src/solution.js .
 *       node src/solution.js ../02-json-merger
 */

import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

// 树形图使用的字符
const SYMBOLS = {
  BRANCH: '├── ',      // 中间项
  LAST_BRANCH: '└── ', // 最后一项
  VERTICAL: '│   ',    // 连接线（上级不是最后一项）
  SPACE: '    ',       // 空白（上级是最后一项）
};

/**
 * 生成目录树
 *
 * @param {string} dirPath - 要遍历的目录路径
 * @param {string} prefix - 当前行的前缀字符串（用于缩进）
 * @param {object} stats - 统计对象 { dirs: number, files: number }
 * @returns {Promise<string[]>} 树形图的每一行
 */
async function generateTree(dirPath, prefix = '', stats = { dirs: 0, files: 0 }) {
  const lines = [];

  // 读取目录内容，withFileTypes 返回 Dirent 对象（包含文件类型信息）
  const entries = await readdir(dirPath, { withFileTypes: true });

  // 排序：目录在前，文件在后；同类别按名称排序
  entries.sort((a, b) => {
    const aIsDir = a.isDirectory();
    const bIsDir = b.isDirectory();
    if (aIsDir !== bIsDir) {
      return aIsDir ? -1 : 1; // 目录排前面
    }
    return a.name.localeCompare(b.name); // 同类按名称排序
  });

  // 遍历每个条目
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const isLast = i === entries.length - 1;

    // 选择连接符号
    const connector = isLast ? SYMBOLS.LAST_BRANCH : SYMBOLS.BRANCH;

    // 子项的前缀：如果当前项是最后一项，子项前缀用空白；否则用竖线
    const childPrefix = prefix + (isLast ? SYMBOLS.SPACE : SYMBOLS.VERTICAL);

    if (entry.isDirectory()) {
      // 目录：添加目录名，然后递归
      stats.dirs++;
      lines.push(`${prefix}${connector}${entry.name}`);

      const childLines = await generateTree(
        path.join(dirPath, entry.name),
        childPrefix,
        stats,
      );
      lines.push(...childLines);
    } else {
      // 文件：直接添加
      stats.files++;
      lines.push(`${prefix}${connector}${entry.name}`);
    }
  }

  return lines;
}

/**
 * 主函数
 */
async function main() {
  // 从命令行参数获取目录路径，默认为当前目录
  const targetDir = process.argv[2] || '.';

  // 解析为绝对路径
  const absolutePath = path.resolve(targetDir);

  // 验证路径存在且是目录
  try {
    const dirStat = await stat(absolutePath);
    if (!dirStat.isDirectory()) {
      console.error(`错误: "${targetDir}" 不是一个目录`);
      process.exit(1);
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error(`错误: 路径 "${targetDir}" 不存在`);
    } else {
      console.error(`错误: ${error.message}`);
    }
    process.exit(1);
  }

  // 统计对象
  const stats = { dirs: 0, files: 0 };

  // 打印根目录名称
  console.log(path.basename(absolutePath));

  // 生成并打印树
  const lines = await generateTree(absolutePath, '', stats);
  for (const line of lines) {
    console.log(line);
  }

  // 打印统计信息
  console.log(`\n${stats.dirs} directories, ${stats.files} files`);
}

main().catch((error) => {
  console.error('错误:', error.message);
  process.exit(1);
});
