# 联合类型与类型收窄

> 第二部分 - 第 3 节 | 面向 Java 工程师的 TypeScript 学习指南

---

## 1. 联合类型 `|`

联合类型是 TypeScript 最核心的特性之一，**Java 中没有直接对应的概念**。

```typescript
// 一个变量可以是 string 或 number
let id: string | number;

id = "abc-123";  // 合法
id = 42;         // 合法
id = true;       // 错误：boolean 不在联合类型中

// 函数参数使用联合类型
function printId(id: string | number): void {
  console.log(`ID: ${id}`);
}

printId("abc");  // 合法
printId(42);     // 合法
```

```java
// Java 没有联合类型，通常的做法：
// 1. 使用 Object（丢失类型信息）
void printId(Object id) { ... }

// 2. 方法重载
void printId(String id) { ... }
void printId(int id) { ... }

// 3. Java 17+ sealed interface（最接近但很笨重）
sealed interface Id permits StringId, NumberId {}
record StringId(String value) implements Id {}
record NumberId(int value) implements Id {}
```

**使用联合类型时的限制：**

```typescript
function printId(id: string | number): void {
  // 只能使用 string 和 number 共有的方法
  console.log(id.toString());   // 合法：两者都有 toString()
  console.log(id.toUpperCase()); // 错误！number 没有 toUpperCase
  console.log(id.toFixed(2));    // 错误！string 没有 toFixed
}
```

---

## 2. 字面量类型

TypeScript 可以将**具体的值**作为类型。

```typescript
// 字面量类型：只能是这几个特定值
type Direction = "north" | "south" | "east" | "west";

let dir: Direction = "north"; // 合法
dir = "up";                   // 错误："up" 不在联合类型中

// 数字字面量类型
type DiceRoll = 1 | 2 | 3 | 4 | 5 | 6;
let roll: DiceRoll = 3;  // 合法
roll = 7;                 // 错误

// 布尔字面量类型
type Success = true;
type Falsy = false | 0 | "" | null | undefined;
```

```java
// Java 对比：用 enum 实现类似效果
enum Direction {
    NORTH, SOUTH, EAST, WEST;
}
```

**实际应用：**

```typescript
// HTTP 方法
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

// 状态
type Status = "idle" | "loading" | "success" | "error";

// 日志级别
type LogLevel = "debug" | "info" | "warn" | "error";

function log(level: LogLevel, message: string): void {
  console.log(`[${level.toUpperCase()}] ${message}`);
}

log("info", "服务器启动成功");   // 合法
log("verbose", "详细日志");      // 错误：verbose 不在 LogLevel 中
```

### const 断言与字面量类型

```typescript
// let 声明：推断为宽泛类型
let method = "GET";          // 类型是 string

// const 声明：推断为字面量类型
const method = "GET";        // 类型是 "GET"

// as const：将对象所有属性变为字面量 + readonly
const config = {
  host: "localhost",
  port: 3000,
} as const;
// 类型是 { readonly host: "localhost"; readonly port: 3000 }
```

---

## 3. 可辨识联合（Discriminated Unions）

这是 TypeScript 中**最重要的设计模式之一**，用于处理多种不同形状的数据。

### 3.1 基本概念

```typescript
// 每个类型都有一个共同的"标签"字段（discriminant）
interface Circle {
  kind: "circle";    // 标签字段
  radius: number;
}

interface Rectangle {
  kind: "rectangle"; // 标签字段
  width: number;
  height: number;
}

interface Triangle {
  kind: "triangle";  // 标签字段
  base: number;
  height: number;
}

// 联合类型
type Shape = Circle | Rectangle | Triangle;

// 通过标签字段进行类型收窄
function getArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      // 这里 shape 被收窄为 Circle
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      // 这里 shape 被收窄为 Rectangle
      return shape.width * shape.height;
    case "triangle":
      // 这里 shape 被收窄为 Triangle
      return (shape.base * shape.height) / 2;
  }
}
```

```java
// Java 17+ 对比：sealed interface + pattern matching
sealed interface Shape permits Circle, Rectangle, Triangle {}
record Circle(double radius) implements Shape {}
record Rectangle(double width, double height) implements Shape {}
record Triangle(double base, double height) implements Shape {}

// Java 21+ switch pattern matching
double getArea(Shape shape) {
    return switch (shape) {
        case Circle c -> Math.PI * c.radius() * c.radius();
        case Rectangle r -> r.width() * r.height();
        case Triangle t -> t.base() * t.height() / 2;
    };
}
```

