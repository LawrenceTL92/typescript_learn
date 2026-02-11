/**
 * 项目 2：JSON 配置合并工具
 *
 * 读取多个 JSON 配置文件，按顺序深度合并后输出
 * 支持不同的数组合并策略
 *
 * 用法: node src/index.js file1.json file2.json [--array-strategy replace|concat|unique]
 *
 * 提示：先阅读 README.md 中的实现步骤
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * 判断一个值是否为纯对象（plain object）
 * 纯对象：通过 {} 或 new Object() 创建的对象
 * 不包括：null、数组、Date、RegExp 等
 *
 * @param {*} value - 要检查的值
 * @returns {boolean}
 */
function isPlainObject(value) {
  // TODO: 实现纯对象判断
  // 提示: typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * 深度合并两个对象
 *
 * @param {object} target - 目标对象（会被修改）
 * @param {object} source - 源对象（优先级更高）
 * @param {object} options - 合并选项
 * @param {string} options.arrayStrategy - 数组合并策略: 'replace' | 'concat' | 'unique'
 * @returns {object} 合并后的对象
 */
function deepMerge(target, source, options = { arrayStrategy: 'replace' }) {
  // TODO: 1. 创建结果对象（从 target 展开复制）

  // TODO: 2. 遍历 source 的每个 key
  //   对每个 key:
  //   - 如果 target[key] 和 source[key] 都是纯对象 → 递归 deepMerge
  //   - 如果都是数组 → 根据 arrayStrategy 处理
  //     - 'replace': 直接用 source 的数组
  //     - 'concat': 拼接两个数组
  //     - 'unique': 拼接后去重
  //   - 其他情况 → source[key] 覆盖 target[key]

  // TODO: 3. 返回结果对象
}

/**
 * 读取并解析 JSON 文件
 *
 * @param {string} filePath - JSON 文件路径
 * @returns {Promise<object>} 解析后的对象
 */
async function readJsonFile(filePath) {
  // TODO: 实现文件读取和 JSON 解析
  // 提示: readFile + JSON.parse
  // 注意: 处理文件不存在和 JSON 格式错误的情况
}

/**
 * 解析命令行参数
 *
 * @param {string[]} argv - process.argv
 * @returns {{ files: string[], options: { arrayStrategy: string } }}
 */
function parseArgs(argv) {
  // TODO: 从 argv 中分离文件路径和选项
  // 提示:
  //   - argv[0] 是 node, argv[1] 是脚本路径，从 argv[2] 开始是用户参数
  //   - 遇到 --array-strategy 后面跟的是策略值
  //   - 其他参数视为文件路径
}

/**
 * 主函数
 */
async function main() {
  // TODO: 1. 解析命令行参数

  // TODO: 2. 验证至少有 2 个文件

  // TODO: 3. 读取所有 JSON 文件

  // TODO: 4. 依次合并所有配置

  // TODO: 5. 输出合并结果（格式化 JSON）
}

main().catch((error) => {
  console.error('错误:', error.message);
  process.exit(1);
});
