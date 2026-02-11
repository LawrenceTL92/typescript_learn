# 函数与对象类型

> 第二部分 - 第 2 节 | 面向 Java 工程师的 TypeScript 学习指南

---

## 1. 函数参数类型和返回值类型

### 1.1 基本函数类型

```typescript
// TypeScript：参数必须标注类型，返回值可以推断
function add(a: number, b: number): number {
  return a + b;
}

// 箭头函数
const multiply = (a: number, b: number): number => a * b;

// 函数类型变量
const divide: (a: number, b: number) => number = (a, b) => a / b;
```

```java
// Java 对比
int add(int a, int b) {
    return a + b;
}
// Java 的函数类型类似 Function/BiFunction 接口
BiFunction<Integer, Integer, Integer> divide = (a, b) -> a / b;
```

### 1.2 函数类型别名

```typescript
// 定义函数类型
type MathOperation = (a: number, b: number) => number;

const add: MathOperation = (a, b) => a + b;
const sub: MathOperation = (a, b) => a - b;

// 使用函数类型作为参数（高阶函数）
function calculate(op: MathOperation, x: number, y: number): number {
  return op(x, y);
}

console.log(calculate(add, 10, 3)); // 13
console.log(calculate(sub, 10, 3)); // 7
```

```java
// Java 对比
@FunctionalInterface
interface MathOperation {
    int apply(int a, int b);
}

int calculate(MathOperation op, int x, int y) {
    return op.apply(x, y);
}
```

---

## 2. 可选参数与默认值

### 2.1 可选参数 `?`

```typescript
// 可选参数用 ? 标记，必须放在必填参数后面
function greet(name: string, greeting?: string): string {
  // greeting 的类型是 string | undefined
  return `${greeting ?? "Hello"}, ${name}!`;
}

greet("Alice");           // "Hello, Alice!"
greet("Alice", "Hi");     // "Hi, Alice!"
```

```java
// Java 没有可选参数，需要方法重载
String greet(String name) {
    return greet(name, "Hello");
}
String greet(String name, String greeting) {
    return greeting + ", " + name + "!";
}
```

### 2.2 默认值参数

```typescript
// 默认值参数不需要 ?，TypeScript 自动推断为可选
function greet(name: string, greeting: string = "Hello"): string {
  return `${greeting}, ${name}!`;
}

greet("Alice");           // "Hello, Alice!"
greet("Alice", "Hi");     // "Hi, Alice!"
```

> **对比 Java**：TypeScript 的默认值参数直接解决了 Java 需要多个重载方法的问题。一个函数定义就够了。

### 2.3 可选参数 vs 默认值

```typescript
// 可选参数：调用方可以传 undefined
function fn1(x?: number) {
  console.log(x); // number | undefined
}
fn1();           // undefined
fn1(undefined);  // undefined
fn1(42);         // 42

// 默认值参数：undefined 会被替换为默认值
function fn2(x: number = 10) {
  console.log(x); // number（不会是 undefined）
}
fn2();           // 10
fn2(undefined);  // 10（显式传 undefined 也会使用默认值）
fn2(42);         // 42
```

---

## 3. 剩余参数 ...args

```typescript
// 剩余参数必须是数组类型
function sum(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

sum(1, 2, 3);       // 6
sum(1, 2, 3, 4, 5); // 15

// 混合使用：固定参数 + 剩余参数
function log(level: string, ...messages: string[]): void {
  console.log(`[${level}]`, ...messages);
}

log("INFO", "Server started", "on port 3000");
// [INFO] Server started on port 3000
```

```java
// Java 对比：可变参数
int sum(int... numbers) {
    return Arrays.stream(numbers).sum();
}

void log(String level, String... messages) {
    System.out.println("[" + level + "] " + String.join(" ", messages));
}
```

**元组类型的剩余参数：**