### 3.2 实际应用：API 响应

```typescript
// 成功和失败的响应用不同的结构
interface SuccessResponse<T> {
  status: "success";
  data: T;
}

interface ErrorResponse {
  status: "error";
  errorCode: number;
  message: string;
}

type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

// 处理 API 响应
function handleResponse(response: ApiResponse<User>): void {
  switch (response.status) {
    case "success":
      // response 被收窄为 SuccessResponse<User>
      console.log(`用户名: ${response.data.name}`);
      break;
    case "error":
      // response 被收窄为 ErrorResponse
      console.log(`错误 ${response.errorCode}: ${response.message}`);
      break;
  }
}
```

### 3.3 实际应用：Redux 风格 Action

```typescript
interface AddTodoAction {
  type: "ADD_TODO";
  payload: { text: string };
}

interface ToggleTodoAction {
  type: "TOGGLE_TODO";
  payload: { id: number };
}

interface DeleteTodoAction {
  type: "DELETE_TODO";
  payload: { id: number };
}

type TodoAction = AddTodoAction | ToggleTodoAction | DeleteTodoAction;

function reducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case "ADD_TODO":
      // action.payload 被收窄为 { text: string }
      return { ...state, todos: [...state.todos, { text: action.payload.text }] };
    case "TOGGLE_TODO":
      // action.payload 被收窄为 { id: number }
      return { ...state };
    case "DELETE_TODO":
      return { ...state };
  }
}
```

---

## 4. 类型收窄（Type Narrowing）

类型收窄是指 TypeScript 通过控制流分析，在特定代码块中将宽泛的类型缩小为更具体的类型。

### 4.1 typeof 守卫

```typescript
function padLeft(value: string, padding: string | number): string {
  // typeof 收窄
  if (typeof padding === "number") {
    // 这里 padding 是 number
    return " ".repeat(padding) + value;
  }
  // 这里 padding 是 string（自动排除了 number）
  return padding + value;
}

padLeft("hello", 4);       // "    hello"
padLeft("hello", ">>> ");  // ">>> hello"
```

**typeof 可以检测的类型：**

| typeof 结果 | 对应类型 |
|------------|---------|
| `"string"` | string |
| `"number"` | number |
| `"boolean"` | boolean |
| `"undefined"` | undefined |
| `"object"` | object（注意 null 也返回 "object"！） |
| `"function"` | function |
| `"symbol"` | symbol |
| `"bigint"` | bigint |

### 4.2 instanceof 守卫

```typescript
class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

class ValidationError extends Error {
  constructor(
    public field: string,
    message: string,
  ) {
    super(message);
  }
}

function handleError(error: Error): void {
  if (error instanceof HttpError) {
    // error 被收窄为 HttpError
    console.log(`HTTP ${error.statusCode}: ${error.message}`);
  } else if (error instanceof ValidationError) {
    // error 被收窄为 ValidationError
    console.log(`字段 "${error.field}" 校验失败: ${error.message}`);
  } else {
    // error 是普通 Error
    console.log(`未知错误: ${error.message}`);
  }
}
```

```java
// Java 对比：模式匹配（Java 16+）
void handleError(Exception error) {
    if (error instanceof HttpException e) {
        System.out.println("HTTP " + e.getStatusCode());
    } else if (error instanceof ValidationException e) {
        System.out.println("字段 " + e.getField() + " 校验失败");
    }
}
```

### 4.3 in 操作符

`in` 操作符检查对象是否有某个属性，常用于区分不同的接口类型。

```typescript
interface Bird {
  fly(): void;
  layEggs(): void;
}

interface Fish {
  swim(): void;
  layEggs(): void;
}

function move(animal: Bird | Fish): void {
  if ("fly" in animal) {
    // animal 被收窄为 Bird
    animal.fly();
  } else {
    // animal 被收窄为 Fish
    animal.swim();
  }
}
```

```java
// Java 没有直接对应。Java 使用 instanceof
if (animal instanceof Bird bird) {
    bird.fly();
}
```

### 4.4 真值收窄（Truthiness Narrowing）

