# 文件处理与自动化

> 面向 Java 工程师的 Node.js 文件处理与自动化开发指南

---

## 概览

Node.js 在文件处理和自动化任务上有天然优势：启动快、异步 I/O 高效、npm 生态中有大量实用工具。这一章涵盖文件监听、模式匹配、文本解析、Git 集成和定时任务。

**Java vs Node.js 自动化工具对照：**

| 功能 | Java | Node.js |
|------|------|---------|
| 文件监听 | `WatchService` | chokidar |
| glob 匹配 | `PathMatcher` / `FileVisitor` | fast-glob |
| 正则表达式 | `java.util.regex` | 内置 RegExp |
| CSV 解析 | OpenCSV / Apache Commons CSV | csv-parse |
| YAML 解析 | SnakeYAML / Jackson YAML | yaml |
| 定时任务 | `ScheduledExecutorService` / Quartz | node-cron |
| Git 操作 | JGit | child_process + git CLI |

---

## 1. 文件监听 — chokidar

chokidar 是 Node.js 最流行的文件监听库，比 Node.js 原生的 `fs.watch` 更可靠、功能更完善。

### Java WatchService vs chokidar

| 特性 | Java WatchService | chokidar |
|------|------------------|----------|
| API 风格 | 轮询/阻塞式 | 事件回调式 |
| 递归监听 | 需手动实现 | 内置支持 |
| glob 过滤 | 不支持 | 内置支持 |
| 初始扫描 | 不支持 | 支持 |
| 跨平台 | 依赖 OS 支持 | 统一 API |
| 防抖 | 需手动实现 | 内置支持 |

### 安装

```bash
pnpm add chokidar
```

### 1.1 基本用法

```typescript
import chokidar from 'chokidar';

// 监听单个文件
const watcher = chokidar.watch('./config.json', {
  persistent: true,  // 保持进程运行
});

watcher.on('change', (filePath) => {
  console.log(`文件变更: ${filePath}`);
});

// 监听目录（递归）
const dirWatcher = chokidar.watch('./src', {
  ignored: /(^|[\/\\])\../,  // 忽略隐藏文件（以 . 开头）
  persistent: true,
  ignoreInitial: true,         // 忽略初始扫描事件
});

// 监听各种事件
dirWatcher
  .on('add', (filePath) => console.log(`新增文件: ${filePath}`))
  .on('change', (filePath) => console.log(`文件修改: ${filePath}`))
  .on('unlink', (filePath) => console.log(`文件删除: ${filePath}`))
  .on('addDir', (dirPath) => console.log(`新增目录: ${dirPath}`))
  .on('unlinkDir', (dirPath) => console.log(`目录删除: ${dirPath}`))
  .on('error', (error) => console.error(`监听错误: ${error}`))
  .on('ready', () => console.log('初始扫描完成，开始监听...'));
```

### 1.2 高级配置

```typescript
import chokidar from 'chokidar';

const watcher = chokidar.watch(['./src/**/*.ts', './config/**/*.json'], {
  // 忽略规则
  ignored: [
    '**/node_modules/**',
    '**/.git/**',
    '**/dist/**',
    '**/*.test.ts',     // 忽略测试文件
  ],

  persistent: true,
  ignoreInitial: false,   // 初始扫描时也触发 add 事件

  // 性能调优
  usePolling: false,      // 是否使用轮询（网络文件系统需要开启）
  interval: 100,          // 轮询间隔（毫秒）
  awaitWriteFinish: {     // 等待文件写入完成
    stabilityThreshold: 200,  // 文件大小稳定后等待时间
    pollInterval: 100,
  },
  depth: 10,              // 最大递归深度
});

// 获取所有被监听的文件
watcher.on('ready', () => {
  const watchedPaths = watcher.getWatched();
  console.log('正在监听的目录:');
  for (const [dir, files] of Object.entries(watchedPaths)) {
    console.log(`  ${dir}: ${files.length} 个文件`);
  }
});

// 动态添加/移除监听路径
watcher.add('./extra-dir');
watcher.unwatch('./config/**/*.json');

// 关闭监听
async function cleanup(): Promise<void> {
  await watcher.close();
  console.log('文件监听已关闭');
}

process.on('SIGINT', async () => {
  await cleanup();
  process.exit(0);
});
```

### 1.3 实用示例：自动编译

