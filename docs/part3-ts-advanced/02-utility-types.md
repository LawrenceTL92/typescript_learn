# 内置工具类型

> 面向 Java 工程师的 TypeScript 工具类型教程

TypeScript 内置了一系列 **工具类型（Utility Types）**，它们是基于泛型实现的"类型转换函数"。这在 Java 中没有直接对应的概念 —— Java 的类型系统不支持在类型层面做这种转换。

你可以把工具类型理解为：**对已有类型进行变换，生成新类型**，就像对数据做 `map` 操作一样，只不过操作对象是类型本身。

---

## 为什么需要工具类型？

在实际开发中，你经常会遇到这些场景：

```typescript
// 你定义了一个完整的用户类型
interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
  createdAt: Date;
}

// 场景1：更新用户时，所有字段都是可选的（只传要改的字段）
// 难道要再定义一个 UserUpdate 接口，把每个字段都加上 ? 吗？

// 场景2：创建用户时，不需要 id 和 createdAt（由服务端生成）
// 难道要再定义一个 CreateUserInput 接口？

// 场景3：展示用户列表时，只需要 id、name、avatar
// 又要定义一个 UserListItem 接口？

// 在 Java 中你确实需要手动定义这些 DTO
// 但在 TypeScript 中，用工具类型一行搞定！
```

---

## 1. Partial\<T\> — 所有属性变可选

**场景**：更新操作（PATCH 请求），只传需要修改的字段。

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
}

// Partial<User> 等价于：
// {
//   id?: number;
//   name?: string;
//   email?: string;
//   avatar?: string;
// }

function updateUser(id: number, updates: Partial<User>): void {
  // updates 的每个字段都是可选的
  console.log(`更新用户 ${id}:`, updates);
}

updateUser(1, { name: "Alice" });           // OK：只更新 name
updateUser(1, { email: "new@example.com" }); // OK：只更新 email
updateUser(1, {});                           // OK：不更新任何字段
// updateUser(1, { foo: "bar" });            // 错误：foo 不是 User 的属性
```

### Java 对比

```java
// Java 中没有 Partial，你通常这样做：

// 方法1：所有字段都用 Optional
public class UserUpdate {
    private Optional<String> name = Optional.empty();
    private Optional<String> email = Optional.empty();
    private Optional<String> avatar = Optional.empty();
    // ... getter/setter
}

// 方法2：用 Map（丢失类型安全）
public void updateUser(int id, Map<String, Object> updates) { ... }

// TypeScript 的 Partial<T> 比两种方案都更简洁、更安全
```

---

## 2. Required\<T\> — 所有属性变必填

**场景**：确保配置对象完整，即使原始类型有可选字段。

```typescript
interface Config {
  host?: string;
  port?: number;
  debug?: boolean;
}

// Required<Config> 等价于：
// {
//   host: string;
//   port: number;
//   debug: boolean;
// }

// 填充默认值后，类型变为全部必填
function createConfig(overrides: Config): Required<Config> {
  return {
    host: overrides.host ?? "localhost",
    port: overrides.port ?? 3000,
    debug: overrides.debug ?? false,
  };
}

const config = createConfig({ port: 8080 });
console.log(config.host);  // "localhost" —— 一定存在，不需要判空
console.log(config.port);  // 8080
console.log(config.debug); // false
```

---

## 3. Readonly\<T\> — 所有属性变只读

**场景**：不可变数据，防止意外修改。

```typescript
interface User {
  name: string;
  email: string;
}

// Readonly<User> 等价于：
// {
//   readonly name: string;
//   readonly email: string;
// }

function processUser(user: Readonly<User>): void {
  console.log(user.name);
  // user.name = "Bob"; // 编译错误！Cannot assign to 'name' because it is a read-only property
}

const user: User = { name: "Alice", email: "alice@example.com" };
processUser(user); // 传入后，函数内无法修改
```

### Java 对比

```java
// Java 中的只读集合
List<String> list = Collections.unmodifiableList(originalList);