```typescript
// JavaScript 中的 falsy 值：false, 0, "", null, undefined, NaN
function printName(name: string | null | undefined): void {
  if (name) {
    // name 被收窄为 string（排除了 null 和 undefined）
    console.log(`Name: ${name.toUpperCase()}`);
  } else {
    console.log("No name provided");
  }
}

// 使用 ! 操作符
function getLength(value: string | null): number {
  if (!value) {
    return 0;
  }
  // value 被收窄为 string
  return value.length;
}
```

> **注意**：真值收窄会把空字符串 `""` 也过滤掉。如果空字符串是合法值，需要用更精确的检查。

```typescript
function process(value: string | null): void {
  // 不好：空字符串也会进入 else 分支
  if (value) { ... }

  // 好：只排除 null
  if (value !== null) { ... }

  // 好：只排除 null 和 undefined
  if (value != null) { ... }
}
```

### 4.5 相等收窄

```typescript
function example(x: string | number, y: string | boolean) {
  if (x === y) {
    // x 和 y 都被收窄为 string（唯一的共同类型）
    console.log(x.toUpperCase());
    console.log(y.toUpperCase());
  }
}

// null 检查
function printValue(value: string | null | undefined): void {
  if (value == null) {
    // value 是 null 或 undefined（== null 同时匹配两者）
    console.log("空值");
    return;
  }
  // value 被收窄为 string
  console.log(value);
}
```

### 4.6 自定义类型守卫 `is`

当内置的收窄方式不够用时，可以定义自己的类型守卫函数。

```typescript
interface Cat {
  name: string;
  purr(): void;
}

interface Dog {
  name: string;
  bark(): void;
}

// 自定义类型守卫：返回类型是 "参数 is 类型"
function isCat(animal: Cat | Dog): animal is Cat {
  return "purr" in animal;
}

function isDog(animal: Cat | Dog): animal is Dog {
  return "bark" in animal;
}

function makeSound(animal: Cat | Dog): void {
  if (isCat(animal)) {
    // animal 被收窄为 Cat
    animal.purr();
  } else {
    // animal 被收窄为 Dog
    animal.bark();
  }
}
```

**实际应用：数据验证**

```typescript
interface User {
  name: string;
  email: string;
  age: number;
}

// 验证未知数据是否是 User 类型
function isUser(data: unknown): data is User {
  return (
    typeof data === "object" &&
    data !== null &&
    "name" in data &&
    "email" in data &&
    "age" in data &&
    typeof (data as User).name === "string" &&
    typeof (data as User).email === "string" &&
    typeof (data as User).age === "number"
  );
}

// 使用
function processData(data: unknown): void {
  if (isUser(data)) {
    // data 被收窄为 User
    console.log(`用户: ${data.name}, 邮箱: ${data.email}`);
  } else {
    console.log("数据格式不正确");
  }
}
```

```java
// Java 对比：Java 没有 "is" 类型守卫
// 通常用 instanceof + 类型转换
if (data instanceof User user) {
    System.out.println(user.getName());
}
```

---

## 5. never 类型与穷尽检查

`never` 类型表示"永远不会出现的值"。它在穷尽检查中非常有用。

### 5.1 穷尽检查模式

```typescript
type Shape = Circle | Rectangle | Triangle;

function getArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
    default:
      // 如果所有 case 都处理了，shape 在这里是 never 类型
      const _exhaustive: never = shape;
      throw new Error(`未处理的形状: ${_exhaustive}`);
  }
}
```

### 5.2 穷尽检查的威力

当你**新增一种类型**时，如果忘记处理它，编译器会报错：

```typescript
// 新增一种形状
interface Pentagon {
  kind: "pentagon";
  sideLength: number;
}

type Shape = Circle | Rectangle | Triangle | Pentagon;

function getArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
    default:
      // 编译错误！Pentagon 不能赋值给 never
      // 因为 "pentagon" case 没有处理
      const _exhaustive: never = shape;
      throw new Error(`未处理的形状: ${_exhaustive}`);
  }
}
```

> **这就是 TypeScript 类型系统的核心价值**：当数据结构变化时，编译器会在所有使用该类型的地方提醒你更新处理逻辑。

### 5.3 封装穷尽检查工具函数

```typescript
// 通用的穷尽检查辅助函数
function assertNever(value: never, message?: string): never {
  throw new Error(message ?? `Unexpected value: ${value}`);
}

// 使用
function getArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
    default:
      return assertNever(shape, `未处理的形状类型`);
  }
}
```

---

## 6. 交叉类型 `&`