```typescript
import chokidar from 'chokidar';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

// 简单的防抖函数
function debounce(fn: () => void, delay: number): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

// 自动编译 TypeScript
const rebuild = debounce(async () => {
  console.log('\n正在编译...');
  try {
    const { stdout, stderr } = await execAsync('npx tsc --noEmit');
    if (stderr) {
      console.error('编译警告:', stderr);
    }
    console.log('编译通过');
  } catch (error) {
    const err = error as { stdout?: string; stderr?: string };
    console.error('编译错误:\n', err.stdout || err.stderr);
  }
}, 300);

const watcher = chokidar.watch('./src/**/*.ts', {
  ignoreInitial: true,
  ignored: ['**/*.test.ts', '**/*.spec.ts'],
});

watcher.on('change', (filePath) => {
  console.log(`变更: ${filePath}`);
  rebuild();
});

watcher.on('ready', () => {
  console.log('正在监听 TypeScript 文件变更...');
  console.log('按 Ctrl+C 停止\n');
});
```

**Java 对比（WatchService）：**

```java
// Java WatchService 的写法明显更繁琐
WatchService watcher = FileSystems.getDefault().newWatchService();
Path dir = Path.of("src");
dir.register(watcher, ENTRY_CREATE, ENTRY_MODIFY, ENTRY_DELETE);

while (true) {
    WatchKey key = watcher.take(); // 阻塞等待
    for (WatchEvent<?> event : key.pollEvents()) {
        Path changed = (Path) event.context();
        System.out.println(event.kind() + ": " + changed);
    }
    key.reset();
}
// 注意：Java WatchService 不支持递归监听，需要手动遍历子目录注册
```

---

## 2. glob 模式匹配 — fast-glob

`fast-glob` 支持使用 glob 模式（通配符）高效匹配文件路径，类似 Java 的 `PathMatcher` 但更强大。

### 安装

```bash
pnpm add fast-glob
```

### 2.1 glob 语法速查

| 模式 | 含义 | 匹配示例 |
|------|------|---------|
| `*` | 匹配任意字符（不含路径分隔符） | `*.ts` 匹配 `index.ts` |
| `**` | 匹配任意层级目录 | `**/*.ts` 匹配 `src/utils/file.ts` |
| `?` | 匹配单个字符 | `file?.ts` 匹配 `file1.ts` |
| `{a,b}` | 匹配 a 或 b | `*.{ts,js}` 匹配 `.ts` 和 `.js` |
| `[abc]` | 匹配字符集中的一个 | `file[123].ts` 匹配 `file1.ts` |
| `!` | 排除模式 | `!**/*.test.ts` 排除测试文件 |

### 2.2 基本用法

```typescript
import fg from 'fast-glob';

// 查找所有 TypeScript 文件
const tsFiles = await fg('**/*.ts', {
  cwd: './src',            // 工作目录
  absolute: true,          // 返回绝对路径
  ignore: ['**/*.test.ts', '**/*.spec.ts'],  // 排除模式
});
console.log(`找到 ${tsFiles.length} 个 TypeScript 文件`);

// 查找多种类型文件
const sourceFiles = await fg(['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'], {
  cwd: './src',
  ignore: ['**/node_modules/**', '**/dist/**'],
});

// 只查找目录
const dirs = await fg('**/*', {
  cwd: '.',
  onlyDirectories: true,
  deep: 2,  // 最大深度
  ignore: ['node_modules', '.git'],
});
console.log('子目录:', dirs);

// 查找特定文件
const configs = await fg([
  '**/tsconfig*.json',
  '**/.eslintrc*',
  '**/package.json',
], {
  cwd: '.',
  ignore: ['**/node_modules/**'],
  dot: true,  // 匹配以 . 开头的文件
});
console.log('配置文件:', configs);
```

### 2.3 流式 API（大目录推荐）

```typescript
import fg from 'fast-glob';

// 流式遍历（内存效率高）
const stream = fg.stream('**/*.ts', {
  cwd: './src',
  ignore: ['**/node_modules/**'],
});

let count = 0;
for await (const entry of stream) {
  count++;
  // 逐个处理文件，不会一次性加载所有路径到内存
  console.log(`[${count}] ${entry}`);
}
console.log(`总计: ${count} 个文件`);
```

### 2.4 结合 fs 实现批量操作

