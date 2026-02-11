# 核心语法差异

> Java 工程师学 JavaScript：语法对比速查手册

---

## 1. 变量声明：let / const

### Java 的方式

```java
// Java
String name = "Alice";        // 可变变量
final String PI_STR = "3.14"; // 不可变变量（final）
var count = 10;               // 类型推断（Java 10+）
```

### JavaScript 的方式

```javascript
// JavaScript
let name = 'Alice';       // 可变变量（类似 Java 的普通变量）
const PI = 3.14159;        // 不可变绑定（类似 Java 的 final）
// var oldWay = 'avoid';   // 旧语法，不要使用！有作用域陷阱
```

### 对比表

| 特性 | Java | JavaScript |
|------|------|-----------|
| 可变变量 | `String name = "x"` | `let name = 'x'` |
| 不可变绑定 | `final String X = "x"` | `const X = 'x'` |
| 类型推断 | `var x = 10` (Java 10+) | `let x = 10`（天然推断） |
| 作用域 | 块级作用域 | `let/const` 块级作用域 |

### 重要区别：const 的"不可变"

```javascript
// const 阻止重新赋值，但不阻止修改对象内容
const user = { name: 'Alice', age: 30 };
// user = { name: 'Bob' };  // 错误！不能重新赋值
user.age = 31;               // 可以！修改对象属性没问题
user.email = 'alice@test.com'; // 可以！添加新属性也没问题

const numbers = [1, 2, 3];
// numbers = [4, 5, 6];      // 错误！不能重新赋值
numbers.push(4);              // 可以！修改数组内容没问题
```

**类比 Java：**

```java
// Java 的 final 也是一样的行为
final List<Integer> numbers = new ArrayList<>(List.of(1, 2, 3));
// numbers = new ArrayList<>(); // 编译错误！不能重新赋值
numbers.add(4);                  // 可以！修改列表内容没问题
```

### 最佳实践

```javascript
// 默认使用 const，只在需要重新赋值时使用 let
const API_URL = 'https://api.example.com';  // 常量
const config = { debug: true };              // 对象引用不变
let counter = 0;                             // 需要重新赋值时用 let
let currentUser = null;                      // 后续会赋值
```

---

## 2. 数据类型：动态类型 vs 静态类型

### Java：静态类型

```java
// Java：变量类型在编译时确定，不能改变
String name = "Alice";
// name = 42;  // 编译错误！类型不匹配
int count = 10;
boolean active = true;
```

### JavaScript：动态类型

```javascript
// JavaScript：变量可以持有任何类型的值
let value = 'hello';   // string
value = 42;             // number（合法！同一个变量可以换类型）
value = true;           // boolean（还是合法！）
value = null;           // null
value = undefined;      // undefined
value = { x: 1 };      // object
value = [1, 2, 3];     // array（本质上也是 object）
```

### 基本类型对照

| Java 类型 | JavaScript 类型 | 说明 |
|-----------|----------------|------|
| `int`, `long`, `double` | `number` | JS 只有一种数字类型（64位浮点） |
| `boolean` | `boolean` | 完全相同 |
| `String` | `string` | JS 用小写（基本类型） |
| `null` | `null` | 概念类似 |
| 无对应 | `undefined` | 变量声明但未赋值 |
| `BigInteger` | `bigint` | 大整数 |
| `Symbol`（无对应） | `symbol` | 唯一标识符 |

### typeof 检查类型

```javascript
// typeof 操作符 — 类似 Java 的 instanceof，但检查基本类型
console.log(typeof 'hello');     // "string"
console.log(typeof 42);          // "number"
console.log(typeof true);        // "boolean"
console.log(typeof undefined);   // "undefined"
console.log(typeof null);        // "object"  ← 历史遗留 bug！
console.log(typeof {});          // "object"
console.log(typeof []);          // "object"  ← 数组也是 object
console.log(typeof function(){}); // "function"

// 检查数组用 Array.isArray()
console.log(Array.isArray([]));       // true
console.log(Array.isArray({}));       // false
```

### 类型转换的陷阱

