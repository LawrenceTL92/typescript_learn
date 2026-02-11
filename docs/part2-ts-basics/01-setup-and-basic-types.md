# 环境搭建与基础类型

> 第二部分 - 第 1 节 | 面向 Java 工程师的 TypeScript 学习指南

---

## 1. TypeScript 是什么

TypeScript 是由微软开发的开源语言，它是 JavaScript 的**超集**（superset）。这意味着：

- 所有合法的 JavaScript 代码也是合法的 TypeScript 代码
- TypeScript 在 JavaScript 基础上增加了**静态类型系统**
- TypeScript 代码最终**编译（transpile）为纯 JavaScript** 后运行

**Java 工程师的理解方式：**

| 概念 | Java | TypeScript |
|------|------|-----------|
| 类型检查 | 编译时（javac） | 编译时（tsc），运行时无类型 |
| 编译产物 | .class 字节码 | .js 文件 |
| 运行环境 | JVM | Node.js / 浏览器 |
| 类型擦除 | 泛型会类型擦除 | **所有类型**都会被擦除 |

> **关键区别**：TypeScript 的类型信息在编译后**完全消失**。这和 Java 不同——Java 的类信息在运行时仍可通过反射获取。TypeScript 的类型系统是纯粹的"开发时工具"。

---

## 2. 安装 TypeScript

### 2.1 安装 TypeScript 编译器

```bash
# 全局安装 TypeScript 编译器
npm install -g typescript

# 验证安装
tsc --version
```

### 2.2 常用运行工具

在开发中，我们通常不会手动 `tsc` 编译再运行，而是使用以下工具直接运行 `.ts` 文件：

```bash
# ts-node：经典的 TypeScript 运行器
npm install -g ts-node

# tsx：更快的替代方案（基于 esbuild，推荐）
npm install -g tsx
```

**使用方式：**

```bash
# 用 tsx 直接运行 TypeScript 文件（推荐）
tsx src/index.ts

# 用 ts-node 运行
ts-node src/index.ts

# 用 tsc 编译后再运行
tsc && node dist/index.js
```

> **Java 对比**：`tsc` 类似 `javac`，`tsx` 类似直接 `java` 运行（背后帮你编译 + 执行）。

### 2.3 项目初始化

```bash
# 创建项目目录
mkdir my-ts-project && cd my-ts-project

# 初始化 package.json
npm init -y

# 安装 TypeScript 为开发依赖
npm install -D typescript

# 生成 tsconfig.json
npx tsc --init
```

---

## 3. tsconfig.json 详解

`tsconfig.json` 是 TypeScript 项目的核心配置文件，类似 Java 的 `pom.xml`（Maven）或 `build.gradle`。

### 3.1 推荐的基础配置

```json
{
  "compilerOptions": {
    // ===== 类型检查 =====
    "strict": true,                    // 开启所有严格类型检查（强烈推荐）

    // ===== 编译目标 =====
    "target": "ES2022",                // 编译目标 JS 版本
    "module": "NodeNext",              // 模块系统：NodeNext 支持 ESM
    "moduleResolution": "NodeNext",    // 模块解析策略

    // ===== 输出 =====
    "outDir": "./dist",                // 编译输出目录
    "rootDir": "./src",                // 源代码根目录

    // ===== 互操作 =====
    "esModuleInterop": true,           // 允许 import x from 'x' 导入 CommonJS 模块
    "forceConsistentCasingInImports": true,  // 强制文件名大小写一致

    // ===== 其他 =====
    "skipLibCheck": true,              // 跳过声明文件检查（加速编译）
    "declaration": true,               // 生成 .d.ts 类型声明文件
    "sourceMap": true                  // 生成 source map（便于调试）
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 3.2 重点字段详解

| 字段 | 说明 | Java 类比 |
|------|------|----------|
| `strict` | 开启所有严格检查（`strictNullChecks`, `noImplicitAny` 等） | 类似 `-Xlint:all` 编译选项 |
| `target` | 编译目标 JS 版本（ES5/ES2015/ES2022 等） | 类似 `--release` 或 `--target` |
| `module` | 模块系统（CommonJS/ESNext/NodeNext） | 无直接对应 |
| `outDir` | 编译输出目录 | 类似 Maven 的 `target/classes` |
| `rootDir` | 源代码目录 | 类似 `src/main/java` |
| `declaration` | 生成 `.d.ts` 类型声明 | 类似生成 API Javadoc |

> **最佳实践**：始终开启 `strict: true`。这是 TypeScript 的最大价值所在。关闭严格模式就像写 Java 时把所有类型都用 Object 一样。

---

## 4. 基础类型

### 4.1 string, number, boolean

```typescript
// TypeScript
let name: string = "Alice";
let age: number = 30;
let isActive: boolean = true;
```

```java
// Java 对比
String name = "Alice";
int age = 30;       // 注意：TS 的 number 包含整数和浮点数
boolean isActive = true;
```

**关键区别：**
- TypeScript 没有 `int`、`float`、`double`、`long` 的区分——**统一用 `number`**
- TypeScript 的 `string` 是小写（原始类型），`String` 是包装对象（几乎不用）

```typescript
// number 统一处理整数和浮点数
let count: number = 42;        // 整数
let price: number = 19.99;     // 浮点数
let hex: number = 0xff;        // 十六进制
let big: bigint = 100n;        // BigInt（需要时使用）
```

### 4.2 null 和 undefined

```typescript
// TypeScript 有两个"空值"类型
let a: null = null;
let b: undefined = undefined;