```typescript
import fg from 'fast-glob';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// 批量搜索文件内容
async function searchInFiles(
  pattern: string,
  searchText: string,
  dir: string = '.'
): Promise<{ file: string; line: number; content: string }[]> {
  const files = await fg(pattern, {
    cwd: dir,
    absolute: true,
    ignore: ['**/node_modules/**', '**/dist/**'],
  });

  const results: { file: string; line: number; content: string }[] = [];

  for (const file of files) {
    const content = await readFile(file, 'utf-8');
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(searchText)) {
        results.push({
          file: path.relative(dir, file),
          line: i + 1,
          content: lines[i].trim(),
        });
      }
    }
  }

  return results;
}

// 使用：在所有 TypeScript 文件中搜索 "TODO"
const todos = await searchInFiles('**/*.ts', 'TODO', './src');
for (const todo of todos) {
  console.log(`${todo.file}:${todo.line}: ${todo.content}`);
}

// 批量替换文件内容
async function replaceInFiles(
  pattern: string,
  search: string | RegExp,
  replace: string,
  dir: string = '.'
): Promise<number> {
  const files = await fg(pattern, {
    cwd: dir,
    absolute: true,
    ignore: ['**/node_modules/**'],
  });

  let modifiedCount = 0;

  for (const file of files) {
    const content = await readFile(file, 'utf-8');
    const newContent = content.replace(search, replace);

    if (content !== newContent) {
      await writeFile(file, newContent, 'utf-8');
      modifiedCount++;
      console.log(`已修改: ${path.relative(dir, file)}`);
    }
  }

  return modifiedCount;
}

// 使用：将所有文件中的旧包名替换为新包名
const count = await replaceInFiles(
  '**/*.ts',
  /from ['"]old-package['"]/g,
  "from 'new-package'",
  './src'
);
console.log(`共修改 ${count} 个文件`);
```

---

## 3. 文本解析技巧

### 3.1 正则表达式实战

TypeScript/JavaScript 的正则表达式语法与 Java 基本相同，但 API 风格不同。

**Java vs JavaScript 正则 API：**

| 操作 | Java | JavaScript |
|------|------|-----------|
| 测试匹配 | `pattern.matcher(str).matches()` | `regex.test(str)` |
| 查找首个 | `matcher.find()` | `str.match(regex)` |
| 查找所有 | `matcher.results()` | `str.matchAll(regex)` |
| 替换 | `matcher.replaceAll()` | `str.replace(regex, repl)` |
| 分割 | `pattern.split(str)` | `str.split(regex)` |
| 命名捕获组 | `(?<name>...)` | `(?<name>...)` |

```typescript
// ========== 基本匹配 ==========
const emailRegex = /^[\w.+-]+@[\w-]+\.[\w.]+$/;
console.log(emailRegex.test('user@example.com'));  // true
console.log(emailRegex.test('invalid'));           // false

// ========== 捕获组 ==========
const logRegex = /^\[(\d{4}-\d{2}-\d{2})\s(\d{2}:\d{2}:\d{2})\]\s\[(\w+)\]\s(.+)$/;
const logLine = '[2024-01-15 10:30:00] [ERROR] Connection timeout';
const match = logLine.match(logRegex);

if (match) {
  const [, date, time, level, message] = match;
  console.log({ date, time, level, message });
  // { date: '2024-01-15', time: '10:30:00', level: 'ERROR', message: 'Connection timeout' }
}

// ========== 命名捕获组（与 Java 语法相同） ==========
const namedRegex = /^(?<date>\d{4}-\d{2}-\d{2})\s(?<time>\d{2}:\d{2}:\d{2})\s(?<level>\w+)\s(?<msg>.+)$/;
const namedMatch = '2024-01-15 10:30:00 ERROR Connection timeout'.match(namedRegex);

if (namedMatch?.groups) {
  console.log(namedMatch.groups.date);   // 2024-01-15
  console.log(namedMatch.groups.level);  // ERROR
}

// ========== matchAll — 查找所有匹配 ==========
const text = 'Call 010-12345678 or 021-87654321 for help';
const phoneRegex = /(\d{3})-(\d{8})/g;  // 注意必须加 g 标志

for (const m of text.matchAll(phoneRegex)) {
  console.log(`完整匹配: ${m[0]}, 区号: ${m[1]}, 号码: ${m[2]}`);
}

// ========== 替换 ==========
// 简单替换
const result1 = 'Hello World'.replace(/World/, 'TypeScript');
console.log(result1);  // Hello TypeScript

// 使用捕获组引用
const camelToSnake = 'helloWorld'.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
console.log(camelToSnake);  // hello_world

// 使用函数替换
const result2 = 'price: $100, tax: $15'.replace(
  /\$(\d+)/g,
  (_, amount) => `$${(parseInt(amount) * 1.1).toFixed(0)}`
);
console.log(result2);  // price: $110, tax: $17

// ========== 分割 ==========
const csvLine = 'name,"address, city",phone';
// 简单分割（不处理引号内的逗号）
const simple = 'a,b,c'.split(',');
console.log(simple);  // ['a', 'b', 'c']

// 更智能的分割
const parts = 'key1=value1; key2=value2; key3=value3'.split(/;\s*/);
console.log(parts);  // ['key1=value1', 'key2=value2', 'key3=value3']
```

