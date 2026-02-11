/**
 * 项目 1：目录树生成器
 *
 * 实现一个类似 Unix tree 命令的工具
 * 输入目录路径，输出格式化的树形目录结构
 *
 * 用法: node src/index.js [目录路径]
 *
 * 提示：先阅读 README.md 中的实现步骤
 */

import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

// 树形图使用的字符
const SYMBOLS = {
  BRANCH: '├── ',     // 中间项
  LAST_BRANCH: '└── ', // 最后一项
  VERTICAL: '│   ',    // 连接线
  SPACE: '    ',       // 空白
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

  // TODO: 1. 使用 readdir 读取目录内容（提示：可以使用 withFileTypes 选项）

  // TODO: 2. 对条目进行排序（目录在前，文件在后，然后按名称排序）

  // TODO: 3. 遍历每个条目
  //   对每个条目：
  //   - 判断是否为最后一项（决定使用 ├── 还是 └──）
  //   - 生成当前行的显示文本
  //   - 如果是目录：递归调用 generateTree
  //   - 如果是文件：直接添加到 lines
  //   - 更新 stats 统计

  return lines;
}

/**
 * 主函数
 */
async function main() {
  // TODO: 1. 从 process.argv 获取目录路径参数
  //   提示: process.argv[2] 是第一个用户参数

  // TODO: 2. 验证路径是否存在且是目录
  //   提示: 使用 stat() 检查

  // TODO: 3. 打印根目录名称

  // TODO: 4. 调用 generateTree 生成树

  // TODO: 5. 打印每一行

  // TODO: 6. 打印统计信息
  //   格式: "\nX directories, Y files"
}

main().catch((error) => {
  console.error('错误:', error.message);
  process.exit(1);
});
