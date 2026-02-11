# 高级类型技巧

> 面向 Java 工程师的 TypeScript 高级类型教程

这一章将带你进入 TypeScript 类型系统最强大的部分。这些特性在 Java 中**完全没有对应物** —— 它们本质上是在类型层面做编程（type-level programming），让你可以编写"操作类型的代码"。

如果说前面的泛型和工具类型是"使用工具"，那这一章就是"制造工具"。

---

## 1. 条件类型 T extends U ? X : Y

条件类型就是**类型层面的 if-else**。

### 基础语法

```typescript
// 语法：T extends U ? TrueType : FalseType
// 如果 T 可以赋值给 U，则结果为 TrueType，否则为 FalseType

type IsString<T> = T extends string ? true : false;

type A = IsString<string>;  // true
type B = IsString<number>;  // false
type C = IsString<"hello">; // true（"hello" 是 string 的子类型）

// 更实际的例子：根据输入类型决定输出类型
type Flatten<T> = T extends Array<infer Item> ? Item : T;

type D = Flatten<string[]>;   // string
type E = Flatten<number[]>;   // number
type F = Flatten<string>;     // string（不是数组，原样返回）
```

### 实际场景：根据类型分支处理

```typescript
// 场景：API 返回值根据参数类型不同而不同
type ApiResult<T> = T extends "user"
  ? { name: string; email: string }
  : T extends "product"
  ? { title: string; price: number }
  : T extends "order"
  ? { orderId: string; total: number }
  : never;

// 模拟 API 调用
declare function fetchData<T extends "user" | "product" | "order">(
  type: T
): Promise<ApiResult<T>>;

// 使用时自动推断返回类型
async function demo() {
  const user = await fetchData("user");
  // user 的类型是 { name: string; email: string }
  console.log(user.name);

  const product = await fetchData("product");
  // product 的类型是 { title: string; price: number }
  console.log(product.price);
}
```

### Java 对比

```java
// Java 没有条件类型，最接近的做法是方法重载
public User fetchData(String type) { ... }   // 返回 User
public Product fetchData(int type) { ... }    // 返回 Product

// 但 Java 不能根据字符串字面量值来决定返回类型
// TypeScript 的条件类型远比 Java 的方法重载强大
```

---

## 2. 条件类型中的分布式特性

当条件类型作用于联合类型时，会自动**分布**到联合的每个成员上。

```typescript
// 分布式条件类型：自动对联合类型的每个成员逐一应用

type ToArray<T> = T extends unknown ? T[] : never;

// 当 T 是联合类型时，会分布应用：
type Result = ToArray<string | number>;
// 等价于 ToArray<string> | ToArray<number>
// 即 string[] | number[]
// 注意：不是 (string | number)[]

// 这就是 Exclude 和 Extract 的实现原理！
// Exclude 的内部实现：
// type Exclude<T, U> = T extends U ? never : T;

type Example = Exclude<"a" | "b" | "c", "a">;
// 展开：("a" extends "a" ? never : "a") | ("b" extends "a" ? never : "b") | ("c" extends "a" ? never : "c")
// 结果：never | "b" | "c"
// 简化：" b" | "c"

// 如果不想要分布式行为，用方括号包裹
type ToArrayNonDist<T> = [T] extends [unknown] ? T[] : never;

type Result2 = ToArrayNonDist<string | number>;
// (string | number)[] —— 不分布，整体作为一个类型处理
```

### 利用分布式特性的实际例子

```typescript
// 从对象类型中提取值类型为函数的键
type FunctionKeys<T> = {
  [K in keyof T]: T[K] extends (...args: unknown[]) => unknown ? K : never;
}[keyof T];

interface MyObj {
  name: string;
  age: number;
  greet(): void;
  calculate(x: number): number;
}

type FnKeys = FunctionKeys<MyObj>;
// "greet" | "calculate"

// 提取值类型不为函数的键
type DataKeys<T> = {
  [K in keyof T]: T[K] extends (...args: unknown[]) => unknown ? never : K;
}[keyof T];

type DKeys = DataKeys<MyObj>;
// "name" | "age"
```

---

## 3. 映射类型 { [K in keyof T]: ... }

映射类型允许你**遍历一个类型的所有键**，对每个键的值类型进行变换。