// 在 strict 模式下，null 和 undefined 不能赋值给其他类型
let name: string = null;       // 错误！
let name: string | null = null; // 正确：需要显式联合类型
```

```java
// Java 对比
String name = null;  // Java 允许 null 赋值给引用类型
// Java 的 null 问题是 NullPointerException 的根源
```

> **Java 工程师注意**：TypeScript 的 `strict` 模式要求你显式声明是否允许 `null`，这类似 Java 的 `Optional<T>`，但更强大——它在类型层面强制处理。

### 4.3 数组类型

```typescript
// 两种写法，完全等价
let names: string[] = ["Alice", "Bob"];
let ages: Array<number> = [20, 30];

// Java 工程师推荐使用 Array<T> 写法，更熟悉
let scores: Array<number> = [95, 87, 92];

// 嵌套数组
let matrix: number[][] = [[1, 2], [3, 4]];
```

```java
// Java 对比
String[] names = {"Alice", "Bob"};
List<Integer> ages = List.of(20, 30);   // 更接近 TS 数组的行为
int[][] matrix = {{1, 2}, {3, 4}};
```

> **区别**：TypeScript 的数组更像 Java 的 `ArrayList`——长度可变、类型统一。

### 4.4 元组（Tuple）

元组是**固定长度、每个位置类型可以不同**的数组。

```typescript
// 定义元组：[姓名, 年龄]
let person: [string, number] = ["Alice", 30];

// 访问元素
let name: string = person[0];   // "Alice"
let age: number = person[1];    // 30

// 错误示例
person[0] = 42;                 // 错误：不能将 number 赋值给 string
let x = person[2];              // 错误：元组只有 2 个元素
```

```java
// Java 对比（Java 没有原生元组，需要用 Record 或第三方库）
record Person(String name, int age) {}
var person = new Person("Alice", 30);

// 或用 Map.Entry
Map.Entry<String, Integer> pair = Map.entry("Alice", 30);
```

**实用场景：**

```typescript
// 函数返回多个值（类似 Go 的多返回值）
function divide(a: number, b: number): [number, number] {
  return [Math.floor(a / b), a % b]; // [商, 余数]
}

const [quotient, remainder] = divide(10, 3);
console.log(quotient);  // 3
console.log(remainder); // 1
```

### 4.5 枚举 enum

```typescript
// 数字枚举（默认从 0 开始）
enum Direction {
  Up,      // 0
  Down,    // 1
  Left,    // 2
  Right,   // 3
}

let dir: Direction = Direction.Up;
console.log(dir);                    // 0
console.log(Direction[0]);           // "Up"（反向映射）

// 字符串枚举（推荐，更安全）
enum Status {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Pending = "PENDING",
}

let status: Status = Status.Active;
console.log(status);                 // "ACTIVE"
```

```java
// Java 对比
enum Direction {
    UP, DOWN, LEFT, RIGHT;
}

enum Status {
    ACTIVE("ACTIVE"),
    INACTIVE("INACTIVE"),
    PENDING("PENDING");

