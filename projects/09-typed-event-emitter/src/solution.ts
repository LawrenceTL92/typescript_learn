/**
 * 项目 9：类型安全的事件发射器 —— 参考答案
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

/** 事件映射基础类型：事件名 → 事件数据类型 */
type EventMap = Record<string, unknown>;

/** 普通事件监听器 */
type EventListener<T> = (data: T) => void;

/** 通配符监听器：接收事件名和数据 */
type WildcardListener<T extends EventMap> = (
  eventName: keyof T & string,
  data: T[keyof T]
) => void;

// ============================================================
// TypedEventEmitter 类实现
// ============================================================

class TypedEventEmitter<T extends EventMap> {
  /** 普通事件监听器存储 */
  private listeners: Map<string, Set<Function>> = new Map();

  /** 通配符监听器存储 */
  private wildcardListeners: Set<WildcardListener<T>> = new Set();

  /** once 包装器到原始 handler 的映射（用于正确移除） */
  private onceWrappers: Map<Function, Function> = new Map();

  /**
   * 注册事件监听器
   *
   * 使用函数重载实现两种签名：
   * 1. 具体事件名 → 具体类型的回调
   * 2. 通配符 '*' → 通配符回调
   */
  on<K extends keyof T & string>(event: K, listener: EventListener<T[K]>): this;
  on(event: "*", listener: WildcardListener<T>): this;
  on(event: string, listener: Function): this {
    if (event === "*") {
      // 通配符监听
      this.wildcardListeners.add(listener as WildcardListener<T>);
    } else {
      // 普通事件监听
      if (!this.listeners.has(event)) {
        this.listeners.set(event, new Set());
      }
      this.listeners.get(event)!.add(listener);
    }
    return this;
  }

  /**
   * 取消事件监听
   */
  off<K extends keyof T & string>(event: K, listener: EventListener<T[K]>): this;
  off(event: "*", listener: WildcardListener<T>): this;
  off(event: string, listener: Function): this {
    if (event === "*") {
      this.wildcardListeners.delete(listener as WildcardListener<T>);
    } else {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        // 尝试直接删除
        eventListeners.delete(listener);

        // 如果是 once 注册的，还需要检查包装器
        const wrapper = this.onceWrappers.get(listener);
        if (wrapper) {
          eventListeners.delete(wrapper);
          this.onceWrappers.delete(listener);
        }

        // 如果没有监听器了，清理 Map
        if (eventListeners.size === 0) {
          this.listeners.delete(event);
        }
      }
    }
    return this;
  }

  /**
   * 触发事件
   *
   * 1. 调用该事件的所有监听器
   * 2. 调用通配符监听器
   * 3. 返回是否有监听器被调用
   */
  emit<K extends keyof T & string>(event: K, data: T[K]): boolean {
    let called = false;

    // 触发普通监听器
    const eventListeners = this.listeners.get(event);
    if (eventListeners && eventListeners.size > 0) {
      // 创建副本遍历，因为 once 的 handler 会在遍历中修改 Set
      for (const listener of [...eventListeners]) {
        (listener as EventListener<T[K]>)(data);
        called = true;
      }
    }

    // 触发通配符监听器
    if (this.wildcardListeners.size > 0) {
      for (const listener of this.wildcardListeners) {
        listener(event, data as T[keyof T]);
        called = true;
      }
    }

    return called;
  }

  /**
   * 一次性监听：触发一次后自动移除
   *
   * 实现原理：用一个包装函数代替原始 handler，
   * 包装函数在第一次调用时，自动 off 自己。
   */
  once<K extends keyof T & string>(event: K, listener: EventListener<T[K]>): this {
    const wrapper: EventListener<T[K]> = (data) => {
      // 先移除自己
      this.listeners.get(event)?.delete(wrapper);
      this.onceWrappers.delete(listener);
      // 再调用原始 handler
      listener(data);
    };

    // 记录包装关系，方便 off 时能找到
    this.onceWrappers.set(listener, wrapper);

    // 注册包装后的 handler
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(wrapper);

    return this;
  }

  /**
   * 返回指定事件的监听器数量
   */
  listenerCount<K extends keyof T & string>(event: K): number {
    return this.listeners.get(event)?.size ?? 0;
  }

  /**
   * 移除指定事件或所有事件的监听器
   */
  removeAllListeners<K extends keyof T & string>(event?: K): this {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
      this.wildcardListeners.clear();
      this.onceWrappers.clear();
    }
    return this;
  }

  /**
   * 返回所有已注册事件名
   */
  eventNames(): (keyof T & string)[] {
    return [...this.listeners.keys()] as (keyof T & string)[];
  }
}

// ============================================================
// 测试代码
// ============================================================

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
  console.log(`用户登录: ${data.userId} 时间: ${new Date(data.timestamp).toLocaleString()}`);
});

emitter.on("message", (data) => {
  // data 自动推断为 { from: string; content: string }
  console.log(`消息: ${data.from} 说: ${data.content}`);
});

