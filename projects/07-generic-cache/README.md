# 项目 7：通用数据缓存模块

> 第三部分：TypeScript 类型系统进阶 —— 泛型实战

## 项目目标

实现一个**类型安全的泛型缓存类** `Cache<T>`，支持：

- 基本的增删查改操作
- 过期时间（TTL）—— 缓存项到期自动失效
- 最大容量限制 —— 使用 LRU（最近最少使用）策略淘汰
- 事件通知 —— 过期和淘汰时触发回调

## 核心知识点

- 泛型类的定义和使用
- 泛型约束 `extends`
- 泛型与接口的配合
- 回调函数的类型定义

## 需求详解

### 基本操作

```typescript
const cache = new Cache<string>({ maxSize: 100, defaultTTL: 60000 });

cache.set("greeting", "hello");        // 设置缓存
cache.set("name", "Alice", 30000);     // 设置缓存，30秒后过期

cache.get("greeting");  // "hello"
cache.has("greeting");  // true
cache.delete("greeting");
cache.clear();
```

### 过期机制

```typescript
// 设置 1 秒过期
cache.set("temp", "value", 1000);
cache.get("temp");  // "value"

// 1 秒后...
cache.get("temp");  // undefined（已过期）
```

### LRU 淘汰

```typescript
const smallCache = new Cache<number>({ maxSize: 3 });

smallCache.set("a", 1);
smallCache.set("b", 2);
smallCache.set("c", 3);

// 访问 "a"，让它变成最近使用的
smallCache.get("a");

// 添加新项，"b" 是最久未使用的，会被淘汰
smallCache.set("d", 4);

smallCache.has("b"); // false —— 被 LRU 淘汰了
smallCache.has("a"); // true —— 因为之前被访问过
```

### 事件回调

```typescript
const cache = new Cache<string>({
  maxSize: 100,
  onExpire: (key, value) => {
    console.log(`缓存过期: ${key} = ${value}`);
  },
  onEvict: (key, value) => {
    console.log(`缓存淘汰: ${key} = ${value}`);
  },
});
```

## 接口定义

参考 `src/index.ts` 中的骨架代码，需要实现以下接口：

- `CacheOptions<T>` —— 缓存配置
- `CacheEntry<T>` —— 缓存条目（含过期时间等元信息）
- `Cache<T>` —— 缓存类

## 运行方式

```bash
# 安装依赖（无外部依赖）
npm install

# 运行骨架代码
npx tsx src/index.ts

# 运行参考答案
npx tsx src/solution.ts
```

## 提示

1. 使用 `Map` 存储缓存数据 —— `Map` 保留插入顺序，适合实现 LRU
2. 每次 `get` 时检查是否过期
3. 每次 `set` 时检查是否超过最大容量
4. LRU 策略：`get` 操作要更新访问顺序（删除再重新插入 Map）
5. 对比 Java 的 `LinkedHashMap` 实现 LRU 缓存

## 对 Java 工程师的说明

这个项目类似于用 Java 实现一个 `Cache<V>` 类：

```java
public class Cache<V> {
    private final LinkedHashMap<String, CacheEntry<V>> store;
    private final int maxSize;
    // ...
}
```

TypeScript 版本的泛型用法几乎一模一样，但你会发现 TypeScript 的回调类型定义更简洁。