// 但 Java 没有"只读对象"的概念，通常用：
// 1. final 字段（只能在构造时赋值）
// 2. 不提供 setter（惯例，非强制）
// 3. record 类型（Java 16+，字段自动 final）

// TypeScript 的 Readonly<T> 在编译期强制不可修改，更严格
```

### Readonly 用于数组

```typescript
// 只读数组
function sum(numbers: readonly number[]): number {
  // numbers.push(1); // 编译错误！
  // numbers[0] = 1;  // 编译错误！
  return numbers.reduce((acc, n) => acc + n, 0);
}

// ReadonlyArray<T> 和 readonly T[] 等价
const arr: ReadonlyArray<string> = ["a", "b", "c"];
```

---

## 4. Pick\<T, K\> — 挑选属性子集

**场景**：只需要对象的几个字段。

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
  createdAt: Date;
}

// Pick<User, "id" | "name" | "avatar"> 等价于：
// {
//   id: number;
//   name: string;
//   avatar: string;
// }

// 列表页只需要这几个字段
type UserListItem = Pick<User, "id" | "name" | "avatar">;

function renderUserList(users: UserListItem[]): void {
  users.forEach((user) => {
    console.log(`${user.name} (${user.avatar})`);
    // user.email; // 编译错误！UserListItem 没有 email 属性
  });
}
```

### Java 对比

```java
// Java 中你需要手动定义一个新类（DTO）
public class UserListItem {
    private int id;
    private String name;
    private String avatar;
    // ... 构造函数、getter/setter
}

// TypeScript 的 Pick 让你一行搞定，且自动保持与源类型同步
```

---

## 5. Omit\<T, K\> — 排除属性

**场景**：去掉某些字段（与 Pick 相反）。

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
}

// 创建用户时，不需要 id 和 createdAt（由服务端生成）
type CreateUserInput = Omit<User, "id" | "createdAt">;
// 等价于：
// {
//   name: string;
//   email: string;
//   password: string;
// }

// API 响应时，不返回 password
type UserResponse = Omit<User, "password">;
// {
//   id: number;
//   name: string;
//   email: string;
//   createdAt: Date;
// }

function createUser(input: CreateUserInput): UserResponse {
  const user: User = {
    id: Date.now(),
    ...input,
    createdAt: new Date(),
  };

  // 返回时排除 password
  const { password, ...response } = user;
  return response;
}
```

---

## 6. Record\<K, V\> — 键值对类型

**场景**：定义字典/映射结构。

```typescript
// Record<string, number> 类似 Java 的 Map<String, Integer>
const scores: Record<string, number> = {
  Alice: 95,
  Bob: 87,
  Charlie: 92,
};

// 用字面量联合类型限制键
type Role = "admin" | "editor" | "viewer";

interface Permission {
  read: boolean;
  write: boolean;
  delete: boolean;
}

// 确保每个角色都有对应的权限配置
const permissions: Record<Role, Permission> = {
  admin: { read: true, write: true, delete: true },
  editor: { read: true, write: true, delete: false },
  viewer: { read: true, write: false, delete: false },
};

// 如果漏掉某个角色，TypeScript 会报错！
// 比如少了 viewer，会提示 Property 'viewer' is missing
```

### Java 对比

```java
// Java 中用 Map
Map<String, Integer> scores = new HashMap<>();
scores.put("Alice", 95);
scores.put("Bob", 87);

// Java 的 Map 不能限制键的范围
// TypeScript 的 Record<"admin" | "editor" | "viewer", Permission>
// 能确保所有枚举值都被覆盖 —— Java 中需要用 EnumMap 近似实现

EnumMap<Role, Permission> permissions = new EnumMap<>(Role.class);
// 但 EnumMap 不会在编译时强制要求所有键都存在
```

---

## 7. ReturnType\<T\> — 获取函数返回类型

**场景**：根据已有函数推导出返回类型，而不是手动定义。

```typescript
function createUser() {
  return {
    id: 1,
    name: "Alice",
    email: "alice@example.com",
    createdAt: new Date(),
  };
}