emitter.emit("login", { userId: "alice", timestamp: Date.now() });
emitter.emit("message", { from: "Bob", content: "Hello!" });

// 以下是编译错误示例（取消注释可验证）：
// emitter.emit("login", { userId: "alice" });           // 缺少 timestamp
// emitter.emit("login", { wrong: "field" } as any);     // 字段不对
// emitter.on("nonexistent", (data) => {});              // 事件名不存在

// 一次性监听
console.log("\n=== 一次性监听 ===");
emitter.once("error", (data) => {
  console.log(`错误 ${data.code}: ${data.message}`);
});

console.log(`error 监听器数量（触发前）: ${emitter.listenerCount("error")}`);
const errorTriggered1 = emitter.emit("error", { code: 404, message: "Not Found" });
console.log(`第一次触发: ${errorTriggered1}`); // true

console.log(`error 监听器数量（触发后）: ${emitter.listenerCount("error")}`);
const errorTriggered2 = emitter.emit("error", { code: 500, message: "Server Error" });
console.log(`第二次触发: ${errorTriggered2}`); // false（once 已移除）

// 取消监听
console.log("\n=== 取消监听 ===");
const logoutHandler = (data: AppEvents["logout"]) => {
  console.log(`用户登出: ${data.userId}`);
};

emitter.on("logout", logoutHandler);
emitter.emit("logout", { userId: "alice" }); // 触发
emitter.off("logout", logoutHandler);
const logoutTriggered = emitter.emit("logout", { userId: "bob" });
console.log(`取消后触发: ${logoutTriggered}`); // false

// 通配符监听
console.log("\n=== 通配符监听 ===");
emitter.on("*", (eventName, data) => {
  console.log(`[*] 事件: ${eventName}`, JSON.stringify(data));
});

emitter.emit("login", { userId: "charlie", timestamp: Date.now() });
emitter.emit("message", { from: "Dave", content: "通配符测试" });

// 监听器数量
console.log("\n=== 监听器数量 ===");
console.log(`login 监听器数量: ${emitter.listenerCount("login")}`);
console.log(`message 监听器数量: ${emitter.listenerCount("message")}`);
console.log(`error 监听器数量: ${emitter.listenerCount("error")}`);

// 链式调用
console.log("\n=== 链式调用 ===");
const chainEmitter = new TypedEventEmitter<AppEvents>()
  .on("login", (data) => console.log(`[链式] 登录: ${data.userId}`))
  .on("logout", (data) => console.log(`[链式] 登出: ${data.userId}`))
  .on("message", (data) => console.log(`[链式] 消息: ${data.from}: ${data.content}`));

chainEmitter.emit("login", { userId: "eve", timestamp: Date.now() });
chainEmitter.emit("message", { from: "Frank", content: "链式调用测试" });
chainEmitter.emit("logout", { userId: "eve" });

// 已注册事件名
console.log("\n=== 已注册事件名 ===");
console.log(`事件名: ${chainEmitter.eventNames()}`);

// 移除所有监听器
console.log("\n=== 移除所有监听器 ===");
chainEmitter.removeAllListeners();
const afterRemove = chainEmitter.emit("login", { userId: "ghost", timestamp: Date.now() });
console.log(`移除后触发: ${afterRemove}`); // false

// 多个监听器测试
console.log("\n=== 多个监听器 ===");
const multiEmitter = new TypedEventEmitter<AppEvents>();
multiEmitter.on("login", (data) => console.log(`[监听器1] ${data.userId}`));
multiEmitter.on("login", (data) => console.log(`[监听器2] ${data.userId}`));
multiEmitter.on("login", (data) => console.log(`[监听器3] ${data.userId}`));
console.log(`login 监听器数量: ${multiEmitter.listenerCount("login")}`);
multiEmitter.emit("login", { userId: "multi-test", timestamp: Date.now() });

// 类型安全演示
console.log("\n=== 类型安全演示 ===");
// 定义不同的事件映射
interface GameEvents {
  playerJoin: { playerId: string; name: string };
  playerLeave: { playerId: string };
  scoreUpdate: { playerId: string; score: number };
  gameOver: { winnerId: string; finalScore: number };
}

const gameEmitter = new TypedEventEmitter<GameEvents>();

gameEmitter
  .on("playerJoin", (data) => {
    console.log(`玩家加入: ${data.name} (${data.playerId})`);
  })
  .on("scoreUpdate", (data) => {
    console.log(`分数更新: ${data.playerId} → ${data.score}`);
  })
  .on("gameOver", (data) => {
    console.log(`游戏结束！ 赢家: ${data.winnerId}, 最终分数: ${data.finalScore}`);
  });

gameEmitter.emit("playerJoin", { playerId: "p1", name: "Alice" });
gameEmitter.emit("playerJoin", { playerId: "p2", name: "Bob" });
gameEmitter.emit("scoreUpdate", { playerId: "p1", score: 100 });
gameEmitter.emit("scoreUpdate", { playerId: "p2", score: 85 });
gameEmitter.emit("gameOver", { winnerId: "p1", finalScore: 100 });
