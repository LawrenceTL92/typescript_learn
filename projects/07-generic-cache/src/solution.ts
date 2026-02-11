/**
 * 项目 7：通用数据缓存模块 —— 参考答案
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

/** 缓存条目 —— 存储值和元信息 */
interface CacheEntry<T> {
  /** 缓存的值 */
  value: T;
  /** 创建时间（时间戳） */
  createdAt: number;
  /** 过期时间（毫秒），undefined 表示永不过期 */
  ttl?: number;
  /** 最后访问时间（用于 LRU） */
  lastAccessed: number;
}

/** 缓存配置选项 */
interface CacheOptions<T> {
  /** 最大缓存数量，默认无限制 */
  maxSize?: number;
  /** 默认过期时间（毫秒），默认永不过期 */
  defaultTTL?: number;
  /** 缓存过期回调 */
  onExpire?: (key: string, value: T) => void;
  /** 缓存淘汰回调（LRU 淘汰时触发） */
  onEvict?: (key: string, value: T) => void;
}

// ============================================================
// Cache 类实现
// ============================================================

class Cache<T> {
  /** 底层存储 —— Map 保留插入顺序，方便实现 LRU */
  private store: Map<string, CacheEntry<T>> = new Map();

  /** 配置选项 */
  private options: CacheOptions<T>;

  constructor(options: CacheOptions<T> = {}) {
    this.options = options;
  }

  /**
   * 获取缓存值
   * - 如果缓存不存在，返回 undefined
   * - 如果缓存已过期，删除并触发 onExpire，返回 undefined
   * - 如果有效，更新 lastAccessed 并返回值
   */
  get(key: string): T | undefined {
    const entry = this.store.get(key);

    if (!entry) {
      return undefined;
    }

    // 检查是否过期
    if (this.isExpired(entry)) {
      this.store.delete(key);
      // 触发过期回调
      this.options.onExpire?.(key, entry.value);
      return undefined;
    }

    // 更新访问时间和 Map 中的位置（LRU：删除再重新插入）
    this.store.delete(key);
    entry.lastAccessed = Date.now();
    this.store.set(key, entry);

    return entry.value;
  }

  /**
   * 设置缓存
   * - 如果 key 已存在，更新值
   * - 如果缓存满了，淘汰最久未使用的条目
   */
  set(key: string, value: T, ttl?: number): void {
    // 如果 key 已存在，先删除（为了更新 Map 中的位置）
    if (this.store.has(key)) {
      this.store.delete(key);
    }

    // 检查容量，如果满了就淘汰
    if (
      this.options.maxSize !== undefined &&
      this.store.size >= this.options.maxSize
    ) {
      this.evictLRU();
    }

    // 创建缓存条目
    const entry: CacheEntry<T> = {
      value,
      createdAt: Date.now(),
      ttl: ttl ?? this.options.defaultTTL,
      lastAccessed: Date.now(),
    };

    this.store.set(key, entry);
  }

  /**
   * 检查缓存是否存在（过期的不算）
   */
  has(key: string): boolean {
    const entry = this.store.get(key);

    if (!entry) {
      return false;
    }

    if (this.isExpired(entry)) {
      this.store.delete(key);
      this.options.onExpire?.(key, entry.value);
      return false;
    }

    return true;
  }

  /**
   * 删除指定 key
   */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * 返回有效缓存数量（排除已过期的）
   */
  get size(): number {
    this.removeExpired();
    return this.store.size;
  }

  /**
   * 返回所有有效的 key
   */
  keys(): string[] {
    this.removeExpired();
    return Array.from(this.store.keys());
  }

  // ============================================================
  // 私有辅助方法
  // ============================================================

  /** 检查缓存条目是否已过期 */
  private isExpired(entry: CacheEntry<T>): boolean {
    if (entry.ttl === undefined) {
      return false; // 永不过期
    }
    return Date.now() - entry.createdAt > entry.ttl;
  }

  /** 淘汰最久未使用的缓存条目（LRU） */
  private evictLRU(): void {
    // Map 的迭代顺序就是插入顺序
    // 由于我们在 get 时会删除并重新插入，所以第一个元素就是最久未使用的
    const firstKey = this.store.keys().next().value;

    if (firstKey !== undefined) {
      const entry = this.store.get(firstKey);
      this.store.delete(firstKey);

      // 触发淘汰回调
      if (entry) {
        this.options.onEvict?.(firstKey, entry.value);
      }
    }
  }

