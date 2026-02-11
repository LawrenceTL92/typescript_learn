/**
 * 项目 2：JSON 配置合并工具 — 参考答案
 *
 * 读取多个 JSON 配置文件，按顺序深度合并后输出
 * 支持不同的数组合并策略
 *
 * 用法: node src/solution.js file1.json file2.json [--array-strategy replace|concat|unique]
 * 示例:
 *   node src/solution.js test-configs/default.json test-configs/prod.json
 *   node src/solution.js test-configs/default.json test-configs/prod.json --array-strategy concat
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
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 深度合并两个对象
 *
 * 合并规则：
 * - 两边都是纯对象 → 递归合并
 * - 两边都是数组 → 根据策略合并
 * - 其他情况 → source 覆盖 target
 *
 * @param {object} target - 目标对象
 * @param {object} source - 源对象（优先级更高）
 * @param {object} options - 合并选项
 * @param {string} options.arrayStrategy - 数组合并策略
 * @returns {object} 合并后的新对象（不修改原对象）
 */
function deepMerge(target, source, options = { arrayStrategy: 'replace' }) {
  // 从 target 展开创建新对象
  const result = { ...target };

  for (const key of Object.keys(source)) {
    const targetValue = target[key];
    const sourceValue = source[key];

    if (isPlainObject(targetValue) && isPlainObject(sourceValue)) {
      // 两边都是对象 → 递归深度合并
      result[key] = deepMerge(targetValue, sourceValue, options);
    } else if (Array.isArray(targetValue) && Array.isArray(sourceValue)) {
      // 两边都是数组 → 根据策略处理
      switch (options.arrayStrategy) {
        case 'concat':
          // 拼接两个数组
          result[key] = [...targetValue, ...sourceValue];
          break;
        case 'unique':
          // 拼接后去重（对基本类型有效）
          result[key] = [...new Set([...targetValue, ...sourceValue])];
          break;
        case 'replace':
        default:
          // 直接替换
          result[key] = [...sourceValue];
          break;
      }
    } else {
      // 其他情况：source 覆盖 target
      result[key] = sourceValue;
    }
  }

  return result;
}

/**
 * 读取并解析 JSON 文件
 *
 * @param {string} filePath - JSON 文件路径
 * @returns {Promise<object>} 解析后的对象
 */
async function readJsonFile(filePath) {
  const absolutePath = path.resolve(filePath);
  try {
    const content = await readFile(absolutePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`文件不存在: ${filePath}`);
    }
    if (error instanceof SyntaxError) {
      throw new Error(`JSON 格式错误 (${filePath}): ${error.message}`);
    }
    throw error;
  }
}

/**
 * 解析命令行参数
 *
 * @param {string[]} argv - process.argv
 * @returns {{ files: string[], options: { arrayStrategy: string } }}
 */
function parseArgs(argv) {
  const args = argv.slice(2); // 跳过 node 和脚本路径
  const files = [];
  const options = { arrayStrategy: 'replace' };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--array-strategy') {
      const strategy = args[i + 1];
      if (!['replace', 'concat', 'unique'].includes(strategy)) {
        throw new Error(
          `无效的数组策略: "${strategy}"，支持: replace, concat, unique`,
        );
      }
      options.arrayStrategy = strategy;
      i++; // 跳过策略值
    } else if (args[i].startsWith('--')) {
      throw new Error(`未知选项: ${args[i]}`);
    } else {
      files.push(args[i]);
    }
  }

  return { files, options };
}

/**
 * 主函数
 */
async function main() {
  // 解析命令行参数
  const { files, options } = parseArgs(process.argv);

  // 验证参数
  if (files.length < 2) {
    console.error('用法: node src/solution.js <file1.json> <file2.json> [更多文件...] [--array-strategy replace|concat|unique]');
    console.error('');
    console.error('示例:');
    console.error('  node src/solution.js default.json production.json');
    console.error('  node src/solution.js base.json env.json local.json --array-strategy concat');
    process.exit(1);
  }

  // 依次读取所有 JSON 文件
  console.error(`正在合并 ${files.length} 个配置文件...`);
  console.error(`数组策略: ${options.arrayStrategy}`);

  const configs = [];
  for (const file of files) {
    console.error(`  读取: ${file}`);
    const config = await readJsonFile(file);
    configs.push(config);
  }

  // 依次合并所有配置（reduce 模式）
  const merged = configs.reduce((acc, config) => deepMerge(acc, config, options));

  // 输出合并结果（到标准输出，方便管道操作）
  console.log(JSON.stringify(merged, null, 2));

  console.error('合并完成!');
}

main().catch((error) => {
  console.error('错误:', error.message);
  process.exit(1);
});
