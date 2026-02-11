/**
 * 项目 5：命令行参数解析器
 *
 * 练习目标：
 * - 函数参数和返回值类型
 * - 可选参数 ? 与默认值
 * - interface 定义对象结构
 * - type 别名与联合类型
 * - 索引签名和 Record
 */

// ============================================================
// 第 1 步：定义类型
// ============================================================

/**
 * 参数值类型：解析后的值可以是 string、number 或 boolean
 *
 * TODO: 定义 ArgValue 联合类型
 */
type ArgValue = unknown; // TODO: 替换为正确的类型

/**
 * 参数类型名称（用于规则定义中指定期望类型）
 *
 * TODO: 定义 ArgType 字面量联合类型
 */
type ArgType = unknown; // TODO: 替换为 "string" | "number" | "boolean"

/**
 * 解析后的命令行参数
 *
 * TODO: 定义 ParsedArgs 接口
 * - named: 命名参数的键值对（使用索引签名或 Record）
 * - positional: 位置参数数组
 */
interface ParsedArgs {
  // TODO: 定义属性
}

/**
 * 单个参数的验证规则
 *
 * TODO: 定义 ArgRule 接口
 * - type: 期望的类型（ArgType）
 * - required: 是否必填（boolean，可选，默认 false）
 * - default: 默认值（ArgValue，可选）
 * - description: 参数描述（string，可选）
 * - alias: 短参数别名（string，可选，如 "p" 对应 "--port"）
 */
interface ArgRule {
  // TODO: 定义属性
}

/**
 * 参数规则集合（参数名 → 规则）
 *
 * TODO: 定义 ArgRules 类型
 * 提示：使用 Record<string, ArgRule> 或索引签名
 */
type ArgRules = Record<string, unknown>; // TODO: 替换为正确的类型

// ============================================================
// 第 2 步：实现类型转换
// ============================================================

/**
 * 将字符串值自动转换为合适的 JavaScript 类型
 *
 * 规则：
 * - "true" → true
 * - "false" → false
 * - 纯数字（如 "42", "3.14"） → number
 * - 其他 → 保持 string
 *
 * TODO: 实现此函数
 *
 * @param raw - 原始字符串值
 * @returns 转换后的值
 */
function coerceValue(raw: string): ArgValue {
  // TODO: 实现
  // 提示：
  // 1. 检查是否是 "true" 或 "false"
  // 2. 尝试 Number(raw)，检查 isNaN
  // 3. 其他情况返回原字符串
  return raw as ArgValue;
}

// ============================================================
// 第 3 步：实现基础解析
// ============================================================

/**
 * 解析命令行参数数组
 *
 * 支持的格式：
 * - --name=value  → 命名参数
 * - --flag        → 布尔标志（true）
 * - --no-flag     → 反转布尔标志（false）
 * - -n value      → 短参数（下一个参数作为值）
 * - -f            → 短布尔标志
 * - value         → 位置参数
 *
 * TODO: 实现此函数
 *
 * @param argv - 命令行参数数组（如 process.argv.slice(2)）
 * @returns 解析后的参数对象
 */
function parseArgs(argv: string[]): ParsedArgs {
  // TODO: 实现
  // 提示：
  // 1. 遍历 argv 数组
  // 2. 检查每个参数的格式（以 -- 开头、以 - 开头、其他）
  // 3. 对 --name=value 格式，用 split("=") 分割
  // 4. 对 --flag 格式，设置为 true
  // 5. 对 --no-flag 格式，去掉 no- 前缀，设置为 false
  // 6. 对 -n value 格式，取下一个参数作为值
  // 7. 其他作为位置参数
  return { named: {}, positional: [] } as unknown as ParsedArgs;
}

// ============================================================
// 第 4 步：实现参数验证
// ============================================================

/**
 * 根据规则验证解析后的参数
 *
 * 功能：
 * - 检查必填参数是否存在
 * - 应用默认值
 * - 验证类型是否匹配
 *
 * TODO: 实现此函数
 *
 * @param parsed - parseArgs 的返回结果
 * @param rules - 参数规则
 * @returns 验证后的参数对象
 * @throws 如果必填参数缺失或类型不匹配
 */
function validateArgs(
  parsed: ParsedArgs,
  rules: ArgRules,
): Record<string, ArgValue> {
  // TODO: 实现
  // 提示：
  // 1. 遍历 rules 中的每条规则
  // 2. 检查对应参数是否在 parsed.named 中
  // 3. 如果不存在：
  //    - 有默认值 → 使用默认值
  //    - 是必填 → 抛出错误
  // 4. 如果存在：检查类型是否匹配规则中的 type
  return {} as Record<string, ArgValue>;
}

// ============================================================
// 第 5 步：实现帮助文本
// ============================================================

/**
 * 根据规则生成帮助文本
 *
 * 输出示例：
 * 可用参数:
 *   --host     (string, 必填)  服务器地址
 *   --port     (number)        端口号 (默认: 8080)
 *   --verbose  (boolean)       详细输出 (默认: false)
 *
 * TODO: 实现此函数
 */
function generateHelp(rules: ArgRules): string {
  // TODO: 实现
  return "";
}

// ============================================================
// 第 6 步：主程序
// ============================================================

function main(): void {
  // 模拟命令行参数
  const argv = [
    "--host=localhost",
    "--port=3000",
    "--verbose",
    "--no-color",
    "-c",
    "config.json",
    "server",
  ];

  console.log("=== 原始参数 ===");
  console.log(argv.join(" "));

  console.log("\n=== 解析结果 ===");
  const parsed = parseArgs(argv);
  console.log(JSON.stringify(parsed, null, 2));

  // 定义验证规则
  const rules: ArgRules = {
    host: {
      type: "string",
      required: true,
      description: "服务器地址",
    },
    port: {
      type: "number",
      required: false,
      default: 8080,
      description: "端口号",
    },
    verbose: {
      type: "boolean",
      required: false,
      default: false,
      description: "详细输出",
    },
  } as unknown as ArgRules;

  console.log("\n=== 帮助文本 ===");
  console.log(generateHelp(rules));

  console.log("\n=== 验证结果 ===");
  try {
    const validated = validateArgs(parsed, rules);
    console.log(JSON.stringify(validated, null, 2));
  } catch (error) {
    console.error("验证失败:", (error as Error).message);
  }
}

main();
