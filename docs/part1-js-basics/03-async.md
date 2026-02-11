# 异步编程模型

> 从 Java 多线程到 JavaScript 单线程异步：思维方式的转变

---

## 1. 为什么 JavaScript 是单线程

### Java 的并发模型

```java
// Java：多线程并发
// 每个请求可以分配一个线程
ExecutorService pool = Executors.newFixedThreadPool(10);

pool.submit(() -> {
    // 线程 1：读文件（阻塞等待 I/O）
    String content = Files.readString(Path.of("data.txt"));
    System.out.println(content);
});

pool.submit(() -> {
    // 线程 2：HTTP 请求（阻塞等待网络）
    HttpResponse<String> resp = httpClient.send(request, BodyHandlers.ofString());
    System.out.println(resp.body());
});

// 两个线程并行执行，互不阻塞
```

### JavaScript 的并发模型

```javascript
// JavaScript：单线程 + 异步非阻塞
// 只有一个线程，但通过异步 I/O 实现并发

import { readFile } from 'node:fs/promises';

// 发起文件读取（不阻塞，立即返回）
const filePromise = readFile('data.txt', 'utf-8');

// 发起 HTTP 请求（不阻塞，立即返回）
const fetchPromise = fetch('https://api.example.com/data');

// 两个操作同时进行，等待结果
const [fileContent, response] = await Promise.all([filePromise, fetchPromise]);
console.log(fileContent);
console.log(await response.json());
```

### 关键区别

```
Java 模型（多线程阻塞 I/O）：

  线程1: ──────读文件[████████阻塞等待████████]处理──→
  线程2: ──────HTTP请求[████████████阻塞等待████████████]处理──→
  线程3: ──────空闲──→
  ...
  线程N: ──────空闲──→

  优点：编程模型简单（同步代码）
  缺点：线程多→内存开销大、上下文切换成本高

JavaScript 模型（单线程非阻塞 I/O）：

  主线程: ──发起读文件──发起HTTP──处理其他事──文件回调──HTTP回调──→
  I/O层:     [读文件操作在底层进行]
             [HTTP操作在底层进行]

  优点：一个线程处理大量并发连接、资源利用率高
  缺点：不能有 CPU 密集计算（会阻塞唯一的线程）
```

---

## 2. 事件循环原理

事件循环（Event Loop）是 JavaScript 异步的核心机制。理解它，就理解了 JavaScript 的运行方式。

### 事件循环流程图

```
   ┌───────────────────────────────────────────┐
   │             调用栈 (Call Stack)              │
   │  ┌───────────────────────────────────────┐ │
   │  │ 正在执行的函数                          │ │
   │  │ (一次只能执行一个)                       │ │
   │  └───────────────────────────────────────┘ │
   └─────────────────┬─────────────────────────┘
                     │
          调用栈为空？│检查队列
                     │
   ┌─────────────────▼─────────────────────────┐
   │           事件循环 (Event Loop)              │
   │                                             │
   │  1. 先检查 微任务队列 (Microtask Queue)       │
   │     - Promise.then / catch / finally        │
   │     - queueMicrotask()                      │
   │                                             │
   │  2. 再检查 宏任务队列 (Macrotask Queue)       │
   │     - setTimeout / setInterval              │
   │     - I/O 回调（文件读取、网络响应等）         │
   │     - setImmediate (Node.js)                │
   └───────────────────────────────────────────┘
                     ▲
                     │ 异步操作完成后，回调被放入队列
   ┌─────────────────┴─────────────────────────┐
   │          底层异步操作 (libuv)                │
   │  - 文件 I/O                                 │
   │  - 网络请求                                  │
   │  - 定时器                                    │
   │  - DNS 查询                                  │
   └───────────────────────────────────────────┘
```

### 用代码理解事件循环

```javascript
console.log('1. 同步代码开始');

setTimeout(() => {
  console.log('2. setTimeout 回调（宏任务）');
}, 0);

Promise.resolve().then(() => {
  console.log('3. Promise.then 回调（微任务）');
});

console.log('4. 同步代码结束');

// 输出顺序：
// 1. 同步代码开始
// 4. 同步代码结束
// 3. Promise.then 回调（微任务）   ← 微任务先于宏任务
// 2. setTimeout 回调（宏任务）
```