### 3.2 逐行读取大文件

```typescript
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

// 逐行处理大文件（内存友好）
async function processLargeFile(
  filePath: string,
  handler: (line: string, lineNumber: number) => void
): Promise<number> {
  const fileStream = createReadStream(filePath, 'utf-8');
  const rl = createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let lineNumber = 0;
  for await (const line of rl) {
    lineNumber++;
    handler(line, lineNumber);
  }

  return lineNumber;
}

// 使用：解析日志文件
interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
}

async function parseLogFile(filePath: string): Promise<LogEntry[]> {
  const entries: LogEntry[] = [];
  const logRegex = /^\[(.+?)\]\s\[(\w+)\]\s(.+)$/;

  await processLargeFile(filePath, (line) => {
    const match = line.match(logRegex);
    if (match) {
      entries.push({
        timestamp: match[1],
        level: match[2],
        message: match[3],
      });
    }
  });

  return entries;
}

// 使用：统计日志级别
const logs = await parseLogFile('./server.log');
const levelCounts = new Map<string, number>();
for (const log of logs) {
  levelCounts.set(log.level, (levelCounts.get(log.level) ?? 0) + 1);
}
console.log('日志级别统计:', Object.fromEntries(levelCounts));

// 使用：过滤大文件
async function filterFile(
  inputPath: string,
  outputPath: string,
  predicate: (line: string) => boolean
): Promise<{ total: number; matched: number }> {
  const { createWriteStream } = await import('node:fs');
  const output = createWriteStream(outputPath, 'utf-8');
  let total = 0;
  let matched = 0;

  await processLargeFile(inputPath, (line) => {
    total++;
    if (predicate(line)) {
      matched++;
      output.write(line + '\n');
    }
  });

  output.end();
  return { total, matched };
}

// 过滤出所有 ERROR 级别的日志
const stats = await filterFile(
  './server.log',
  './errors.log',
  (line) => line.includes('[ERROR]')
);
console.log(`共 ${stats.total} 行，其中 ${stats.matched} 行包含 ERROR`);
```

### 3.3 CSV 解析

```bash
pnpm add csv-parse csv-stringify
pnpm add -D @types/csv-parse @types/csv-stringify
```

```typescript
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { readFile, writeFile } from 'node:fs/promises';

// 解析 CSV 文件
interface Employee {
  name: string;
  department: string;
  salary: number;
}

async function readCsv(filePath: string): Promise<Employee[]> {
  const content = await readFile(filePath, 'utf-8');

  const records = parse(content, {
    columns: true,          // 第一行作为列名
    skip_empty_lines: true, // 跳过空行
    trim: true,             // 去除空白
    cast: (value, context) => {
      // 类型转换
      if (context.column === 'salary') {
        return Number(value);
      }
      return value;
    },
  }) as Employee[];

  return records;
}

// 生成 CSV 文件
async function writeCsv(filePath: string, data: Employee[]): Promise<void> {
  const output = stringify(data, {
    header: true,           // 输出表头
    columns: ['name', 'department', 'salary'],
  });

  await writeFile(filePath, output, 'utf-8');
}

// 使用示例
// 假设 employees.csv 内容:
// name,department,salary
// 张三,工程部,15000
// 李四,市场部,12000
// 王五,工程部,18000

const employees = await readCsv('./employees.csv');
console.log(employees);
// [
//   { name: '张三', department: '工程部', salary: 15000 },
//   { name: '李四', department: '市场部', salary: 12000 },
//   { name: '王五', department: '工程部', salary: 18000 }
// ]

// 按部门统计平均薪资
const deptAvg = new Map<string, { total: number; count: number }>();
for (const emp of employees) {
  const current = deptAvg.get(emp.department) ?? { total: 0, count: 0 };
  current.total += emp.salary;
  current.count++;
  deptAvg.set(emp.department, current);
}

const summary = [...deptAvg.entries()].map(([dept, data]) => ({
  department: dept,
  avgSalary: Math.round(data.total / data.count),
  headCount: data.count,
}));

console.log('部门统计:', summary);
```

### 3.4 JSON 解析（流式）

对于超大 JSON 文件，可以使用流式解析：