    private final String value;
    Status(String value) { this.value = value; }
}
```

**TypeScript enum 的坑：**

```typescript
// 数字枚举的问题：任何数字都能赋值！
enum Color { Red, Green, Blue }
let c: Color = 100;  // 竟然不报错！（TypeScript 的历史遗留问题）

// 推荐：使用 const enum 或字符串枚举
const enum HttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}
// const enum 在编译时会被内联，不生成额外代码

// 更推荐的现代写法：用字面量联合类型替代 enum
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
```

> **最佳实践**：在 TypeScript 中，很多资深开发者倾向于用**字面量联合类型**代替 `enum`。原因是：更轻量、更安全、不产生运行时代码。

---

## 5. 特殊类型：any, unknown, void, never

### 5.1 any — 放弃类型检查

```typescript
let value: any = 42;
value = "hello";       // 合法
value = true;          // 合法
value.foo.bar.baz;     // 不报错（但运行时会崩溃！）
```

> **any 就是回到 JavaScript 模式，放弃了 TypeScript 的所有保护。尽量避免使用。**

### 5.2 unknown — 安全的 any

```typescript
let value: unknown = 42;
value = "hello";       // 合法：可以赋任何值

// 但不能直接使用！
value.toUpperCase();   // 错误！unknown 类型不能直接操作

// 必须先做类型检查
if (typeof value === "string") {
  value.toUpperCase(); // 正确：在 typeof 守卫内，value 被收窄为 string
}
```

```java
// Java 对比
Object value = 42;                // Object 类似 unknown
// value.toUpperCase();           // 编译错误
if (value instanceof String s) { // Java 16+ 的模式匹配
    s.toUpperCase();             // 正确
}
```

> **规则**：如果你确实需要接受任意类型，优先使用 `unknown` 而不是 `any`。

### 5.3 void — 无返回值

```typescript
// void 表示函数不返回有意义的值
function log(message: string): void {
  console.log(message);
}
```

```java
// Java 对比：完全一致
void log(String message) {
    System.out.println(message);
}
```

### 5.4 never — 永不返回

```typescript
// never 表示函数永远不会正常返回
function throwError(message: string): never {
  throw new Error(message);
}

// 无限循环也是 never
function infiniteLoop(): never {
  while (true) {
    // ...
  }
}

// never 用于穷尽检查（后面联合类型章节会详细讲）
type Shape = "circle" | "square";

function getArea(shape: Shape): number {
  switch (shape) {
    case "circle":
      return Math.PI * 10 * 10;
    case "square":
      return 10 * 10;
    default:
      // 如果 shape 是 never，说明所有情况都处理了
      const _exhaustive: never = shape;
      throw new Error(`Unhandled shape: ${shape}`);
  }
}
```

### 5.5 四种类型对比总结

| 类型 | 赋值给它 | 从它使用 | 用途 |
|------|---------|---------|------|
| `any` | 任何值 | 任何操作 | 逃生舱口（尽量避免） |
| `unknown` | 任何值 | 必须先检查类型 | 安全地处理未知类型 |
| `void` | undefined | - | 无返回值函数 |
| `never` | 无 | - | 永不返回、穷尽检查 |

---

## 6. 类型推断

TypeScript 有强大的**类型推断**能力。很多时候你不需要显式写类型——编译器会帮你推断。

### 6.1 推断生效的场景

```typescript
// 变量初始化：自动推断
let name = "Alice";           // 推断为 string
let age = 30;                 // 推断为 number
let isActive = true;          // 推断为 boolean
let names = ["Alice", "Bob"]; // 推断为 string[]

// 函数返回值：自动推断
function add(a: number, b: number) {
  return a + b;               // 返回值推断为 number
}

// 回调函数参数：上下文推断
const numbers = [1, 2, 3];
numbers.map(n => n * 2);      // n 自动推断为 number
```

### 6.2 需要显式标注的场景

```typescript
// 1. 声明时没有初始化
let name: string;             // 必须标注，否则是 any
name = "Alice";

// 2. 函数参数（永远需要标注）
function greet(name: string): void {
  console.log(`Hello, ${name}`);
}

// 3. 复杂对象字面量（推荐标注以获得更好的错误提示）
interface User {
  name: string;
  age: number;
}
const user: User = {
  name: "Alice",
  age: 30,
  // email: "..."  // 如果标注了 User 类型，多余属性会报错
};