### 基础语法

```typescript
// 映射类型的基本形式
// { [K in keyof T]: 新的值类型 }

interface User {
  name: string;
  age: number;
  email: string;
}

// 把所有属性值类型变为 boolean
type Booleanify<T> = {
  [K in keyof T]: boolean;
};

type UserFlags = Booleanify<User>;
// {
//   name: boolean;
//   age: boolean;
//   email: boolean;
// }

// 把所有属性值类型变为对应的 getter 函数
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type UserGetters = Getters<User>;
// {
//   getName: () => string;
//   getAge: () => number;
//   getEmail: () => string;
// }
```

### 理解映射类型 —— Java 对比

```java
// Java 中完全没有这个概念
// 最接近的是 Java 的注解处理器（Annotation Processor）
// 但那是在编译时生成新的 Java 源码，完全不同

// TypeScript 的映射类型让你在类型层面"遍历+变换"，
// 就像 Stream.map() 但操作对象是类型而非数据
```

### 映射类型中使用条件判断

```typescript
// 只保留值类型为 string 的属性
type StringProperties<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];
};

interface Mixed {
  name: string;
  age: number;
  email: string;
  active: boolean;
}

type OnlyStrings = StringProperties<Mixed>;
// {
//   name: string;
//   email: string;
// }
```

---

## 4. 映射类型修饰符（+/-、readonly、?）

映射类型可以添加或删除 `readonly` 和 `?` 修饰符。

```typescript
interface User {
  readonly id: number;
  name: string;
  email?: string;
}

// 去掉所有 readonly
type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

type MutableUser = Mutable<User>;
// {
//   id: number;      // readonly 被移除了
//   name: string;
//   email?: string;
// }

// 去掉所有可选标记（和 Required<T> 等价）
type AllRequired<T> = {
  [K in keyof T]-?: T[K];
};

type RequiredUser = AllRequired<User>;
// {
//   readonly id: number;
//   name: string;
//   email: string;  // ? 被移除了
// }

// 添加修饰符：+readonly 和 +?（+ 号可省略）
type ReadonlyPartial<T> = {
  +readonly [K in keyof T]+?: T[K];
};

type LockedUser = ReadonlyPartial<User>;
// {
//   readonly id: number;
//   readonly name?: string;
//   readonly email?: string;
// }

// 实际上 Partial<T> 的内部实现就是：
// type Partial<T> = { [K in keyof T]?: T[K] };

// Readonly<T> 的内部实现就是：
// type Readonly<T> = { readonly [K in keyof T]: T[K] };
```

---

## 5. 模板字面量类型

TypeScript 可以在**类型层面拼接字符串**，这是一个非常独特的特性。

### 基础语法

```typescript
// 模板字面量类型 —— 就像模板字符串，但在类型层面
type Greeting = `Hello, ${string}`;

const g1: Greeting = "Hello, World";    // OK
const g2: Greeting = "Hello, Alice";    // OK
// const g3: Greeting = "Hi, World";    // 错误！必须以 "Hello, " 开头

// 组合字面量联合
type Color = "red" | "green" | "blue";
type Size = "small" | "medium" | "large";

type ColorSize = `${Color}-${Size}`;
// "red-small" | "red-medium" | "red-large" |
// "green-small" | "green-medium" | "green-large" |
// "blue-small" | "blue-medium" | "blue-large"
// 自动生成所有组合！（3 x 3 = 9 种）
```

### 内置字符串操作类型

```typescript
// TypeScript 内置了几个字符串操作类型
type Upper = Uppercase<"hello">;     // "HELLO"
type Lower = Lowercase<"HELLO">;     // "hello"
type Cap = Capitalize<"hello">;      // "Hello"
type Uncap = Uncapitalize<"Hello">; // "hello"
```

---

## 6. 模板字面量的实际用途

### CSS 属性名

```typescript
// CSS 变量名
type CSSVariable = `--${string}`;

function setCSSVar(name: CSSVariable, value: string): void {
  document.documentElement.style.setProperty(name, value);
}

setCSSVar("--primary-color", "#007bff");  // OK
// setCSSVar("primary-color", "#007bff"); // 错误！必须以 -- 开头

// CSS 属性 + 值
type CSSUnit = "px" | "em" | "rem" | "%";
type CSSLength = `${number}${CSSUnit}`;

function setWidth(width: CSSLength): void {
  console.log(`设置宽度: ${width}`);
}

setWidth("100px");   // OK
setWidth("2.5em");   // OK
setWidth("50%");     // OK
// setWidth("100");  // 错误！缺少单位
```

