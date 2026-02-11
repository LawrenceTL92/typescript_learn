# 项目 6：简易计算器 CLI

> 第二部分实践项目 | 核心知识点：联合类型、可辨识联合、类型收窄、never 穷尽检查

---

## 目标

构建一个类型安全的命令行计算器，运用联合类型和类型收窄来确保所有操作和边界情况都被正确处理。

```bash
# 基本运算
npx tsx src/solution.ts add 10 5      # 结果: 15
npx tsx src/solution.ts sub 10 5      # 结果: 5
npx tsx src/solution.ts mul 10 5      # 结果: 50
npx tsx src/solution.ts div 10 5      # 结果: 2

# 错误处理
npx tsx src/solution.ts div 10 0      # 错误: 除数不能为零
npx tsx src/solution.ts pow 10 5      # 错误: 不支持的操作: pow

# 表达式计算（扩展）
npx tsx src/solution.ts expr "1 + 2 * 3"  # 结果: 7
```

---

## 功能需求

### 基础功能

1. **支持四种基本运算**
   - `add`：加法
   - `sub`：减法
   - `mul`：乘法
   - `div`：除法

2. **使用联合类型约束操作类型**
   - 操作类型用字面量联合类型定义，不使用字符串
   - 不支持的操作在编译时就报错

3. **使用可辨识联合处理计算结果**
   - 成功：返回结果数值
   - 失败：返回错误信息
   - 用 `type` 字段作为可辨识标签

### 错误处理

4. **处理各种边界情况**
   - 除以零
   - 非法数字输入
   - 不支持的操作类型
   - 参数数量不足

5. **使用 never 穷尽检查**
   - 确保所有操作类型都被处理
   - 新增操作时编译器会提醒

### 扩展功能

6. **表达式计算（可选）**
   - 支持 `"1 + 2 * 3"` 格式的表达式
   - 正确处理运算符优先级（先乘除后加减）

---

## 示例输入输出

### 基本使用

```typescript
// 使用可辨识联合定义操作
const op1: Operation = { type: "add", left: 10, right: 5 };
const result1 = calculate(op1);
// { type: "success", value: 15 }

const op2: Operation = { type: "div", left: 10, right: 0 };
const result2 = calculate(op2);
// { type: "error", message: "除数不能为零" }

// 格式化输出
formatResult(result1); // "10 + 5 = 15"
formatResult(result2); // "错误: 除数不能为零"
```

### 从命令行参数解析

```typescript
// 解析 "add 10 5" → Operation
const op = parseOperation(["add", "10", "5"]);
// { type: "add", left: 10, right: 5 }
```

---

## 步骤提示

### 第 1 步：定义类型

- 定义 `OperationType` 字面量联合类型
- 定义 `Operation` 可辨识联合类型（每种操作可以有不同属性）
- 定义 `CalcResult` 可辨识联合类型（成功 / 失败）

### 第 2 步：实现核心计算

- `calculate(op: Operation): CalcResult` — 根据操作类型计算结果
- 使用 switch + never 穷尽检查

### 第 3 步：实现错误处理

- 除零检查
- 数值溢出检查（Infinity, NaN）

### 第 4 步：实现参数解析

- `parseOperation(args: string[]): Operation | CalcResult`
- 从字符串数组解析为操作对象
- 无效输入返回错误结果

### 第 5 步：实现格式化输出

- `formatResult(op: Operation, result: CalcResult): string`
- 成功和失败显示不同格式

### 第 6 步（可选）：表达式计算

- 词法分析：将 `"1 + 2 * 3"` 拆分为 token
- 语法分析：处理运算符优先级
- 求值：递归计算表达式树

---

## 涉及知识点

- [x] 字面量联合类型（OperationType）
- [x] 可辨识联合（Operation, CalcResult）
- [x] 类型收窄（switch, typeof）
- [x] never 穷尽检查
- [x] 函数参数和返回值类型
- [x] 类型断言 as
- [x] 错误处理模式

---

## 扩展挑战

1. **支持更多运算**：取模（mod）、幂运算（pow）、开方（sqrt）——注意一元运算的不同参数结构
2. **表达式计算**：实现 `"1 + 2 * 3"` 的解析和计算（含优先级）
3. **变量支持**：`let x = 10; x + 5` — 支持变量赋值和引用
4. **历史记录**：记录每次计算的历史，支持查看和重复上次计算

---

## 运行方式

```bash
npm install

# 运行骨架代码
npx tsx src/index.ts

# 运行参考答案
npx tsx src/solution.ts add 10 5
npx tsx src/solution.ts div 10 0
npx tsx src/solution.ts expr "1 + 2 * 3"
```
