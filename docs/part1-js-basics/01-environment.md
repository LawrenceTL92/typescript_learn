# 运行环境与工具链

> 面向 Java 工程师的 JavaScript 运行环境入门

---

## 1. Node.js 简介

### Java 的运行方式 vs JavaScript 的运行方式

作为 Java 工程师，你已经熟悉了这条路径：

```
Java 源码 (.java) → javac 编译 → 字节码 (.class) → JVM 执行
```

JavaScript 的运行路径更为直接：

```
JavaScript 源码 (.js) → V8 引擎直接解释/JIT编译执行
```

### V8 引擎 vs JVM

| 特性 | JVM | V8 (Node.js) |
|------|-----|-------------|
| 语言 | Java/Kotlin/Scala 等 | JavaScript |
| 类型系统 | 静态类型，编译时检查 | 动态类型，运行时确定 |
| 编译方式 | AOT 编译为字节码 + JIT 优化 | 即时编译 (JIT) |
| 内存管理 | 分代 GC，可精细调优 | V8 GC，自动管理 |
| 线程模型 | 多线程 | 单线程 + 事件循环 |

### Node.js 是什么

Node.js **不是**一门语言，它是一个 **JavaScript 运行时环境** (Runtime)。就像 JVM 让 Java 可以运行在操作系统上一样，Node.js 让 JavaScript 可以脱离浏览器、在服务器端运行。

```
┌─────────────────────────────┐
│         你的 JS 代码          │
├─────────────────────────────┤
│          Node.js API         │
│    (fs, http, path, ...)     │
├─────────────────────────────┤
│  V8 引擎  │  libuv (异步 I/O) │
├─────────────────────────────┤
│         操作系统 (OS)         │
└─────────────────────────────┘
```

**Java 工程师的理解方式：** Node.js ≈ JVM + 标准库 (java.io, java.net 等)

---

## 2. 安装 Node.js

### 推荐方式：nvm (Node Version Manager)

就像 Java 工程师用 `sdkman` 或 `jenv` 管理多个 JDK 版本一样，JavaScript 世界用 **nvm** 管理多个 Node.js 版本。

**安装 nvm（macOS / Linux）：**

```bash
# 安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash

# 重启终端后验证
nvm --version
```

**使用 nvm：**

```bash
# 安装最新 LTS 版本（推荐）
nvm install --lts

# 安装指定版本
nvm install 22

# 查看已安装的版本
nvm ls

# 切换版本
nvm use 22

# 设置默认版本
nvm alias default 22

# 验证安装
node --version    # 例如 v22.x.x
npm --version     # 例如 10.x.x
```

**类比 Java：**

| 操作 | Java (sdkman) | Node.js (nvm) |
|------|--------------|--------------|
| 安装版本 | `sdk install java 21-oracle` | `nvm install 22` |
| 切换版本 | `sdk use java 21-oracle` | `nvm use 22` |
| 查看版本 | `sdk list java` | `nvm ls` |
| 当前版本 | `java -version` | `node --version` |

### 验证安装

创建一个文件 `hello.js`：

```javascript
// hello.js
console.log('Hello from Node.js!');
console.log('Node 版本:', process.version);
console.log('运行平台:', process.platform);
```

运行：

```bash
node hello.js
# 输出:
# Hello from Node.js!
# Node 版本: v22.x.x
# 运行平台: darwin (macOS) / linux
```

**类比 Java：**

```java
// Hello.java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
        System.out.println("Java 版本: " + System.getProperty("java.version"));
        System.out.println("运行平台: " + System.getProperty("os.name"));
    }
}
// 需要先 javac Hello.java 编译，再 java Hello 运行
// Node.js 不需要编译步骤，直接 node hello.js 运行
```

---

## 3. npm / pnpm 包管理器

### npm 是什么

**npm** (Node Package Manager) 是 Node.js 的默认包管理器，随 Node.js 自动安装。

**类比：** npm 之于 JavaScript，就像 Maven/Gradle 之于 Java。