// 4. 空数组
const items: string[] = [];   // 必须标注，否则是 never[]

// 5. 函数返回值类型（公开 API 推荐标注）
function parseConfig(raw: string): Config {
  // 标注返回值可以帮助你确保实现正确
  return JSON.parse(raw);
}
```

> **经验法则**：让 TypeScript 推断局部变量，手动标注函数签名和公开 API。这类似 Java 10+ 的 `var` 关键字的使用原则。

---

## 7. 类型断言 as

类型断言告诉编译器"相信我，我知道这个值的类型"。

```typescript
// 场景：从 DOM 获取元素
const input = document.getElementById("username") as HTMLInputElement;
input.value = "Alice";  // 没有断言的话，返回类型是 HTMLElement | null

// 场景：处理 API 返回的 JSON
interface User {
  name: string;
  age: number;
}
const data = JSON.parse(response) as User;

// 另一种语法（不推荐，在 JSX 中有歧义）
const input2 = <HTMLInputElement>document.getElementById("username");
```

```java
// Java 对比：强制类型转换
HTMLInputElement input = (HTMLInputElement) document.getElementById("username");
```

**重要区别：**

```typescript
// TypeScript 的 as 不做运行时检查！
const value: unknown = "hello";
const num = value as number; // 编译通过！
console.log(num);            // 运行时输出 "hello"——并没有转换为 number

// Java 的强转会抛出 ClassCastException
// TypeScript 的 as 只是"骗过编译器"，不改变运行时行为
```

> **安全建议**：优先使用类型收窄（typeof/instanceof 检查），而不是类型断言。断言应该是最后手段。

### 7.1 双重断言

极端情况下，你可能需要"双重断言"：

```typescript
// 直接断言会报错
const x = "hello" as number; // 错误：string 和 number 没有重叠

// 通过 unknown 中转（非常不推荐）
const x = "hello" as unknown as number; // 编译通过，但非常危险
```

> **规则**：如果你需要双重断言，说明代码设计有问题。重新审视你的类型设计。

---

## 8. 实战练习

### 练习 1：基础类型标注

```typescript
// 为以下变量添加正确的类型标注

// Java 工程师的配置
const javaVersion = 21;                          // TODO: 添加类型
const framework = "Spring Boot";                  // TODO: 添加类型
const isModular = true;                          // TODO: 添加类型
const features = ["DI", "AOP", "MVC"];           // TODO: 添加类型
const versionInfo = ["Java", 21] as const;       // TODO: 这是什么类型？
```

### 练习 2：使用 unknown 替代 any

```typescript
// 重构以下代码，将 any 替换为 unknown，并添加类型守卫

function processValue(value: any) {
  if (value.length > 0) {
    return value.toUpperCase();
  }
  return value * 2;
}

// 改写为：
function processValueSafe(value: unknown): string | number {
  // TODO: 实现
}
```

### 练习 3：元组的使用

```typescript
// 实现一个函数，接收一个数字数组，返回 [最小值, 最大值] 的元组

function minMax(numbers: number[]): [number, number] {
  // TODO: 实现
}

const [min, max] = minMax([3, 1, 4, 1, 5, 9]);
console.log(`最小值: ${min}, 最大值: ${max}`);
```

---

## 9. 小结

| 知识点 | Java 对比 | 注意事项 |
|--------|----------|---------|
| `tsc` 编译器 | `javac` | 类型信息编译后完全消失 |
| `tsconfig.json` | `pom.xml` / `build.gradle` | 始终开启 `strict: true` |
| `number` | `int` + `double` + `long` | 不区分整数和浮点数 |
| `null` / `undefined` | `null` | TS 有两个"空"，且 strict 模式下必须显式标注 |
| 元组 `[T, U]` | `Record` / `Pair` | 固定长度的异构数组 |
| `enum` | `enum` | 推荐用字面量联合类型替代 |
| `any` | `Object` | 放弃类型检查，尽量避免 |
| `unknown` | `Object` + instanceof | 安全的 any，必须先检查类型 |
| `as` 断言 | 强制类型转换 | 不做运行时检查！ |
| 类型推断 | `var`（Java 10+） | 局部变量可推断，参数必须标注 |

> **下一节**：[函数与对象类型](./02-functions-and-objects.md) — 学习函数类型签名、interface、type 等核心概念。
