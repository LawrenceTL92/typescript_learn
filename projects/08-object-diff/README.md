# 项目 8：对象 diff 工具

> 第三部分：TypeScript 类型系统进阶 —— 工具类型实战

## 项目目标

实现一个类型安全的 **对象差异比较工具**，能够比较两个同类型对象并返回差异。

核心功能：
- 比较两个对象，返回 `added`、`removed`、`changed` 字段
- `changed` 字段包含 `oldValue` 和 `newValue`
- 支持嵌套对象的深度 diff
- 生成人类可读的变更报告

## 核心知识点

- `Partial<T>` —— 描述可选的差异字段
- `Pick<T, K>` —— 挑选特定字段
- `Record<K, V>` —— 键值映射
- `keyof T` —— 获取对象的键
- 泛型约束

## 需求详解

### 基本 diff

```typescript
const oldUser = { name: "Alice", age: 30, email: "alice@old.com" };
const newUser = { name: "Alice", age: 31, email: "alice@new.com" };

const result = diff(oldUser, newUser);
// {
//   changed: {
//     age: { oldValue: 30, newValue: 31 },
//     email: { oldValue: "alice@old.com", newValue: "alice@new.com" }
//   },
//   added: {},
//   removed: {},
//   unchanged: ["name"]
// }
```

### 深度 diff（嵌套对象）

```typescript
const oldConfig = {
  server: { host: "localhost", port: 3000 },
  debug: true,
};

const newConfig = {
  server: { host: "localhost", port: 8080 },
  debug: false,
};

const result = deepDiff(oldConfig, newConfig);
// 应该能检测到 server.port 和 debug 的变化
```

### 变更报告

```typescript
const report = formatDiffReport(result);
// 输出类似：
// 变更报告：
//   [修改] age: 30 → 31
//   [修改] email: "alice@old.com" → "alice@new.com"
```

## 接口定义

参考 `src/index.ts` 中的骨架代码。

## 运行方式

```bash
npm install
npx tsx src/index.ts      # 运行骨架代码
npx tsx src/solution.ts   # 运行参考答案
```

## 提示

1. 使用 `Object.keys()` 遍历对象的键
2. 用 `typeof value === 'object'` 判断是否需要递归
3. `Partial<Record<keyof T, ...>>` 可以描述差异结果中的可选字段
4. 深度 diff 需要递归处理嵌套对象
5. 注意处理 `null` —— `typeof null === 'object'`

## 对 Java 工程师的说明

这个项目类似于 Java 中使用反射比较两个 POJO 的差异：

```java
// Java 中需要用反射
for (Field field : clazz.getDeclaredFields()) {
    Object oldVal = field.get(oldObj);
    Object newVal = field.get(newObj);
    if (!Objects.equals(oldVal, newVal)) { ... }
}
```

TypeScript 版本不需要反射，直接遍历对象属性即可。关键在于用工具类型精确描述返回值的结构。
