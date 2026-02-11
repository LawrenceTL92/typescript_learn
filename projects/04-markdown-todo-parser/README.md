# 项目 4：Markdown 待办事项解析器

> 第二部分实践项目 | 核心知识点：基础类型、interface、枚举

---

## 目标

构建一个 Markdown 待办事项解析器，能将如下格式的文本：

```markdown
- [ ] 完成 TypeScript 基础学习 !!!
- [x] 安装 Node.js 环境
- [ ] 写一个 CLI 工具 !!
- [x] 阅读 TypeScript 官方文档 !
- [ ] 学习联合类型
```

解析为结构化的 TypeScript 数据：

```typescript
[
  { text: "完成 TypeScript 基础学习", completed: false, priority: "high", line: 1 },
  { text: "安装 Node.js 环境", completed: true, priority: "none", line: 2 },
  { text: "写一个 CLI 工具", completed: false, priority: "medium", line: 3 },
  { text: "阅读 TypeScript 官方文档", completed: true, priority: "low", line: 4 },
  { text: "学习联合类型", completed: false, priority: "none", line: 5 },
]
```

---

## 功能需求

### 基础功能

1. **解析 Markdown 待办格式**
   - `- [ ] 文本` 表示未完成
   - `- [x] 文本` 或 `- [X] 文本` 表示已完成
   - 忽略不符合格式的行

2. **支持优先级标记**
   - `!!!` → 高优先级（high）
   - `!!` → 中优先级（medium）
   - `!` → 低优先级（low）
   - 无标记 → 无优先级（none）
   - 优先级标记在文本末尾

3. **记录行号**
   - 每个解析出的待办项记录其在原始文本中的行号（从 1 开始）

### 过滤与排序

4. **按状态过滤**
   - 只返回已完成 / 未完成的待办项

5. **按优先级过滤**
   - 只返回指定优先级的待办项

6. **按优先级排序**
   - 高 > 中 > 低 > 无

### 输出

7. **格式化输出**
   - 将解析结果格式化为人类可读的文本
   - 示例：`[x] (高) 完成 TypeScript 基础学习`

---

## 示例输入输出

### 输入

```typescript
const markdown = `
# 我的待办列表

- [ ] 完成 TypeScript 基础学习 !!!
- [x] 安装 Node.js 环境
- [ ] 写一个 CLI 工具 !!
这是一行普通文本，应该被忽略
- [x] 阅读 TypeScript 官方文档 !
- [ ] 学习联合类型
`;
```

### 输出

```typescript
const todos = parseTodos(markdown);
// [
//   { text: "完成 TypeScript 基础学习", completed: false, priority: "high", line: 4 },
//   { text: "安装 Node.js 环境", completed: true, priority: "none", line: 5 },
//   { text: "写一个 CLI 工具", completed: false, priority: "medium", line: 6 },
//   { text: "阅读 TypeScript 官方文档", completed: true, priority: "low", line: 8 },
//   { text: "学习联合类型", completed: false, priority: "none", line: 9 },
// ]

const highPriority = filterByPriority(todos, "high");
// [{ text: "完成 TypeScript 基础学习", completed: false, priority: "high", line: 4 }]

const incomplete = filterByStatus(todos, false);
// 返回所有未完成的待办项

const sorted = sortByPriority(todos);
// 按 high > medium > low > none 排序

const formatted = formatTodos(todos);
// "[  ] (高) 完成 TypeScript 基础学习"
// "[x] 安装 Node.js 环境"
// "[  ] (中) 写一个 CLI 工具"
// "[x] (低) 阅读 TypeScript 官方文档"
// "[  ] 学习联合类型"
```

---

## 步骤提示

### 第 1 步：定义类型

- 定义 `Priority` 类型（字面量联合类型）
- 定义 `TodoItem` 接口

### 第 2 步：实现解析函数

- 逐行处理输入文本
- 用正则表达式匹配 `- [ ] 文本` 和 `- [x] 文本`
- 提取优先级标记

### 第 3 步：实现过滤函数

- `filterByStatus(todos, completed)` — 按完成状态过滤
- `filterByPriority(todos, priority)` — 按优先级过滤

### 第 4 步：实现排序函数

- `sortByPriority(todos)` — 按优先级排序（高 > 中 > 低 > 无）

### 第 5 步：实现格式化函数

- `formatTodos(todos)` — 格式化输出

### 第 6 步：主程序

- 用示例数据运行并验证输出

---

## 涉及知识点

- [x] 基础类型标注（string, number, boolean）
- [x] 字面量联合类型（Priority）
- [x] interface 定义对象结构（TodoItem）
- [x] 函数参数和返回值类型
- [x] 数组方法（filter, sort, map）
- [x] 正则表达式
- [x] 可选参数

---

## 扩展挑战

1. **支持子任务缩进**：解析带缩进的子任务（如 `  - [ ] 子任务`），生成树形结构
2. **支持标签**：解析 `#tag` 格式的标签（如 `- [ ] 学习 TS #学习 #编程`）
3. **统计功能**：输出完成率、各优先级数量等统计信息
4. **从文件读取**：从 `.md` 文件中读取待办列表，使用 `fs` 模块

---

## 运行方式

```bash
# 安装依赖
npm install

# 运行骨架代码（带 TODO 标记）
npx tsx src/index.ts

# 运行参考答案
npx tsx src/solution.ts
```