**执行过程分析：**

```
第 1 步：执行同步代码
  调用栈: console.log('1. 同步代码开始')  → 输出 "1"
  调用栈: setTimeout(callback, 0)       → 注册定时器，callback 放入宏任务队列
  调用栈: Promise.resolve().then(cb)     → callback 放入微任务队列
  调用栈: console.log('4. 同步代码结束')  → 输出 "4"

第 2 步：同步代码执行完毕，调用栈为空，事件循环启动

第 3 步：先处理微任务队列
  调用栈: Promise.then 的回调           → 输出 "3"

第 4 步：微任务队列清空，处理宏任务队列
  调用栈: setTimeout 的回调              → 输出 "2"
```

### 更复杂的例子

```javascript
console.log('start');

setTimeout(() => console.log('timeout 1'), 0);

Promise.resolve()
  .then(() => {
    console.log('promise 1');
    // 微任务中创建新的微任务 → 会在当前微任务批次中继续执行
    Promise.resolve().then(() => console.log('promise 2'));
  })
  .then(() => console.log('promise 3'));

setTimeout(() => console.log('timeout 2'), 0);

console.log('end');

// 输出顺序：
// start
// end
// promise 1
// promise 2
// promise 3
// timeout 1
// timeout 2
```

**对比 Java：** Java 中不存在事件循环的概念。Java 用线程来处理并发——每个线程独立执行，通过锁、信号量等机制协调。JavaScript 的事件循环更像 Java 的 `SingleThreadExecutor` + `CompletionService` 的组合。

---

## 3. 回调函数（历史与问题）

### 什么是回调

回调（Callback）是 JavaScript 最早的异步处理方式：将一个函数作为参数传入，异步操作完成后调用它。

```javascript
import { readFile } from 'node:fs';

// 回调风格（旧的 Node.js API）
// 回调函数的第一个参数是 error，第二个是结果 — 这是 Node.js 的约定
readFile('data.txt', 'utf-8', (error, data) => {
  if (error) {
    console.error('读取失败:', error.message);
    return;
  }
  console.log('文件内容:', data);
});

console.log('这行先执行（readFile 是异步的）');
```

**类比 Java：**

```java
// Java 的回调风格（较少见，通常用 Future/CompletableFuture）
interface Callback<T> {
    void onSuccess(T result);
    void onError(Exception e);
}

void readFileAsync(String path, Callback<String> callback) {
    new Thread(() -> {
        try {
            String content = Files.readString(Path.of(path));
            callback.onSuccess(content);
        } catch (Exception e) {
            callback.onError(e);
        }
    }).start();
}

// 使用
readFileAsync("data.txt", new Callback<>() {
    public void onSuccess(String content) { System.out.println(content); }
    public void onError(Exception e) { e.printStackTrace(); }
});
```

### 回调地狱（Callback Hell）

当多个异步操作需要串联时，回调嵌套会变得不可读：

```javascript
import { readFile, writeFile, mkdir } from 'node:fs';

// 回调地狱 — 读取文件 → 处理 → 创建目录 → 写入文件
readFile('input.txt', 'utf-8', (err, data) => {
  if (err) {
    console.error(err);
    return;
  }
  const processed = data.toUpperCase();

  mkdir('output', { recursive: true }, (err) => {
    if (err) {
      console.error(err);
      return;
    }

    writeFile('output/result.txt', processed, (err) => {
      if (err) {
        console.error(err);
        return;
      }

      readFile('output/result.txt', 'utf-8', (err, result) => {
        if (err) {
          console.error(err);
          return;
        }
        console.log('最终结果:', result);
      });
    });
  });
});

// 代码不断向右缩进，形成"金字塔"
// 错误处理重复、可读性差、难以维护
```

> 这就是为什么 JavaScript 社区后来发明了 Promise 和 async/await。

---

## 4. Promise 详解

