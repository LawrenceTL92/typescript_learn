/**
 * 项目 9：类型安全的事件发射器
 *
 * 实现一个完全类型安全的 EventEmitter：
 * - 事件名自动补全
 * - 回调参数类型自动推断
 * - 支持 on/off/emit/once
 * - 支持通配符监听 on('*', ...)
 */

// ============================================================
// 类型定义
// ============================================================

/**
 * 事件映射基础类型
 * 约束：事件名为字符串，事件数据可以是任意类型
 *
 * 示例：
 * interface MyEvents {
 *   login: { userId: string };
 *   logout: { userId: string };
 * }
 */
type EventMap = Record<string, unknown>;

/**
 * 事件监听器类型
 * TODO: 定义一个泛型类型，表示事件回调函数
 * - 参数是事件数据
 * - 返回 void
 */
type EventListener<T> = (data: T) => void;

/**
 * 通配符监听器类型
 * TODO: 定义通配符回调函数类型
 * - 第一个参数是事件名
 * - 第二个参数是事件数据
 */
type WildcardListener<T extends EventMap> = (
  eventName: keyof T,
  data: T[keyof T]
) => void;

// ============================================================
// TypedEventEmitter 类
// ============================================================

/**
 * 类型安全的事件发射器
 *
 * TODO: 实现以下方法：
 *
 * on<K extends keyof T>(event: K, listener: EventListener<T[K]>): this
 *   - 注册事件监听器
 *   - K 被约束为 T 的键（即有效的事件名）
 *   - listener 的参数类型自动推断为 T[K]（该事件对应的数据类型）
 *   - 返回 this 实现链式调用
 *
 * on(event: '*', listener: WildcardListener<T>): this
 *   - 通配符监听器，监听所有事件
 *   - 回调接收事件名和数据两个参数
 *
 * off<K extends keyof T>(event: K, listener: EventListener<T[K]>): this
 *   - 取消事件监听
 *   - 返回 this
 *
 * emit<K extends keyof T>(event: K, data: T[K]): boolean
 *   - 触发事件
 *   - 调用所有该事件的监听器和通配符监听器
 *   - 返回是否有监听器被调用
 *
 * once<K extends keyof T>(event: K, listener: EventListener<T[K]>): this
 *   - 一次性监听：触发一次后自动移除
 *
 * listenerCount<K extends keyof T>(event: K): number
 *   - 返回指定事件的监听器数量
 *
 * removeAllListeners<K extends keyof T>(event?: K): this
 *   - 移除指定事件或所有事件的监听器
 */
class TypedEventEmitter<T extends EventMap> {
  // 提示：
  // - 使用 Map<string | symbol, Set<Function>> 存储普通事件监听器
  // - 使用单独的 Set 存储通配符监听器
  // - once 可以通过包装原始 handler 实现

  on<K extends keyof T>(event: K, listener: EventListener<T[K]>): this;
  on(event: "*", listener: WildcardListener<T>): this;
  on(event: string | symbol, listener: Function): this {
    // TODO: 实现事件注册
    return this;
  }

  off<K extends keyof T>(event: K, listener: EventListener<T[K]>): this {
    // TODO: 实现取消监听
    return this;
  }

  emit<K extends keyof T>(event: K, data: T[K]): boolean {
    // TODO: 实现事件触发
    return false;
  }

  once<K extends keyof T>(event: K, listener: EventListener<T[K]>): this {
    // TODO: 实现一次性监听
    return this;
  }

  listenerCount<K extends keyof T>(event: K): number {
    // TODO: 返回监听器数量
    return 0;
  }

  removeAllListeners<K extends keyof T>(event?: K): this {
    // TODO: 移除监听器
    return this;
  }
}

// ============================================================
// 测试代码 —— 实现完成后取消注释运行
// ============================================================

/*
// 定义事件映射
interface AppEvents {
  login: { userId: string; timestamp: number };
  logout: { userId: string };
  message: { from: string; content: string };
  error: { code: number; message: string };
}

const emitter = new TypedEventEmitter<AppEvents>();

// 类型安全的事件监听
console.log("=== 基本事件监听 ===");
emitter.on("login", (data) => {
  // data 自动推断为 { userId: string; timestamp: number }
  console.log(`用户登录: ${data.userId} 时间: ${data.timestamp}`);
});

emitter.on("message", (data) => {
  // data 自动推断为 { from: string; content: string }
  console.log(`消息: ${data.from} 说: ${data.content}`);
});

// 触发事件 —— 数据类型必须匹配
emitter.emit("login", { userId: "alice", timestamp: Date.now() });
emitter.emit("message", { from: "Bob", content: "Hello!" });

// 以下会编译错误（取消注释可验证）：
// emitter.emit("login", { userId: "alice" });          // 缺少 timestamp
// emitter.emit("login", { wrong: "field" });            // 字段不对
// emitter.on("nonexistent", (data) => {});              // 事件名不存在

// 一次性监听
console.log("\n=== 一次性监听 ===");
emitter.once("error", (data) => {
  console.log(`错误 ${data.code}: ${data.message}`);
});

emitter.emit("error", { code: 404, message: "Not Found" });    // 触发
emitter.emit("error", { code: 500, message: "Server Error" }); // 不触发（已自动移除）

// 取消监听
console.log("\n=== 取消监听 ===");
const logoutHandler = (data: AppEvents["logout"]) => {
  console.log(`用户登出: ${data.userId}`);
};

emitter.on("logout", logoutHandler);
emitter.emit("logout", { userId: "alice" }); // 触发
emitter.off("logout", logoutHandler);
emitter.emit("logout", { userId: "bob" });   // 不触发（已取消）

// 通配符监听
console.log("\n=== 通配符监听 ===");
emitter.on("*", (eventName, data) => {
  console.log(`[通配符] 事件: ${String(eventName)}`, data);
});

emitter.emit("login", { userId: "charlie", timestamp: Date.now() });
emitter.emit("message", { from: "Dave", content: "Wildcard test" });

// 监听器数量
console.log("\n=== 监听器数量 ===");
console.log(`login 监听器数量: ${emitter.listenerCount("login")}`);
console.log(`error 监听器数量: ${emitter.listenerCount("error")}`);

// 链式调用
console.log("\n=== 链式调用 ===");
const chainEmitter = new TypedEventEmitter<AppEvents>()
  .on("login", (data) => console.log(`[链式] 登录: ${data.userId}`))
  .on("logout", (data) => console.log(`[链式] 登出: ${data.userId}`));

chainEmitter.emit("login", { userId: "eve", timestamp: Date.now() });
chainEmitter.emit("logout", { userId: "eve" });
*/

console.log("请先完成 TypedEventEmitter 类的实现，然后取消注释测试代码运行。");
