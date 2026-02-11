# 项目 1：目录树生成器

> 练习目标：文件系统操作、递归、命令行参数

---

## 项目目标

实现一个类似 Unix `tree` 命令的工具，输入一个目录路径，输出格式化的目录树结构。

通过这个项目你将练习：
- Node.js 文件系统 API（`fs/promises`）
- 递归函数
- 路径处理（`path` 模块）
- 命令行参数读取（`process.argv`）
- 字符串拼接与格式化

---

## 功能需求

### 基本功能
1. 接收一个目录路径作为命令行参数
2. 递归遍历目录下的所有文件和子目录
3. 以树形结构格式化输出
4. 文件和目录分别标识
5. 在最后显示统计信息（X 个目录，Y 个文件）

### 输出格式
使用标准的树形图字符：
- `├──` 表示同级中间项
- `└──` 表示同级最后一项
- `│   ` 表示上级目录的连接线
- `    ` 表示上级目录是最后一项时的空白

---

## 使用示例

### 输入

```bash
node src/index.js ./test-dir
```

假设 `test-dir` 目录结构为：

```
test-dir/
├── README.md
├── package.json
├── src/
│   ├── index.js
│   └── utils/
│       ├── file.js
│       └── string.js
└── tests/
    └── index.test.js
```

### 期望输出

```
test-dir
├── README.md
├── package.json
├── src
│   ├── index.js
│   └── utils
│       ├── file.js
│       └── string.js
└── tests
    └── index.test.js

2 directories, 5 files
```

---

## 实现步骤提示

### 第 1 步：读取命令行参数
- `process.argv` 数组中，`[0]` 是 node 路径，`[1]` 是脚本路径，`[2]` 开始是用户参数
- 如果没有传参数，默认使用当前目录 `.`

### 第 2 步：读取目录内容
- 使用 `fs/promises` 的 `readdir` 读取目录
- 使用 `stat` 判断每个条目是文件还是目录
- 思考：`readdir` 的 `withFileTypes` 选项可以一步获取文件类型

### 第 3 步：递归构建树
- 设计一个递归函数，参数至少包括：当前路径、缩进前缀、是否为最后一项
- 对每个条目：
  - 如果是文件 → 添加到输出
  - 如果是目录 → 添加到输出，然后递归处理子目录

### 第 4 步：格式化输出
- 关键是正确生成 **前缀字符串**
  - 当前项是最后一项？用 `└── `，否则用 `├── `
  - 子项的前缀：父项是最后一项？加 `    `，否则加 `│   `

### 第 5 步：统计和输出
- 在遍历过程中记录文件数和目录数
- 最后输出统计行

---

## 扩展挑战（可选）

1. **忽略模式** — 支持 `--ignore node_modules,.git` 参数，跳过指定目录
2. **深度限制** — 支持 `--depth 2` 参数，限制递归深度
3. **仅目录** — 支持 `--dirs-only` 参数，只显示目录不显示文件
4. **文件大小** — 在文件名后显示文件大小（如 `index.js [2.3 KB]`）
5. **排序** — 目录在前、文件在后；按字母排序
6. **颜色输出** — 目录用蓝色、文件用白色（提示：ANSI 转义码）

---

## 测试方式

创建一个测试目录结构：

```bash
mkdir -p test-dir/src/utils test-dir/tests
touch test-dir/README.md test-dir/package.json
touch test-dir/src/index.js test-dir/src/utils/file.js test-dir/src/utils/string.js
touch test-dir/tests/index.test.js
```

运行：

```bash
node src/index.js test-dir
```
