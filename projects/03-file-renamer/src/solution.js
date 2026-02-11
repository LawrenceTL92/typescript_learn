/**
 * 项目 3：批量文件重命名器 — 参考答案
 *
 * 扫描目录中的文件，按规则批量重命名
 * 支持添加前缀/后缀、正则替换、大小写转换
 * 支持预览模式（dry-run）
 *
 * 用法:
 *   node src/solution.js --dir <目录> [选项]
 *
 * 示例:
 *   node src/solution.js --dir ./photos --find "IMG_(\d+)" --replace "photo-$1" --dry-run
 *   node src/solution.js --dir ./docs --prefix "2024-" --ext .md --dry-run
 *   node src/solution.js --dir ./docs --case kebab --dry-run
 */

import { readdir, rename as fsRename, stat, access } from 'node:fs/promises';
import path from 'node:path';

/**
 * 解析命令行参数
 *
 * @param {string[]} argv - process.argv
 * @returns {object} 解析后的选项对象
 */
function parseArgs(argv) {
  const args = argv.slice(2); // 跳过 node 和脚本路径
  const options = {
    dir: '.',
    prefix: null,
    suffix: null,
    find: null,
    replace: null,
    caseMode: null,
    ext: null,
    dryRun: false,
    recursive: false,
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--dir':
        options.dir = args[++i];
        break;
      case '--prefix':
        options.prefix = args[++i];
        break;
      case '--suffix':
        options.suffix = args[++i];
        break;
      case '--find':
        options.find = args[++i];
        break;
      case '--replace':
        options.replace = args[++i];
        break;
      case '--case':
        options.caseMode = args[++i];
        break;
      case '--ext':
        options.ext = args[++i];
        break;
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--recursive':
        options.recursive = true;
        break;
      default:
        if (args[i].startsWith('--')) {
          console.warn(`警告: 未知选项 "${args[i]}"，已忽略`);
        }
        break;
    }
  }

  return options;
}

/**
 * 扫描目录，获取文件列表
 *
 * @param {string} dirPath - 目录路径
 * @param {object} options - 选项
 * @returns {Promise<Array<{name: string, dir: string}>>} 文件列表
 */
async function scanFiles(dirPath, options) {
  const files = [];
  const entries = await readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isFile()) {
      // 如果指定了扩展名过滤
      if (options.ext) {
        const ext = path.extname(entry.name);
        if (ext !== options.ext) {
          continue; // 跳过不匹配的文件
        }
      }
      files.push({ name: entry.name, dir: dirPath });
    } else if (entry.isDirectory() && options.recursive) {
      // 递归扫描子目录
      const subDirPath = path.join(dirPath, entry.name);
      const subFiles = await scanFiles(subDirPath, options);
      files.push(...subFiles);
    }
  }

  return files;
}

/**
 * 将字符串转换为驼峰命名（camelCase）
 *
 * @param {string} str
 * @returns {string}
 */