```javascript
// JavaScript 的隐式类型转换（Java 工程师的噩梦）
console.log('5' + 3);       // "53"  （字符串拼接！不是加法）
console.log('5' - 3);       // 2     （减法会转为数字）
console.log('5' * 3);       // 15    （乘法也会转为数字）
console.log(true + 1);      // 2     （true 转为 1）
console.log(null + 1);      // 1     （null 转为 0）
console.log(undefined + 1); // NaN   （undefined 无法转为数字）

// 使用严格相等避免隐式转换
console.log(5 == '5');       // true  （== 会类型转换，不要用！）
console.log(5 === '5');      // false （=== 严格相等，推荐！）
console.log(5 !== '5');      // true  （!== 严格不等，推荐！）

// 显式转换
const num = Number('42');        // 42（类似 Integer.parseInt("42")）
const str = String(42);          // "42"（类似 String.valueOf(42)）
const bool = Boolean(0);         // false
const int = parseInt('3.14');    // 3
const float = parseFloat('3.14'); // 3.14
```

### 真值和假值（Truthy / Falsy）

```javascript
// JavaScript 中以下值为 falsy（等价于 false）
// false, 0, -0, 0n, "", null, undefined, NaN

// 其他所有值为 truthy（等价于 true）
// 包括: "0", " ", [], {}, 42, -1, "false"

if ('hello') console.log('字符串是 truthy');   // 会执行
if (0) console.log('0 是 truthy');              // 不执行
if ([]) console.log('空数组是 truthy');          // 会执行！（Java 工程师注意）
if ('') console.log('空字符串是 truthy');        // 不执行

// 实际应用：简洁的空值检查
const name = userName || 'Anonymous';  // 如果 userName 是 falsy，用默认值
```

---

## 3. 函数定义

### Java 的方法 vs JavaScript 的函数

```java
// Java：方法必须属于类
public class MathUtils {
    // 实例方法
    public int add(int a, int b) {
        return a + b;
    }

    // 静态方法
    public static int multiply(int a, int b) {
        return a * b;
    }

    // Lambda（Java 8+，必须对应函数式接口）
    Function<Integer, Integer> square = x -> x * x;
}
```

```javascript
// JavaScript：函数是一等公民，独立存在，不需要类

// 方式 1：函数声明（function declaration）
function add(a, b) {
  return a + b;
}

// 方式 2：函数表达式（function expression）
const multiply = function (a, b) {
  return a * b;
};

// 方式 3：箭头函数（arrow function）— 最常用
const square = (x) => x * x;
const greet = (name) => `Hello, ${name}!`;
const sum = (a, b) => {
  const result = a + b;
  return result;
};

// 函数是值！可以赋值、传递、返回
const operation = add;         // 把函数赋值给变量
console.log(operation(1, 2));  // 3
```

### 箭头函数 vs Java Lambda

```javascript
// JavaScript 箭头函数
const numbers = [3, 1, 4, 1, 5, 9];

// 排序（类似 Java: list.sort(Comparator.naturalOrder())）
numbers.sort((a, b) => a - b);

// 过滤（类似 Java: list.stream().filter(...)）
const evens = numbers.filter((n) => n % 2 === 0);

// 映射（类似 Java: list.stream().map(...)）
const doubled = numbers.map((n) => n * 2);

// 归约（类似 Java: list.stream().reduce(...)）
const total = numbers.reduce((acc, n) => acc + n, 0);

// 链式调用
const result = numbers
  .filter((n) => n > 2)
  .map((n) => n * 10)
  .reduce((acc, n) => acc + n, 0);
```

**Java 等价代码：**

```java
List<Integer> numbers = List.of(3, 1, 4, 1, 5, 9);

// Java Stream 等价操作
int result = numbers.stream()
    .filter(n -> n > 2)
    .map(n -> n * 10)
    .reduce(0, Integer::sum);
```

### 函数参数的灵活性

```javascript
// JavaScript 函数参数极其灵活（相比 Java）

// 默认参数（Java 不支持，需要方法重载）
function greet(name, greeting = 'Hello') {
  return `${greeting}, ${name}!`;
}
greet('Alice');            // "Hello, Alice!"
greet('Alice', 'Hi');      // "Hi, Alice!"

// 剩余参数（类似 Java 的可变参数 String...）
function sum(...numbers) {
  return numbers.reduce((acc, n) => acc + n, 0);
}
sum(1, 2, 3);          // 6
sum(1, 2, 3, 4, 5);    // 15

// 参数数量不匹配不报错（Java 会编译错误）
function twoArgs(a, b) {
  console.log(a, b);
}
twoArgs(1);          // 1, undefined  （缺少的参数是 undefined）
twoArgs(1, 2, 3);    // 1, 2          （多余的参数被忽略）
```