### 什么是 Promise

Promise 是一个代表"将来某个时刻会产生结果"的对象。它有三种状态：

```
                ┌──── 成功 (fulfilled) ──→ 携带结果值 (value)
                │
  待定 (pending) ─┤
                │
                └──── 失败 (rejected) ──→ 携带错误 (reason)
```

### 创建 Promise

```javascript
// 创建一个 Promise
const myPromise = new Promise((resolve, reject) => {
  // 异步操作...
  const success = true;

  if (success) {
    resolve('操作成功！');    // 将 Promise 状态变为 fulfilled
  } else {
    reject(new Error('操作失败'));  // 将 Promise 状态变为 rejected
  }
});

// 使用 Promise
myPromise
  .then((result) => console.log(result))     // "操作成功！"
  .catch((error) => console.error(error));
```

**类比 Java CompletableFuture：**

```java
// Java CompletableFuture — 和 Promise 概念非常相似
CompletableFuture<String> future = new CompletableFuture<>();

// 在另一个线程中完成
executor.submit(() -> {
    if (success) {
        future.complete("操作成功！");        // 类似 resolve
    } else {
        future.completeExceptionally(new Exception("操作失败")); // 类似 reject
    }
});

// 使用
future
    .thenAccept(result -> System.out.println(result))   // 类似 .then()
    .exceptionally(error -> { error.printStackTrace(); return null; }); // 类似 .catch()
```

### Promise 链式调用

```javascript
// 用 Promise 改写"回调地狱"
import { readFile, writeFile, mkdir } from 'node:fs/promises';

readFile('input.txt', 'utf-8')
  .then((data) => {
    const processed = data.toUpperCase();
    return mkdir('output', { recursive: true }).then(() => processed);
  })
  .then((processed) => {
    return writeFile('output/result.txt', processed);
  })
  .then(() => {
    return readFile('output/result.txt', 'utf-8');
  })
  .then((result) => {
    console.log('最终结果:', result);
  })
  .catch((error) => {
    // 任何一步出错都会到这里 — 集中错误处理
    console.error('出错了:', error.message);
  });
```

**Java 等价代码：**

```java
CompletableFuture.supplyAsync(() -> readFile("input.txt"))
    .thenApply(data -> data.toUpperCase())
    .thenCompose(processed -> {
        createDirectory("output");
        return CompletableFuture.supplyAsync(() -> {
            writeFile("output/result.txt", processed);
            return readFile("output/result.txt");
        });
    })
    .thenAccept(result -> System.out.println("最终结果: " + result))
    .exceptionally(error -> { error.printStackTrace(); return null; });
```

### 常用的 Promise 创建方式

```javascript
// 快速创建已完成/已拒绝的 Promise
const resolved = Promise.resolve(42);
const rejected = Promise.reject(new Error('失败'));

// 模拟异步操作（延迟函数）
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 使用
await delay(1000);  // 等待 1 秒
console.log('1 秒后执行');

// 将回调风格的 API 包装为 Promise（Node.js 提供 util.promisify）
import { promisify } from 'node:util';
import { exec as execCallback } from 'node:child_process';

const exec = promisify(execCallback);
const { stdout } = await exec('ls -la');
console.log(stdout);
```

---

## 5. async / await 语法

### async/await 是 Promise 的语法糖

`async/await` 让异步代码看起来像同步代码，这对 Java 工程师来说是最舒服的写法。

```javascript
import { readFile, writeFile, mkdir } from 'node:fs/promises';

// async 函数 — 总是返回 Promise
async function processFile() {
  // await — 等待 Promise 完成，取出结果
  const data = await readFile('input.txt', 'utf-8');
  const processed = data.toUpperCase();

  await mkdir('output', { recursive: true });
  await writeFile('output/result.txt', processed);

  const result = await readFile('output/result.txt', 'utf-8');
  console.log('最终结果:', result);
}

// 调用 async 函数
await processFile();
```

**对比之前的三种写法：**