```typescript
// 精确控制剩余参数的类型
function createUser(...args: [string, number, boolean]): void {
  const [name, age, isAdmin] = args;
  console.log(`${name}, ${age}, admin: ${isAdmin}`);
}

createUser("Alice", 30, true);  // 正确
createUser("Alice", 30);        // 错误：缺少参数
```

---

## 4. 函数重载

TypeScript 的函数重载和 Java **完全不同**。

### 4.1 Java 的函数重载

```java
// Java：每个重载都是独立的方法实现
String format(int value) {
    return String.valueOf(value);
}
String format(Date value) {
    return value.toString();
}
String format(String value) {
    return value.trim();
}
```

### 4.2 TypeScript 的函数重载

```typescript
// TypeScript：先写重载签名，最后写一个统一的实现
// 重载签名（对外暴露的类型约束）
function format(value: number): string;
function format(value: Date): string;
function format(value: string): string;

// 实现签名（对外不可见，必须兼容所有重载签名）
function format(value: number | Date | string): string {
  if (typeof value === "number") {
    return value.toString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return value.trim();
}

// 使用时，TypeScript 根据参数类型选择对应的重载签名
format(42);              // 返回类型是 string
format(new Date());      // 返回类型是 string
format("  hello  ");    // 返回类型是 string
```

### 4.3 重载的实际应用

```typescript
// 根据不同输入返回不同类型
function getElementById(id: string): HTMLElement;
function getElementById(id: string, strict: true): HTMLElement;
function getElementById(id: string, strict: false): HTMLElement | null;
function getElementById(id: string, strict: boolean = true): HTMLElement | null {
  const element = document.getElementById(id);
  if (strict && !element) {
    throw new Error(`Element not found: ${id}`);
  }
  return element;
}

// 调用时，返回类型根据参数自动确定
const el1 = getElementById("app");          // HTMLElement（不会是 null）
const el2 = getElementById("app", false);   // HTMLElement | null
```

> **最佳实践**：在 TypeScript 中，很多时候可以用**联合类型**代替函数重载，代码更简洁。只有当不同参数组合需要返回不同类型时，才需要真正的函数重载。

---

## 5. interface 定义对象结构

### 5.1 基础 interface

```typescript
// 定义接口
interface User {
  name: string;
  age: number;
  email: string;
}

// 使用接口约束对象
const user: User = {
  name: "Alice",
  age: 30,
  email: "alice@example.com",
};

// 多余属性会报错
const badUser: User = {
  name: "Bob",
  age: 25,
  email: "bob@example.com",
  phone: "123456",   // 错误：User 类型不包含 phone
};
```

```java
// Java 对比
// Java 的 interface 需要方法，不能直接定义字段结构
// Java 16+ 的 record 更接近
record User(String name, int age, String email) {}

var user = new User("Alice", 30, "alice@example.com");
```

> **关键区别**：
> - Java 的 `interface` 定义**行为**（方法签名）
> - TypeScript 的 `interface` 定义**结构**（数据形状）
> - TypeScript 采用**结构化类型**（鸭子类型）——只要结构匹配就兼容，不需要显式 `implements`

### 5.2 结构化类型（鸭子类型）

```typescript
interface Point {
  x: number;
  y: number;
}

function printPoint(p: Point): void {
  console.log(`(${p.x}, ${p.y})`);
}

// 不需要显式声明 implements Point！只要结构匹配就行
const myPoint = { x: 10, y: 20, z: 30 };
printPoint(myPoint); // 合法！myPoint 有 x 和 y 就够了
```

```java
// Java 对比：必须显式实现接口
interface Point {
    int getX();
    int getY();
}
// MyPoint 必须声明 implements Point
class MyPoint implements Point { ... }
```

---

## 6. 可选属性和只读属性

### 6.1 可选属性 `?`

```typescript
interface Config {
  host: string;
  port: number;
  ssl?: boolean;      // 可选属性
  timeout?: number;    // 可选属性
}

// 以下都合法
const config1: Config = { host: "localhost", port: 3000 };
const config2: Config = { host: "localhost", port: 443, ssl: true };
const config3: Config = { host: "localhost", port: 3000, timeout: 5000 };
```