交叉类型将多个类型**合并**为一个类型，新类型拥有所有类型的属性。

```typescript
interface HasName {
  name: string;
}

interface HasAge {
  age: number;
}

interface HasEmail {
  email: string;
}

// 交叉类型：同时拥有所有属性
type User = HasName & HasAge & HasEmail;

const user: User = {
  name: "Alice",
  age: 30,
  email: "alice@example.com",
};
```

```java
// Java 对比：实现多个接口
interface HasName { String getName(); }
interface HasAge { int getAge(); }
interface HasEmail { String getEmail(); }

class User implements HasName, HasAge, HasEmail {
    // 必须实现所有接口的方法
}
```

### 6.1 交叉类型的实际应用

```typescript
// 基础类型
interface Timestamped {
  createdAt: Date;
  updatedAt: Date;
}

interface SoftDeletable {
  deletedAt: Date | null;
  isDeleted: boolean;
}

// 业务类型 = 业务属性 & 通用属性
interface PostData {
  title: string;
  content: string;
  author: string;
}

type Post = PostData & Timestamped & SoftDeletable;

// Post 拥有所有属性：title, content, author, createdAt, updatedAt, deletedAt, isDeleted
const post: Post = {
  title: "Hello TypeScript",
  content: "...",
  author: "Alice",
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
  isDeleted: false,
};
```

### 6.2 联合类型 vs 交叉类型

```typescript
// 联合类型：A 或 B（集合的并集）
type StringOrNumber = string | number;
// 值可以是 string 或者 number

// 交叉类型：A 且 B（集合的交集——属性的合并）
type NameAndAge = HasName & HasAge;
// 值必须同时有 name 和 age
```

> **理解关键**：
> - 联合类型 `A | B`：值可以是 A **或** B，只能访问 A 和 B **共有**的属性
> - 交叉类型 `A & B`：值必须同时满足 A **和** B，可以访问 A 和 B **所有**的属性

### 6.3 交叉类型的冲突

```typescript
// 属性类型冲突会产生 never
interface A {
  value: string;
}

interface B {
  value: number;
}

type AB = A & B;
// AB 的 value 属性类型是 string & number = never
// 也就是说 AB 类型的值无法存在

// 这在方法类型中表现为重载
interface Printable {
  print(value: string): void;
}

interface Loggable {
  print(value: number): void;
}

type Both = Printable & Loggable;
// Both 的 print 方法接受 string 或 number（形成重载）
```

---

## 7. 综合实战示例

### 7.1 配置解析器

```typescript
// 定义配置值的所有可能类型
type ConfigValue = string | number | boolean | null;

// 配置项
interface ConfigEntry {
  key: string;
  value: ConfigValue;
  source: "file" | "env" | "default";
}

// 解析单个配置值
function parseConfigValue(raw: string): ConfigValue {
  // 真值收窄
  if (!raw) return null;

  // 字面量比较收窄
  if (raw === "true") return true;
  if (raw === "false") return false;

  // typeof 收窄（parseInt 返回 number）
  const num = Number(raw);
  if (!Number.isNaN(num)) return num;

  return raw;
}

// 使用可辨识联合处理不同来源的配置
interface FileConfig {
  source: "file";
  filePath: string;
  entries: ConfigEntry[];
}

interface EnvConfig {
  source: "env";
  prefix: string;
  entries: ConfigEntry[];
}

interface DefaultConfig {
  source: "default";
  entries: ConfigEntry[];
}

type Config = FileConfig | EnvConfig | DefaultConfig;

function describeConfig(config: Config): string {
  switch (config.source) {
    case "file":
      return `文件配置 (${config.filePath}): ${config.entries.length} 项`;
    case "env":
      return `环境变量配置 (前缀: ${config.prefix}): ${config.entries.length} 项`;
    case "default":
      return `默认配置: ${config.entries.length} 项`;
    default:
      const _exhaustive: never = config;
      throw new Error(`未知配置来源: ${_exhaustive}`);
  }
}
```

### 7.2 事件处理系统

