# 项目 5：命令行参数解析器

> 第二部分实践项目 | 核心知识点：函数类型、对象类型、interface、type

---

## 目标

构建一个命令行参数解析器，能将如下命令行参数：

```bash
--name=Alice --age=30 --verbose -p 8080 --no-color input.txt output.txt
```

解析为强类型的配置对象：

```typescript
{
  named: {
    name: "Alice",
    age: 30,          // 自动转换为 number
    verbose: true,    // --verbose 是布尔 flag
    p: 8080,          // -p 8080 短参数
    color: false,     // --no-color 反转布尔值
  },
  positional: ["input.txt", "output.txt"],
}
```

---

## 功能需求

### 基础功能

1. **解析命名参数**
   - `--name=value` → `{ name: "value" }`
   - `--flag` → `{ flag: true }`（布尔标志）
   - `--no-flag` → `{ flag: false }`（反转布尔标志）

2. **解析短参数**
   - `-n value` → `{ n: "value" }`（短参数后跟值）
   - `-v` → `{ v: true }`（短参数布尔标志）

3. **位置参数**
   - 不以 `-` 开头的参数作为位置参数收集

### 类型转换

4. **自动类型推断**
   - 纯数字字符串 → `number`
   - `"true"` / `"false"` → `boolean`
   - 其他 → 保持 `string`

### 参数验证

5. **定义参数规则**
   - 必填参数：未提供时报错
   - 可选参数：有默认值
   - 类型约束：指定参数应为 string / number / boolean

6. **生成帮助文本**
   - 列出所有参数说明

---

## 示例输入输出

### 基础解析

```typescript
const args = parseArgs([
  "--host=localhost",
  "--port=3000",
  "--verbose",
  "--no-color",
  "-c", "config.json",
  "server",
]);

// 结果：
// {
//   named: {
//     host: "localhost",
//     port: 3000,
//     verbose: true,
//     color: false,
//     c: "config.json"
//   },
//   positional: ["server"]
// }
```

### 带规则验证

```typescript
const rules: ArgRules = {
  host: { type: "string", required: true, description: "服务器地址" },
  port: { type: "number", required: false, default: 8080, description: "端口号" },
  verbose: { type: "boolean", required: false, default: false, description: "详细输出" },
};

const result = validateArgs(args, rules);
// 如果 host 未提供 → 抛出错误 "缺少必填参数: --host"
```

---

## 步骤提示

### 第 1 步：定义类型

- 定义 `ArgValue`（参数值的联合类型：string | number | boolean）
- 定义 `ParsedArgs` 接口（named + positional）
- 定义 `ArgRule` 接口（类型、是否必填、默认值、描述）
- 定义 `ArgRules` 类型（参数名到规则的映射）

### 第 2 步：实现类型转换

- `coerceValue(raw: string): ArgValue` — 自动将字符串转换为合适的类型

### 第 3 步：实现基础解析

- `parseArgs(argv: string[]): ParsedArgs` — 解析参数数组

### 第 4 步：实现参数验证

- `validateArgs(parsed: ParsedArgs, rules: ArgRules): Record<string, ArgValue>` — 验证并返回

### 第 5 步：实现帮助文本

- `generateHelp(rules: ArgRules): string` — 生成帮助信息

---

## 涉及知识点

- [x] 函数参数和返回值类型
- [x] 可选参数 `?` 与默认值
- [x] interface 定义对象结构
- [x] type 别名
- [x] 联合类型（ArgValue）
- [x] 索引签名
- [x] Record 工具类型

---

## 扩展挑战

1. **支持子命令**：如 `git commit -m "message"` 中的 `commit` 子命令
2. **支持数组参数**：`--tags=a --tags=b` 自动合并为 `tags: ["a", "b"]`
3. **支持环境变量回退**：参数未提供时从环境变量读取
4. **支持配置文件**：从 JSON 文件加载默认配置

---

## 运行方式

```bash
npm install
npx tsx src/index.ts
npx tsx src/solution.ts
```