| 功能 | Maven / Gradle | npm / pnpm |
|------|---------------|-----------|
| 依赖声明文件 | `pom.xml` / `build.gradle` | `package.json` |
| 锁定文件 | 无 / `gradle.lock` | `package-lock.json` / `pnpm-lock.yaml` |
| 依赖存储位置 | `~/.m2/repository` (本地仓库) | `node_modules/` (项目目录内) |
| 远程仓库 | Maven Central | npmjs.com |
| 安装依赖 | `mvn install` | `npm install` |
| 运行脚本 | `mvn exec:java` | `npm run <script>` |
| 发布包 | `mvn deploy` | `npm publish` |

### 基本命令

```bash
# 初始化项目（类似 mvn archetype:generate）
npm init -y

# 安装依赖（类似在 pom.xml 中添加 <dependency>）
npm install lodash          # 生产依赖
npm install jest --save-dev # 开发依赖（类似 Maven 的 <scope>test</scope>）

# 全局安装（类似全局安装命令行工具）
npm install -g typescript

# 查看已安装的包
npm ls

# 运行脚本
npm run build
npm test        # npm test 是 npm run test 的简写
npm start       # npm start 是 npm run start 的简写
```

### 推荐使用 pnpm

**pnpm** 是 npm 的高性能替代品，主要优势：

1. **更快** - 全局缓存，硬链接复用，不重复下载
2. **更省空间** - 所有项目共享同一份依赖
3. **更严格** - 只能访问声明过的依赖（避免幽灵依赖）

```bash
# 安装 pnpm
npm install -g pnpm

# pnpm 命令与 npm 几乎相同
pnpm init
pnpm install lodash
pnpm add lodash           # pnpm 推荐用 add 代替 install
pnpm add jest --save-dev  # 开发依赖
pnpm run build
```

**类比 Gradle：** 如果说 npm 像 Maven（功能完善但有些慢），那 pnpm 就像 Gradle（更快、更现代）。

---

## 4. package.json 详解

### Java 工程师的 pom.xml vs package.json

`package.json` 是 Node.js 项目的核心配置文件，相当于 Java 项目的 `pom.xml`。

**一个完整的 package.json 示例：**

```json
{
  "name": "my-first-project",
  "version": "1.0.0",
  "description": "我的第一个 Node.js 项目",
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "dev": "node --watch src/index.js",
    "test": "node --test"
  },
  "dependencies": {
    "lodash-es": "^4.17.21"
  },
  "devDependencies": {
    "prettier": "^3.2.0"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}
```

**逐字段对比 pom.xml：**

```xml
<!-- pom.xml 等价物 -->
<project>
  <!-- name + version -->
  <groupId>com.example</groupId>
  <artifactId>my-first-project</artifactId>    <!-- "name" -->
  <version>1.0.0</version>                      <!-- "version" -->
  <description>我的第一个项目</description>       <!-- "description" -->

  <!-- main → 没有直接对应，类似 mainClass 配置 -->
  <!-- scripts → 类似 Maven 插件或 Gradle task -->

  <dependencies>
    <!-- dependencies -->
    <dependency>
      <groupId>org.lodash</groupId>
      <artifactId>lodash</artifactId>
      <version>4.17.21</version>
    </dependency>

    <!-- devDependencies → scope test/provided -->
    <dependency>
      <groupId>com.prettier</groupId>
      <artifactId>prettier</artifactId>
      <version>3.2.0</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
```

### 关键字段解析

**`"type": "module"`** - 这一行非常重要！

```json
{
  "type": "module"    // 使用 ESM 模块系统（import/export）
  // 不写或写 "type": "commonjs" → 使用 CJS 模块系统（require/module.exports）
}
```

> 新项目统一使用 `"type": "module"`，这是现代 JavaScript 的标准。

**`"scripts"` - 自定义命令**

```json
{
  "scripts": {
    "start": "node src/index.js",
    "dev": "node --watch src/index.js",
    "build": "tsc",
    "test": "node --test",
    "lint": "eslint src/"
  }
}
```