```javascript
// 1. 回调地狱 — 金字塔缩进，难以维护
readFile('input.txt', 'utf-8', (err, data) => {
  mkdir('output', { recursive: true }, (err) => {
    writeFile('output/result.txt', data.toUpperCase(), (err) => {
      readFile('output/result.txt', 'utf-8', (err, result) => {
        console.log(result);
      });
    });
  });
});

// 2. Promise 链 — 扁平化了，但 .then 链也有点繁琐
readFile('input.txt', 'utf-8')
  .then((data) => mkdir('output', { recursive: true }).then(() => data))
  .then((data) => writeFile('output/result.txt', data.toUpperCase()))
  .then(() => readFile('output/result.txt', 'utf-8'))
  .then((result) => console.log(result))
  .catch((err) => console.error(err));

// 3. async/await — 看起来就像同步代码！Java 工程师最容易理解
const data = await readFile('input.txt', 'utf-8');
await mkdir('output', { recursive: true });
await writeFile('output/result.txt', data.toUpperCase());
const result = await readFile('output/result.txt', 'utf-8');
console.log(result);
```

### 类比 Java

```java
// Java 同步写法（你最熟悉的）
public void processFile() throws IOException {
    String data = Files.readString(Path.of("input.txt"));
    String processed = data.toUpperCase();

    Files.createDirectories(Path.of("output"));
    Files.writeString(Path.of("output/result.txt"), processed);

    String result = Files.readString(Path.of("output/result.txt"));
    System.out.println("最终结果: " + result);
}

// JavaScript 的 async/await 和 Java 的同步代码结构几乎一模一样！
// 区别只是在前面加了 await 关键字
```

### async 函数的返回值

```javascript
// async 函数总是返回 Promise
async function getNumber() {
  return 42;  // 自动包装为 Promise.resolve(42)
}

// 等价于：
function getNumber() {
  return Promise.resolve(42);
}

// 使用
const num = await getNumber();  // 42
```

---

## 6. 并发控制

### Promise.all — 等待所有完成

```javascript
// 并发执行多个异步操作，等待全部完成
// 类比 Java: CompletableFuture.allOf()

async function fetchMultipleAPIs() {
  const urls = [
    'https://api.example.com/users',
    'https://api.example.com/posts',
    'https://api.example.com/comments',
  ];

  // 同时发起所有请求
  const promises = urls.map((url) => fetch(url).then((r) => r.json()));

  // 等待全部完成（并行执行，总耗时 = 最慢的那个）
  const [users, posts, comments] = await Promise.all(promises);

  console.log('用户数:', users.length);
  console.log('文章数:', posts.length);
  console.log('评论数:', comments.length);
}
```

**Java 等价代码：**

```java
// Java CompletableFuture.allOf
CompletableFuture<List<User>> usersFuture = fetchUsers();
CompletableFuture<List<Post>> postsFuture = fetchPosts();
CompletableFuture<List<Comment>> commentsFuture = fetchComments();

CompletableFuture.allOf(usersFuture, postsFuture, commentsFuture).join();

List<User> users = usersFuture.join();
List<Post> posts = postsFuture.join();
List<Comment> comments = commentsFuture.join();
```

**完整可运行示例：**

```javascript
// promise-all-demo.js
import { readFile, writeFile } from 'node:fs/promises';

// 模拟异步操作
function fetchData(name, delayMs) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ name, data: `${name} 的数据`, timestamp: Date.now() });
    }, delayMs);
  });
}

async function main() {
  console.time('总耗时');

  // 串行执行（慢）— 3 秒
  // const a = await fetchData('A', 1000);
  // const b = await fetchData('B', 1000);
  // const c = await fetchData('C', 1000);

  // 并行执行（快）— 1 秒（取决于最慢的）
  const [a, b, c] = await Promise.all([
    fetchData('A', 1000),
    fetchData('B', 800),
    fetchData('C', 600),
  ]);

  console.log(a, b, c);
  console.timeEnd('总耗时');  // 约 1000ms（而非 2400ms）
}

main();
```

**注意：** `Promise.all` 是"快速失败"的——任何一个 Promise 失败，整个 `Promise.all` 就失败。