  /** 清理所有已过期的条目 */
  private removeExpired(): void {
    for (const [key, entry] of this.store) {
      if (this.isExpired(entry)) {
        this.store.delete(key);
        this.options.onExpire?.(key, entry.value);
      }
    }
  }
}

// ============================================================
// 测试代码
// ============================================================

// 基本用法测试
console.log("=== 基本操作 ===");
const cache = new Cache<string>();
cache.set("name", "Alice");
cache.set("greeting", "Hello");
console.log(cache.get("name")); // "Alice"
console.log(cache.has("name")); // true
console.log(cache.size); // 2
cache.delete("name");
console.log(cache.has("name")); // false
console.log(cache.size); // 1

// TTL 测试
console.log("\n=== 过期时间 ===");
const ttlCache = new Cache<number>({
  defaultTTL: 1000,
  onExpire: (key, value) => {
    console.log(`过期回调触发: ${key} = ${value}`);
  },
});
ttlCache.set("temp", 42);
console.log(ttlCache.get("temp")); // 42
setTimeout(() => {
  console.log(ttlCache.get("temp")); // undefined（已过期）
  // 应该触发 onExpire 回调
}, 1500);

// LRU 测试
console.log("\n=== LRU 淘汰 ===");
const lruCache = new Cache<number>({
  maxSize: 3,
  onEvict: (key, value) => {
    console.log(`淘汰回调触发: ${key} = ${value}`);
  },
});
lruCache.set("a", 1);
lruCache.set("b", 2);
lruCache.set("c", 3);
lruCache.get("a"); // 访问 a，更新它的位置
lruCache.set("d", 4); // 缓存已满，淘汰最久未使用的 b
console.log(`a 存在: ${lruCache.has("a")}`); // true
console.log(`b 存在: ${lruCache.has("b")}`); // false（被淘汰了）
console.log(`c 存在: ${lruCache.has("c")}`); // true
console.log(`d 存在: ${lruCache.has("d")}`); // true
console.log(`所有 key: ${lruCache.keys()}`); // ["c", "a", "d"] 或类似

// 覆盖已有 key 的测试
console.log("\n=== 覆盖已有 key ===");
const overwriteCache = new Cache<string>({ maxSize: 3 });
overwriteCache.set("x", "old");
overwriteCache.set("y", "value");
overwriteCache.set("z", "value");
overwriteCache.set("x", "new"); // 覆盖已有 key，不应该触发淘汰
console.log(overwriteCache.get("x")); // "new"
console.log(overwriteCache.size); // 3（不是 4）

// 泛型安全测试
console.log("\n=== 泛型类型安全 ===");
interface User {
  name: string;
  age: number;
}

const userCache = new Cache<User>();
userCache.set("alice", { name: "Alice", age: 30 });
userCache.set("bob", { name: "Bob", age: 25 });
// userCache.set("charlie", "不是 User 类型");  // 编译错误！

const user = userCache.get("alice");
if (user) {
  console.log(`用户: ${user.name}, 年龄: ${user.age}`);
  // TypeScript 自动推断 user 为 User 类型
}

// TTL 与 LRU 结合测试
console.log("\n=== TTL + LRU 结合 ===");
const combinedCache = new Cache<string>({
  maxSize: 3,
  defaultTTL: 5000,
  onExpire: (key) => console.log(`过期: ${key}`),
  onEvict: (key) => console.log(`淘汰: ${key}`),
});
combinedCache.set("a", "value-a");
combinedCache.set("b", "value-b", 500); // 500ms 后过期
combinedCache.set("c", "value-c");

setTimeout(() => {
  // b 应该已经过期
  console.log(`b 存在: ${combinedCache.has("b")}`); // false
  console.log(`当前大小: ${combinedCache.size}`); // 2

  // 添加新项，不应触发 LRU 淘汰（因为 b 已过期被清理，空间足够）
  combinedCache.set("d", "value-d");
  console.log(`当前大小: ${combinedCache.size}`); // 3
  console.log(`所有 key: ${combinedCache.keys()}`);
}, 1000);
