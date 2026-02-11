# 项目 9：类型安全的事件发射器

> 第三部分：TypeScript 类型系统进阶 —— 条件类型和映射类型实战

## 项目目标

实现一个**完全类型安全的事件发射器**（EventEmitter），特点：

- 事件名自动补全（IDE 提示所有可用事件）
- 回调参数类型自动推断（不同事件的数据类型不同）
- 编译时检查事件名和数据类型的对应关系
- 支持 `on`、`off`、`emit`、`once` 方法
- 支持通配符监听 `on('*', ...)`

## 核心知识点

- 映射类型 `{ [K in keyof T]: ... }`
- 条件类型 `T extends U ? X : Y`
- 泛型约束 `K extends keyof EventMap`
- 索引访问类型 `EventMap[K]`
- 模板字面量类型（可选：用于事件名变换）

## 需求详解

### 定义事件映射

```typescript
// 用接口定义事件名 → 数据类型的映射
interface MyEvents {
  login: { userId: string; timestamp: number };
  logout: { userId: string };
  message: { from: string; content: string };
  error: { code: number; message: string };
}

const emitter = new TypedEventEmitter<MyEvents>();
```

### 类型安全的监听和触发

```typescript
// 事件名自动补全：输入 emitter.on(" 时，IDE 提示 "login" | "logout" | ...
emitter.on("login", (data) => {
  // data 自动推断为 { userId: string; timestamp: number }
  console.log(data.userId);
  console.log(data.timestamp);
});

// 类型检查：emit 的数据必须匹配事件定义
emitter.emit("login", { userId: "alice", timestamp: Date.now() }); // OK
// emitter.emit("login", { userId: "alice" }); // 错误！缺少 timestamp
// emitter.emit("login", { wrong: "field" }); // 错误！字段不匹配
```

### 取消监听

```typescript
const handler = (data: MyEvents["message"]) => {
  console.log(`${data.from}: ${data.content}`);
};

emitter.on("message", handler);
emitter.off("message", handler); // 取消监听
```

### 一次性监听

```typescript
emitter.once("error", (data) => {
  console.log(`错误 ${data.code}: ${data.message}`);
  // 只触发一次，之后自动移除
});
```

### 通配符监听

```typescript
// 监听所有事件
emitter.on("*", (eventName, data) => {
  console.log(`事件: ${eventName}`, data);
});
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

1. 使用 `Map<string, Set<Function>>` 存储事件监听器
2. `on` 方法的签名关键：`K extends keyof EventMap`，参数类型为 `EventMap[K]`
3. `once` 可以通过包装 handler 实现：监听时包一层，触发后自动 `off`
4. 通配符 `*` 需要特殊处理：它的回调接收事件名和数据两个参数
5. 返回 `this` 实现链式调用

## 对 Java 工程师的说明

Java 中的事件系统通常基于接口：

```java
interface LoginEventListener {
    void onLogin(LoginEvent event);
}

interface LogoutEventListener {
    void onLogout(LogoutEvent event);
}

// 每种事件都需要定义一个监听器接口
```

TypeScript 版本通过一个泛型 `EventMap`，用**一个类**处理所有事件类型，且完全类型安全。这是 TypeScript 类型系统的一个经典展示。