```typescript
// 鼠标事件
interface MouseEvent {
  type: "click" | "dblclick" | "mousemove";
  x: number;
  y: number;
  button: "left" | "right" | "middle";
}

// 键盘事件
interface KeyboardEvent {
  type: "keydown" | "keyup";
  key: string;
  ctrlKey: boolean;
  shiftKey: boolean;
}

// 窗口事件
interface WindowEvent {
  type: "resize" | "scroll";
  width: number;
  height: number;
}

type AppEvent = MouseEvent | KeyboardEvent | WindowEvent;

// 自定义类型守卫
function isMouseEvent(event: AppEvent): event is MouseEvent {
  return ["click", "dblclick", "mousemove"].includes(event.type);
}

function isKeyboardEvent(event: AppEvent): event is KeyboardEvent {
  return ["keydown", "keyup"].includes(event.type);
}

// 事件处理
function handleEvent(event: AppEvent): void {
  if (isMouseEvent(event)) {
    console.log(`鼠标事件: (${event.x}, ${event.y}) 按钮: ${event.button}`);
  } else if (isKeyboardEvent(event)) {
    console.log(`键盘事件: ${event.key} Ctrl=${event.ctrlKey}`);
  } else {
    // 自动收窄为 WindowEvent
    console.log(`窗口事件: ${event.width}x${event.height}`);
  }
}
```

---

## 8. 实战练习

### 练习 1：解析命令行参数

```typescript
// 命令行参数可能是以下三种格式：
// --name=value  → { type: "named", name: string, value: string }
// --flag        → { type: "flag", name: string }
// value         → { type: "positional", value: string }

// TODO: 定义可辨识联合类型 CliArg
// TODO: 实现 parseArg(raw: string): CliArg
// TODO: 实现 formatArg(arg: CliArg): string（穷尽处理所有类型）
```

### 练习 2：结果类型

```typescript
// 模仿 Rust 的 Result 类型
// Ok<T> 表示成功，Err<E> 表示失败

// TODO: 定义 Result<T, E> 联合类型
// TODO: 实现 isOk 和 isErr 类型守卫
// TODO: 实现 unwrap 函数（成功返回值，失败抛出异常）
// TODO: 实现 map 函数（对成功值做变换）
```

### 练习 3：表单校验器

```typescript
// 表单字段可能有不同类型的校验错误：
// - required: 必填字段为空
// - minLength: 字符串太短（需要 min 属性）
// - maxLength: 字符串太长（需要 max 属性）
// - pattern: 不匹配正则（需要 pattern 属性）
// - custom: 自定义错误（需要 message 属性）

// TODO: 用可辨识联合定义 ValidationError
// TODO: 实现 formatError(error: ValidationError): string
// TODO: 确保新增错误类型时编译器会提醒你处理
```

---

## 9. 类型收窄速查表

| 收窄方式 | 语法 | 适用场景 |
|---------|------|---------|
| typeof | `typeof x === "string"` | 原始类型判断 |
| instanceof | `x instanceof Error` | 类实例判断 |
| in | `"name" in x` | 属性存在性判断 |
| 真值检查 | `if (x)` | 排除 null/undefined/0/""/false |
| 相等检查 | `x === "value"` | 字面量类型收窄 |
| 自定义守卫 | `function isX(v): v is X` | 复杂判断逻辑 |
| 可辨识联合 | `switch (x.type)` | 多种结构分支处理 |
| never 检查 | `const _: never = x` | 穷尽检查 |

---

## 10. 小结

| 知识点 | Java 对比 | TypeScript 特殊之处 |
|--------|----------|-------------------|
| 联合类型 `\|` | sealed interface + 子类 | 一行定义，无需创建类 |
| 字面量类型 | enum 值 | 更轻量，直接用字符串/数字 |
| 可辨识联合 | sealed interface + pattern matching | switch + 标签字段 |
| typeof 守卫 | instanceof（仅类） | 原始类型检测 |
| instanceof | instanceof | 几乎一致 |
| in 操作符 | 无直接对应 | 检查属性是否存在 |
| 自定义守卫 `is` | 无直接对应 | 告诉编译器类型收窄结果 |
| never 穷尽检查 | sealed + switch 表达式 | 漏处理时编译报错 |
| 交叉类型 `&` | implements 多接口 | 类型层面的"组合" |

> **核心要点**：联合类型 + 类型收窄是 TypeScript 最强大的特性组合。它让你可以用**数据的形状**来驱动代码逻辑，而编译器会帮你确保不遗漏任何情况。这种模式在实际开发中无处不在——API 响应处理、状态管理、事件处理、配置解析等场景都会大量使用。

> **下一步**：开始做第二部分的实践项目吧！从[项目 4：Markdown 待办解析器](../../projects/04-markdown-todo-parser/README.md)开始。
