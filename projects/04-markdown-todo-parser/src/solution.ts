/**
 * 项目 4：Markdown 待办事项解析器 —— 参考答案
 *
 * 知识点：
 * - 基础类型标注（string, number, boolean）
 * - 字面量联合类型（Priority）
 * - interface 定义对象结构（TodoItem）
 * - 函数参数和返回值类型
 * - 数组方法（filter, sort, map）
 * - 正则表达式
 */

// ============================================================
// 类型定义
// ============================================================

/** 优先级：高、中、低、无 */
type Priority = "high" | "medium" | "low" | "none";

/** 待办事项 */
interface TodoItem {
  /** 待办文本内容 */
  text: string;
  /** 是否已完成 */
  completed: boolean;
  /** 优先级 */
  priority: Priority;
  /** 在原始文本中的行号（从 1 开始） */
  line: number;
}

// ============================================================
// 解析函数
// ============================================================

/**
 * 解析优先级标记
 *
 * 规则：末尾的 "!!!" → high, "!!" → medium, "!" → low, 无 → none
 *
 * @param text - 可能包含优先级标记的文本
 * @returns [清理后的文本, 优先级]
 */
function parsePriority(text: string): [string, Priority] {
  // 匹配末尾的一个或多个感叹号（前面可能有空格）
  const match = text.match(/\s*(!{1,3})\s*$/);

  if (!match) {
    return [text.trim(), "none"];
  }

  const cleanText = text.slice(0, match.index).trim();
  const exclamations = match[1];

  switch (exclamations.length) {
    case 3:
      return [cleanText, "high"];
    case 2:
      return [cleanText, "medium"];
    case 1:
      return [cleanText, "low"];
    default:
      return [cleanText, "none"];
  }
}

/**
 * 解析单行 Markdown 待办文本
 *
 * @param line - 单行文本
 * @param lineNumber - 行号（从 1 开始）
 * @returns TodoItem 或 null
 */
function parseLine(line: string, lineNumber: number): TodoItem | null {
  const trimmed = line.trim();

  // 匹配 "- [ ] 文本" 或 "- [x] 文本" 或 "- [X] 文本"
  const match = trimmed.match(/^- \[([ xX])\] (.+)$/);

  if (!match) {
    return null;
  }

  const completed = match[1].toLowerCase() === "x";
  const rawText = match[2];
  const [text, priority] = parsePriority(rawText);

  return {
    text,
    completed,
    priority,
    line: lineNumber,
  };
}

/**
 * 解析整段 Markdown 文本中的所有待办事项
 *
 * @param markdown - 完整的 Markdown 文本
 * @returns TodoItem 数组
 */
function parseTodos(markdown: string): TodoItem[] {
  const lines = markdown.split("\n");
  const todos: TodoItem[] = [];

  for (let i = 0; i < lines.length; i++) {
    const todo = parseLine(lines[i], i + 1); // 行号从 1 开始
    if (todo !== null) {
      todos.push(todo);
    }
  }

  return todos;
}

// ============================================================
// 过滤函数
// ============================================================

/**
 * 按完成状态过滤
 */
function filterByStatus(todos: TodoItem[], completed: boolean): TodoItem[] {
  return todos.filter((todo) => todo.completed === completed);
}

/**
 * 按优先级过滤
 */
function filterByPriority(todos: TodoItem[], priority: Priority): TodoItem[] {
  return todos.filter((todo) => todo.priority === priority);
}

// ============================================================
// 排序函数
// ============================================================

/** 优先级权重映射（值越大优先级越高） */
const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
  none: 0,
};

/**
 * 按优先级排序（高优先级在前）
 * 不修改原数组，返回新数组
 */
function sortByPriority(todos: TodoItem[]): TodoItem[] {
  return [...todos].sort((a, b) => {
    return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  });
}

// ============================================================
// 格式化函数
// ============================================================

/** 优先级中文标签 */
const PRIORITY_LABELS: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
  none: "",
};

/**
 * 将优先级转换为中文显示
 */
function priorityLabel(priority: Priority): string {
  return PRIORITY_LABELS[priority];
}

/**
 * 格式化单个待办事项
 *
 * 示例输出：
 * - "[x] (高) 完成 TypeScript 学习"
 * - "[  ] 学习联合类型"
 */
function formatTodo(todo: TodoItem): string {
  const checkbox = todo.completed ? "[x]" : "[  ]";
  const label = priorityLabel(todo.priority);
  const priorityPart = label ? ` (${label})` : "";

  return `${checkbox}${priorityPart} ${todo.text}`;
}

/**
 * 格式化所有待办事项（每行一个）
 */
function formatTodos(todos: TodoItem[]): string {
  return todos.map(formatTodo).join("\n");
}

// ============================================================
// 统计函数（扩展）
// ============================================================

interface TodoStats {
  total: number;
  completed: number;
  incomplete: number;
  completionRate: string;
  byPriority: Record<Priority, number>;
}

/**
 * 生成待办统计信息
 */
function getStats(todos: TodoItem[]): TodoStats {
  const completed = todos.filter((t) => t.completed).length;
  const total = todos.length;

  const byPriority: Record<Priority, number> = {
    high: 0,
    medium: 0,
    low: 0,
    none: 0,
  };

  for (const todo of todos) {
    byPriority[todo.priority]++;
  }

  return {
    total,
    completed,
    incomplete: total - completed,
    completionRate: total > 0 ? `${Math.round((completed / total) * 100)}%` : "0%",
    byPriority,
  };
}

/**
 * 格式化统计信息
 */
function formatStats(stats: TodoStats): string {
  const lines: string[] = [
    `总计: ${stats.total} 项`,
    `已完成: ${stats.completed} 项`,
    `未完成: ${stats.incomplete} 项`,
    `完成率: ${stats.completionRate}`,
    `优先级分布:`,
    `  高: ${stats.byPriority.high} 项`,
    `  中: ${stats.byPriority.medium} 项`,
    `  低: ${stats.byPriority.low} 项`,
    `  无: ${stats.byPriority.none} 项`,
  ];
  return lines.join("\n");
}

// ============================================================
// 主程序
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
  console.log(JSON.stringify(todos, null, 2));

  console.log("\n=== 格式化输出 ===");
  console.log(formatTodos(todos));

  console.log("\n=== 未完成的待办 ===");
  const incomplete = filterByStatus(todos, false);
  console.log(formatTodos(incomplete));

  console.log("\n=== 高优先级待办 ===");
  const highPriority = filterByPriority(todos, "high");
  console.log(formatTodos(highPriority));

  console.log("\n=== 按优先级排序 ===");
  const sorted = sortByPriority(todos);
  console.log(formatTodos(sorted));

  console.log("\n=== 统计信息 ===");
  const stats = getStats(todos);
  console.log(formatStats(stats));
}

main();
