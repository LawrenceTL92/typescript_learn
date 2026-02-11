/**
 * 项目 5：命令行参数解析器 —— 参考答案
 *
 * 知识点：
 * - 函数参数和返回值类型
 * - 可选参数 ? 与默认值
 * - interface 定义对象结构
 * - type 别名与联合类型
 * - 索引签名和 Record
 * - 函数重载（coerceValue）
 */

// ============================================================
// 类型定义
// ============================================================

/** 解析后的参数值类型 */
type ArgValue = string | number | boolean;

/** 参数类型名称 */
type ArgType = "string" | "number" | "boolean";

/** 解析后的命令行参数 */
interface ParsedArgs {
  /** 命名参数（如 --name=value, --flag, -n value） */
  named: Record<string, ArgValue>;
  /** 位置参数（不以 - 开头的参数） */
  positional: string[];
}

/** 单个参数的验证规则 */
interface ArgRule {
  /** 期望的类型 */
  type: ArgType;
  /** 是否必填 */
  required?: boolean;
  /** 默认值 */
  default?: ArgValue;
  /** 参数描述（用于帮助文本） */
  description?: string;
  /** 短参数别名（如 "p" 对应 "--port"） */
  alias?: string;
}

/** 参数规则集合 */
type ArgRules = Record<string, ArgRule>;

// ============================================================
// 类型转换
// ============================================================

/**
 * 将字符串值自动转换为合适的 JavaScript 类型
 *
 * @param raw - 原始字符串值
 * @returns 转换后的值
 */
function coerceValue(raw: string): ArgValue {
  // 布尔值转换
  if (raw === "true") return true;
  if (raw === "false") return false;

  // 数字转换：Number("") 返回 0，需要排除空字符串
  if (raw !== "" && !Number.isNaN(Number(raw))) {
    return Number(raw);
  }

  // 其他保持字符串
  return raw;
}

// ============================================================
// 参数解析
// ============================================================

/**
 * 解析命令行参数数组
 *
 * 支持格式：
 * - --name=value  → 命名参数
 * - --flag        → 布尔标志（true）
 * - --no-flag     → 反转布尔标志（false），键名为 flag
 * - -n value      → 短参数
 * - -f            → 短布尔标志
 * - 其他          → 位置参数
 *
 * @param argv - 命令行参数数组
 * @returns 解析后的参数对象
 */
function parseArgs(argv: string[]): ParsedArgs {
  const named: Record<string, ArgValue> = {};
  const positional: string[] = [];

  let i = 0;
  while (i < argv.length) {
    const arg = argv[i];

    if (arg.startsWith("--")) {
      // 长参数
      const withoutDashes = arg.slice(2);

      if (withoutDashes.includes("=")) {
        // --name=value 格式
        const eqIndex = withoutDashes.indexOf("=");
        const key = withoutDashes.slice(0, eqIndex);
        const value = withoutDashes.slice(eqIndex + 1);
        named[key] = coerceValue(value);
      } else if (withoutDashes.startsWith("no-")) {
        // --no-flag 格式：反转布尔值
        const key = withoutDashes.slice(3);
        named[key] = false;
      } else {
        // --flag 格式：布尔标志
        named[withoutDashes] = true;
      }
    } else if (arg.startsWith("-") && arg.length >= 2) {
      // 短参数
      const key = arg.slice(1);
      const nextArg = argv[i + 1];

      if (nextArg !== undefined && !nextArg.startsWith("-")) {
        // -n value 格式：取下一个参数作为值
        named[key] = coerceValue(nextArg);
        i++; // 跳过下一个参数
      } else {
        // -f 格式：布尔标志
        named[key] = true;
      }
    } else {
      // 位置参数
      positional.push(arg);
    }

    i++;
  }

  return { named, positional };
}

// ============================================================
// 参数验证
// ============================================================

/**
 * 根据规则验证解析后的参数
 *
 * @param parsed - parseArgs 的返回结果
 * @param rules - 参数规则
 * @returns 验证后的参数对象（包含默认值）
 * @throws 如果必填参数缺失或类型不匹配
 */