### API 路径

```typescript
// REST API 路径类型
type ApiVersion = "v1" | "v2";
type Resource = "users" | "posts" | "comments";

type ApiPath = `/api/${ApiVersion}/${Resource}`;
// "/api/v1/users" | "/api/v1/posts" | "/api/v1/comments" |
// "/api/v2/users" | "/api/v2/posts" | "/api/v2/comments"

// 带参数的路径
type EntityPath = `/api/${ApiVersion}/${Resource}/${number}`;

function fetchApi(path: ApiPath): Promise<unknown> {
  return fetch(path).then((r) => r.json());
}

fetchApi("/api/v1/users");    // OK
// fetchApi("/api/v3/users"); // 错误！没有 v3
```

### 事件名生成

```typescript
// 从对象键自动生成事件名
interface State {
  name: string;
  age: number;
  email: string;
}

// 为每个属性生成 onChange 事件名
type ChangeEventName<T> = {
  [K in keyof T as `on${Capitalize<string & K>}Change`]: (newValue: T[K]) => void;
};

type StateEvents = ChangeEventName<State>;
// {
//   onNameChange: (newValue: string) => void;
//   onAgeChange: (newValue: number) => void;
//   onEmailChange: (newValue: string) => void;
// }
```

---

## 7. infer 关键字

`infer` 是条件类型中的"模式匹配"工具，用来**从类型中提取（推断）出某个部分**。

### 基础用法

```typescript
// infer 用于在条件类型中声明一个待推断的类型变量

// 提取数组的元素类型
type ElementType<T> = T extends Array<infer E> ? E : T;

type A = ElementType<string[]>;   // string
type B = ElementType<number[]>;   // number
type C = ElementType<string>;     // string（不是数组，原样返回）

// 提取 Promise 的内部类型
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;

type D = UnwrapPromise<Promise<string>>;  // string
type E = UnwrapPromise<Promise<number>>;  // number
type F = UnwrapPromise<string>;           // string

// 递归解包嵌套的 Promise
type DeepUnwrapPromise<T> = T extends Promise<infer U>
  ? DeepUnwrapPromise<U>
  : T;

type G = DeepUnwrapPromise<Promise<Promise<Promise<string>>>>;
// string
```

### 提取函数类型的各部分

```typescript
// 提取函数的返回类型（ReturnType 的实现原理）
type MyReturnType<T> = T extends (...args: unknown[]) => infer R ? R : never;

type R1 = MyReturnType<() => string>;           // string
type R2 = MyReturnType<(x: number) => boolean>; // boolean

// 提取函数的参数类型（Parameters 的实现原理）
type MyParameters<T> = T extends (...args: infer P) => unknown ? P : never;

type P1 = MyParameters<(a: string, b: number) => void>; // [string, number]

// 提取函数的第一个参数类型
type FirstParam<T> = T extends (first: infer F, ...rest: unknown[]) => unknown
  ? F
  : never;

type F1 = FirstParam<(name: string, age: number) => void>; // string
```

### 提取构造函数的实例类型

```typescript
// 提取构造函数返回的实例类型
type InstanceOf<T> = T extends new (...args: unknown[]) => infer I ? I : never;

class Dog {
  name = "Dog";
  bark() {
    return "Woof!";
  }
}

type DogInstance = InstanceOf<typeof Dog>; // Dog
```

### 字符串模式匹配

```typescript
// infer 也可以用于字符串模板类型的模式匹配

// 提取路径中的参数
type ExtractParam<T extends string> =
  T extends `${string}:${infer Param}/${infer Rest}`
    ? Param | ExtractParam<`/${Rest}`>
    : T extends `${string}:${infer Param}`
    ? Param
    : never;

type Params = ExtractParam<"/api/users/:userId/posts/:postId">;
// "userId" | "postId"

// 字符串 trim
type TrimLeft<T extends string> = T extends ` ${infer R}` ? TrimLeft<R> : T;
type TrimRight<T extends string> = T extends `${infer R} ` ? TrimRight<R> : T;
type Trim<T extends string> = TrimLeft<TrimRight<T>>;

type Trimmed = Trim<"  hello  ">; // "hello"
```

