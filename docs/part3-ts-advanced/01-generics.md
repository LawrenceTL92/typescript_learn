# 泛型基础

> 面向 Java 工程师的 TypeScript 泛型教程

泛型是 TypeScript 类型系统中最强大的特性之一。好消息是：**如果你熟悉 Java 泛型，TypeScript 泛型的核心思想完全一样**，只是语法细节和能力范围有些不同。

---

## 1. 泛型函数

### Java 对比

```java
// Java 泛型方法
public <T> T identity(T arg) {
    return arg;
}

String result = identity("hello");  // T 被推断为 String
```

### TypeScript 写法

```typescript
// TypeScript 泛型函数 —— 语法几乎一模一样
function identity<T>(arg: T): T {
  return arg;
}

// 显式指定类型参数
const result1 = identity<string>("hello");

// 自动推断（更常用）
const result2 = identity("hello"); // T 被推断为 "hello"（字面量类型）
const result3 = identity(42);      // T 被推断为 42
```

### 箭头函数的泛型写法

```typescript
// 箭头函数也可以用泛型
const identity2 = <T>(arg: T): T => arg;

// 在 TSX 文件中，为了避免和 JSX 语法冲突，需要加 extends
const identity3 = <T extends unknown>(arg: T): T => arg;
```

### 关键差异

| 特性 | Java | TypeScript |
|------|------|-----------|
| 泛型在运行时 | 类型擦除，运行时无泛型信息 | 编译后完全消失，也是类型擦除 |
| 类型推断 | 自动推断 | 自动推断，且更强大 |
| 原始类型 | 不能用 `int`，必须用 `Integer` | 无此限制，`number` 就是 `number` |

---

## 2. 泛型接口和类型别名

### 泛型接口

```typescript
// 定义泛型接口 —— 和 Java 完全对应
interface Container<T> {
  value: T;
  getValue(): T;
}

// 实现时指定具体类型
const stringContainer: Container<string> = {
  value: "hello",
  getValue() {
    return this.value;
  },
};

// 接口中使用泛型定义函数签名
interface Transformer<Input, Output> {
  transform(input: Input): Output;
}

const upperCaser: Transformer<string, string> = {
  transform(input) {
    return input.toUpperCase();
  },
};
```

### 泛型类型别名

```typescript
// Java 没有的特性：用 type 定义泛型类型别名
type Result<T> = {
  success: boolean;
  data: T;
  error?: string;
};

// 使用
const userResult: Result<{ name: string; age: number }> = {
  success: true,
  data: { name: "Alice", age: 30 },
};

// 泛型 + 联合类型，非常灵活
type ApiResponse<T> =
  | { status: "success"; data: T }
  | { status: "error"; message: string };

function handleResponse<T>(response: ApiResponse<T>): T | null {
  if (response.status === "success") {
    return response.data; // TypeScript 自动收窄，知道这里有 data
  }
  console.error(response.message);
  return null;
}
```

### 对比 Java

```java
// Java：接口上的泛型
public interface Container<T> {
    T getValue();
}

// Java 没有 type alias，最接近的是定义一个新接口
public interface Result<T> {
    boolean isSuccess();
    T getData();
    String getError();
}
```

---

## 3. 泛型类

### Java 对比

```java
// Java 泛型类
public class Box<T> {
    private T content;

    public Box(T content) {
        this.content = content;
    }

    public T getContent() {
        return content;
    }

    public void setContent(T content) {
        this.content = content;
    }
}

Box<String> box = new Box<>("hello");
```

### TypeScript 写法

```typescript
// TypeScript 泛型类 —— 结构非常相似
class Box<T> {
  private content: T;

  constructor(content: T) {
    this.content = content;
  }

  getContent(): T {
    return this.content;
  }

  setContent(content: T): void {
    this.content = content;
  }

  // TypeScript 特色：方法也可以引入新的类型参数
  map<U>(fn: (value: T) => U): Box<U> {
    return new Box(fn(this.content));
  }
}

const stringBox = new Box("hello"); // Box<string>
const numberBox = stringBox.map((s) => s.length); // Box<number>

// 泛型类作为更复杂数据结构的基础
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  get size(): number {
    return this.items.length;
  }
}

const numberStack = new Stack<number>();
numberStack.push(1);
numberStack.push(2);
console.log(numberStack.pop()); // 2
```

---

## 4. 泛型约束 extends

### Java 的做法

```java
// Java: extends 上界约束
public <T extends Comparable<T>> T max(T a, T b) {
    return a.compareTo(b) > 0 ? a : b;
}

// Java: super 下界约束（通配符场景）
public void addNumbers(List<? super Integer> list) {
    list.add(1);
    list.add(2);
}

// Java: 多重约束
public <T extends Serializable & Comparable<T>> void process(T item) {
    // ...
}
```

### TypeScript 的做法

