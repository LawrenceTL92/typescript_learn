/**
 * 项目 6：简易计算器 CLI
 *
 * 练习目标：
 * - 字面量联合类型
 * - 可辨识联合（Discriminated Unions）
 * - 类型收窄（switch, typeof, in）
 * - never 穷尽检查
 * - 错误处理模式
 */

// ============================================================
// 第 1 步：定义类型
// ============================================================

/**
 * 操作类型：四种基本运算
 *
 * TODO: 用字面量联合类型定义
 */
type OperationType = unknown; // TODO: 替换为 "add" | "sub" | "mul" | "div"

/**
 * 运算操作（可辨识联合）
 *
 * 方案 A（简单）：所有操作共享相同结构
 *
 * TODO: 定义 Operation 接口
 * - type: 操作类型（OperationType）
 * - left: 左操作数（number）
 * - right: 右操作数（number）
 */
interface Operation {
  // TODO: 定义属性
}

/**
 * 方案 B（进阶，可选）：不同操作可以有不同的属性
 * 例如，未来如果加入一元运算（sqrt 只需要一个操作数），
 * 就需要用可辨识联合来区分。
 *
 * 如果你想尝试进阶方案，可以定义：
 *
 * interface AddOp { type: "add"; left: number; right: number; }
 * interface SubOp { type: "sub"; left: number; right: number; }
 * interface MulOp { type: "mul"; left: number; right: number; }
 * interface DivOp { type: "div"; left: number; right: number; }
 * type Operation = AddOp | SubOp | MulOp | DivOp;
 */

/**
 * 计算结果（可辨识联合）
 *
 * TODO: 定义成功和失败两种结果类型
 *
 * SuccessResult:
 * - type: "success"
 * - value: number
 *
 * ErrorResult:
 * - type: "error"
 * - message: string
 *
 * CalcResult = SuccessResult | ErrorResult
 */
interface SuccessResult {
  // TODO: 定义属性
}

interface ErrorResult {
  // TODO: 定义属性
}

type CalcResult = SuccessResult | ErrorResult;

// ============================================================
// 第 2 步：实现核心计算
// ============================================================

/**
 * 执行计算
 *
 * TODO: 实现此函数
 *
 * 要求：
 * 1. 使用 switch 语句根据操作类型执行对应计算
 * 2. 除法时检查除数是否为零
 * 3. 检查结果是否为 Infinity 或 NaN
 * 4. 使用 never 穷尽检查确保所有操作都被处理
 *
 * @param op - 运算操作
 * @returns 计算结果（成功或失败）
 */
function calculate(op: Operation): CalcResult {
  // TODO: 实现
  // 提示：
  // switch (op.type) {
  //   case "add":
  //     return { type: "success", value: op.left + op.right };
  //   case "sub":
  //     ...
  //   case "mul":
  //     ...
  //   case "div":
  //     // 检查除零
  //     ...
  //   default:
  //     // never 穷尽检查
  //     const _exhaustive: never = op.type;
  //     return { type: "error", message: `未知操作: ${_exhaustive}` };
  // }
  return { type: "error", message: "未实现" } as CalcResult;
}

// ============================================================
// 第 3 步：实现结果处理
// ============================================================

/**
 * 获取操作符号
 *
 * TODO: 实现此函数
 * "add" → "+", "sub" → "-", "mul" → "*", "div" → "/"
 */
function getOperatorSymbol(type: OperationType): string {
  // TODO: 实现
  return "?";
}

/**
 * 格式化计算结果
 *
 * 成功: "10 + 5 = 15"
 * 失败: "错误: 除数不能为零"
 *
 * TODO: 实现此函数
 * 提示：用 switch (result.type) 收窄类型
 */
function formatResult(op: Operation, result: CalcResult): string {
  // TODO: 实现
  return "";
}

// ============================================================
// 第 4 步：实现参数解析
// ============================================================

/**
 * 验证操作类型是否合法
 *
 * TODO: 实现自定义类型守卫
 * 提示：function isOperationType(value: string): value is OperationType
 */
function isOperationType(value: string): value is OperationType {
  // TODO: 实现
  return false;
}

/**
 * 从命令行参数解析操作
 *
 * 输入格式: ["add", "10", "5"]
 *
 * TODO: 实现此函数
 * - 验证参数数量
 * - 验证操作类型
 * - 验证数字输入
 * - 返回 Operation 或 CalcResult（错误时返回错误结果）
 */
function parseOperation(args: string[]): Operation | CalcResult {
  // TODO: 实现
  // 提示：
  // 1. 检查 args.length >= 3
  // 2. 用 isOperationType 验证操作类型
  // 3. 用 Number() 转换数字，检查 isNaN
  // 4. 构造 Operation 对象
  return { type: "error", message: "未实现" } as CalcResult;
}

// ============================================================
// 第 5 步：主程序
// ============================================================

function main(): void {
  // 测试用例
  const testCases: Array<[string, string, string]> = [
    ["add", "10", "5"],
    ["sub", "10", "5"],
    ["mul", "10", "5"],
    ["div", "10", "5"],
    ["div", "10", "0"],
    ["mod", "10", "3"],   // 不支持的操作
  ];

  for (const args of testCases) {
    console.log(`--- ${args.join(" ")} ---`);
    const parsed = parseOperation(args);

    // 类型收窄：检查是 Operation 还是 CalcResult（错误）
    if ("message" in (parsed as CalcResult)) {
      // 解析失败
      const error = parsed as CalcResult;
      console.log(`错误: ${(error as ErrorResult).message}`);
    } else {
      // 解析成功，执行计算
      const op = parsed as Operation;
      const result = calculate(op);
      console.log(formatResult(op, result));
    }
  }
}

main();
