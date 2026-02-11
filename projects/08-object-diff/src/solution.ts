/**
 * 项目 8：对象 diff 工具 —— 参考答案
 *
 * 实现一个类型安全的对象差异比较工具：
 * - diff(oldObj, newObj) 返回差异结果
 * - 支持嵌套对象的深度 diff
 * - 生成人类可读的变更报告
 */

// ============================================================
// 类型定义
// ============================================================

/** 单个字段的变更信息 */
interface FieldChange<T = unknown> {
  oldValue: T;
  newValue: T;
}

/**
 * diff 结果类型
 *
 * 使用工具类型精确描述差异结构：
 * - Partial<Record<keyof T, FieldChange>> 表示变更的字段（不是所有字段都会变）
 * - Partial<T> 表示新增/删除的字段（只是原类型的子集）
 * - (keyof T)[] 表示未变更的字段名列表
 */
interface DiffResult<T extends Record<string, unknown>> {
  /** 变更的字段：每个字段包含旧值和新值 */
  changed: Partial<Record<keyof T, FieldChange>>;
  /** 新增的字段及其值（只存在于 newObj） */
  added: Partial<T>;
  /** 删除的字段及其值（只存在于 oldObj） */
  removed: Partial<T>;
  /** 未变更的字段名列表 */
  unchanged: (keyof T)[];
}

/** 深度 diff 的变更条目 */
interface DeepChange {
  /** 变更路径（用点号分隔，如 "server.port"） */
  path: string;
  /** 旧值 */
  oldValue: unknown;
  /** 新值 */
  newValue: unknown;
  /** 变更类型 */
  type: "added" | "removed" | "changed";
}

// ============================================================
// 辅助函数
// ============================================================

/**
 * 判断一个值是否是普通对象（排除 null、数组等）
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * 格式化值为可读字符串
 */
function formatValue(value: unknown): string {
  if (typeof value === "string") {
    return `"${value}"`;
  }
  if (isPlainObject(value)) {
    return JSON.stringify(value);
  }
  return String(value);
}

// ============================================================
// diff 函数实现
// ============================================================

/**
 * 浅层 diff —— 比较两个对象的第一层属性
 */
function diff<T extends Record<string, unknown>>(
  oldObj: T,
  newObj: T
): DiffResult<T> {
  const changed: Partial<Record<keyof T, FieldChange>> = {};
  const added: Partial<T> = {};
  const removed: Partial<T> = {};
  const unchanged: (keyof T)[] = [];

  // 收集所有 key（取并集）
  const allKeys = new Set<string>([
    ...Object.keys(oldObj),
    ...Object.keys(newObj),
  ]);

  for (const key of allKeys) {
    const k = key as keyof T;
    const inOld = key in oldObj;
    const inNew = key in newObj;

    if (inOld && !inNew) {
      // 只在旧对象中存在 → 删除
      removed[k] = oldObj[k] as T[keyof T];
    } else if (!inOld && inNew) {
      // 只在新对象中存在 → 新增
      added[k] = newObj[k] as T[keyof T];
    } else if (inOld && inNew) {
      const oldVal = oldObj[k];
      const newVal = newObj[k];

      // 简单比较（浅层用严格相等，对象用 JSON 序列化比较）
      const isEqual = isPlainObject(oldVal) && isPlainObject(newVal)
        ? JSON.stringify(oldVal) === JSON.stringify(newVal)
        : oldVal === newVal;

      if (isEqual) {
        unchanged.push(k);
      } else {
        changed[k] = { oldValue: oldVal, newValue: newVal };
      }
    }
  }

  return { changed, added, removed, unchanged };
}

/**
 * 深度 diff —— 递归比较嵌套对象
 *
 * 将嵌套结构平铺为路径列表，如 "server.port"
 */
function deepDiff(
  oldObj: Record<string, unknown>,
  newObj: Record<string, unknown>,
  prefix: string = ""
): DeepChange[] {
  const changes: DeepChange[] = [];

  // 收集所有 key
  const allKeys = new Set<string>([
    ...Object.keys(oldObj),
    ...Object.keys(newObj),
  ]);

  for (const key of allKeys) {
    const path = prefix ? `${prefix}.${key}` : key;
    const inOld = key in oldObj;
    const inNew = key in newObj;

    if (inOld && !inNew) {
      // 删除
      changes.push({
        path,
        oldValue: oldObj[key],
        newValue: undefined,
        type: "removed",
      });
    } else if (!inOld && inNew) {
      // 新增
      changes.push({
        path,
        oldValue: undefined,
        newValue: newObj[key],
        type: "added",
      });
    } else if (inOld && inNew) {
      const oldVal = oldObj[key];
      const newVal = newObj[key];

      // 如果两边都是普通对象，递归比较
      if (isPlainObject(oldVal) && isPlainObject(newVal)) {
        const nestedChanges = deepDiff(oldVal, newVal, path);
        changes.push(...nestedChanges);
      } else if (oldVal !== newVal) {
        // 值不同
        changes.push({
          path,
          oldValue: oldVal,
          newValue: newVal,
          type: "changed",
        });
      }
      // 值相同则跳过
    }
  }

  return changes;
}