### 6.2 只读属性 `readonly`

```typescript
interface Point {
  readonly x: number;
  readonly y: number;
}

const origin: Point = { x: 0, y: 0 };
origin.x = 10; // 错误：无法分配到 "x"，因为它是只读属性
```

```java
// Java 对比
record Point(int x, int y) {}  // record 的字段天生是 final 的
// 或者
class Point {
    final int x;
    final int y;
}
```

### 6.3 综合示例

```typescript
interface DatabaseConfig {
  readonly host: string;           // 只读：连接后不应修改
  readonly port: number;           // 只读
  database: string;
  username: string;
  password: string;
  ssl?: boolean;                   // 可选
  connectionTimeout?: number;      // 可选
  readonly createdAt: Date;        // 只读
}

function createConnection(config: DatabaseConfig): void {
  console.log(`Connecting to ${config.host}:${config.port}/${config.database}`);
  // config.host = "other-host";  // 错误：只读属性
}
```

---

## 7. 索引签名

索引签名允许你定义**动态键名**的对象类型。

```typescript
// 字符串索引签名
interface StringMap {
  [key: string]: string;
}

const env: StringMap = {
  NODE_ENV: "production",
  PORT: "3000",
  HOST: "localhost",
};

// 混合：固定属性 + 索引签名
interface Config {
  name: string;                  // 固定属性
  version: number;               // 固定属性
  [key: string]: string | number; // 索引签名（必须兼容固定属性的类型）
}

const config: Config = {
  name: "my-app",
  version: 1,
  author: "Alice",        // 动态属性
  description: "A demo",  // 动态属性
};
```

```java
// Java 对比
Map<String, String> env = new HashMap<>();
env.put("NODE_ENV", "production");
env.put("PORT", "3000");
```

**数字索引签名：**

```typescript
// 数字索引签名（类似数组）
interface NumberArray {
  [index: number]: string;
  length: number;
}

// 实际使用中，Record 工具类型更方便
type EnvMap = Record<string, string>;
// 等价于 { [key: string]: string }
```

---

## 8. type 别名 vs interface

这是 TypeScript 最常见的困惑之一。

### 8.1 两者都能做的事

```typescript
// 定义对象类型
interface UserI {
  name: string;
  age: number;
}

type UserT = {
  name: string;
  age: number;
};

// 使用效果完全一样
const user1: UserI = { name: "Alice", age: 30 };
const user2: UserT = { name: "Alice", age: 30 };
```

### 8.2 只有 type 能做的事

```typescript
// 1. 联合类型
type Status = "active" | "inactive" | "pending";

// 2. 交叉类型
type Admin = User & { role: "admin" };

// 3. 元组类型
type Pair = [string, number];

// 4. 原始类型别名
type ID = string | number;

// 5. 映射类型
type Readonly<T> = { readonly [K in keyof T]: T[K] };

// 6. 条件类型
type NonNullable<T> = T extends null | undefined ? never : T;
```

### 8.3 只有 interface 能做的事

```typescript
// 1. 声明合并（Declaration Merging）
interface Window {
  title: string;
}
interface Window {
  version: number;
}
// 合并结果：Window { title: string; version: number; }

// 2. 类实现
interface Serializable {
  serialize(): string;
}
class User implements Serializable {
  serialize() { return JSON.stringify(this); }
}
```

### 8.4 最佳实践

```typescript
// 推荐原则：
// 1. 定义对象结构 → 用 interface（可扩展、可被类实现）
// 2. 定义联合类型、元组、复杂类型计算 → 用 type
// 3. 公共 API 类型 → 优先 interface
// 4. 内部/局部类型 → type 更灵活

// 示例：API 层使用 interface
interface CreateUserRequest {
  name: string;
  email: string;
  age?: number;
}

interface CreateUserResponse {
  id: string;
  createdAt: Date;
}

// 工具类型使用 type
type CreateUserInput = Omit<CreateUserRequest, "email"> & {
  email: string | string[];
};
```

