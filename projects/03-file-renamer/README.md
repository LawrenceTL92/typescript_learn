# 项目 3：批量文件重命名器

> 练习目标：async/await、文件系统操作、正则表达式、命令行参数解析

---

## 项目目标

实现一个批量文件重命名工具，能够扫描指定目录中的文件，按照用户定义的规则进行重命名。

支持预览模式（dry-run），在真正执行重命名之前先展示改动。

通过这个项目你将练习：
- `async/await` 异步文件操作
- `fs/promises` 的 `readdir`、`rename`、`stat`
- 正则表达式
- 命令行参数解析
- 预览/确认模式的设计

---

## 功能需求

### 重命名模式

1. **添加前缀** — `--prefix "2024-"`
   - `report.txt` → `2024-report.txt`

2. **添加后缀** — `--suffix "-backup"`（在扩展名之前）
   - `report.txt` → `report-backup.txt`

3. **正则替换** — `--find "pattern" --replace "replacement"`
   - `--find "IMG_(\d+)" --replace "photo-$1"`
   - `IMG_001.jpg` → `photo-001.jpg`

4. **大小写转换** — `--case lower|upper|camel|kebab`
   - `MyDocument.txt` → `my-document.txt`（kebab）
   - `my document.txt` → `myDocument.txt`（camel）

### 通用选项

- `--dir <path>` — 指定目标目录（默认当前目录）
- `--dry-run` — 预览模式，只显示将要执行的重命名，不实际执行
- `--ext <ext>` — 只处理指定扩展名的文件（如 `--ext .txt`）
- `--recursive` — 递归处理子目录

---

## 使用示例

### 预览模式

```bash
node src/index.js --dir ./photos --find "IMG_(\d+)" --replace "photo-$1" --dry-run
```

输出：
```
[预览模式] 以下文件将被重命名:

  IMG_001.jpg → photo-001.jpg
  IMG_002.jpg → photo-002.jpg
  IMG_003.jpg → photo-003.jpg

共 3 个文件将被重命名
使用不带 --dry-run 的命令来执行重命名
```

### 添加前缀

```bash
node src/index.js --dir ./docs --prefix "2024-01-" --ext .md
```

输出：
```
已重命名: readme.md → 2024-01-readme.md
已重命名: notes.md → 2024-01-notes.md

完成! 共重命名 2 个文件
```

### 添加后缀

```bash
node src/index.js --dir ./configs --suffix "-backup" --dry-run
```

输出：
```
[预览模式] 以下文件将被重命名:

  app.json → app-backup.json
  db.json → db-backup.json

共 2 个文件将被重命名
```

---

## 实现步骤提示

### 第 1 步：解析命令行参数
- 遍历 `process.argv`，识别各种 `--option value` 对
- 将解析结果组织成一个配置对象
- 思考：至少需要哪些字段？`dir`, `prefix`, `suffix`, `find`, `replace`, `case`, `ext`, `dryRun`, `recursive`

### 第 2 步：扫描目录获取文件列表
- 使用 `readdir` 获取目录内容
- 使用 `stat` 或 `readdir({ withFileTypes: true })` 判断文件类型
- 如果指定了 `--ext`，过滤文件
- 如果指定了 `--recursive`，递归扫描子目录

### 第 3 步：计算新文件名
- 设计一个 `computeNewName(originalName, options)` 函数
- 根据不同的模式生成新名称：
  - 前缀：直接在名称前面加
  - 后缀：在扩展名前面加（用 `path.parse` 分离名称和扩展名）
  - 正则替换：`name.replace(new RegExp(find), replace)`
  - 大小写：实现各种转换函数

### 第 4 步：执行或预览
- 如果是 `--dry-run` → 只打印将要做的改动
- 否则 → 使用 `fs/promises` 的 `rename` 实际重命名
- 注意：重命名前检查目标文件是否已存在（避免覆盖）

### 第 5 步：输出统计
- 打印成功重命名的数量
- 打印跳过的文件（名称未变、目标已存在等）

---

## 扩展挑战（可选）

1. **撤销功能** — 重命名时保存操作日志到 `.rename-log.json`，支持 `--undo` 回滚
2. **交互确认** — 每个文件重命名前询问是否执行（`readline`）
3. **序号重命名** — `--sequence "photo-{N}"` 将文件按序号重命名（photo-001, photo-002...）
4. **排除模式** — `--exclude "*.bak"` 排除匹配的文件
5. **并发控制** — 大量文件时限制并发重命名数量

---

## 测试方式

创建测试目录和文件：

```bash
mkdir -p test-rename/photos test-rename/docs

# 创建测试图片文件
touch test-rename/photos/IMG_001.jpg
touch test-rename/photos/IMG_002.jpg
touch test-rename/photos/IMG_003.jpg
touch test-rename/photos/screenshot.png

# 创建测试文档
touch test-rename/docs/readme.md
touch test-rename/docs/notes.md
touch test-rename/docs/MyDocument.txt

# 测试预览模式
node src/index.js --dir test-rename/photos --find "IMG_(\d+)" --replace "photo-$1" --dry-run

# 测试添加前缀
node src/index.js --dir test-rename/docs --prefix "2024-" --ext .md --dry-run

# 测试大小写转换
node src/index.js --dir test-rename/docs --case kebab --dry-run
```
