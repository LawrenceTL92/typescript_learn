/**
 * 项目 4：Markdown 待办事项解析器
 *
 * 练习目标：
 * - 基础类型标注（string, number, boolean）
 * - 字面量联合类型
 * - interface 定义对象结构
 * - 函数参数和返回值类型
 * - 数组方法的使用
 */

// ============================================================
// 第 1 步：定义类型
// ============================================================

/**
 * 优先级类型
 * 使用字面量联合类型定义四种优先级
 *
 * TODO: 定义 Priority 类型
 * 提示：type Priority = "..." | "..." | "..." | "...";
 */
type Priority = unknown; // TODO: 替换为正确的类型

/**
 * 待办事项接口
 *
 * TODO: 定义 TodoItem 接口，包含以下字段：
 * - text: 待办文本内容（string）
 * - completed: 是否已完成（boolean）
 * - priority: 优先级（Priority）
 * - line: 在原始文本中的行号（number）
 */
interface TodoItem {
  // TODO: 定义属性
}

// ============================================================
// 第 2 步：实现解析函数
// ============================================================

/**
 * 解析优先级标记
 *
 * 规则：
 * - "!!!" → "high"
 * - "!!"  → "medium"
 * - "!"   → "low"
 * - 无标记 → "none"
 *
 * TODO: 实现此函数
 * 提示：可以用 text.endsWith() 或正则表达式检查末尾的感叹号
 *
 * @param text - 待办文本（可能包含优先级标记）
 * @returns [清理后的文本, 优先级]
 */
function parsePriority(text: string): [string, Priority] {
  // TODO: 实现
  // 提示：
  // 1. 用正则表达式匹配末尾的 !+
  // 2. 根据感叹号数量判断优先级
  // 3. 返回去除标记后的文本和优先级
  return [text, "none" as Priority];
}

/**
 * 解析单行 Markdown 待办文本
 *
 * 格式：
 * - "- [ ] 文本"   → 未完成
 * - "- [x] 文本"   → 已完成
 * - "- [X] 文本"   → 已完成
 * - 其他格式       → 返回 null
 *
 * TODO: 实现此函数
 * 提示：使用正则表达式 /^- \[([ xX])\] (.+)$/
 *
 * @param line - 单行文本
 * @param lineNumber - 行号
 * @returns TodoItem 或 null（如果该行不是待办格式）
 */
function parseLine(line: string, lineNumber: number): TodoItem | null {
  // TODO: 实现
  // 提示：
  // 1. 去除行首行尾空白
  // 2. 用正则匹配待办格式
  // 3. 提取完成状态和文本
  // 4. 调用 parsePriority 解析优先级
  // 5. 构造并返回 TodoItem
  return null;
}

/**
 * 解析整段 Markdown 文本中的所有待办事项
 *
 * TODO: 实现此函数
 *
 * @param markdown - 完整的 Markdown 文本
 * @returns TodoItem 数组
 */
function parseTodos(markdown: string): TodoItem[] {
  // TODO: 实现
  // 提示：
  // 1. 按换行符分割文本
  // 2. 遍历每一行，调用 parseLine
  // 3. 过滤掉 null 结果
  return [];
}

// ============================================================
// 第 3 步：实现过滤函数
// ============================================================

/**
 * 按完成状态过滤待办事项
 *
 * TODO: 实现此函数
 *
 * @param todos - 待办事项数组
 * @param completed - 要过滤的完成状态
 * @returns 过滤后的数组
 */
function filterByStatus(todos: TodoItem[], completed: boolean): TodoItem[] {
  // TODO: 实现
  return [];
}

/**
 * 按优先级过滤待办事项
 *
 * TODO: 实现此函数
 *
 * @param todos - 待办事项数组
 * @param priority - 要过滤的优先级
 * @returns 过滤后的数组
 */
function filterByPriority(todos: TodoItem[], priority: Priority): TodoItem[] {
  // TODO: 实现
  return [];
}

// ============================================================
// 第 4 步：实现排序函数
// ============================================================

/**
 * 按优先级排序待办事项（高 > 中 > 低 > 无）
 *
 * TODO: 实现此函数
 * 提示：可以定义一个优先级到数字的映射对象
 *
 * @param todos - 待办事项数组
 * @returns 排序后的新数组（不修改原数组）
 */
function sortByPriority(todos: TodoItem[]): TodoItem[] {
  // TODO: 实现
  // 提示：
  // 1. 定义优先级权重映射 { high: 3, medium: 2, low: 1, none: 0 }
  // 2. 使用 [...todos].sort() 避免修改原数组
  // 3. 用比较函数排序
  return [];
}

// ============================================================
// 第 5 步：实现格式化函数
// ============================================================

/**
 * 将优先级转换为中文显示
 *
 * TODO: 实现此函数
 */
function priorityLabel(priority: Priority): string {
  // TODO: 实现
  // 提示：用 switch 或对象映射
  return "";
}

/**
 * 格式化单个待办事项
 *
 * 格式示例：
 * - "[x] (高) 完成 TypeScript 学习"
 * - "[  ] 学习联合类型"（无优先级不显示括号）
 *
 * TODO: 实现此函数
 */
function formatTodo(todo: TodoItem): string {
  // TODO: 实现
  return "";
}

/**
 * 格式化所有待办事项
 *
 * TODO: 实现此函数
 */
function formatTodos(todos: TodoItem[]): string {
  // TODO: 实现
  return "";
}

// ============================================================
// 第 6 步：主程序
// ============================================================

function main(): void {
  const markdown = `
# 我的待办列表

- [ ] 完成 TypeScript 基础学习 !!!
- [x] 安装 Node.js 环境
- [ ] 写一个 CLI 工具 !!
这是一行普通文本，应该被忽略
- [x] 阅读 TypeScript 官方文档 !
- [ ] 学习联合类型
`;

  console.log("=== 解析结果 ===");
  const todos = parseTodos(markdown);
  console.log(todos);

  console.log("\n=== 格式化输出 ===");
  console.log(formatTodos(todos));

  console.log("\n=== 未完成的待办 ===");
  const incomplete = filterByStatus(todos, false);
  console.log(formatTodos(incomplete));

  console.log("\n=== 高优先级待办 ===");
  const highPriority = filterByPriority(todos, "high" as Priority);
  console.log(formatTodos(highPriority));

  console.log("\n=== 按优先级排序 ===");
  const sorted = sortByPriority(todos);
  console.log(formatTodos(sorted));
}

main();