---

## 9. 类 class

### 9.1 基础类

```typescript
class User {
  // TypeScript 要求显式声明字段
  name: string;
  age: number;

  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }

  greet(): string {
    return `Hello, I'm ${this.name}`;
  }
}

const user = new User("Alice", 30);
console.log(user.greet());
```

```java
// Java 对比
class User {
    String name;
    int age;

    User(String name, int age) {
        this.name = name;
        this.age = age;
    }

    String greet() {
        return "Hello, I'm " + this.name;
    }
}
```

### 9.2 参数属性（TypeScript 独有特性）

这是 TypeScript 的语法糖，在构造函数参数前加访问修饰符，自动声明并赋值字段。

```typescript
// 简洁写法：参数属性
class User {
  constructor(
    public name: string,
    public age: number,
    private email: string,
    readonly id: string = crypto.randomUUID(),
  ) {
    // 不需要 this.name = name; 等赋值语句！
  }

  getEmail(): string {
    return this.email;
  }
}

// 等价于以下冗长写法：
class UserVerbose {
  public name: string;
  public age: number;
  private email: string;
  readonly id: string;

  constructor(name: string, age: number, email: string, id?: string) {
    this.name = name;
    this.age = age;
    this.email = email;
    this.id = id ?? crypto.randomUUID();
  }
}
```

> **Java 工程师注意**：参数属性是 TypeScript 最大的语法糖之一。`public name: string` 在构造函数参数中等于声明字段 + 赋值一步完成。

### 9.3 访问修饰符

```typescript
class Animal {
  public name: string;          // 公开（默认）
  protected species: string;    // 子类可访问
  private sound: string;        // 仅当前类可访问
  readonly legs: number;        // 只读

  constructor(name: string, species: string, sound: string, legs: number) {
    this.name = name;
    this.species = species;
    this.sound = sound;
    this.legs = legs;
  }
}

class Dog extends Animal {
  bark(): string {
    return this.species;  // 正确：protected 可在子类访问
    // return this.sound; // 错误：private 不可在子类访问
  }
}
```

```java
// Java 的访问修饰符几乎一样
// 区别：Java 还有 package-private（默认），TypeScript 没有
```

> **注意**：TypeScript 的 `private` 仅在编译时检查。编译为 JavaScript 后，属性仍然可以被访问。如果需要真正的运行时私有，使用 ES2022 的 `#` 语法：

```typescript
class User {
  #password: string;  // 真正的运行时私有字段

  constructor(password: string) {
    this.#password = password;
  }
}

const user = new User("secret");
// user.#password;  // 语法错误！真正无法访问
```

### 9.4 implements interface

```typescript
interface Serializable {
  serialize(): string;
}

interface Loggable {
  log(): void;
}

// TypeScript 的 implements 和 Java 类似
class User implements Serializable, Loggable {
  constructor(
    public name: string,
    public age: number,
  ) {}

  serialize(): string {
    return JSON.stringify({ name: this.name, age: this.age });
  }

  log(): void {
    console.log(`User: ${this.name}, Age: ${this.age}`);
  }
}
```

```java
// Java 对比：几乎一致
class User implements Serializable, Loggable {
    // ...
}
```

### 9.5 抽象类