```javascript
try {
  const results = await Promise.all([
    Promise.resolve('成功1'),
    Promise.reject(new Error('失败!')),  // 这个失败了
    Promise.resolve('成功3'),
  ]);
} catch (error) {
  console.error(error.message);  // "失败!"
  // 不会拿到 "成功1" 和 "成功3" 的结果
}
```

### Promise.allSettled — 等待全部完成（不论成败）

```javascript
// 不论成功失败，等待所有 Promise 都结束
// Java 没有直接对应的 API

const results = await Promise.allSettled([
  Promise.resolve('成功1'),
  Promise.reject(new Error('失败!')),
  Promise.resolve('成功3'),
]);

console.log(results);
// [
//   { status: 'fulfilled', value: '成功1' },
//   { status: 'rejected', reason: Error('失败!') },
//   { status: 'fulfilled', value: '成功3' },
// ]

// 分别处理成功和失败的结果
const successes = results
  .filter((r) => r.status === 'fulfilled')
  .map((r) => r.value);

const failures = results
  .filter((r) => r.status === 'rejected')
  .map((r) => r.reason);

console.log('成功:', successes);  // ['成功1', '成功3']
console.log('失败:', failures);   // [Error('失败!')]
```

**完整可运行示例：**

```javascript
// promise-allsettled-demo.js

// 模拟不稳定的 API 请求
function unreliableFetch(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() > 0.3) {
        resolve({ id, data: `数据-${id}` });
      } else {
        reject(new Error(`请求 ${id} 失败`));
      }
    }, Math.random() * 1000);
  });
}

async function main() {
  const ids = [1, 2, 3, 4, 5];
  const results = await Promise.allSettled(ids.map((id) => unreliableFetch(id)));

  // 统计结果
  const succeeded = [];
  const failed = [];

  for (const result of results) {
    if (result.status === 'fulfilled') {
      succeeded.push(result.value);
    } else {
      failed.push(result.reason.message);
    }
  }

  console.log(`成功 ${succeeded.length} 个:`, succeeded);
  console.log(`失败 ${failed.length} 个:`, failed);
}

main();
```

### Promise.race — 谁先完成用谁

```javascript
// 返回第一个完成（无论成功或失败）的 Promise 的结果
// 类比 Java: CompletableFuture.anyOf()

// 实际应用：请求超时控制
function fetchWithTimeout(url, timeoutMs) {
  const fetchPromise = fetch(url).then((r) => r.json());

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('请求超时')), timeoutMs);
  });

  return Promise.race([fetchPromise, timeoutPromise]);
}

// 使用
try {
  const data = await fetchWithTimeout('https://api.example.com/data', 3000);
  console.log('成功:', data);
} catch (error) {
  console.error(error.message);  // 如果超过 3 秒："请求超时"
}
```

**完整可运行示例：**

```javascript
// promise-race-demo.js

function simulateRequest(name, delayMs) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(`${name} 返回结果 (${delayMs}ms)`), delayMs);
  });
}

async function main() {
  // 同时请求多个镜像服务器，用最快的那个
  const result = await Promise.race([
    simulateRequest('服务器A', 300),
    simulateRequest('服务器B', 100),
    simulateRequest('服务器C', 200),
  ]);

  console.log('最快的:', result);  // "服务器B 返回结果 (100ms)"
}

main();
```

### 并发控制对比表

| 方法 | 行为 | 失败处理 | 类比 Java |
|------|------|---------|----------|
| `Promise.all` | 等待全部完成 | 任一失败则整体失败 | `CompletableFuture.allOf` |
| `Promise.allSettled` | 等待全部完成 | 不论成败都返回 | 无直接对应 |
| `Promise.race` | 返回最快的 | 最快的失败则失败 | `CompletableFuture.anyOf` |
| `Promise.any` | 返回最快成功的 | 全部失败才失败 | 无直接对应 |

---

## 7. 错误处理：try/catch 在异步中的使用

### 同步错误处理（Java 和 JS 一样）

```javascript
// 同步代码的 try/catch — 和 Java 完全一样
try {
  const data = JSON.parse('invalid json');
} catch (error) {
  console.error('解析失败:', error.message);
}
```