// 自动提取函数的返回类型 —— 不需要手动定义 interface
type User = ReturnType<typeof createUser>;
// {
//   id: number;
//   name: string;
//   email: string;
//   createdAt: Date;
// }

// 实际场景：第三方库的函数返回类型
// 你不知道或不想关心具体类型，直接提取
import { readFileSync } from "fs";
type FileContent = ReturnType<typeof readFileSync>;

// 对于异步函数，ReturnType 返回 Promise<...>
async function fetchUsers() {
  return [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
  ];
}

type FetchUsersReturn = ReturnType<typeof fetchUsers>;
// Promise<{ id: number; name: string; }[]>

// 如果想要去掉 Promise 包装，用 Awaited
type Users = Awaited<ReturnType<typeof fetchUsers>>;
// { id: number; name: string; }[]
```

---

## 8. Parameters\<T\> — 获取函数参数类型

**场景**：复用已有函数的参数类型。

```typescript
function greet(name: string, greeting: string): string {
  return `${greeting}, ${name}!`;
}

type GreetParams = Parameters<typeof greet>;
// [string, string]

// 用元组解构
type FirstParam = Parameters<typeof greet>[0]; // string
type SecondParam = Parameters<typeof greet>[1]; // string

// 实际场景：包装函数时复用参数类型
function withLogging<T extends (...args: unknown[]) => unknown>(
  fn: T,
  label: string
) {
  return (...args: Parameters<T>): ReturnType<T> => {
    console.log(`[${label}] 调用参数:`, args);
    const result = fn(...args) as ReturnType<T>;
    console.log(`[${label}] 返回值:`, result);
    return result;
  };
}

const loggedGreet = withLogging(greet, "greet");
loggedGreet("Alice", "Hello"); // 参数类型自动推断
```

---

## 9. Exclude\<T, U\> 和 Extract\<T, U\>

**场景**：从联合类型中排除或提取成员。

```typescript
type AllEvents = "click" | "scroll" | "mousemove" | "keypress" | "keyup";

// Exclude: 排除指定成员
type MouseEvents = Exclude<AllEvents, "keypress" | "keyup">;
// "click" | "scroll" | "mousemove"

// Extract: 提取匹配的成员
type KeyEvents = Extract<AllEvents, "keypress" | "keyup">;
// "keypress" | "keyup"

// 更复杂的用法：过滤类型
type Primitives = string | number | boolean | null | undefined | object;

// 排除 null 和 undefined
type NonNullPrimitives = Exclude<Primitives, null | undefined>;
// string | number | boolean | object

// 提取引用类型
type ReferenceTypes = Extract<Primitives, object>;
// object

// 实际场景：从已有类型中排除某些状态
type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
type ActiveOrderStatus = Exclude<OrderStatus, "delivered" | "cancelled">;
// "pending" | "confirmed" | "shipped"
```

---

## 10. NonNullable\<T\>

**场景**：去掉 `null` 和 `undefined`。

```typescript
type MaybeString = string | null | undefined;

type DefinitelyString = NonNullable<MaybeString>;
// string

// 实际场景：处理可能为空的数据
interface ApiResponse {
  user: {
    name: string;
    email: string | null;
    phone: string | null | undefined;
  };
}

type Email = NonNullable<ApiResponse["user"]["email"]>;    // string
type Phone = NonNullable<ApiResponse["user"]["phone"]>;    // string

// 在函数中使用
function processValue<T>(value: T): NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error("值不能为空");
  }
  return value as NonNullable<T>;
}

const email = processValue<string | null>("test@example.com");
// email 的类型是 string（去掉了 null）
```

---

## 实际应用场景

### 场景1：API 请求/响应类型

```typescript
// 定义完整的数据模型
interface Article {
  id: number;
  title: string;
  content: string;
  author: string;
  tags: string[];
  publishedAt: Date;
  updatedAt: Date;
}