```typescript
abstract class Shape {
  abstract area(): number;       // 抽象方法：子类必须实现
  abstract perimeter(): number;

  // 具体方法：子类继承
  describe(): string {
    return `面积: ${this.area()}, 周长: ${this.perimeter()}`;
  }
}

class Circle extends Shape {
  constructor(private radius: number) {
    super();
  }

  area(): number {
    return Math.PI * this.radius ** 2;
  }

  perimeter(): number {
    return 2 * Math.PI * this.radius;
  }
}

class Rectangle extends Shape {
  constructor(
    private width: number,
    private height: number,
  ) {
    super();
  }

  area(): number {
    return this.width * this.height;
  }

  perimeter(): number {
    return 2 * (this.width + this.height);
  }
}

// const shape = new Shape(); // 错误：不能实例化抽象类
const circle = new Circle(5);
console.log(circle.describe()); // 面积: 78.54, 周长: 31.42
```

```java
// Java 对比：几乎一致
abstract class Shape {
    abstract double area();
    abstract double perimeter();

    String describe() {
        return "面积: " + area() + ", 周长: " + perimeter();
    }
}
```

### 9.6 静态成员

```typescript
class MathUtils {
  static readonly PI = 3.14159;

  static add(a: number, b: number): number {
    return a + b;
  }

  // 私有构造函数：防止实例化（工具类模式）
  private constructor() {}
}

console.log(MathUtils.PI);        // 3.14159
console.log(MathUtils.add(1, 2)); // 3
// new MathUtils();                // 错误：构造函数是私有的
```

> **TypeScript vs Java 的 class 总结**：

| 特性 | Java | TypeScript |
|------|------|-----------|
| 字段声明 | 在类体中 | 在类体中（或用参数属性） |
| 参数属性 | 无 | `constructor(public name: string)` |
| 访问修饰符 | `public`, `protected`, `private`, package | `public`, `protected`, `private` |
| 运行时私有 | `private` 是真私有 | 需要用 `#` 语法 |
| 接口实现 | `implements` | `implements`（结构兼容即可） |
| 抽象类 | `abstract class` | `abstract class` |
| 多重继承 | 不支持 | 不支持（用 Mixin 模式替代） |

---

## 10. 实战练习

### 练习 1：设计配置类型

```typescript
// 为一个 Web 服务器定义配置接口
// 要求：
// - host: 必填，字符串
// - port: 必填，数字
// - ssl: 可选，布尔
// - cors: 可选，包含 origin (字符串数组) 和 credentials (布尔)
// - middleware: 可选，函数数组

// TODO: 定义 ServerConfig 接口
```

### 练习 2：重构 Java 风格代码

```typescript
// 将以下 Java 风格的代码重构为更地道的 TypeScript

class UserService {
  private users: any[] = [];

  addUser(name: any, age: any, email: any): void {
    this.users.push({ name, age, email });
  }

  getUser(index: any): any {
    return this.users[index];
  }

  getUserCount(): any {
    return this.users.length;
  }
}

// TODO: 使用 interface、参数属性、正确的类型标注重写
```

### 练习 3：函数重载

```typescript
// 实现一个 format 函数：
// - 传入 number → 返回带千分位的字符串 "1,234,567"
// - 传入 Date → 返回 "YYYY-MM-DD" 格式
// - 传入 string[] → 返回用逗号连接的字符串

// TODO: 使用函数重载实现
```

---

## 11. 小结

| 知识点 | Java 对比 | TypeScript 特殊之处 |
|--------|----------|-------------------|
| 可选参数 `?` | 方法重载 | 一个函数定义搞定 |
| 默认值参数 | 无直接支持 | `(x: number = 10)` |
| 剩余参数 `...args` | 可变参数 `int...` | 几乎一致 |
| 函数重载 | 多个独立方法 | 多个签名 + 一个实现 |
| interface | 定义行为（方法） | 定义结构（形状） |
| 结构化类型 | 名义类型 | 鸭子类型（不需要 implements） |
| type vs interface | 无对应 | type 更灵活，interface 可扩展 |
| 参数属性 | 无 | `constructor(public x: T)` |
| `private` | 运行时私有 | 仅编译时（用 `#` 实现运行时私有） |

> **下一节**：[联合类型与类型收窄](./03-union-and-narrowing.md) — 学习 TypeScript 最强大的类型特性。