### async/await 中的错误处理

```javascript
// async/await + try/catch — 最推荐的方式
import { readFile } from 'node:fs/promises';

async function loadConfig(path) {
  try {
    const content = await readFile(path, 'utf-8');
    const config = JSON.parse(content);
    return config;
  } catch (error) {
    // 可以捕获 readFile 的错误（文件不存在等）
    // 也可以捕获 JSON.parse 的错误（格式不对等）
    if (error.code === 'ENOENT') {
      console.error(`配置文件不存在: ${path}`);
    } else if (error instanceof SyntaxError) {
      console.error(`配置文件 JSON 格式错误: ${error.message}`);
    } else {
      console.error(`未知错误: ${error.message}`);
    }
    return null;  // 返回默认值
  } finally {
    // finally 块 — 和 Java 一样，无论成功失败都会执行
    console.log('配置加载尝试完毕');
  }
}

const config = await loadConfig('config.json');
```

**Java 等价代码：**

```java
public Map<String, Object> loadConfig(String path) {
    try {
        String content = Files.readString(Path.of(path));
        return objectMapper.readValue(content, Map.class);
    } catch (NoSuchFileException e) {
        System.err.println("配置文件不存在: " + path);
    } catch (JsonProcessingException e) {
        System.err.println("JSON 格式错误: " + e.getMessage());
    } catch (Exception e) {
        System.err.println("未知错误: " + e.getMessage());
    } finally {
        System.out.println("配置加载尝试完毕");
    }
    return null;
}
```

### Promise 链中的错误处理

```javascript
// .catch() 方式
readFile('config.json', 'utf-8')
  .then((content) => JSON.parse(content))
  .then((config) => {
    console.log('配置:', config);
  })
  .catch((error) => {
    // 捕获链中任何一步的错误
    console.error('错误:', error.message);
  });
```

### 常见的错误处理模式

```javascript
// 模式 1：包装函数，返回 [error, result] 元组（Go 风格）
async function safeAsync(promise) {
  try {
    const result = await promise;
    return [null, result];
  } catch (error) {
    return [error, null];
  }
}

// 使用
const [error, data] = await safeAsync(readFile('data.txt', 'utf-8'));
if (error) {
  console.error('失败:', error.message);
} else {
  console.log('成功:', data);
}
```

```javascript
// 模式 2：带重试的异步操作
async function withRetry(fn, maxRetries = 3, delayMs = 1000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      console.warn(`第 ${attempt} 次尝试失败: ${error.message}`);
      if (attempt === maxRetries) {
        throw error;  // 最后一次尝试仍然失败，抛出错误
      }
      // 等待后重试（指数退避）
      await new Promise((r) => setTimeout(r, delayMs * attempt));
    }
  }
}

// 使用
try {
  const result = await withRetry(
    () => fetch('https://api.example.com/data').then((r) => r.json()),
    3,     // 最多重试 3 次
    1000,  // 初始延迟 1 秒
  );
  console.log('最终结果:', result);
} catch (error) {
  console.error('重试 3 次后仍然失败:', error.message);
}
```

```javascript
// 模式 3：并发操作中的错误处理
async function fetchAllSafe(urls) {
  const results = await Promise.allSettled(
    urls.map((url) => fetch(url).then((r) => r.json())),
  );

  const data = [];
  const errors = [];

  for (let i = 0; i < results.length; i++) {
    if (results[i].status === 'fulfilled') {
      data.push({ url: urls[i], data: results[i].value });
    } else {
      errors.push({ url: urls[i], error: results[i].reason.message });
    }
  }

  if (errors.length > 0) {
    console.warn(`${errors.length} 个请求失败:`, errors);
  }

  return data;
}
```

---

## 8. 综合实战示例

### 示例：并发文件处理器

