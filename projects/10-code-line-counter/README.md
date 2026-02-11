# 项目 10：代码行数统计工具

> 第四部分：Node.js 工具开发实践 — 核心模块应用

## 项目目标

构建一个命令行工具，扫描指定目录下的所有源代码文件，按文件类型统计代码行数、空行数和注释行数，并以格式化表格或 JSON 输出。

## 核心知识点

- Node.js 核心模块：`fs/promises`、`path`、`process`
- 递归目录遍历
- 正则表达式文本分析
- 命令行参数处理
- 格式化输出

## 功能需求

### 基本功能

1. **扫描指定目录**：递归遍历所有子目录
2. **按文件类型统计**：
   - 代码行数（非空、非注释的行）
   - 空行数
   - 注释行数（单行注释 `//`、多行注释 `/* */`、`#` 等）
3. **排除目录**：自动排除 `node_modules`、`.git`、`dist`、`build` 等常见目录
4. **支持自定义排除规则**：读取 `.gitignore` 格式的排除文件或 `--exclude` 参数
5. **格式化报表**：以表格形式在终端输出
6. **JSON 输出**：`--format json` 支持 JSON 格式输出

### 命令行接口

```bash
# 统计当前目录
npx tsx src/index.ts

# 统计指定目录
npx tsx src/index.ts ./src

# 指定输出格式
npx tsx src/index.ts --format json
npx tsx src/index.ts --format table   # 默认

# 排除额外目录
npx tsx src/index.ts --exclude test --exclude docs

# 只统计特定扩展名
npx tsx src/index.ts --ext .ts --ext .js
```

### 输出示例

```
扫描目录: /home/user/my-project

┌───────────┬────────┬─────────┬─────────┬─────────┐
│ 扩展名     │ 文件数  │ 代码行   │ 注释行   │ 空行    │
├───────────┼────────┼─────────┼─────────┼─────────┤
│ .ts       │     24 │   1,562 │     294 │     180 │
│ .tsx      │     12 │     834 │      56 │      92 │
│ .json     │      5 │     120 │       0 │       2 │
│ .css      │      3 │     245 │      18 │      30 │
│ .md       │      2 │      85 │       0 │      15 │
├───────────┼────────┼─────────┼─────────┼─────────┤
│ 合计       │     46 │   2,846 │     368 │     319 │
└───────────┴────────┴─────────┴─────────┴─────────┘

总计: 3,533 行
```

## 实现提示

### 1. 注释检测规则

不同语言的注释语法不同：

| 语言 | 单行注释 | 多行注释 |
|------|---------|---------|
| TypeScript/JavaScript | `//` | `/* ... */` |
| Python | `#` | `''' ... '''` 或 `""" ... """` |
| HTML | | `<!-- ... -->` |
| CSS | | `/* ... */` |
| Shell | `#` | 无 |

### 2. 行分类逻辑

```
对于每一行:
  1. 如果是空行（只有空白字符）→ 空行
  2. 如果在多行注释块内 → 注释行
  3. 如果以单行注释开头（去除前导空白后）→ 注释行
  4. 其他 → 代码行
注意：一行中代码和注释混合的情况（如 `const x = 1; // 说明`），算作代码行
```

### 3. 核心类型定义

```typescript
interface FileStats {
  filePath: string;
  extension: string;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalLines: number;
}

interface SummaryByExtension {
  extension: string;
  fileCount: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  totalLines: number;
}
```

## 开发步骤

1. 实现命令行参数解析（process.argv）
2. 实现目录递归遍历（fs/promises + path）
3. 实现排除规则匹配
4. 实现单文件行分析（区分代码行/注释行/空行）
5. 实现按扩展名汇总统计
6. 实现表格格式输出
7. 实现 JSON 格式输出
8. 测试：在自身项目上运行

## 运行方式

```bash
# 安装依赖
pnpm install

# 运行骨架代码
npx tsx src/index.ts

# 运行参考答案
npx tsx src/solution.ts
npx tsx src/solution.ts ./some-project --format json
```
