/**
 * 项目 7：通用数据缓存模块
 *
 * 实现一个泛型缓存类，支持：
 * - 基本的 get/set/has/delete/clear 操作
 * - 过期时间（TTL）
 * - 最大容量限制（LRU 淘汰策略）
 * - 事件通知（onExpire, onEvict 回调）
 */

// ============================================================
// 类型定义
// ============================================================

/**
 * 缓存条目 —— 存储值和元信息
 * TODO: 定义泛型接口，包含以下字段：
 * - value: T             缓存的值
 * - createdAt: number    创建时间（时间戳）
 * - ttl?: number         过期时间（毫秒），undefined 表示永不过期
 * - lastAccessed: number 最后访问时间（用于 LRU）
 */
interface CacheEntry<T> {
  // 在这里定义字段
}

/**
 * 缓存配置选项
 * TODO: 定义泛型接口，包含以下字段：
 * - maxSize?: number                         最大缓存数量，默认无限制
 * - defaultTTL?: number                      默认过期时间（毫秒），默认永不过期
 * - onExpire?: (key: string, value: T) => void   缓存过期回调
 * - onEvict?: (key: string, value: T) => void    缓存淘汰回调（LRU 淘汰时触发）
 */
interface CacheOptions<T> {
  // 在这里定义字段
}

// ============================================================
// Cache 类
// ============================================================

/**
 * 泛型缓存类
 *
 * TODO: 实现以下方法：
 *
 * constructor(options?: CacheOptions<T>)
 *   - 初始化缓存，保存配置选项
 *
 * get(key: string): T | undefined
 *   - 获取缓存值
 *   - 如果缓存不存在，返回 undefined
 *   - 如果缓存已过期，删除它，触发 onExpire 回调，返回 undefined
 *   - 如果缓存存在且未过期，更新 lastAccessed，返回值
 *
 * set(key: string, value: T, ttl?: number): void
 *   - 设置缓存
 *   - 如果未指定 ttl，使用 defaultTTL
 *   - 如果缓存已满（达到 maxSize），淘汰最久未使用的条目（LRU）
 *   - 如果 key 已存在，先删除再重新插入（更新 Map 中的位置）
 *
 * has(key: string): boolean
 *   - 检查 key 是否存在（过期的不算）
 *
 * delete(key: string): boolean
 *   - 删除指定 key，返回是否删除成功
 *
 * clear(): void
 *   - 清空所有缓存
 *
 * get size(): number
 *   - 返回当前缓存数量（不包含已过期的）
 *
 * keys(): string[]
 *   - 返回所有有效的 key
 */
class Cache<T> {
  // 提示：使用 Map<string, CacheEntry<T>> 作为底层存储
  // Map 保留插入顺序，适合实现 LRU

  constructor(options?: CacheOptions<T>) {
    // TODO: 实现构造函数
  }

  get(key: string): T | undefined {
    // TODO: 实现获取缓存
    return undefined;
  }

  set(key: string, value: T, ttl?: number): void {
    // TODO: 实现设置缓存
  }

  has(key: string): boolean {
    // TODO: 实现检查缓存是否存在
    return false;
  }

  delete(key: string): boolean {
    // TODO: 实现删除缓存
    return false;
  }

  clear(): void {
    // TODO: 实现清空缓存
  }

  get size(): number {
    // TODO: 返回有效缓存数量
    return 0;
  }

  keys(): string[] {
    // TODO: 返回所有有效的 key
    return [];
  }
}

// ============================================================
// 测试代码 —— 实现完成后取消注释运行
// ============================================================

/*
// 基本用法测试
console.log("=== 基本操作 ===");
const cache = new Cache<string>();
cache.set("name", "Alice");
cache.set("greeting", "Hello");
console.log(cache.get("name"));      // "Alice"
console.log(cache.has("name"));      // true
console.log(cache.size);             // 2
cache.delete("name");
console.log(cache.has("name"));      // false
console.log(cache.size);             // 1

// TTL 测试
console.log("\n=== 过期时间 ===");
const ttlCache = new Cache<number>({ defaultTTL: 1000 });
ttlCache.set("temp", 42);
console.log(ttlCache.get("temp"));   // 42
setTimeout(() => {
  console.log(ttlCache.get("temp")); // undefined（已过期）
}, 1500);

// LRU 测试
console.log("\n=== LRU 淘汰 ===");
const lruCache = new Cache<number>({
  maxSize: 3,
  onEvict: (key, value) => {
    console.log(`淘汰: ${key} = ${value}`);
  },
});
lruCache.set("a", 1);
lruCache.set("b", 2);
lruCache.set("c", 3);
lruCache.get("a");     // 访问 a，更新它的位置
lruCache.set("d", 4);  // 缓存已满，淘汰最久未使用的 b
console.log(lruCache.has("a")); // true
console.log(lruCache.has("b")); // false（被淘汰了）
console.log(lruCache.has("c")); // true
console.log(lruCache.has("d")); // true
console.log(lruCache.keys());   // ["a", "c", "d"] 或类似顺序

// 泛型安全测试
console.log("\n=== 泛型类型安全 ===");
interface User {
  name: string;
  age: number;
}

const userCache = new Cache<User>();
userCache.set("alice", { name: "Alice", age: 30 });
// userCache.set("bob", "不是 User 类型");  // 编译错误！

const user = userCache.get("alice");
if (user) {
  console.log(user.name); // "Alice" —— 类型自动推断为 User
}
*/

console.log("请先完成 Cache 类的实现，然后取消注释测试代码运行。");
