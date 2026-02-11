/**
 * 团队统一代码规范配置包
 *
 * 包含：
 * - ESLint 配置（Flat Config 格式）
 * - Prettier 配置（通过 @team/config/prettier 导入）
 * - TypeScript base 配置（通过 @team/config/tsconfig.base.json 继承）
 *
 * 使用方式：
 *
 * ```js
 * // eslint.config.js
 * import teamConfig from '@team/config';
 * export default [
 *   ...teamConfig.eslint,
 *   // 项目特定的覆盖规则...
 * ];
 * ```
 *
 * ```json
 * // .prettierrc
 * "@team/config/prettier"
 * ```
 *
 * ```json
 * // tsconfig.json
 * { "extends": "@team/config/tsconfig.base.json" }
 * ```
 */

import eslintJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';
import type { Linter } from 'eslint';

// ============================================================
// ESLint 共享配置（Flat Config 格式）
// ============================================================

/**
 * 基础 ESLint 配置
 * 适用于所有 TypeScript 项目（Node.js 后端 / React 前端 / CLI 工具）
 */
const baseEslintConfig: Linter.Config[] = [
  // 1. ESLint 内置推荐规则
  eslintJs.configs.recommended as Linter.Config,

  // 2. TypeScript ESLint 推荐规则
  ...(tseslint.configs.recommended as Linter.Config[]),

  // 3. 关闭与 Prettier 冲突的格式规则（必须放在最后）
  eslintConfigPrettier as Linter.Config,

  // 4. 团队自定义规则
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      // ----- 类型安全 -----
      // 禁止显式 any（警告，允许逐步迁移）
      '@typescript-eslint/no-explicit-any': 'warn',

      // 未使用的变量报错（允许 _ 前缀的忽略参数）
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      // ----- 最佳实践 -----
      // 强制使用 type import（import type { Foo } from ...）
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports' },
      ],

      // 强制使用 interface 而非 type 定义对象类型
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],

      // ----- 代码质量 -----
      // 禁止空函数（允许空的 catch 和构造函数）
      '@typescript-eslint/no-empty-function': [
        'error',
        { allow: ['constructors'] },
      ],

      // 禁止非空断言（!）
      '@typescript-eslint/no-non-null-assertion': 'warn',
    },
  },

  // 5. 忽略构建产物和依赖
  {
    ignores: ['dist/', 'build/', 'node_modules/', 'coverage/', '.turbo/'],
  },
];

/**
 * 带类型检查的 ESLint 配置（更严格，需要 tsconfig）
 *
 * 使用方式：
 * ```js
 * import teamConfig from '@team/config';
 * export default [
 *   ...teamConfig.eslintStrict,
 *   {
 *     languageOptions: {
 *       parserOptions: {
 *         projectService: true,
 *         tsconfigRootDir: import.meta.dirname,
 *       },
 *     },
 *   },
 * ];
 * ```
 */
const strictEslintConfig: Linter.Config[] = [
  eslintJs.configs.recommended as Linter.Config,
  ...(tseslint.configs.recommendedTypeChecked as Linter.Config[]),
  eslintConfigPrettier as Linter.Config,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports' },
      ],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/no-empty-function': [
        'error',
        { allow: ['constructors'] },
      ],
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // 以下规则需要类型信息（type-checked）
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
    },
  },
  {
    ignores: ['dist/', 'build/', 'node_modules/', 'coverage/', '.turbo/'],
  },
];

// ============================================================
// 导出配置
// ============================================================

const teamConfig = {
  /** 基础 ESLint 配置（不需要 tsconfig，适合快速启用） */
  eslint: baseEslintConfig,

  /** 严格 ESLint 配置（需要 tsconfig，启用类型感知规则） */
  eslintStrict: strictEslintConfig,
};

export default teamConfig;

// 也支持具名导出
export { baseEslintConfig, strictEslintConfig };