```bash
# 运行脚本
npm run start     # 或简写 npm start
npm run dev
npm run build
npm test          # test 和 start 可以省略 run
```

**类比 Gradle task：**

```groovy
// build.gradle 等价物
tasks.register('dev') {
    doLast {
        exec { commandLine 'java', '-jar', 'app.jar' }
    }
}
// 运行: gradle dev
```

### 版本号语义

```json
{
  "dependencies": {
    "lodash-es": "^4.17.21",   // ^ 允许更新次版本和补丁: 4.x.x
    "chalk": "~5.3.0",         // ~ 只允许更新补丁: 5.3.x
    "express": "4.18.2"        // 精确版本，不自动更新
  }
}
```

版本格式遵循 [SemVer](https://semver.org/)：`主版本.次版本.补丁版本`

- `^4.17.21` → 兼容 `4.x.x`（类似 Maven 的 `[4.0.0, 5.0.0)`）
- `~5.3.0` → 兼容 `5.3.x`（类似 Maven 的 `[5.3.0, 5.4.0)`）

### node_modules 目录

```bash
# 安装依赖后会生成 node_modules 目录
npm install

# 目录结构
my-project/
├── node_modules/       # 所有依赖的源码（类似 .m2/repository）
│   ├── lodash-es/
│   └── chalk/
├── package.json        # 依赖声明
└── package-lock.json   # 精确版本锁定（类似 gradle.lock）
```

> **重要：** `node_modules/` 永远不要提交到 Git！在 `.gitignore` 中添加它。
> 这类似于 Java 项目中不提交 `target/` 目录。

---

## 5. 模块系统 ESM（import / export）

### Java 的 import vs JavaScript 的 import

Java 和 JavaScript 都使用 `import` 关键字，但机制完全不同。

**Java 的 import：**

```java
// Java: import 只是告诉编译器类的全限定名，不涉及模块加载
import java.util.List;
import java.util.Map;
import com.example.service.UserService;

public class App {
    // Java 通过 classpath 查找类
    List<String> names = new ArrayList<>();
}
```

**JavaScript 的 import：**

```javascript
// JavaScript ESM: import 实际加载并执行模块文件
import { readFile } from 'node:fs/promises';    // Node.js 内置模块
import lodash from 'lodash-es';                  // node_modules 中的第三方包
import { add, multiply } from './math.js';       // 本地文件（必须加 .js 后缀）
```

### ESM 的导出方式

**命名导出 (Named Export)** - 一个文件可以导出多个：

```javascript
// math.js - 命名导出
export const PI = 3.14159;

export function add(a, b) {
  return a + b;
}

export function multiply(a, b) {
  return a * b;
}
```

```javascript
// 导入命名导出 - 用花括号 {}
import { add, multiply } from './math.js';
import { add, multiply, PI } from './math.js';

// 重命名导入（类似 Java 中没有的特性）
import { add as sum } from './math.js';

// 导入全部
import * as MathUtils from './math.js';
console.log(MathUtils.add(1, 2));    // 3
console.log(MathUtils.PI);           // 3.14159
```

**类比 Java：**

```java
// Java: 一个文件只能有一个 public class
// math/MathUtils.java
package math;

public class MathUtils {
    public static final double PI = 3.14159;

    public static int add(int a, int b) { return a + b; }
    public static int multiply(int a, int b) { return a * b; }
}

// 使用
import math.MathUtils;
MathUtils.add(1, 2);
```

**默认导出 (Default Export)** - 一个文件一个主要导出：

```javascript
// logger.js - 默认导出
export default function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}
```

```javascript
// 导入默认导出 - 不用花括号，名字可以随意取
import log from './logger.js';
import myLogger from './logger.js';  // 名字随便取，都是同一个函数

log('hello');
```

**类比 Java：** 默认导出类似于 Java 中"一个文件一个 public class"的约定。

**混合使用：**

```javascript
// http-client.js
// 默认导出 + 命名导出可以共存
export default class HttpClient {
  get(url) { /* ... */ }
  post(url, data) { /* ... */ }
}

export const DEFAULT_TIMEOUT = 5000;
export function createClient(options) {
  return new HttpClient(options);
}
```

```javascript
// 同时导入默认导出和命名导出
import HttpClient, { DEFAULT_TIMEOUT, createClient } from './http-client.js';
```

### 完整示例：模块化项目

```
my-project/
├── package.json
└── src/
    ├── index.js       # 入口文件
    ├── config.js       # 配置模块
    └── utils/
        ├── string.js   # 字符串工具
        └── file.js     # 文件工具
```

**src/config.js：**

```javascript
// 导出配置对象
export const config = {
  appName: 'MyApp',
  version: '1.0.0',
  debug: process.env.NODE_ENV !== 'production',
};

// 导出配置获取函数
export function getConfig(key) {
  return config[key];
}
```

**src/utils/string.js：**

```javascript
/**
 * 将字符串首字母大写
 * 类比 Java: StringUtils.capitalize()
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * 将驼峰命名转为短横线命名
 * 例如: helloWorld → hello-world
 */
export function camelToKebab(str) {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}
```

**src/utils/file.js：**

```javascript
import { readFile, writeFile } from 'node:fs/promises';

/**
 * 读取 JSON 文件
 * 类比 Java: ObjectMapper.readValue(file, Map.class)
 */
export async function readJson(filePath) {
  const content = await readFile(filePath, 'utf-8');
  return JSON.parse(content);
}

/**
 * 写入 JSON 文件（格式化输出）
 */
export async function writeJson(filePath, data) {
  const content = JSON.stringify(data, null, 2);
  await writeFile(filePath, content, 'utf-8');
}
```

**src/index.js：**

```javascript
// 从各模块导入所需内容
import { config, getConfig } from './config.js';
import { capitalize, camelToKebab } from './utils/string.js';
import { readJson } from './utils/file.js';

console.log('应用名称:', config.appName);
console.log('调试模式:', getConfig('debug'));
console.log(capitalize('hello'));        // "Hello"
console.log(camelToKebab('helloWorld')); // "hello-world"

// 读取 package.json 作为演示
const pkg = await readJson('./package.json');
console.log('项目版本:', pkg.version);
```

**package.json：**

```json
{
  "name": "my-project",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/index.js"
  }
}
```

### 常见的导入来源

```javascript
// 1. Node.js 内置模块 - 加 node: 前缀（推荐）
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 2. 第三方包 - 从 node_modules 加载
import chalk from 'chalk';
import { z } from 'zod';

// 3. 本地文件 - 相对路径，必须加 .js 后缀
import { add } from './math.js';
import { config } from '../config.js';
```

**Java 工程师注意事项：**

1. 本地文件导入 **必须写 `.js` 后缀**（Java 的 import 不写文件后缀）
2. 使用 **相对路径** `./` 或 `../`（Java 用包名 `com.example.service`）
3. Node.js 内置模块建议加 `node:` 前缀以示区分

---

## 总结对照表

| 概念 | Java | JavaScript (Node.js) |
|------|------|---------------------|
| 运行时 | JVM | Node.js (V8) |
| 版本管理 | sdkman / jenv | nvm |
| 包管理器 | Maven / Gradle | npm / pnpm |
| 项目配置 | pom.xml / build.gradle | package.json |
| 依赖目录 | ~/.m2/repository | node_modules/ |
| 版本锁定 | gradle.lock | package-lock.json |
| 模块导入 | `import java.util.List` | `import { x } from './module.js'` |
| 运行命令 | `javac + java` 或 `gradle run` | `node file.js` 或 `npm start` |
| REPL | `jshell` | `node`（直接输入 node 回车） |

---

## 动手练习

1. 用 nvm 安装 Node.js 22 LTS
2. 创建一个新目录，运行 `npm init -y` 初始化项目
3. 在 `package.json` 中添加 `"type": "module"`
4. 创建 `src/greet.js` 导出一个 `greet(name)` 函数
5. 创建 `src/index.js` 导入并调用 `greet` 函数
6. 用 `node src/index.js` 运行