```typescript
// TypeScript: extends 约束 —— 概念相同
interface HasLength {
  length: number;
}

function logLength<T extends HasLength>(arg: T): T {
  console.log(arg.length); // 安全：T 一定有 length 属性
  return arg;
}

logLength("hello");       // OK: string 有 length
logLength([1, 2, 3]);     // OK: 数组有 length
logLength({ length: 10 }); // OK: 对象有 length 属性
// logLength(123);         // 错误: number 没有 length

// 用 extends 约束键名
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const person = { name: "Alice", age: 30 };
const name = getProperty(person, "name");  // string
const age = getProperty(person, "age");    // number
// getProperty(person, "email");            // 错误: "email" 不在 keyof person 中

// 多重约束：用交叉类型 &（对应 Java 的多重 extends）
interface Printable {
  print(): void;
}

interface Serializable {
  serialize(): string;
}

function process<T extends Printable & Serializable>(item: T): void {
  item.print();
  const data = item.serialize();
  console.log(data);
}
```

### 关键差异

| 特性 | Java | TypeScript |
|------|------|-----------|
| 上界约束 | `<T extends Foo>` | `<T extends Foo>` |
| 下界约束 | `<? super Foo>` | 无直接等价，但通常不需要 |
| 多重约束 | `<T extends A & B>` | `<T extends A & B>`（交叉类型） |
| 通配符 | `<?>` | 无通配符，但有更灵活的替代方案 |

> **注意**：TypeScript 没有 Java 的 `<? super T>` 下界约束和 `<?>` 通配符。
> 但实际上，TypeScript 的联合类型和条件类型提供了更灵活的方式来解决同样的问题。

---

## 5. 泛型默认值

```typescript
// 泛型参数可以有默认值 —— Java 没有这个特性！
interface PaginatedList<T = unknown> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 不指定类型参数时，使用默认值 unknown
const rawList: PaginatedList = {
  items: [1, "hello", true],
  total: 3,
  page: 1,
  pageSize: 10,
};

// 指定具体类型
const userList: PaginatedList<{ name: string }> = {
  items: [{ name: "Alice" }, { name: "Bob" }],
  total: 2,
  page: 1,
  pageSize: 10,
};

// 泛型默认值在 React 组件中很常见
interface Props<T = string> {
  value: T;
  onChange: (value: T) => void;
}

// 有默认值的泛型参数必须放在没有默认值的后面
type Wrapper<TData, TError = Error> = {
  data: TData;
  error: TError | null;
};

const wrapper: Wrapper<string> = {
  data: "hello",
  error: null, // TError 默认为 Error
};
```

---

## 6. 多个类型参数

```typescript
// 多个类型参数 —— Java 也支持
function pair<A, B>(first: A, second: B): [A, B] {
  return [first, second];
}

const p = pair("hello", 42); // [string, number]

// 实际场景：转换函数
function mapArray<Input, Output>(
  arr: Input[],
  fn: (item: Input, index: number) => Output
): Output[] {
  return arr.map(fn);
}

const lengths = mapArray(["hello", "world"], (s) => s.length);
// number[]

// 字典/映射类型
function groupBy<T, K extends string | number>(
  items: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  const result = {} as Record<K, T[]>;
  for (const item of items) {
    const key = keyFn(item);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
  }
  return result;
}

interface User {
  name: string;
  department: string;
}

const users: User[] = [
  { name: "Alice", department: "Engineering" },
  { name: "Bob", department: "Marketing" },
  { name: "Charlie", department: "Engineering" },
];

const grouped = groupBy(users, (u) => u.department);
// Record<string, User[]>
```

---

## 7. 常见模式

### 工厂函数

```typescript
// Java 中的工厂模式通常需要 Class<T> 参数
// TypeScript 通过构造函数签名实现

// 构造函数类型
type Constructor<T> = new (...args: unknown[]) => T;

// 工厂函数
function create<T>(ctor: Constructor<T>): T {
  return new ctor();
}

class Dog {
  bark() {
    return "Woof!";
  }
}

class Cat {
  meow() {
    return "Meow!";
  }
}

const dog = create(Dog); // Dog
dog.bark();

const cat = create(Cat); // Cat
cat.meow();

// 带参数的工厂函数
function createWithArgs<T>(
  ctor: new (...args: unknown[]) => T,
  ...args: unknown[]
): T {
  return new ctor(...args);
}
```

### 容器类型

```typescript
// 类似 Java 的 Optional<T>
class Optional<T> {
  private constructor(private readonly value: T | null) {}

  static of<T>(value: T): Optional<T> {
    return new Optional(value);
  }

  static empty<T>(): Optional<T> {
    return new Optional<T>(null);
  }

  isPresent(): boolean {
    return this.value !== null;
  }

  get(): T {
    if (this.value === null) {
      throw new Error("No value present");
    }
    return this.value;
  }

  orElse(defaultValue: T): T {
    return this.value !== null ? this.value : defaultValue;
  }

  map<U>(fn: (value: T) => U): Optional<U> {
    if (this.value === null) {
      return Optional.empty<U>();
    }
    return Optional.of(fn(this.value));
  }

  flatMap<U>(fn: (value: T) => Optional<U>): Optional<U> {
    if (this.value === null) {
      return Optional.empty<U>();
    }
    return fn(this.value);
  }
}

// 使用
const name = Optional.of("Alice")
  .map((s) => s.toUpperCase())
  .orElse("UNKNOWN");

console.log(name); // "ALICE"
```