---

## 8. 递归类型

TypeScript 的类型可以**递归引用自身**，用于处理嵌套数据结构。

### DeepPartial —— 深度可选

```typescript
// Partial<T> 只处理第一层，嵌套对象的属性不受影响
// DeepPartial 递归地将所有层级的属性变为可选

type DeepPartial<T> = T extends object
  ? {
      [K in keyof T]?: DeepPartial<T[K]>;
    }
  : T;

interface Config {
  server: {
    host: string;
    port: number;
    ssl: {
      enabled: boolean;
      cert: string;
      key: string;
    };
  };
  database: {
    url: string;
    pool: {
      min: number;
      max: number;
    };
  };
}

// DeepPartial<Config> 让所有层级的属性都变为可选
const partialConfig: DeepPartial<Config> = {
  server: {
    port: 8080,
    ssl: {
      enabled: true,
      // cert 和 key 可以省略
    },
  },
  // database 可以完全省略
};
```

### DeepReadonly —— 深度只读

```typescript
type DeepReadonly<T> = T extends object
  ? {
      readonly [K in keyof T]: DeepReadonly<T[K]>;
    }
  : T;

const config: DeepReadonly<Config> = {
  server: {
    host: "localhost",
    port: 3000,
    ssl: {
      enabled: false,
      cert: "",
      key: "",
    },
  },
  database: {
    url: "postgres://localhost:5432/mydb",
    pool: {
      min: 2,
      max: 10,
    },
  },
};

// config.server.port = 8080;     // 编译错误！
// config.database.pool.max = 20; // 编译错误！
```

### 递归类型处理 JSON

```typescript
// 描述所有合法的 JSON 值
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

// 这是一个递归定义：JsonValue 可以包含 JsonValue

const data: JsonValue = {
  name: "Alice",
  age: 30,
  hobbies: ["reading", "coding"],
  address: {
    city: "Beijing",
    coordinates: [39.9, 116.4],
  },
};
```

### 递归类型处理嵌套路径

```typescript
// 获取对象的所有可能的路径（用点号分隔）
type Paths<T> = T extends object
  ? {
      [K in keyof T & string]: K | `${K}.${Paths<T[K]>}`;
    }[keyof T & string]
  : never;

interface Company {
  name: string;
  address: {
    city: string;
    country: string;
  };
  ceo: {
    name: string;
    age: number;
  };
}

type CompanyPaths = Paths<Company>;
// "name" | "address" | "address.city" | "address.country" | "ceo" | "ceo.name" | "ceo.age"

// 根据路径获取对应的值类型
type PathValue<T, P extends string> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof T
    ? PathValue<T[K], Rest>
    : never
  : P extends keyof T
  ? T[P]
  : never;

type CityType = PathValue<Company, "address.city">; // string
type CeoAge = PathValue<Company, "ceo.age">;        // number
```

---

## 9. 类型编程实战：实现简化版工具类型

通过自己实现标准工具类型，深入理解类型编程。

### 实现 Partial

```typescript
// 标准 Partial 的实现
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

// 验证
interface User {
  name: string;
  age: number;
}

type PartialUser = MyPartial<User>;
// { name?: string; age?: number; }
```

### 实现 Pick

```typescript
// Pick 的实现：K 必须是 T 的键
type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};

type NameOnly = MyPick<User, "name">;
// { name: string; }
```

### 实现 Omit

```typescript
// Omit 基于 Pick 和 Exclude
type MyOmit<T, K extends keyof T> = {
  [P in Exclude<keyof T, K>]: T[P];
};

// 或者用映射类型的 as 语法
type MyOmit2<T, K extends keyof T> = {
  [P in keyof T as P extends K ? never : P]: T[P];
};

type WithoutAge = MyOmit<User, "age">;
// { name: string; }
```

### 实现 Record

```typescript
// Record 的实现
type MyRecord<K extends string | number | symbol, V> = {
  [P in K]: V;
};

type Scores = MyRecord<"math" | "english", number>;
// { math: number; english: number; }
```

### 实现更高级的工具类型