```javascript
// file-processor.js
// 演示 async/await、Promise.all、错误处理的综合运用

import { readFile, writeFile, readdir, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';

/**
 * 读取目录中所有 .txt 文件的内容
 * 类比 Java: Files.walk().filter().collect()
 */
async function readTextFiles(dirPath) {
  // 读取目录内容
  const entries = await readdir(dirPath);

  // 过滤 .txt 文件
  const txtFiles = entries.filter((name) => name.endsWith('.txt'));

  // 并发读取所有文件（而不是一个个串行读取）
  const results = await Promise.allSettled(
    txtFiles.map(async (fileName) => {
      const filePath = path.join(dirPath, fileName);
      const content = await readFile(filePath, 'utf-8');
      return { fileName, content, size: content.length };
    }),
  );

  // 分离成功和失败的结果
  const files = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      files.push(result.value);
    } else {
      console.warn('读取文件失败:', result.reason.message);
    }
  }

  return files;
}

/**
 * 处理文件内容：统计词频
 */
function countWords(content) {
  const words = content
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 0);

  const freq = {};
  for (const word of words) {
    freq[word] = (freq[word] || 0) + 1;
  }
  return freq;
}

/**
 * 主流程
 */
async function main() {
  const inputDir = process.argv[2] || '.';

  try {
    console.log(`正在扫描目录: ${inputDir}`);

    // 第一步：并发读取所有文件
    const files = await readTextFiles(inputDir);
    console.log(`找到 ${files.length} 个 .txt 文件`);

    if (files.length === 0) {
      console.log('没有找到 .txt 文件');
      return;
    }

    // 第二步：处理每个文件的内容
    const report = files.map((file) => ({
      fileName: file.fileName,
      size: file.size,
      wordCount: countWords(file.content),
    }));

    // 第三步：输出报告
    for (const item of report) {
      console.log(`\n文件: ${item.fileName} (${item.size} 字节)`);
      const topWords = Object.entries(item.wordCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      console.log('  Top 5 词频:', topWords);
    }

    // 第四步：保存报告到文件
    await mkdir('output', { recursive: true });
    await writeFile(
      'output/report.json',
      JSON.stringify(report, null, 2),
      'utf-8',
    );
    console.log('\n报告已保存到 output/report.json');

  } catch (error) {
    console.error('处理失败:', error.message);
    process.exit(1);
  }
}

main();
```

运行方式：

```bash
# 确保有一些 .txt 文件在当前目录
echo "hello world hello javascript" > test1.txt
echo "node js is great for async" > test2.txt

node file-processor.js .
```

---

## 总结：Java vs JavaScript 异步模型对照

| 概念 | Java | JavaScript |
|------|------|-----------|
| 线程模型 | 多线程 | 单线程 + 事件循环 |
| 异步机制 | `Thread` / `ExecutorService` | `Promise` / `async/await` |
| Future 对象 | `CompletableFuture<T>` | `Promise` |
| 等待结果 | `.get()` / `.join()` | `await` |
| 并发等待全部 | `CompletableFuture.allOf()` | `Promise.all()` |
| 竞速 | `CompletableFuture.anyOf()` | `Promise.race()` |
| 错误处理 | `try/catch` + `throws` | `try/catch`（async 中）/ `.catch()` |
| 异步标记 | 无特殊标记 | 函数前加 `async` |

### 关键心智转变

1. **不要用 Java 的方式想并发** — JavaScript 没有多线程，不需要考虑锁、竞态条件
2. **拥抱 async/await** — 它让异步代码看起来像同步代码，Java 工程师会感到很熟悉
3. **避免阻塞主线程** — CPU 密集型操作会卡住整个应用（Java 可以开新线程，JS 不行）
4. **善用 Promise.all** — 能并行的异步操作就并行，而不是一个个 await

---

## 动手练习

1. 写一个 `delay(ms)` 函数，返回在指定毫秒后 resolve 的 Promise
2. 用 `Promise.all` 并发读取 3 个文件，打印总字符数
3. 实现一个 `fetchWithTimeout(promise, ms)` 函数，超时自动 reject
4. 用 `Promise.allSettled` 并发访问 5 个 URL，统计成功和失败的数量
5. 实现带重试机制的异步函数 `retry(fn, maxAttempts)`