```typescript
import { readFile, writeFile } from 'node:fs/promises';

// 普通 JSON 读写（适合小文件）
interface Config {
  database: {
    host: string;
    port: number;
    name: string;
  };
  features: string[];
}

async function readConfig(filePath: string): Promise<Config> {
  const content = await readFile(filePath, 'utf-8');
  return JSON.parse(content) as Config;
}

async function writeConfig(filePath: string, config: Config): Promise<void> {
  await writeFile(filePath, JSON.stringify(config, null, 2), 'utf-8');
}

// JSON Lines 格式处理（每行一个 JSON 对象，适合日志和大数据）
interface LogRecord {
  timestamp: string;
  level: string;
  message: string;
  [key: string]: unknown;
}

async function readJsonLines(filePath: string): Promise<LogRecord[]> {
  const content = await readFile(filePath, 'utf-8');
  return content
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line) as LogRecord);
}

async function appendJsonLine(filePath: string, record: LogRecord): Promise<void> {
  const { appendFile } = await import('node:fs/promises');
  await appendFile(filePath, JSON.stringify(record) + '\n', 'utf-8');
}
```

### 3.5 YAML 解析

```bash
pnpm add yaml
```

```typescript
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { readFile, writeFile } from 'node:fs/promises';

// YAML 文件读写
interface DockerCompose {
  version: string;
  services: Record<string, {
    image: string;
    ports?: string[];
    environment?: Record<string, string>;
    volumes?: string[];
  }>;
}

async function readYaml<T>(filePath: string): Promise<T> {
  const content = await readFile(filePath, 'utf-8');
  return parseYaml(content) as T;
}

async function writeYaml(filePath: string, data: unknown): Promise<void> {
  const yaml = stringifyYaml(data, {
    indent: 2,
    lineWidth: 120,
  });
  await writeFile(filePath, yaml, 'utf-8');
}

// 使用示例
const compose = await readYaml<DockerCompose>('./docker-compose.yml');
console.log('服务列表:', Object.keys(compose.services));

// 修改并写回
compose.services['redis'] = {
  image: 'redis:7-alpine',
  ports: ['6379:6379'],
};
await writeYaml('./docker-compose.yml', compose);
```

---

## 4. 调用 Git 命令并解析输出

Node.js 脚本经常需要与 Git 交互，比如获取提交记录、分支信息、变更文件等。