**Java 等价代码：**

```java
// Java 需要方法重载实现默认参数
public String greet(String name) { return greet(name, "Hello"); }
public String greet(String name, String greeting) {
    return greeting + ", " + name + "!";
}

// Java 可变参数
public int sum(int... numbers) {
    return Arrays.stream(numbers).sum();
}
```

---

## 4. 对象字面量和数组

### 对象字面量 {} — 类似 Java Map

```javascript
// JavaScript 对象 — 最灵活的数据结构
const user = {
  name: 'Alice',
  age: 30,
  email: 'alice@example.com',
  // 方法可以直接定义在对象中
  greet() {
    return `Hi, I'm ${this.name}`;
  },
};

// 访问属性
console.log(user.name);         // "Alice"  （点号访问）
console.log(user['email']);     // "alice@example.com"（中括号访问）

// 动态属性名
const key = 'age';
console.log(user[key]);        // 30

// 添加/修改属性（Java Map 的 put）
user.phone = '123-456';
user.age = 31;

// 删除属性（Java Map 的 remove）
delete user.phone;

// 检查属性是否存在（Java Map 的 containsKey）
console.log('name' in user);            // true
console.log(user.hasOwnProperty('age')); // true
```

**Java 等价代码：**

```java
// Java 最接近的等价物是 Map
Map<String, Object> user = new HashMap<>();
user.put("name", "Alice");
user.put("age", 30);
user.put("email", "alice@example.com");

System.out.println(user.get("name"));          // "Alice"
user.put("phone", "123-456");                   // 添加
user.remove("phone");                            // 删除
System.out.println(user.containsKey("name"));   // true

// 但 Java Map 没有方法、没有字面量语法、没有类型提示
// 所以 Java 通常用 class/record 而不是 Map
```

### 数组 [] — 类似 Java List

```javascript
// JavaScript 数组 — 可以混合类型（和 Java 的 List<Object> 类似）
const fruits = ['apple', 'banana', 'cherry'];
const mixed = [1, 'hello', true, { x: 1 }];   // 不同类型可以混在一起

// 基本操作
console.log(fruits.length);     // 3（类似 list.size()）
console.log(fruits[0]);         // "apple"（类似 list.get(0)）
fruits.push('date');            // 末尾添加（类似 list.add("date")）
fruits.pop();                   // 末尾删除（类似 list.remove(list.size()-1)）
fruits.unshift('avocado');      // 开头添加
fruits.shift();                 // 开头删除

// 查找
const index = fruits.indexOf('banana');  // 1（类似 list.indexOf("banana")）
const found = fruits.find((f) => f.startsWith('c'));   // "cherry"
const has = fruits.includes('apple');                    // true

// 遍历
fruits.forEach((fruit, index) => {
  console.log(`${index}: ${fruit}`);
});

// for...of（类似 Java 的 for-each）
for (const fruit of fruits) {
  console.log(fruit);
}

// 数组方法链（类似 Java Stream）
const result = [1, 2, 3, 4, 5]
  .filter((n) => n % 2 === 0)     // [2, 4]
  .map((n) => n * 10)              // [20, 40]
  .reduce((sum, n) => sum + n, 0); // 60
```

**Java 对比：**

```java
// Java List 操作
List<String> fruits = new ArrayList<>(List.of("apple", "banana", "cherry"));
fruits.size();              // 3
fruits.get(0);              // "apple"
fruits.add("date");         // 末尾添加
fruits.remove(fruits.size() - 1); // 末尾删除
fruits.indexOf("banana");  // 1
fruits.contains("apple");  // true

// Java Stream（等价于 JS 数组方法链）
int result = List.of(1, 2, 3, 4, 5).stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * 10)
    .reduce(0, Integer::sum);
