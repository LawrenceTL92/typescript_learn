/**
 * 项目 6：简易计算器 CLI —— 参考答案
 *
 * 知识点：
 * - 字面量联合类型（OperationType）
 * - 可辨识联合（Operation, CalcResult）
 * - 类型收窄（switch, typeof, in, 自定义守卫）
 * - never 穷尽检查
 * - 错误处理模式
 */

// ============================================================
// 类型定义
// ============================================================

/** 四种基本运算操作 */
type OperationType = "add" | "sub" | "mul" | "div";

/** 运算操作（使用可辨识联合，便于未来扩展一元运算） */
interface AddOp {
  type: "add";
  left: number;
  right: number;
}

interface SubOp {
  type: "sub";
  left: number;
  right: number;
}

interface MulOp {
  type: "mul";
  left: number;
  right: number;
}

interface DivOp {
  type: "div";
  left: number;
  right: number;
}

type Operation = AddOp | SubOp | MulOp | DivOp;

/** 计算成功结果 */
interface SuccessResult {
  type: "success";
  value: number;
}

/** 计算失败结果 */
interface ErrorResult {
  type: "error";
  message: string;
}

/** 计算结果（可辨识联合） */
type CalcResult = SuccessResult | ErrorResult;

// ============================================================
// 辅助函数
// ============================================================

/** never 穷尽检查辅助函数 */
function assertNever(value: never, message?: string): never {
  throw new Error(message ?? `未处理的值: ${value}`);
}

/** 创建成功结果 */
function success(value: number): SuccessResult {
  return { type: "success", value };
}

/** 创建错误结果 */
function error(message: string): ErrorResult {
  return { type: "error", message };
}

/** 验证操作类型 */
const VALID_OPERATIONS: readonly string[] = ["add", "sub", "mul", "div"];

function isOperationType(value: string): value is OperationType {
  return VALID_OPERATIONS.includes(value);
}

/** 验证计算结果是否是有效数字 */
function isValidNumber(value: number): boolean {
  return Number.isFinite(value);
}

// ============================================================
// 核心计算
// ============================================================

/**
 * 执行计算
 *
 * 使用 switch + never 穷尽检查确保所有操作类型都被处理。
 * 如果未来新增操作类型但忘记添加 case，编译器会报错。
 */
function calculate(op: Operation): CalcResult {
  switch (op.type) {
    case "add": {
      const value = op.left + op.right;
      return isValidNumber(value)
        ? success(value)
        : error("计算结果溢出");
    }

    case "sub": {
      const value = op.left - op.right;
      return isValidNumber(value)
        ? success(value)
        : error("计算结果溢出");
    }

    case "mul": {
      const value = op.left * op.right;
      return isValidNumber(value)
        ? success(value)
        : error("计算结果溢出");
    }

    case "div": {
      // 除零检查
      if (op.right === 0) {
        return error("除数不能为零");
      }
      const value = op.left / op.right;
      return isValidNumber(value)
        ? success(value)
        : error("计算结果溢出");
    }

    default:
      // never 穷尽检查：如果所有 case 都处理了，这里的 op 类型是 never
      return assertNever(op, `未处理的操作类型`);
  }
}

// ============================================================
// 操作符映射
// ============================================================

/** 操作类型到符号的映射 */
const OPERATOR_SYMBOLS: Record<OperationType, string> = {
  add: "+",
  sub: "-",
  mul: "*",
  div: "/",
};

/** 操作类型到中文名的映射 */
const OPERATOR_NAMES: Record<OperationType, string> = {
  add: "加法",
  sub: "减法",
  mul: "乘法",
  div: "除法",
};

function getOperatorSymbol(type: OperationType): string {
  return OPERATOR_SYMBOLS[type];
}

// ============================================================
// 格式化输出
// ============================================================

/**
 * 格式化计算结果
 */