```typescript
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

// 通用 Git 命令执行
async function git(command: string, cwd?: string): Promise<string> {
  const { stdout } = await execAsync(`git ${command}`, {
    cwd,
    maxBuffer: 10 * 1024 * 1024,  // 10MB
  });
  return stdout.trim();
}

// ========== 基本信息 ==========
async function getGitInfo(repoPath?: string): Promise<void> {
  const branch = await git('branch --show-current', repoPath);
  console.log('当前分支:', branch);

  const remoteUrl = await git('remote get-url origin', repoPath);
  console.log('远程仓库:', remoteUrl);

  const lastCommit = await git('log -1 --format="%H %s"', repoPath);
  console.log('最新提交:', lastCommit);

  const status = await git('status --porcelain', repoPath);
  const changedFiles = status.split('\n').filter(Boolean);
  console.log(`工作区变更: ${changedFiles.length} 个文件`);
}

// ========== 解析提交记录 ==========
interface GitCommit {
  hash: string;
  shortHash: string;
  author: string;
  email: string;
  date: string;
  subject: string;
  body: string;
}

async function getCommits(
  count: number = 20,
  since?: string,
  until?: string
): Promise<GitCommit[]> {
  // 使用特殊分隔符避免与提交消息冲突
  const SEP = '|||';
  const END = '<<<END>>>';
  const format = `%H${SEP}%h${SEP}%an${SEP}%ae${SEP}%aI${SEP}%s${SEP}%b${END}`;

  let command = `log -${count} --format="${format}"`;
  if (since) command += ` --since="${since}"`;
  if (until) command += ` --until="${until}"`;

  const output = await git(command);
  if (!output) return [];

  return output
    .split(END)
    .filter((block) => block.trim().length > 0)
    .map((block) => {
      const parts = block.trim().split(SEP);
      return {
        hash: parts[0],
        shortHash: parts[1],
        author: parts[2],
        email: parts[3],
        date: parts[4],
        subject: parts[5],
        body: parts[6]?.trim() ?? '',
      };
    });
}

// ========== 按 Conventional Commits 分类 ==========
interface CategorizedCommits {
  features: GitCommit[];
  fixes: GitCommit[];
  docs: GitCommit[];
  refactors: GitCommit[];
  tests: GitCommit[];
  chores: GitCommit[];
  others: GitCommit[];
}

function categorizeCommits(commits: GitCommit[]): CategorizedCommits {
  const result: CategorizedCommits = {
    features: [],
    fixes: [],
    docs: [],
    refactors: [],
    tests: [],
    chores: [],
    others: [],
  };

  const typeRegex = /^(feat|fix|docs|refactor|test|chore)(\(.+?\))?:\s/;

  for (const commit of commits) {
    const match = commit.subject.match(typeRegex);
    if (!match) {
      result.others.push(commit);
      continue;
    }

    switch (match[1]) {
      case 'feat':     result.features.push(commit); break;
      case 'fix':      result.fixes.push(commit); break;
      case 'docs':     result.docs.push(commit); break;
      case 'refactor': result.refactors.push(commit); break;
      case 'test':     result.tests.push(commit); break;
      case 'chore':    result.chores.push(commit); break;
    }
  }

  return result;
}

// ========== 获取变更文件列表 ==========
interface FileChange {
  status: 'A' | 'M' | 'D' | 'R' | string;  // Added, Modified, Deleted, Renamed
  file: string;
}

async function getChangedFiles(ref1: string, ref2: string = 'HEAD'): Promise<FileChange[]> {
  const output = await git(`diff --name-status ${ref1} ${ref2}`);
  if (!output) return [];

  return output.split('\n').map((line) => {
    const [status, ...fileParts] = line.split('\t');
    return { status, file: fileParts.join('\t') };
  });
}

// ========== 获取 Git 标签 ==========
async function getTags(): Promise<{ tag: string; date: string; hash: string }[]> {
  const output = await git('tag -l --format="%(refname:short)|||%(creatordate:iso-strict)|||%(objectname:short)"');
  if (!output) return [];

  return output.split('\n').map((line) => {
    const [tag, date, hash] = line.split('|||');
    return { tag, date, hash };
  });
}

// ========== 使用示例 ==========
await getGitInfo();

const commits = await getCommits(50, '2024-01-01');
console.log(`获取到 ${commits.length} 个提交`);

const categorized = categorizeCommits(commits);
console.log(`新功能: ${categorized.features.length}`);
console.log(`修复: ${categorized.fixes.length}`);
console.log(`文档: ${categorized.docs.length}`);

const changes = await getChangedFiles('HEAD~5');
console.log('最近 5 次提交的变更文件:');
for (const change of changes) {
  console.log(`  [${change.status}] ${change.file}`);
}
```

---

## 5. 定时任务 — node-cron

`node-cron` 提供类似 Linux crontab 的定时任务调度，相当于 Java 的 `ScheduledExecutorService` 或 Quartz。

### 安装

```bash
pnpm add node-cron
pnpm add -D @types/node-cron
```

### 5.1 cron 表达式速查

```
┌────────────── 秒 (0-59, 可选)
│ ┌──────────── 分 (0-59)
│ │ ┌────────── 时 (0-23)
│ │ │ ┌──────── 日 (1-31)
│ │ │ │ ┌────── 月 (1-12)
│ │ │ │ │ ┌──── 星期 (0-7, 0和7都是周日)
│ │ │ │ │ │
* * * * * *
```

| 表达式 | 含义 |
|--------|------|
| `* * * * *` | 每分钟 |
| `*/5 * * * *` | 每 5 分钟 |
| `0 * * * *` | 每小时整点 |
| `0 9 * * *` | 每天上午 9 点 |
| `0 9 * * 1-5` | 工作日上午 9 点 |
| `0 0 * * 0` | 每周日零点 |
| `0 0 1 * *` | 每月 1 号零点 |

### 5.2 基本用法

```typescript
import cron from 'node-cron';

// 每分钟执行
const task1 = cron.schedule('* * * * *', () => {
  console.log(`[${new Date().toISOString()}] 每分钟执行`);
});

// 每 5 分钟执行
const task2 = cron.schedule('*/5 * * * *', () => {
  console.log('每 5 分钟执行一次');
});

// 每天上午 9 点执行
const task3 = cron.schedule('0 9 * * *', () => {
  console.log('早上好！开始执行日报任务...');
}, {
  timezone: 'Asia/Shanghai',  // 指定时区
});

// 验证 cron 表达式
console.log(cron.validate('*/5 * * * *'));  // true
console.log(cron.validate('invalid'));       // false

// 控制任务
task1.stop();   // 停止
task1.start();  // 重新开始

// 程序退出时清理
process.on('SIGINT', () => {
  task1.stop();
  task2.stop();
  task3.stop();
  console.log('所有定时任务已停止');
  process.exit(0);
});
```