// ============================================================
// 报告格式化
// ============================================================

/**
 * 格式化浅层 diff 报告
 */
function formatDiffReport<T extends Record<string, unknown>>(
  result: DiffResult<T>
): string {
  const lines: string[] = ["变更报告："];

  // 修改的字段
  for (const [key, change] of Object.entries(result.changed)) {
    if (change) {
      const c = change as FieldChange;
      lines.push(`  [修改] ${key}: ${formatValue(c.oldValue)} → ${formatValue(c.newValue)}`);
    }
  }

  // 新增的字段
  for (const [key, value] of Object.entries(result.added)) {
    lines.push(`  [新增] ${key}: ${formatValue(value)}`);
  }

  // 删除的字段
  for (const [key, value] of Object.entries(result.removed)) {
    lines.push(`  [删除] ${key}: ${formatValue(value)}`);
  }

  // 未变更的字段
  for (const key of result.unchanged) {
    lines.push(`  [不变] ${String(key)}`);
  }

  if (lines.length === 1) {
    lines.push("  无变更");
  }

  return lines.join("\n");
}

/**
 * 格式化深度 diff 报告
 */
function formatDeepDiffReport(changes: DeepChange[]): string {
  if (changes.length === 0) {
    return "深度变更报告：\n  无变更";
  }

  const lines: string[] = ["深度变更报告："];

  for (const change of changes) {
    switch (change.type) {
      case "changed":
        lines.push(
          `  [修改] ${change.path}: ${formatValue(change.oldValue)} → ${formatValue(change.newValue)}`
        );
        break;
      case "added":
        lines.push(`  [新增] ${change.path}: ${formatValue(change.newValue)}`);
        break;
      case "removed":
        lines.push(`  [删除] ${change.path}: ${formatValue(change.oldValue)}`);
        break;
    }
  }

  return lines.join("\n");
}

// ============================================================
// 测试代码
// ============================================================

// 浅层 diff 测试
console.log("=== 浅层 diff ===");
const oldUser = { name: "Alice", age: 30, email: "alice@old.com" };
const newUser = { name: "Alice", age: 31, email: "alice@new.com" };

const userDiff = diff(oldUser, newUser);
console.log(formatDiffReport(userDiff));

// 有新增和删除的场景
console.log("\n=== 新增和删除 ===");
const oldConfig: Record<string, unknown> = { host: "localhost", port: 3000, debug: true };
const newConfig: Record<string, unknown> = { host: "localhost", port: 8080, verbose: true };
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

const deepChanges = deepDiff(
  oldSettings as Record<string, unknown>,
  newSettings as Record<string, unknown>
);
console.log(formatDeepDiffReport(deepChanges));

// 完全相同的对象
console.log("\n=== 无变更 ===");
const obj = { a: 1, b: "hello", c: true };
const sameDiff = diff(obj, { ...obj });
console.log(formatDiffReport(sameDiff));

// 嵌套新增和删除
console.log("\n=== 嵌套新增和删除 ===");
const oldNested: Record<string, unknown> = {
  server: { host: "localhost", port: 3000, ssl: true },
  logging: { level: "info" },
};

const newNested: Record<string, unknown> = {
  server: { host: "localhost", port: 8080, cors: true },
  cache: { ttl: 3600 },
};

const nestedChanges = deepDiff(oldNested, newNested);
console.log(formatDeepDiffReport(nestedChanges));

// 类型安全测试
console.log("\n=== 类型安全 ===");
interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
}

const oldProduct: Product = { id: 1, name: "Widget", price: 9.99, inStock: true };
const newProduct: Product = { id: 1, name: "Widget Pro", price: 19.99, inStock: true };

const productDiff = diff(oldProduct, newProduct);
// TypeScript 知道 productDiff 的类型是 DiffResult<Product>
// changed 的键只能是 "id" | "name" | "price" | "inStock"
console.log(formatDiffReport(productDiff));