function toCamelCase(str) {
  return str
    // 在大写字母前插入空格（处理 PascalCase）
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    // 按非字母数字字符分割
    .split(/[\s_\-\.]+/)
    .filter((word) => word.length > 0)
    .map((word, index) => {
      const lower = word.toLowerCase();
      // 首个单词小写，后续单词首字母大写
      return index === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join('');
}

/**
 * 将字符串转换为短横线命名（kebab-case）
 *
 * @param {string} str
 * @returns {string}
 */
function toKebabCase(str) {
  return str
    // 在大写字母前插入短横线
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    // 替换空格和下划线为短横线
    .replace(/[\s_]+/g, '-')
    // 合并多个短横线
    .replace(/-+/g, '-')
    // 全部小写
    .toLowerCase();
}

/**
 * 根据选项计算新文件名
 *
 * @param {string} originalName - 原始文件名
 * @param {object} options - 重命名选项
 * @returns {string} 新文件名
 */
function computeNewName(originalName, options) {
  const parsed = path.parse(originalName);
  let name = parsed.name; // 不含扩展名的文件名
  const ext = parsed.ext;  // 扩展名（含点号）

  // 1. 正则替换（先做替换，再加前缀后缀）
  if (options.find !== null) {
    const regex = new RegExp(options.find, 'g');
    const replacement = options.replace ?? '';
    // 对完整文件名（含扩展名）做替换
    const fullName = `${name}${ext}`;
    const replaced = fullName.replace(regex, replacement);
    const reparsed = path.parse(replaced);
    name = reparsed.name;
    // 如果替换后扩展名变了，使用新扩展名
    return `${reparsed.name}${reparsed.ext || ext}`;
  }

  // 2. 大小写转换
  if (options.caseMode) {
    switch (options.caseMode) {
      case 'lower':
        name = name.toLowerCase();
        break;
      case 'upper':
        name = name.toUpperCase();
        break;
      case 'camel':
        name = toCamelCase(name);
        break;
      case 'kebab':
        name = toKebabCase(name);
        break;
      default:
        console.warn(`未知的大小写模式: ${options.caseMode}`);
    }
  }

  // 3. 添加前缀
  if (options.prefix) {
    name = options.prefix + name;
  }

  // 4. 添加后缀（在扩展名之前）
  if (options.suffix) {
    name = name + options.suffix;
  }

  return `${name}${ext}`;
}

/**
 * 检查文件是否存在
 *
 * @param {string} filePath
 * @returns {Promise<boolean>}
 */
async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * 执行重命名操作
 *
 * @param {Array<{name: string, dir: string}>} files - 文件列表
 * @param {object} options - 选项
 */
async function executeRename(files, options) {
  // 计算所有重命名操作
  const operations = [];
  for (const file of files) {
    const newName = computeNewName(file.name, options);
    if (newName !== file.name) {
      operations.push({
        dir: file.dir,
        oldName: file.name,
        newName,
        oldPath: path.join(file.dir, file.name),
        newPath: path.join(file.dir, newName),
      });
    }
  }

  if (operations.length === 0) {
    console.log('没有文件需要重命名');
    return;
  }

  // 预览模式
  if (options.dryRun) {
    console.log('[预览模式] 以下文件将被重命名:\n');
    for (const op of operations) {
      const relDir = path.relative(options.dir, op.dir);
      const prefix = relDir ? `${relDir}/` : '';
      console.log(`  ${prefix}${op.oldName} → ${prefix}${op.newName}`);
    }
    console.log(`\n共 ${operations.length} 个文件将被重命名`);
    console.log('使用不带 --dry-run 的命令来执行重命名');
    return;
  }

  // 实际执行重命名
  let successCount = 0;
  let skipCount = 0;

  for (const op of operations) {
    // 检查目标文件是否已存在
    if (await fileExists(op.newPath)) {
      console.warn(`跳过: ${op.oldName} → ${op.newName} (目标文件已存在)`);
      skipCount++;
      continue;
    }

    try {
      await fsRename(op.oldPath, op.newPath);
      console.log(`已重命名: ${op.oldName} → ${op.newName}`);
      successCount++;
    } catch (error) {
      console.error(`失败: ${op.oldName} → ${op.newName} (${error.message})`);
    }
  }

  console.log(`\n完成! 共重命名 ${successCount} 个文件`);
  if (skipCount > 0) {
    console.log(`跳过 ${skipCount} 个文件（目标已存在）`);
  }
}

/**
 * 主函数
 */
async function main() {
  const options = parseArgs(process.argv);

  // 验证参数：至少需要一种重命名模式
  const hasMode = options.prefix || options.suffix || options.find !== null || options.caseMode;
  if (!hasMode) {
    console.error('错误: 至少需要指定一种重命名模式');
    console.error('');
    console.error('用法: node src/solution.js --dir <目录> [选项]');
    console.error('');
    console.error('重命名模式（至少选一个）:');
    console.error('  --prefix <str>     添加前缀');
    console.error('  --suffix <str>     添加后缀（扩展名前）');
    console.error('  --find <regex>     正则查找');
    console.error('  --replace <str>    正则替换（配合 --find 使用）');
    console.error('  --case <mode>      大小写: lower|upper|camel|kebab');
    console.error('');
    console.error('通用选项:');
    console.error('  --dir <path>       目标目录（默认 .）');
    console.error('  --ext <ext>        过滤扩展名（如 .txt）');
    console.error('  --dry-run          预览模式');
    console.error('  --recursive        递归子目录');
    process.exit(1);
  }

  // 验证目录存在
  const dirPath = path.resolve(options.dir);
  try {
    const dirStat = await stat(dirPath);
    if (!dirStat.isDirectory()) {
      console.error(`错误: "${options.dir}" 不是一个目录`);
      process.exit(1);
    }
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error(`错误: 目录 "${options.dir}" 不存在`);
    } else {
      console.error(`错误: ${error.message}`);
    }
    process.exit(1);
  }

  // 扫描目录
  console.log(`扫描目录: ${dirPath}`);
  const files = await scanFiles(dirPath, options);
  console.log(`找到 ${files.length} 个文件\n`);

  if (files.length === 0) {
    console.log('没有找到匹配的文件');
    return;
  }

  // 执行重命名
  await executeRename(files, options);
}

main().catch((error) => {
  console.error('错误:', error.message);
  process.exit(1);
});