### Builder 模式

```typescript
// Java 工程师最熟悉的 Builder 模式
// TypeScript 版本利用泛型实现类型安全的链式调用

interface UserConfig {
  name: string;
  email: string;
  age?: number;
  role?: string;
}

class UserBuilder<T extends Partial<UserConfig> = {}> {
  private config: T;

  constructor(config: T = {} as T) {
    this.config = config;
  }

  setName<V extends string>(name: V): UserBuilder<T & { name: V }> {
    return new UserBuilder({ ...this.config, name });
  }

  setEmail<V extends string>(email: V): UserBuilder<T & { email: V }> {
    return new UserBuilder({ ...this.config, email });
  }

  setAge(age: number): UserBuilder<T & { age: number }> {
    return new UserBuilder({ ...this.config, age });
  }

  setRole(role: string): UserBuilder<T & { role: string }> {
    return new UserBuilder({ ...this.config, role });
  }

  // 只有当 name 和 email 都设置后才能 build
  build(this: UserBuilder<T & { name: string; email: string }>): UserConfig {
    return this.config as unknown as UserConfig;
  }
}

// 链式调用，类型逐步累积
const user = new UserBuilder()
  .setName("Alice")
  .setEmail("alice@example.com")
  .setAge(30)
  .build(); // OK

// 下面会报错：缺少 name 和 email
// new UserBuilder().setAge(30).build(); // 编译错误！
```

---

## 8. 泛型与联合类型的配合

```typescript
// 联合类型 + 泛型 = 强大的类型安全组合

// 场景1：Result 类型（类似 Rust 的 Result）
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function divide(a: number, b: number): Result<number, string> {
  if (b === 0) {
    return { ok: false, error: "除数不能为零" };
  }
  return { ok: true, value: a / b };
}

const result = divide(10, 3);
if (result.ok) {
  console.log(result.value);  // TypeScript 知道这里是 number
} else {
  console.error(result.error); // TypeScript 知道这里是 string
}

// 场景2：加载状态
type LoadingState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: Error };

function renderState<T>(state: LoadingState<T>, renderData: (data: T) => string): string {
  switch (state.status) {
    case "idle":
      return "等待操作...";
    case "loading":
      return "加载中...";
    case "success":
      return renderData(state.data); // data: T
    case "error":
      return `错误: ${state.error.message}`;
  }
}

// 场景3：泛型 + 联合类型做事件系统
interface EventMap {
  click: { x: number; y: number };
  input: { value: string };
  submit: { formData: Record<string, unknown> };
}

// 利用 keyof + 泛型约束事件名和数据类型的对应关系
function emit<K extends keyof EventMap>(event: K, data: EventMap[K]): void {
  console.log(`事件 ${event}:`, data);
}

emit("click", { x: 10, y: 20 });   // OK
emit("input", { value: "hello" });   // OK
// emit("click", { value: "hello" }); // 错误！click 事件的数据类型不匹配
```

---

## 总结

### 从 Java 到 TypeScript 泛型的心智模型

| 概念 | Java | TypeScript | 备注 |
|------|------|-----------|------|
| 泛型函数 | `<T> T foo(T arg)` | `function foo<T>(arg: T): T` | 语法几乎相同 |
| 泛型类 | `class Foo<T>` | `class Foo<T>` | 完全相同 |
| 泛型接口 | `interface Foo<T>` | `interface Foo<T>` | 完全相同 |
| 上界约束 | `<T extends Foo>` | `<T extends Foo>` | 完全相同 |
| 多重约束 | `<T extends A & B>` | `<T extends A & B>` | 完全相同 |
| 通配符 | `<?>`, `<? extends>`, `<? super>` | 无通配符 | TS 用其他方式替代 |
| 默认类型 | 不支持 | `<T = string>` | TS 独有 |
| 类型别名泛型 | 不支持 | `type Foo<T> = ...` | TS 独有 |
| 运行时泛型 | 类型擦除 | 编译后消失 | 都无法在运行时访问 |

### 关键记忆点

1. **语法几乎一样**：`<T>` 声明、`extends` 约束、`&` 多重约束
2. **TS 更灵活**：支持泛型默认值、类型别名泛型、与联合类型配合
3. **TS 无通配符**：不需要 `<?>` 和 `<? super>`，有更好的替代方案
4. **都是类型擦除**：运行时没有泛型信息，这点完全一样