// 创建文章 —— 不需要 id、publishedAt、updatedAt
type CreateArticleInput = Omit<Article, "id" | "publishedAt" | "updatedAt">;

// 更新文章 —— 所有字段可选（只改需要改的）
type UpdateArticleInput = Partial<Omit<Article, "id">>;

// 文章列表 —— 只需要摘要信息
type ArticleListItem = Pick<Article, "id" | "title" | "author" | "publishedAt">;

// API 响应包装
type ApiResponse<T> = {
  code: number;
  message: string;
  data: T;
};

type ArticleListResponse = ApiResponse<ArticleListItem[]>;
type ArticleDetailResponse = ApiResponse<Article>;
type CreateArticleResponse = ApiResponse<Pick<Article, "id">>;
```

### 场景2：表单处理

```typescript
interface UserProfile {
  name: string;
  email: string;
  bio: string;
  avatar: string;
  website: string;
}

// 表单状态：所有字段可选（用户可能还没填完）
type FormState = Partial<UserProfile>;

// 表单字段的验证错误
type FormErrors = Partial<Record<keyof UserProfile, string>>;

// 表单的各字段是否被用户修改过
type FormTouched = Partial<Record<keyof UserProfile, boolean>>;

// 完整的表单管理类型
interface FormManager<T> {
  values: Partial<T>;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  setField<K extends keyof T>(key: K, value: T[K]): void;
  validate(): boolean;
  submit(): Promise<void>;
}
```

### 场景3：状态管理

```typescript
// 用 Record 管理实体状态（类似 Java 中的 Map）
interface Todo {
  id: string;
  title: string;
  completed: boolean;
}

// 标准化的状态结构
interface EntityState<T extends { id: string }> {
  ids: string[];
  entities: Record<string, T>;
  loading: boolean;
  error: string | null;
}

type TodoState = EntityState<Todo>;

// 操作函数
function addEntity<T extends { id: string }>(
  state: EntityState<T>,
  entity: T
): EntityState<T> {
  return {
    ...state,
    ids: [...state.ids, entity.id],
    entities: { ...state.entities, [entity.id]: entity },
  };
}

function updateEntity<T extends { id: string }>(
  state: EntityState<T>,
  id: string,
  updates: Partial<Omit<T, "id">>
): EntityState<T> {
  const existing = state.entities[id];
  if (!existing) return state;

  return {
    ...state,
    entities: {
      ...state.entities,
      [id]: { ...existing, ...updates },
    },
  };
}
```

---

## 工具类型速查表

| 工具类型 | 作用 | 典型场景 |
|---------|------|---------|
| `Partial<T>` | 所有属性变可选 | PATCH 请求、表单状态 |
| `Required<T>` | 所有属性变必填 | 填充默认值后的完整配置 |
| `Readonly<T>` | 所有属性变只读 | 不可变数据、防意外修改 |
| `Pick<T, K>` | 挑选指定属性 | 列表项、API 响应精简 |
| `Omit<T, K>` | 排除指定属性 | 创建输入（去 id）、隐藏敏感字段 |
| `Record<K, V>` | 键值对映射 | 字典、权限映射、枚举覆盖 |
| `ReturnType<T>` | 提取函数返回类型 | 复用第三方函数类型 |
| `Parameters<T>` | 提取函数参数类型 | 包装函数、代理函数 |
| `Exclude<T, U>` | 从联合类型排除成员 | 过滤状态、缩小类型范围 |
| `Extract<T, U>` | 从联合类型提取成员 | 筛选匹配的类型 |
| `NonNullable<T>` | 去掉 null/undefined | 确保值存在 |
| `Awaited<T>` | 解包 Promise 类型 | 异步函数返回值类型 |

### Java 对比总结

> 在 Java 中，上述每一种类型变换都需要手动定义新的类（DTO、VO 等）。
> TypeScript 的工具类型让你基于一个"源类型"自动派生出各种变体，
> 减少重复代码，且当源类型变化时，派生类型自动更新 —— 这是 Java 做不到的。