### 5.3 实用示例：日志归档定时任务

```typescript
import cron from 'node-cron';
import { readdir, rename, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';

// 每天凌晨 2 点归档日志
cron.schedule('0 2 * * *', async () => {
  console.log('开始日志归档...');

  const logDir = './logs';
  const archiveDir = './logs/archive';
  await mkdir(archiveDir, { recursive: true });

  const today = new Date().toISOString().split('T')[0]; // 2024-01-15

  const entries = await readdir(logDir, { withFileTypes: true });
  let archivedCount = 0;

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.log')) continue;

    const filePath = path.join(logDir, entry.name);
    const fileStat = await stat(filePath);

    // 只归档 1 天前的日志文件
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    if (fileStat.mtime.getTime() < oneDayAgo) {
      const archiveName = `${today}-${entry.name}`;
      await rename(filePath, path.join(archiveDir, archiveName));
      archivedCount++;
    }
  }

  console.log(`归档完成，共归档 ${archivedCount} 个日志文件`);
}, {
  timezone: 'Asia/Shanghai',
});

console.log('日志归档定时任务已启动');
```

**Java 对比（ScheduledExecutorService）：**

```java
// Java 定时任务
ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);

// 每 5 分钟执行一次
scheduler.scheduleAtFixedRate(() -> {
    System.out.println("定时任务执行: " + LocalDateTime.now());
}, 0, 5, TimeUnit.MINUTES);

// Java 没有内置 cron 表达式支持，需要 Quartz 之类的库
```

---

## 6. 实战：文件变更自动处理流水线

综合运用以上所有工具，实现一个文件变更自动处理流水线：