```

### 常用数组方法速查

| 操作 | JavaScript | Java |
|------|-----------|------|
| 添加到末尾 | `arr.push(item)` | `list.add(item)` |
| 从末尾删除 | `arr.pop()` | `list.remove(list.size()-1)` |
| 添加到开头 | `arr.unshift(item)` | `list.add(0, item)` |
| 从开头删除 | `arr.shift()` | `list.remove(0)` |
| 切片 | `arr.slice(1, 3)` | `list.subList(1, 3)` |
| 连接 | `arr.concat(other)` | `new ArrayList<>(list); addAll(other)` |
| 排序 | `arr.sort((a,b) => a-b)` | `list.sort(Comparator.naturalOrder())` |
| 翻转 | `arr.reverse()` | `Collections.reverse(list)` |
| 扁平化 | `arr.flat()` | `list.stream().flatMap(...)` |
| 所有满足 | `arr.every(fn)` | `list.stream().allMatch(fn)` |
| 任一满足 | `arr.some(fn)` | `list.stream().anyMatch(fn)` |

---

## 5. 解构赋值

解构赋值是 JavaScript 的独有特性，Java 中没有对应语法。它可以从对象或数组中快速提取值。

### 对象解构

```javascript
// 不用解构（类似 Java 的方式）
const user = { name: 'Alice', age: 30, email: 'alice@test.com' };
const name = user.name;
const age = user.age;
const email = user.email;

// 用解构 — 一行搞定
const { name, age, email } = user;
console.log(name);   // "Alice"
console.log(age);    // 30

// 重命名（取出来后用不同的变量名）
const { name: userName, age: userAge } = user;
console.log(userName);  // "Alice"

// 默认值（属性不存在时使用默认值）
const { name, age, phone = 'N/A' } = user;
console.log(phone);  // "N/A"（user 没有 phone 属性）

// 嵌套解构
const company = {
  name: 'TechCorp',
  address: {
    city: 'Beijing',
    zip: '100000',
  },
};
const {
  name: companyName,
  address: { city, zip },
} = company;
console.log(city);  // "Beijing"
```

**如果 Java 有解构（伪代码对比）：**

```java
// Java 没有解构，只能一个个取
Map<String, Object> user = Map.of("name", "Alice", "age", 30);
String name = (String) user.get("name");
int age = (int) user.get("age");

// Java 16+ 的 Record Pattern（有限的解构能力）
record Point(int x, int y) {}
if (obj instanceof Point(int x, int y)) {
    // x, y 可用
}
```

### 数组解构

```javascript
// 数组解构 — 按位置提取
const [first, second, third] = [10, 20, 30];
console.log(first);   // 10
console.log(second);  // 20

// 跳过元素
const [, , third] = [10, 20, 30];
console.log(third);  // 30

// 剩余元素
const [head, ...rest] = [1, 2, 3, 4, 5];
console.log(head);  // 1
console.log(rest);  // [2, 3, 4, 5]

// 交换变量（Java 需要临时变量）
let a = 1;
let b = 2;
[a, b] = [b, a];
console.log(a, b);  // 2, 1
```

### 函数参数解构

```javascript
// 在函数参数中直接解构 — 非常常见的模式
function printUser({ name, age, email = 'N/A' }) {
  console.log(`${name} (${age}) - ${email}`);
}

printUser({ name: 'Alice', age: 30 });
// "Alice (30) - N/A"

// 返回多个值（Java 需要创建类或用 Pair）
function getMinMax(numbers) {
  return {
    min: Math.min(...numbers),
    max: Math.max(...numbers),
  };
}
const { min, max } = getMinMax([3, 1, 4, 1, 5, 9]);
console.log(min, max);  // 1, 9
```

**Java 等价代码（需要更多样板代码）：**

```java
// Java 返回多个值需要创建类
record MinMax(int min, int max) {}

MinMax getMinMax(List<Integer> numbers) {
    return new MinMax(
        numbers.stream().min(Integer::compare).orElseThrow(),
        numbers.stream().max(Integer::compare).orElseThrow()
    );
}

MinMax result = getMinMax(List.of(3, 1, 4, 1, 5, 9));
System.out.println(result.min() + ", " + result.max());
```

---

## 6. 展开运算符 `...`

展开运算符（Spread Operator）可以把数组或对象"展开"成独立的元素。

### 数组展开

```javascript
// 合并数组（类似 Java: Stream.concat 或 addAll）
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2];       // [1, 2, 3, 4, 5, 6]
const withExtra = [0, ...arr1, 99];        // [0, 1, 2, 3, 99]