function formatResult(op: Operation, result: CalcResult): string {
  const symbol = getOperatorSymbol(op.type);

  switch (result.type) {
    case "success":
      return `${op.left} ${symbol} ${op.right} = ${result.value}`;
    case "error":
      return `${op.left} ${symbol} ${op.right} → 错误: ${result.message}`;
    default:
      return assertNever(result);
  }
}

// ============================================================
// 参数解析
// ============================================================

/**
 * 从命令行参数解析操作
 *
 * 格式: <operation> <left> <right>
 * 示例: add 10 5
 */
function parseOperation(args: string[]): Operation | ErrorResult {
  if (args.length < 3) {
    return error(
      `参数不足: 需要 <操作> <数字1> <数字2>，实际只有 ${args.length} 个参数`,
    );
  }

  const [opStr, leftStr, rightStr] = args;

  // 验证操作类型
  if (!isOperationType(opStr)) {
    return error(
      `不支持的操作: "${opStr}"。支持的操作: ${VALID_OPERATIONS.join(", ")}`,
    );
  }

  // 解析数字
  const left = Number(leftStr);
  if (Number.isNaN(left)) {
    return error(`无效的数字: "${leftStr}"`);
  }

  const right = Number(rightStr);
  if (Number.isNaN(right)) {
    return error(`无效的数字: "${rightStr}"`);
  }

  // 构造操作对象
  return { type: opStr, left, right };
}

/**
 * 判断解析结果是否是错误
 */
function isError(result: Operation | ErrorResult): result is ErrorResult {
  return "message" in result && (result as ErrorResult).type === "error";
}

// ============================================================
// 表达式计算（扩展功能）
// ============================================================

/** 词法 Token 类型 */
type Token =
  | { type: "number"; value: number }
  | { type: "operator"; value: "+" | "-" | "*" | "/" }
  | { type: "lparen" }
  | { type: "rparen" };

/**
 * 词法分析：将表达式字符串拆分为 Token 数组
 */
function tokenize(expr: string): Token[] | ErrorResult {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    // 跳过空格
    if (ch === " ") {
      i++;
      continue;
    }

    // 数字（含小数）
    if (ch >= "0" && ch <= "9" || ch === ".") {
      let numStr = "";
      while (i < expr.length && (expr[i] >= "0" && expr[i] <= "9" || expr[i] === ".")) {
        numStr += expr[i];
        i++;
      }
      const value = Number(numStr);
      if (Number.isNaN(value)) {
        return error(`无效的数字: "${numStr}"`);
      }
      tokens.push({ type: "number", value });
      continue;
    }

    // 操作符
    if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
      tokens.push({ type: "operator", value: ch });
      i++;
      continue;
    }

    // 括号
    if (ch === "(") {
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }

    return error(`无法识别的字符: "${ch}"`);
  }

  return tokens;
}

/**
 * 表达式求值（使用 Shunting-Yard 算法处理优先级）
 *
 * 简单实现：递归下降解析器
 * expr     = term (('+' | '-') term)*
 * term     = factor (('*' | '/') factor)*
 * factor   = NUMBER | '(' expr ')'
 */
