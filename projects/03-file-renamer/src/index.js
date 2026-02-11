/**
 * 项目 3：批量文件重命名器
 *
 * 扫描目录中的文件，按规则批量重命名
 * 支持添加前缀/后缀、正则替换、大小写转换
 * 支持预览模式（dry-run）
 *
 * 用法:
 *   node src/index.js --dir <目录> [选项]
 *
 * 选项:
 *   --dir <path>       目标目录（默认当前目录）
 *   --prefix <str>     添加前缀
 *   --suffix <str>     添加后缀（扩展名前）
 *   --find <regex>     正则查找
 *   --replace <str>    正则替换
 *   --case <mode>      大小写转换: lower|upper|camel|kebab
 *   --ext <ext>        只处理指定扩展名
 *   --dry-run          预览模式
 *   --recursive        递归处理子目录
 *
 * 提示：先阅读 README.md 中的实现步骤
 */

import { readdir, rename, stat } from 'node:fs/promises';
import path from 'node:path';

/**
 * 解析命令行参数
 *
 * @param {string[]} argv - process.argv
 * @returns {object} 解析后的选项对象
 */
function parseArgs(argv) {
  const args = argv.slice(2);
  const options = {
    dir: '.',
    prefix: null,
    suffix: null,
    find: null,
    replace: null,
    caseMode: null,   // lower | upper | camel | kebab
    ext: null,
    dryRun: false,
    recursive: false,
  };

  // TODO: 遍历 args，解析各选项
  // 提示:
  //   - '--dry-run' 和 '--recursive' 是布尔标志（没有值）
  //   - 其他选项后面跟一个值
  //   - 用 for 循环，遇到选项名时读取 args[i+1] 作为值

  return options;
}

/**
 * 扫描目录，获取文件列表
 *
 * @param {string} dirPath - 目录路径
 * @param {object} options - 选项（ext 过滤、recursive 递归）
 * @returns {Promise<Array<{name: string, dir: string}>>} 文件列表
 */
async function scanFiles(dirPath, options) {
  const files = [];

  // TODO: 1. 使用 readdir 读取目录内容（withFileTypes: true）

  // TODO: 2. 遍历条目
  //   - 如果是文件：
  //     - 如果指定了 ext 过滤，检查文件扩展名
  //     - 添加到 files 数组
  //   - 如果是目录且 recursive=true：
  //     - 递归调用 scanFiles
  //     - 将结果合并到 files

  return files;
}

/**
 * 将字符串转换为驼峰命名（camelCase）
 * 例如: "hello world" → "helloWorld", "my-file-name" → "myFileName"
 *
 * @param {string} str
 * @returns {string}
 */
function toCamelCase(str) {
  // TODO: 实现驼峰转换
  // 提示: 按空格/短横线/下划线分割，首个单词小写，后续首字母大写
}

/**
 * 将字符串转换为短横线命名（kebab-case）
 * 例如: "helloWorld" → "hello-world", "MyDocument" → "my-document"
 *
 * @param {string} str
 * @returns {string}
 */
function toKebabCase(str) {
  // TODO: 实现短横线转换
  // 提示: 在大写字母前插入短横线，然后全部转小写
}

/**
 * 根据选项计算新文件名
 *
 * @param {string} originalName - 原始文件名
 * @param {object} options - 重命名选项
 * @returns {string} 新文件名
 */
function computeNewName(originalName, options) {
  // TODO: 使用 path.parse 分离文件名和扩展名
  // const { name, ext } = path.parse(originalName);

  // TODO: 根据不同选项计算新名称
  //   1. --prefix: 在 name 前添加前缀
  //   2. --suffix: 在 name 后、ext 前添加后缀
  //   3. --find + --replace: 正则替换
  //   4. --case: 大小写转换（对 name 部分）

  // TODO: 返回新文件名（name + ext）
}

/**
 * 执行重命名操作
 *
 * @param {Array<{name: string, dir: string}>} files - 文件列表
 * @param {object} options - 选项
 */
async function executeRename(files, options) {
  // TODO: 1. 遍历文件列表，为每个文件计算新名称

  // TODO: 2. 过滤掉名称未变的文件

  // TODO: 3. 如果是 dry-run 模式，只打印预览
  //   格式: "  原文件名 → 新文件名"

  // TODO: 4. 如果不是 dry-run，执行实际重命名
  //   - 使用 fs/promises 的 rename
  //   - 检查目标文件是否已存在（避免覆盖）
  //   - 打印每次重命名的结果

  // TODO: 5. 打印统计信息
}

/**
 * 主函数
 */
async function main() {
  // TODO: 1. 解析命令行参数

  // TODO: 2. 验证参数（至少需要一种重命名模式）

  // TODO: 3. 扫描目录获取文件列表

  // TODO: 4. 执行重命名
}

main().catch((error) => {
  console.error('错误:', error.message);
  process.exit(1);
});