// 复制数组（浅拷贝）
const copy = [...arr1];                    // [1, 2, 3]（新数组）

// 函数调用时展开
const numbers = [3, 1, 4, 1, 5];
console.log(Math.max(...numbers));         // 5（等价于 Math.max(3, 1, 4, 1, 5)）
```

**Java 等价代码：**

```java
// Java 合并列表
List<Integer> combined = Stream.concat(arr1.stream(), arr2.stream())
    .collect(Collectors.toList());

// Java 复制列表
List<Integer> copy = new ArrayList<>(arr1);

// Java 求最大值
int max = numbers.stream().max(Integer::compare).orElseThrow();
```

### 对象展开

```javascript
// 合并对象（类似 Java: Map.putAll 或 BeanUtils.copyProperties）
const defaults = { color: 'blue', size: 'medium', theme: 'light' };
const userPrefs = { color: 'red', fontSize: 14 };

// 后面的属性会覆盖前面的同名属性
const merged = { ...defaults, ...userPrefs };
// { color: 'red', size: 'medium', theme: 'light', fontSize: 14 }

// 复制并修改（不修改原对象）
const original = { name: 'Alice', age: 30 };
const updated = { ...original, age: 31 };   // { name: 'Alice', age: 31 }

// 删除属性（结合解构）
const { age, ...withoutAge } = original;
console.log(withoutAge);  // { name: 'Alice' }
```

**Java 等价代码：**

```java
// Java 合并 Map
Map<String, Object> merged = new HashMap<>(defaults);
merged.putAll(userPrefs);  // 后面覆盖前面

// Java 复制并修改需要更多代码
Map<String, Object> updated = new HashMap<>(original);
updated.put("age", 31);
```

---

## 7. 模板字符串

### Java 的字符串拼接 vs JavaScript 模板字符串

```java
// Java 字符串拼接
String name = "Alice";
int age = 30;

// 方式 1：+ 拼接
String msg1 = "Hello, " + name + "! You are " + age + " years old.";

// 方式 2：String.format
String msg2 = String.format("Hello, %s! You are %d years old.", name, age);

// 方式 3：Java 21+ Text Block（多行字符串）
String html = """
        <div>
            <h1>Hello</h1>
        </div>
        """;
```

```javascript
// JavaScript 模板字符串 — 用反引号 `` 包裹
const name = 'Alice';
const age = 30;

// 变量插入（${} 内可以是任何表达式）
const msg = `Hello, ${name}! You are ${age} years old.`;

// 表达式
const price = 19.99;
const quantity = 3;
const total = `Total: $${(price * quantity).toFixed(2)}`;
// "Total: $59.97"

// 调用函数
const upper = `Name: ${name.toUpperCase()}`;
// "Name: ALICE"

// 条件表达式
const status = `User is ${age >= 18 ? 'adult' : 'minor'}`;
// "User is adult"

// 多行字符串（不需要 + 拼接或 Text Block）
const html = `
<div>
  <h1>Hello, ${name}</h1>
  <p>Age: ${age}</p>
</div>
`;
```

### 对比表

| 功能 | Java | JavaScript |
|------|------|-----------|
| 变量拼接 | `"Hi " + name` | `` `Hi ${name}` `` |
| 格式化 | `String.format("Hi %s", name)` | `` `Hi ${name}` `` |
| 多行 | `"""..."""` (Java 21+) | `` `...` `` |
| 表达式 | 不支持 | `${expr}` |

---

## 8. 可选链 `?.` 和空值合并 `??`

### 可选链操作符 `?.`

安全访问嵌套属性，类似 Java 的多层 null 检查。

```javascript
const user = {
  name: 'Alice',
  address: {
    city: 'Beijing',
    zip: '100000',
  },
  // 注意：没有 company 属性
};

// 不用可选链（类似 Java 的空值检查）
const city = user.address ? user.address.city : undefined;

// 用可选链 — 简洁安全
const city = user.address?.city;                 // "Beijing"
const company = user.company?.name;              // undefined（不报错）
const zipCode = user.address?.zip?.toString();   // "100000"

// 可选链调用方法
const upper = user.name?.toUpperCase();  // "ALICE"
const nothing = user.phone?.toString();  // undefined