function validateArgs(
  parsed: ParsedArgs,
  rules: ArgRules,
): Record<string, ArgValue> {
  const result: Record<string, ArgValue> = {};
  const errors: string[] = [];

  for (const [name, rule] of Object.entries(rules)) {
    // 尝试从命名参数中获取值（支持别名）
    let value: ArgValue | undefined = parsed.named[name];

    // 如果主名称不存在，尝试别名
    if (value === undefined && rule.alias) {
      value = parsed.named[rule.alias];
    }

    if (value === undefined) {
      // 参数未提供
      if (rule.default !== undefined) {
        // 使用默认值
        result[name] = rule.default;
      } else if (rule.required) {
        // 必填参数缺失
        errors.push(`缺少必填参数: --${name}`);
      }
    } else {
      // 参数存在，验证类型
      const actualType = typeof value;
      if (actualType !== rule.type) {
        errors.push(
          `参数 --${name} 类型错误: 期望 ${rule.type}, 实际 ${actualType} (值: ${value})`,
        );
      } else {
        result[name] = value;
      }
    }
  }

  // 如果有错误，收集所有错误后抛出
  if (errors.length > 0) {
    throw new Error("参数验证失败:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  }

  return result;
}

// ============================================================
// 帮助文本生成
// ============================================================

/**
 * 根据规则生成帮助文本
 *
 * @param rules - 参数规则
 * @returns 格式化的帮助文本
 */
function generateHelp(rules: ArgRules): string {
  const lines: string[] = ["可用参数:"];

  for (const [name, rule] of Object.entries(rules)) {
    const aliasStr = rule.alias ? `, -${rule.alias}` : "";
    const nameStr = `--${name}${aliasStr}`;
    const typeStr = `(${rule.type}${rule.required ? ", 必填" : ""})`;
    const defaultStr =
      rule.default !== undefined ? ` (默认: ${rule.default})` : "";
    const descStr = rule.description ?? "";

    // 对齐输出：名称占 20 字符，类型占 18 字符
    const paddedName = nameStr.padEnd(20);
    const paddedType = typeStr.padEnd(18);

    lines.push(`  ${paddedName} ${paddedType} ${descStr}${defaultStr}`);
  }

  return lines.join("\n");
}

// ============================================================
// 主程序
// ============================================================

function main(): void {
  // 定义参数规则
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
      alias: "p",
      description: "端口号",
    },
    verbose: {
      type: "boolean",
      required: false,
      default: false,
      alias: "v",
      description: "详细输出",
    },
    config: {
      type: "string",
      required: false,
      alias: "c",
      description: "配置文件路径",
    },
  };

  // 场景 1：正常参数
  console.log("=== 场景 1：正常参数 ===");
  const argv1 = [
    "--host=localhost",
    "--port=3000",
    "--verbose",
    "--no-color",
    "-c",
    "config.json",
    "server",
  ];
  console.log(`输入: ${argv1.join(" ")}`);

  const parsed1 = parseArgs(argv1);
  console.log("解析结果:", JSON.stringify(parsed1, null, 2));

  const validated1 = validateArgs(parsed1, rules);
  console.log("验证结果:", JSON.stringify(validated1, null, 2));

  // 场景 2：使用默认值
  console.log("\n=== 场景 2：使用默认值 ===");
  const argv2 = ["--host=example.com"];
  console.log(`输入: ${argv2.join(" ")}`);

  const parsed2 = parseArgs(argv2);
  const validated2 = validateArgs(parsed2, rules);
  console.log("验证结果:", JSON.stringify(validated2, null, 2));

  // 场景 3：缺少必填参数
  console.log("\n=== 场景 3：缺少必填参数 ===");
  const argv3 = ["--port=3000", "--verbose"];
  console.log(`输入: ${argv3.join(" ")}`);

  const parsed3 = parseArgs(argv3);
  try {
    validateArgs(parsed3, rules);
  } catch (error) {
    console.error("验证失败:\n", (error as Error).message);
  }

  // 帮助文本
  console.log("\n=== 帮助文本 ===");
  console.log(generateHelp(rules));
}

main();