```typescript
import chokidar from 'chokidar';
import fg from 'fast-glob';
import chalk from 'chalk';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

// ========== 配置 ==========
interface PipelineConfig {
  watchDir: string;              // 监听目录
  outputDir: string;             // 输出目录
  patterns: string[];            // 监听的文件模式
  ignore: string[];              // 忽略的文件模式
  steps: PipelineStep[];         // 处理步骤
}

interface PipelineStep {
  name: string;
  match: string;                 // glob 模式匹配
  handler: (filePath: string, content: string) => Promise<string | null>;
}

// ========== 日志 ==========
const log = {
  info(msg: string): void { console.log(chalk.blue('[INFO]'), msg); },
  success(msg: string): void { console.log(chalk.green('[DONE]'), msg); },
  warn(msg: string): void { console.log(chalk.yellow('[WARN]'), msg); },
  error(msg: string): void { console.log(chalk.red('[ERROR]'), msg); },
};

// ========== 处理步骤定义 ==========

// 步骤 1：TypeScript 类型检查
const typeCheckStep: PipelineStep = {
  name: 'TypeScript 类型检查',
  match: '**/*.ts',
  handler: async (filePath) => {
    try {
      await execAsync(`npx tsc --noEmit ${filePath}`);
      log.success(`类型检查通过: ${path.basename(filePath)}`);
      return null; // 返回 null 表示不修改文件
    } catch (error) {
      const err = error as { stdout?: string };
      log.error(`类型错误:\n${err.stdout}`);
      return null;
    }
  },
};

// 步骤 2：自动格式化 JSON
const formatJsonStep: PipelineStep = {
  name: 'JSON 格式化',
  match: '**/*.json',
  handler: async (_filePath, content) => {
    try {
      const parsed = JSON.parse(content);
      const formatted = JSON.stringify(parsed, null, 2) + '\n';
      if (formatted !== content) {
        log.success('JSON 已格式化');
        return formatted;
      }
      return null;
    } catch {
      log.warn('JSON 解析失败，跳过格式化');
      return null;
    }
  },
};

// 步骤 3：Markdown 文件中的链接检查
const checkLinksStep: PipelineStep = {
  name: 'Markdown 链接检查',
  match: '**/*.md',
  handler: async (_filePath, content) => {
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const links: { text: string; url: string }[] = [];

    for (const match of content.matchAll(linkRegex)) {
      links.push({ text: match[1], url: match[2] });
    }

    if (links.length > 0) {
      log.info(`发现 ${links.length} 个链接:`);
      for (const link of links) {
        // 检查本地文件链接是否有效
        if (!link.url.startsWith('http')) {
          log.info(`  本地链接: ${link.url}`);
        }
      }
    }
    return null;
  },
};

// ========== 流水线引擎 ==========
class Pipeline {
  private config: PipelineConfig;
  private watcher: chokidar.FSWatcher | null = null;
  private processing = new Set<string>();

  constructor(config: PipelineConfig) {
    this.config = config;
  }

  // 处理单个文件
  private async processFile(filePath: string): Promise<void> {
    // 防止重复处理
    if (this.processing.has(filePath)) return;
    this.processing.add(filePath);

    const relPath = path.relative(this.config.watchDir, filePath);
    log.info(`处理文件: ${chalk.cyan(relPath)}`);

    try {
      let content = await readFile(filePath, 'utf-8');
      let modified = false;

      for (const step of this.config.steps) {
        // 检查文件是否匹配当前步骤
        const matchFiles = await fg(step.match, {
          cwd: this.config.watchDir,
          absolute: true,
        });

        if (!matchFiles.includes(filePath)) continue;

        log.info(`  执行: ${step.name}`);
        const result = await step.handler(filePath, content);

        if (result !== null) {
          content = result;
          modified = true;
        }
      }

      // 如果内容被修改，写回文件
      if (modified) {
        await writeFile(filePath, content, 'utf-8');
        log.success(`文件已更新: ${relPath}`);
      }
    } catch (error) {
      log.error(`处理失败: ${(error as Error).message}`);
    } finally {
      this.processing.delete(filePath);
    }
  }

  // 启动流水线
  async start(): Promise<void> {
    await mkdir(this.config.outputDir, { recursive: true });

    // 初始扫描
    log.info('正在扫描现有文件...');
    const existingFiles = await fg(this.config.patterns, {
      cwd: this.config.watchDir,
      absolute: true,
      ignore: this.config.ignore,
    });
    log.info(`发现 ${existingFiles.length} 个文件`);

    // 启动文件监听
    this.watcher = chokidar.watch(this.config.patterns, {
      cwd: this.config.watchDir,
      ignored: this.config.ignore,
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 200 },
    });

    this.watcher
      .on('add', (relPath) => {
        const absPath = path.resolve(this.config.watchDir, relPath);
        log.info(`新文件: ${chalk.green(relPath)}`);
        this.processFile(absPath);
      })
      .on('change', (relPath) => {
        const absPath = path.resolve(this.config.watchDir, relPath);
        this.processFile(absPath);
      })
      .on('unlink', (relPath) => {
        log.warn(`文件删除: ${relPath}`);
      })
      .on('ready', () => {
        log.success('文件监听已启动');
        log.info(`监听目录: ${chalk.cyan(this.config.watchDir)}`);
        log.info('按 Ctrl+C 停止\n');
      });
  }

  // 停止流水线
  async stop(): Promise<void> {
    if (this.watcher) {
      await this.watcher.close();
      log.info('流水线已停止');
    }
  }
}

// ========== 启动 ==========
const pipeline = new Pipeline({
  watchDir: './src',
  outputDir: './dist',
  patterns: ['**/*.ts', '**/*.json', '**/*.md'],
  ignore: ['**/node_modules/**', '**/dist/**'],
  steps: [typeCheckStep, formatJsonStep, checkLinksStep],
});

await pipeline.start();

// 优雅退出
process.on('SIGINT', async () => {
  console.log('\n');
  await pipeline.stop();
  process.exit(0);
});
```

---

## 总结

| 工具 | 用途 | Java 对比 |
|------|------|----------|
| chokidar | 文件变更监听 | WatchService |
| fast-glob | glob 文件匹配 | PathMatcher + FileVisitor |
| 正则表达式 | 文本匹配和提取 | java.util.regex |
| csv-parse | CSV 解析 | OpenCSV |
| yaml | YAML 解析 | SnakeYAML |
| child_process + git | Git 操作 | JGit |
| node-cron | 定时任务 | ScheduledExecutorService |

**核心理念差异：**

- Java 偏向于使用重量级框架（Quartz、JGit），Node.js 偏向于轻量级工具 + shell 命令组合
- Java 的文件操作多为同步阻塞，Node.js 原生异步更适合 I/O 密集场景
- Node.js 启动快、脚本化简单，天生适合做自动化工具

---

## 动手练习

1. 使用 chokidar 监听一个目录，当有新的 `.md` 文件时自动生成目录（TOC）
2. 使用 fast-glob + 正则表达式，扫描所有 TypeScript 文件，提取所有 `TODO` 和 `FIXME` 注释
3. 编写一个脚本，读取 Git log，统计每个开发者的提交次数并按排名输出
4. 创建一个 CSV 到 JSON 的转换工具，支持管道输入 `cat data.csv | csvtojson`
5. 实现一个简单的文件同步工具：监听源目录变化，自动复制到目标目录