// 可选链访问数组元素
const arr = [1, 2, 3];
console.log(arr?.[0]);     // 1
console.log(null?.[0]);    // undefined

// 可选链调用函数
const callback = null;
callback?.();              // 不执行，不报错
```

**Java 等价代码（更冗长）：**

```java
// Java 没有 ?. 操作符，需要手动判空
String city = null;
if (user != null && user.getAddress() != null) {
    city = user.getAddress().getCity();
}

// Java Optional（功能类似但语法更重）
String city = Optional.ofNullable(user)
    .map(User::getAddress)
    .map(Address::getCity)
    .orElse(null);
```

### 空值合并操作符 `??`

当左侧值为 `null` 或 `undefined` 时，返回右侧值。

```javascript
// ?? 只在 null 或 undefined 时使用默认值
const name = null ?? 'Anonymous';       // "Anonymous"
const name2 = undefined ?? 'Anonymous'; // "Anonymous"
const name3 = '' ?? 'Anonymous';        // ""（空字符串不是 null/undefined）
const count = 0 ?? 10;                  // 0（0 不是 null/undefined）

// 对比 || 操作符（|| 在所有 falsy 值时使用默认值）
const count2 = 0 || 10;                 // 10（0 是 falsy，所以用了默认值！）
const name4 = '' || 'Anonymous';        // "Anonymous"（空字符串是 falsy）

// ?? 更精确，推荐用于默认值场景
```

### 组合使用

```javascript
// ?. 和 ?? 结合使用 — 非常实用的模式
const user = {
  settings: {
    theme: 'dark',
    // fontSize 未定义
  },
};

const theme = user.settings?.theme ?? 'light';       // "dark"
const fontSize = user.settings?.fontSize ?? 14;       // 14（默认值）
const lang = user.preferences?.language ?? 'zh-CN';   // "zh-CN"（preferences 不存在）

// 实际应用：解析配置
function getConfig(config) {
  return {
    host: config?.server?.host ?? 'localhost',
    port: config?.server?.port ?? 3000,
    debug: config?.debug ?? false,
  };
}

getConfig(null);                            // { host: 'localhost', port: 3000, debug: false }
getConfig({ server: { host: '0.0.0.0' }}); // { host: '0.0.0.0', port: 3000, debug: false }
```

**Java 等价代码：**

```java
// Java 没有 ?? 操作符
String theme = user.getSettings() != null
    ? (user.getSettings().getTheme() != null
        ? user.getSettings().getTheme()
        : "light")
    : "light";

// Java Optional 方式
String theme = Optional.ofNullable(user.getSettings())
    .map(Settings::getTheme)
    .orElse("light");
```

---

## 总结：Java vs JavaScript 核心语法速查

| 特性 | Java | JavaScript |
|------|------|-----------|
| 变量（可变） | `String x = "hi"` | `let x = 'hi'` |
| 变量（不可变） | `final String X = "hi"` | `const X = 'hi'` |
| 类型系统 | 静态类型 | 动态类型 |
| 相等比较 | `==` / `.equals()` | `===`（始终用三等号） |
| 函数 | 必须在类中 | 独立存在，是一等公民 |
| Lambda | `(x) -> x * 2` | `(x) => x * 2` |
| 对象 | `new HashMap<>()` / class | `{ key: value }` 字面量 |
| 数组 | `new ArrayList<>()` | `[1, 2, 3]` |
| 解构 | 不支持 | `const { a, b } = obj` |
| 展开 | 不支持 | `[...arr1, ...arr2]` |
| 模板字符串 | `String.format(...)` | `` `Hello ${name}` `` |
| 可选链 | `Optional.map(...)` | `obj?.prop` |
| 空值合并 | `Optional.orElse(...)` | `value ?? default` |

---

## 动手练习

1. 用解构从 `{ name: 'Alice', age: 30, city: 'Beijing' }` 中提取 `name` 和 `city`
2. 用展开运算符合并两个数组 `[1, 2]` 和 `[3, 4]`，并在中间插入 `99`
3. 写一个函数接收用户对象，用可选链安全读取 `user.address.city`，配合 `??` 提供默认值
4. 用 `filter`、`map`、`reduce` 对数组 `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]` 进行操作：过滤出偶数，每个乘以 3，最后求和