function evaluateExpression(expr: string): CalcResult {
  const tokenResult = tokenize(expr);
  if ("message" in tokenResult) {
    return tokenResult as ErrorResult;
  }

  const tokens = tokenResult as Token[];
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    return tokens[pos++];
  }

  function parseFactor(): CalcResult {
    const token = peek();
    if (!token) return error("表达式意外结束");

    if (token.type === "number") {
      consume();
      return success(token.value);
    }

    if (token.type === "lparen") {
      consume(); // 消费 (
      const result = parseExpr();
      if (result.type === "error") return result;

      const closing = peek();
      if (!closing || closing.type !== "rparen") {
        return error("缺少右括号");
      }
      consume(); // 消费 )
      return result;
    }

    return error(`期望数字或左括号，但遇到: ${JSON.stringify(token)}`);
  }

  function parseTerm(): CalcResult {
    let left = parseFactor();
    if (left.type === "error") return left;

    while (true) {
      const token = peek();
      if (!token || token.type !== "operator" || (token.value !== "*" && token.value !== "/")) {
        break;
      }
      const op = consume() as { type: "operator"; value: "*" | "/" };
      const right = parseFactor();
      if (right.type === "error") return right;

      if (op.value === "*") {
        left = success(left.value * right.value);
      } else {
        if (right.value === 0) return error("除数不能为零");
        left = success(left.value / right.value);
      }
    }

    return left;
  }

  function parseExpr(): CalcResult {
    let left = parseTerm();
    if (left.type === "error") return left;

    while (true) {
      const token = peek();
      if (!token || token.type !== "operator" || (token.value !== "+" && token.value !== "-")) {
        break;
      }
      const op = consume() as { type: "operator"; value: "+" | "-" };
      const right = parseTerm();
      if (right.type === "error") return right;

      if (op.value === "+") {
        left = success(left.value + right.value);
      } else {
        left = success(left.value - right.value);
      }
    }

    return left;
  }

  const result = parseExpr();
  if (result.type === "success" && pos < tokens.length) {
    return error(`表达式解析未完成，剩余: ${JSON.stringify(tokens.slice(pos))}`);
  }

  return result;
}

// ============================================================
// 主程序
// ============================================================

function main(): void {
  // 获取命令行参数（跳过 node 和脚本路径）
  const args = process.argv.slice(2);

  // 如果没有参数，运行演示
  if (args.length === 0) {
    runDemo();
    return;
  }

  // 表达式模式
  if (args[0] === "expr") {
    const expr = args.slice(1).join(" ");
    if (!expr) {
      console.error("请提供表达式，如: expr \"1 + 2 * 3\"");
      process.exit(1);
    }

    console.log(`表达式: ${expr}`);
    const result = evaluateExpression(expr);
    switch (result.type) {
      case "success":
        console.log(`结果: ${result.value}`);
        break;
      case "error":
        console.error(`错误: ${result.message}`);
        process.exit(1);
    }
    return;
  }

  // 基本运算模式
  const parsed = parseOperation(args);
  if (isError(parsed)) {
    console.error(`错误: ${parsed.message}`);
    process.exit(1);
  }

  const result = calculate(parsed);
  console.log(formatResult(parsed, result));

  if (result.type === "error") {
    process.exit(1);
  }
}

/**
 * 演示模式：运行一系列测试用例
 */
function runDemo(): void {
  console.log("=== 基本运算演示 ===\n");

  // 基本运算测试
  const testCases: Array<[string, string, string]> = [
    ["add", "10", "5"],
    ["sub", "10", "5"],
    ["mul", "10", "5"],
    ["div", "10", "5"],
    ["div", "10", "3"],
    ["div", "10", "0"],
  ];

  for (const args of testCases) {
    const parsed = parseOperation(args);
    if (isError(parsed)) {
      console.log(`${args.join(" ")} → 解析错误: ${parsed.message}`);
      continue;
    }
    const result = calculate(parsed);
    console.log(formatResult(parsed, result));
  }

  // 错误输入测试
  console.log("\n=== 错误输入测试 ===\n");

  const errorCases: string[][] = [
    ["mod", "10", "3"],      // 不支持的操作
    ["add", "abc", "5"],     // 非法数字
    ["add"],                 // 参数不足
  ];

  for (const args of errorCases) {
    const parsed = parseOperation(args);
    if (isError(parsed)) {
      console.log(`${args.join(" ")} → 错误: ${parsed.message}`);
    }
  }

  // 表达式计算测试
  console.log("\n=== 表达式计算演示 ===\n");

  const expressions = [
    "1 + 2",
    "1 + 2 * 3",
    "(1 + 2) * 3",
    "10 / 3",
    "2 * (3 + 4) - 1",
    "100 / (5 - 5)",  // 除零错误
  ];

  for (const expr of expressions) {
    const result = evaluateExpression(expr);
    switch (result.type) {
      case "success":
        console.log(`${expr} = ${result.value}`);
        break;
      case "error":
        console.log(`${expr} → 错误: ${result.message}`);
        break;
    }
  }
}

main();
