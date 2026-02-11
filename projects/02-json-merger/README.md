# 项目 2：JSON 配置合并工具

> 练习目标：对象操作、解构赋值、展开运算符、递归、文件读写

---

## 项目目标

实现一个 JSON 配置文件合并工具，能够读取多个 JSON 配置文件并将它们深度合并为一个配置。

这在实际开发中非常常见，例如：
- 合并默认配置 + 环境配置 + 用户配置
- 合并多个 `tsconfig.json` 的 `extends`
- 微服务配置的层级覆盖

通过这个项目你将练习：
- 对象的深度遍历和合并
- 解构赋值和展开运算符的实际应用
- 递归处理嵌套结构
- JSON 文件的读写
- 命令行参数解析

---

## 功能需求

### 基本功能
1. 接收多个 JSON 文件路径作为命令行参数
2. 按顺序读取并深度合并所有文件
3. 后面的文件覆盖前面的同名属性
4. 支持嵌套对象的深度合并（不是浅层覆盖）
5. 输出合并后的 JSON 到标准输出（格式化）

### 合并规则
- **基本类型**：后面的值覆盖前面的
- **对象**：递归深度合并
- **数组**：支持多种策略（通过 `--array-strategy` 参数控制）
  - `replace`（默认）：后面的数组直接替换前面的
  - `concat`：拼接两个数组
  - `unique`：拼接后去重

---

## 使用示例

### 输入文件

**default.json**（默认配置）：
```json
{
  "server": {
    "host": "localhost",
    "port": 3000,
    "cors": {
      "enabled": false,
      "origins": ["http://localhost:3000"]
    }
  },
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "myapp_dev"
  },
  "logging": {
    "level": "debug",
    "format": "text"
  }
}
```

**production.json**（生产配置）：
```json
{
  "server": {
    "host": "0.0.0.0",
    "cors": {
      "enabled": true,
      "origins": ["https://myapp.com", "https://admin.myapp.com"]
    }
  },
  "database": {
    "host": "db.production.internal",
    "name": "myapp_prod"
  },
  "logging": {
    "level": "warn",
    "format": "json"
  }
}
```

### 运行命令

```bash
node src/index.js default.json production.json
```

### 期望输出

```json
{
  "server": {
    "host": "0.0.0.0",
    "port": 3000,
    "cors": {
      "enabled": true,
      "origins": ["https://myapp.com", "https://admin.myapp.com"]
    }
  },
  "database": {
    "host": "db.production.internal",
    "port": 5432,
    "name": "myapp_prod"
  },
  "logging": {
    "level": "warn",
    "format": "json"
  }
}
```

注意：`server.port` 保留了 default.json 的值（production.json 中没有该字段），而 `server.host` 被覆盖。

### 数组合并策略示例

```bash
# 替换策略（默认）：production 的 origins 替换 default 的
node src/index.js default.json production.json

# 拼接策略：两个 origins 数组拼接
node src/index.js default.json production.json --array-strategy concat

# 去重策略：拼接后去除重复项
node src/index.js default.json production.json --array-strategy unique
```

---

## 实现步骤提示

### 第 1 步：解析命令行参数
- 从 `process.argv` 中分离出文件路径和选项
- 识别 `--array-strategy` 参数
- 提示：可以简单地遍历 argv，遇到 `--` 开头的视为选项

### 第 2 步：读取 JSON 文件
- 用 `fs/promises` 的 `readFile` 读取文件内容
- 用 `JSON.parse` 解析为对象
- 注意错误处理：文件不存在、JSON 格式错误

### 第 3 步：实现深度合并函数
- 这是核心部分，需要一个递归函数 `deepMerge(target, source, options)`
- 逐个处理 source 的每个 key：
  - 两边都是对象？→ 递归合并
  - 两边都是数组？→ 根据策略处理
  - 其他情况？→ source 覆盖 target
- 提示：先判断值是否为"纯对象"（不是 null、不是数组）

### 第 4 步：按顺序合并所有文件
- 依次读取文件，用 reduce 或循环将它们合并
- `result = merge(merge(file1, file2), file3)`

### 第 5 步：输出结果
- `JSON.stringify(result, null, 2)` 格式化输出

---

## 扩展挑战（可选）

1. **输出到文件** — 支持 `--output merged.json` 参数
2. **支持 YAML** — 检测文件后缀，支持 `.yaml` / `.yml` 文件（安装 `yaml` 包）
3. **支持注释** — 使用 `JSON5` 或 `JSONC` 格式支持注释
4. **环境变量替换** — 支持 `${ENV_VAR}` 语法，在合并后替换为环境变量值
5. **差异显示** — 显示合并过程中哪些字段被覆盖了
6. **配置验证** — 支持 `--schema schema.json` 参数验证合并后的配置

---

## 测试方式

创建测试文件：

```bash
mkdir -p test-configs

# 创建默认配置
cat > test-configs/default.json << 'EOF'
{
  "server": { "host": "localhost", "port": 3000 },
  "features": ["auth", "logging"],
  "database": { "host": "localhost", "port": 5432 }
}
EOF

# 创建生产配置
cat > test-configs/prod.json << 'EOF'
{
  "server": { "host": "0.0.0.0" },
  "features": ["auth", "logging", "cache"],
  "database": { "host": "db.prod.internal" }
}
EOF

# 运行
node src/index.js test-configs/default.json test-configs/prod.json
node src/index.js test-configs/default.json test-configs/prod.json --array-strategy concat
```
