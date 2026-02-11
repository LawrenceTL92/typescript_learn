/**
 * 项目 8：对象 diff 工具
 *
 * 实现一个类型安全的对象差异比较工具：
 * - diff(oldObj, newObj) 返回差异结果
 * - 支持嵌套对象的深度 diff
 * - 生成人类可读的变更报告
 */

// ============================================================
// 类型定义
// ============================================================

/**
 * 单个字段的变更信息
 * TODO: 定义泛型接口，包含：
 * - oldValue: T  旧值
 * - newValue: T  新值
 */
interface FieldChange<T> {
  // 在这里定义字段
}

/**
 * diff 结果类型
 *
 * TODO: 定义泛型类型，描述 diff 的返回结果
 *
 * 提示：使用 Partial、Record、keyof 等工具类型
 *
 * 包含以下字段：
 * - changed: 变更的字段，每个字段包含 oldValue 和 newValue
 * - added: 新增的字段及其值
 * - removed: 删除的字段及其值
 * - unchanged: 未变更的字段名列表
 */
interface DiffResult<T extends Record<string, unknown>> {
  // 在这里定义字段
  // 提示：
  // changed 的类型可以是 Partial<Record<keyof T, FieldChange<unknown>>>
  // added 的类型可以是 Partial<T>
  // removed 的类型可以是 Partial<T>
  // unchanged 的类型可以是 (keyof T)[]
}

/**
 * 深度 diff 的变更类型
 * 用于描述嵌套路径的变更（如 "server.port"）
 */
interface DeepChange {
  path: string;
  oldValue: unknown;
  newValue: unknown;
}

// ============================================================
// diff 函数
// ============================================================

/**
 * 浅层 diff —— 比较两个对象的第一层属性
 *
 * TODO: 实现此函数
 *
 * 逻辑：
 * 1. 收集两个对象所有的 key（取并集）
 * 2. 对于每个 key：
 *    - 如果只在 newObj 中存在 → added
 *    - 如果只在 oldObj 中存在 → removed
 *    - 如果两边都有但值不同 → changed
 *    - 如果两边都有且值相同 → unchanged
 */
function diff<T extends Record<string, unknown>>(
  oldObj: T,
  newObj: T
): DiffResult<T> {
  // TODO: 实现浅层 diff
  return {} as DiffResult<T>;
}

/**
 * 深度 diff —— 递归比较嵌套对象
 *
 * TODO: 实现此函数
 *
 * 逻辑：
 * 1. 遍历所有 key
 * 2. 如果值是对象，递归比较
 * 3. 用点号连接路径（如 "server.port"）
 * 4. 返回所有变更的平铺列表
 */
function deepDiff(
  oldObj: Record<string, unknown>,
  newObj: Record<string, unknown>,
  prefix?: string
): DeepChange[] {
  // TODO: 实现深度 diff
  return [];
}

/**
 * 格式化差异报告
 *
 * TODO: 实现此函数
 *
 * 输出格式示例：
 *   变更报告：
 *   [修改] age: 30 → 31
 *   [新增] role: "admin"
 *   [删除] temp: "value"
 *   [不变] name
 */
function formatDiffReport<T extends Record<string, unknown>>(
  result: DiffResult<T>
): string {
  // TODO: 实现报告格式化
  return "";
}

/**
 * 格式化深度差异报告
 */
function formatDeepDiffReport(changes: DeepChange[]): string {
  // TODO: 实现深度报告格式化
  return "";
}

// ============================================================
// 测试代码 —— 实现完成后取消注释运行
// ============================================================

/*
// 浅层 diff 测试
console.log("=== 浅层 diff ===");
const oldUser = { name: "Alice", age: 30, email: "alice@old.com" };
const newUser = { name: "Alice", age: 31, email: "alice@new.com" };

const result = diff(oldUser, newUser);
console.log("变更:", result.changed);
console.log("新增:", result.added);
console.log("删除:", result.removed);
console.log("不变:", result.unchanged);
console.log();
console.log(formatDiffReport(result));

// 有新增和删除的场景
console.log("\n=== 新增和删除 ===");
const oldConfig = { host: "localhost", port: 3000, debug: true } as Record<string, unknown>;
const newConfig = { host: "localhost", port: 8080, verbose: true } as Record<string, unknown>;
const configDiff = diff(oldConfig, newConfig);
console.log(formatDiffReport(configDiff));

// 深度 diff 测试
console.log("\n=== 深度 diff ===");
const oldSettings = {
  server: { host: "localhost", port: 3000 },
  database: { url: "postgres://localhost/old", pool: { min: 2, max: 10 } },
  debug: true,
};

const newSettings = {
  server: { host: "localhost", port: 8080 },
  database: { url: "postgres://localhost/new", pool: { min: 2, max: 20 } },
  debug: false,
};

const deepChanges = deepDiff(oldSettings, newSettings);
console.log(formatDeepDiffReport(deepChanges));
*/

console.log("请先完成 diff 相关函数的实现，然后取消注释测试代码运行。");