```typescript
// 实现 DeepRequired：递归地将所有属性变为必填
type DeepRequired<T> = T extends object
  ? {
      [K in keyof T]-?: DeepRequired<T[K]>;
    }
  : T;

// 实现 Mutable：移除 readonly
type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

// 实现 PickByType：按值类型挑选属性
type PickByType<T, ValueType> = {
  [K in keyof T as T[K] extends ValueType ? K : never]: T[K];
};

interface Mixed {
  name: string;
  age: number;
  active: boolean;
  email: string;
}

type StringFields = PickByType<Mixed, string>;
// { name: string; email: string; }

type NumberFields = PickByType<Mixed, number>;
// { age: number; }

// 实现 Merge：合并两个类型（后者覆盖前者）
type Merge<A, B> = {
  [K in keyof A | keyof B]: K extends keyof B
    ? B[K]
    : K extends keyof A
    ? A[K]
    : never;
};

type Base = { name: string; age: number; role: string };
type Override = { age: string; email: string };

type Merged = Merge<Base, Override>;
// {
//   name: string;
//   age: string;     // 被 Override 覆盖
//   role: string;
//   email: string;   // 从 Override 新增
// }
```

### 综合实战：类型安全的 EventEmitter 类型

```typescript
// 这是一个综合运用条件类型、映射类型、泛型约束的例子

interface Events {
  login: { userId: string; timestamp: number };
  logout: { userId: string };
  purchase: { productId: string; amount: number };
}

// 为每个事件自动生成 on/emit/off 方法类型
type EventMethods<T> = {
  [K in keyof T & string as `on${Capitalize<K>}`]: (
    handler: (data: T[K]) => void
  ) => void;
} & {
  [K in keyof T & string as `emit${Capitalize<K>}`]: (data: T[K]) => void;
} & {
  [K in keyof T & string as `off${Capitalize<K>}`]: (
    handler: (data: T[K]) => void
  ) => void;
};

type MyEmitter = EventMethods<Events>;
// {
//   onLogin: (handler: (data: { userId: string; timestamp: number }) => void) => void;
//   onLogout: (handler: (data: { userId: string }) => void) => void;
//   onPurchase: (handler: (data: { productId: string; amount: number }) => void) => void;
//   emitLogin: (data: { userId: string; timestamp: number }) => void;
//   emitLogout: (data: { userId: string }) => void;
//   emitPurchase: (data: { productId: string; amount: number }) => void;
//   offLogin: (handler: ...) => void;
//   offLogout: (handler: ...) => void;
//   offPurchase: (handler: ...) => void;
// }
```

---

## 总结

### 高级类型特性速查

| 特性 | 语法 | 用途 | Java 对应 |
|------|------|------|-----------|
| 条件类型 | `T extends U ? X : Y` | 类型层面的 if-else | 无 |
| 分布式条件 | 联合类型自动分布 | 逐一处理联合成员 | 无 |
| 映射类型 | `{ [K in keyof T]: ... }` | 遍历并变换类型 | 无 |
| 映射修饰符 | `-readonly`, `-?`, `+?` | 添加/移除修饰符 | 无 |
| 模板字面量 | `` `${A}-${B}` `` | 字符串类型拼接 | 无 |
| infer | `T extends X<infer U> ? U : Y` | 从类型中提取子类型 | 无 |
| 递归类型 | 类型引用自身 | 处理嵌套结构 | 无 |

### 学习建议

1. **先理解条件类型和映射类型** —— 它们是所有高级类型的基础
2. **多看标准工具类型的实现** —— `Partial`、`Pick`、`Omit` 的源码都只有一两行
3. **从简单到复杂** —— 先写不递归的，再加递归
4. **不要过度使用** —— 类型体操虽然强大，但过于复杂的类型会降低代码可读性
5. **推荐练习** —— [Type Challenges](https://github.com/type-challenges/type-challenges) 从 Easy 开始刷

> **对 Java 工程师的忠告**：这一章的内容在 Java 中完全没有对应物。
> 不要试图用 Java 的思维来理解，而是把它当作一门新的"类型编程语言"来学习。
> TypeScript 的类型系统是图灵完备的，理论上可以在类型层面做任何计算 —— 但实际工作中，掌握本章的基础知识就完全够用了。
