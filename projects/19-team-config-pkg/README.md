# 项目 19：团队规范配置包

> 第七部分 - 工程化与综合实践 | 代码质量工具

## 项目目标

创建一个可发布的 npm 包，包含团队统一的代码规范配置。其他项目可以通过简单的 `extends` 继承这些配置，实现一处修改、全局生效。

**Java 对比**：类似创建一个内部 Maven parent POM 或 Checkstyle 配置包，所有子项目继承。

## 功能需求

### 核心包内容

1. **ESLint 配置**（`eslint-config-team`）
   - 基于 TypeScript ESLint 推荐规则
   - 包含 Prettier 兼容配置
   - 适合 Node.js 后端和 React 前端

2. **Prettier 配置**
   - 统一的代码格式化规则
   - 导出为 JSON 配置

3. **TypeScript base 配置**
   - 严格模式 + 推荐进阶选项
   - 子项目通过 `extends` 继承

### 包结构

```
19-team-config-pkg/
├── package.json          # npm 包配置
├── tsconfig.json         # 本包的 TypeScript 配置
├── src/
│   └── index.ts          # ESLint 配置导出
├── prettier.json         # Prettier 配置
├── tsconfig.base.json    # TypeScript base 配置（给其他项目继承）
└── README.md
```

### 使用方式（消费者项目）

安装配置包后，在项目中这样使用：

```javascript
// eslint.config.js（消费者项目）
import teamConfig from '@team/config';

export default [
  ...teamConfig.eslint,
  {
    // 项目特定的规则覆盖
  },
];
```

```json
// .prettierrc（消费者项目）
"@team/config/prettier"
```

```json
// tsconfig.json（消费者项目）
{
  "extends": "@team/config/tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  }
}
```

## 技术要点

- npm 包的 `exports` 字段配置多入口
- ESLint Flat Config 格式
- `peerDependencies` 声明（ESLint、Prettier、TypeScript 由消费者安装）
- 语义化版本（semver）管理
- `files` 字段控制发布内容

## 学习收获

- 理解 npm 包的发布流程
- 掌握 ESLint Flat Config 的共享方式
- 学会配置 `peerDependencies`
- 理解配置复用和团队规范统一的最佳实践

## 参考文档

- [ESLint Shareable Configs](https://eslint.org/docs/latest/extend/shareable-configs)
- [Prettier Configuration](https://prettier.io/docs/en/configuration.html)
- [TypeScript tsconfig extends](https://www.typescriptlang.org/tsconfig#extends)
- [npm package.json exports](https://nodejs.org/api/packages.html#exports)
