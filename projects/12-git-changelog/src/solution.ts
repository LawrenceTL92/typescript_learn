/**
 * 项目 12：Git 提交日志整理器 — 参考答案
 *
 * 功能：读取 Git 提交记录，按 Conventional Commits 分类，生成 CHANGELOG 格式输出
 *
 * 用法：
 *   npx tsx src/solution.ts
 *   npx tsx src/solution.ts --count 30 --version 1.0.0
 *   npx tsx src/solution.ts --since 2024-01-01 --output CHANGELOG.md
 *   npx tsx src/solution.ts --from v1.0.0 --to v2.0.0
 */

import { Command } from 'commander';
import chalk from 'chalk';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile } from 'node:fs/promises';

const execAsync = promisify(exec);

// ==================== 类型定义 ====================

interface GitCommit {
  hash: string;
  shortHash: string;
  author: string;
  email: string;
  date: string;
  subject: string;
  body: string;
}

interface ParsedCommit extends GitCommit {
  type: string;
  scope?: string;
  description: string;
  isBreakingChange: boolean;
  breakingChangeNote?: string;
}

interface GroupedCommits {
  breakingChanges: ParsedCommit[];
  features: ParsedCommit[];
  fixes: ParsedCommit[];
  docs: ParsedCommit[];
  refactors: ParsedCommit[];
  tests: ParsedCommit[];
  performance: ParsedCommit[];
  chores: ParsedCommit[];
  others: ParsedCommit[];
}

interface CliOptions {
  count: number;
  from?: string;
  to?: string;
  since?: string;
  until?: string;
  repo?: string;
  output?: string;
  version?: string;
}

// ==================== 类型到标题的映射 ====================

const TYPE_LABELS: Record<string, string> = {
  feat: 'Features',
  fix: 'Bug Fixes',
  docs: 'Documentation',
  refactor: 'Refactoring',
  test: 'Tests',
  perf: 'Performance',
  chore: 'Chores',
  ci: 'CI/CD',
  style: 'Code Style',
  build: 'Build System',
};

// ==================== Git 命令执行 ====================

/**
 * 执行 git 命令
 */
async function git(command: string, cwd?: string): Promise<string> {
  try {
    const { stdout } = await execAsync(`git ${command}`, {
      cwd,
      maxBuffer: 10 * 1024 * 1024, // 10MB 缓冲区
    });
    return stdout.trim();
  } catch (error) {
    const err = error as { stderr?: string; message?: string };
    throw new Error(`Git 命令失败: ${err.stderr ?? err.message}`);
  }
}

/**
 * 构建 git log 命令
 */
function buildGitLogCommand(options: CliOptions): string {
  // 使用特殊分隔符，避免与提交消息内容冲突
  const SEP = '|||';
  const END = '<<<END>>>';
  const format = `%H${SEP}%h${SEP}%an${SEP}%ae${SEP}%aI${SEP}%s${SEP}%b${END}`;

  const parts: string[] = ['log'];

  // 版本范围
  if (options.from && options.to) {
    parts.push(`${options.from}..${options.to}`);
  } else if (options.from) {
    parts.push(`${options.from}..HEAD`);
  } else if (options.to) {
    parts.push(options.to);
  } else {
    // 限制数量
    parts.push(`-${options.count}`);
  }

  // 日期范围
  if (options.since) {
    parts.push(`--since="${options.since}"`);
  }
  if (options.until) {
    parts.push(`--until="${options.until}"`);
  }

  // 格式
  parts.push(`--format="${format}"`);

  return parts.join(' ');
}

/**
 * 获取 Git 提交记录
 */
async function getGitCommits(options: CliOptions): Promise<GitCommit[]> {
  const command = buildGitLogCommand(options);
  const output = await git(command, options.repo);

  if (!output) {
    return [];
  }

  const END = '<<<END>>>';
  const SEP = '|||';

  return output
    .split(END)
    .filter((block) => block.trim().length > 0)
    .map((block) => {
      const trimmed = block.trim();
      const parts = trimmed.split(SEP);

      return {
        hash: parts[0] ?? '',
        shortHash: parts[1] ?? '',
        author: parts[2] ?? '',
        email: parts[3] ?? '',
        date: parts[4] ?? '',
        subject: parts[5] ?? '',
        body: (parts[6] ?? '').trim(),
      };
    })
    .filter((commit) => commit.hash.length > 0);
}

// ==================== Conventional Commits 解析 ====================

/**
 * 解析 Conventional Commits 格式
 *
 * 格式：<type>[optional scope][!]: <description>
 *
 * 示例：
 *   feat(auth): 添加 OAuth2 登录
 *   fix!: 修复关键安全漏洞
 *   docs: 更新 README
 */
function parseConventionalCommit(commit: GitCommit): ParsedCommit {
  // 匹配 Conventional Commits 格式
  // 分组: type, breaking(!), scope, description
  const regex = /^(?<type>\w+)(?<breaking>!)?(?:\((?<scope>[^)]+)\))?(?<breaking2>!)?:\s(?<description>.+)$/;
  const match = commit.subject.match(regex);

  if (!match?.groups) {
    // 不符合 Conventional Commits 格式
    return {
      ...commit,
      type: 'other',
      description: commit.subject,
      isBreakingChange: false,
    };
  }

  const { type, breaking, scope, breaking2, description } = match.groups;

  // 检测 Breaking Changes
  let isBreakingChange = !!(breaking || breaking2);
  let breakingChangeNote: string | undefined;

  // 检查 body 中是否有 BREAKING CHANGE 标记
  if (commit.body) {
    const bcMatch = commit.body.match(/BREAKING CHANGE:\s*(.+)/s);
    if (bcMatch) {
      isBreakingChange = true;
      breakingChangeNote = bcMatch[1].trim();
    }
  }

  return {
    ...commit,
    type: type.toLowerCase(),
    scope,
    description,
    isBreakingChange,
    breakingChangeNote,
  };
}

// ==================== 分组 ====================

/**
 * 按类型分组提交
 */
function groupCommits(commits: ParsedCommit[]): GroupedCommits {
  const grouped: GroupedCommits = {
    breakingChanges: [],
    features: [],
    fixes: [],
    docs: [],
    refactors: [],
    tests: [],
    performance: [],
    chores: [],
    others: [],
  };

  for (const commit of commits) {
    // Breaking Changes 单独收集
    if (commit.isBreakingChange) {
      grouped.breakingChanges.push(commit);
    }

    // 按类型分组
    switch (commit.type) {
      case 'feat':
        grouped.features.push(commit);
        break;
      case 'fix':
        grouped.fixes.push(commit);
        break;
      case 'docs':
        grouped.docs.push(commit);
        break;
      case 'refactor':
        grouped.refactors.push(commit);
        break;
      case 'test':
        grouped.tests.push(commit);
        break;
      case 'perf':
        grouped.performance.push(commit);
        break;
      case 'chore':
      case 'ci':
      case 'style':
      case 'build':
        grouped.chores.push(commit);
        break;
      default:
        grouped.others.push(commit);
        break;
    }
  }

  return grouped;
}

// ==================== CHANGELOG 生成 ====================

/**
 * 格式化单条提交记录
 */
function formatCommitLine(commit: ParsedCommit): string {
  const scope = commit.scope ? `**${commit.scope}**: ` : '';
  return `- ${scope}${commit.description} (${commit.shortHash})`;
}

/**
 * 生成 CHANGELOG Markdown
 */
function generateChangelog(
  grouped: GroupedCommits,
  version?: string,
): string {
  const lines: string[] = [];

  // 标题
  const today = new Date().toISOString().split('T')[0];
  const versionStr = version ?? 'Unreleased';
  lines.push(`## [${versionStr}] - ${today}`);
  lines.push('');

  // Breaking Changes（如果有）
  if (grouped.breakingChanges.length > 0) {
    lines.push('### Breaking Changes');
    lines.push('');
    for (const commit of grouped.breakingChanges) {
      let line = formatCommitLine(commit);
      if (commit.breakingChangeNote) {
        line += `\n  > ${commit.breakingChangeNote}`;
      }
      lines.push(line);
    }
    lines.push('');
  }

  // 各分类
  const sections: { key: keyof GroupedCommits; title: string }[] = [
    { key: 'features', title: 'Features' },
    { key: 'fixes', title: 'Bug Fixes' },
    { key: 'performance', title: 'Performance' },
    { key: 'docs', title: 'Documentation' },
    { key: 'refactors', title: 'Refactoring' },
    { key: 'tests', title: 'Tests' },
    { key: 'chores', title: 'Chores' },
    { key: 'others', title: 'Other Changes' },
  ];

  for (const section of sections) {
    const commits = grouped[section.key] as ParsedCommit[];
    if (commits.length === 0) continue;

    lines.push(`### ${section.title}`);
    lines.push('');
    for (const commit of commits) {
      lines.push(formatCommitLine(commit));
    }
    lines.push('');
  }

  return lines.join('\n');
}

// ==================== 终端彩色输出 ====================

/**
 * 在终端以彩色格式预览 CHANGELOG
 */
function printColoredPreview(
  grouped: GroupedCommits,
  totalCommits: number,
  parsedCount: number,
): void {
  console.log();
  console.log(chalk.gray(`  共 ${totalCommits} 个提交，其中 ${parsedCount} 个符合 Conventional Commits 规范`));
  console.log();

  // 统计各类型数量
  const stats: string[] = [];
  if (grouped.breakingChanges.length > 0) {
    stats.push(chalk.red(`${grouped.breakingChanges.length} Breaking`));
  }
  if (grouped.features.length > 0) {
    stats.push(chalk.green(`${grouped.features.length} Features`));
  }
  if (grouped.fixes.length > 0) {
    stats.push(chalk.yellow(`${grouped.fixes.length} Fixes`));
  }
  if (grouped.docs.length > 0) {
    stats.push(chalk.blue(`${grouped.docs.length} Docs`));
  }
  if (grouped.refactors.length > 0) {
    stats.push(chalk.cyan(`${grouped.refactors.length} Refactors`));
  }
  if (grouped.tests.length > 0) {
    stats.push(chalk.magenta(`${grouped.tests.length} Tests`));
  }
  if (grouped.performance.length > 0) {
    stats.push(chalk.white(`${grouped.performance.length} Perf`));
  }
  if (grouped.chores.length > 0) {
    stats.push(chalk.gray(`${grouped.chores.length} Chores`));
  }
  if (grouped.others.length > 0) {
    stats.push(chalk.gray(`${grouped.others.length} Others`));
  }

  console.log(`  ${stats.join(' | ')}`);
  console.log();
}

// ==================== 命令行定义 ====================

const program = new Command();

program
  .name('changelog')
  .description('Git 提交日志整理器 — 按 Conventional Commits 生成 CHANGELOG')
  .version('1.0.0')
  .option('-c, --count <number>', '提交数量', '50')
  .option('--from <ref>', '起始引用（tag 或 commit hash）')
  .option('--to <ref>', '结束引用（tag 或 commit hash）')
  .option('--since <date>', '开始日期 (如 2024-01-01)')
  .option('--until <date>', '结束日期 (如 2024-06-30)')
  .option('-r, --repo <path>', 'Git 仓库路径')
  .option('-o, --output <file>', '输出到文件')
  .option('--version <version>', '版本号标题')
  .action(async (options) => {
    try {
      const cliOptions: CliOptions = {
        count: parseInt(options.count, 10),
        from: options.from,
        to: options.to,
        since: options.since,
        until: options.until,
        repo: options.repo,
        version: options.version,
      };

      // 1. 获取 Git 提交记录
      console.log(chalk.blue('\n  正在读取 Git 提交记录...'));
      const commits = await getGitCommits(cliOptions);

      if (commits.length === 0) {
        console.log(chalk.yellow('\n  未找到任何提交记录'));
        console.log(chalk.gray('  请确认：'));
        console.log(chalk.gray('  - 当前目录是 Git 仓库'));
        console.log(chalk.gray('  - 指定的日期/版本范围内有提交'));
        return;
      }

      console.log(chalk.green(`  找到 ${commits.length} 个提交`));

      // 2. 解析 Conventional Commits
      const parsedCommits = commits.map(parseConventionalCommit);
      const conventionalCount = parsedCommits.filter((c) => c.type !== 'other').length;

      // 3. 分组
      const grouped = groupCommits(parsedCommits);

      // 4. 终端预览
      printColoredPreview(grouped, commits.length, conventionalCount);

      // 5. 生成 CHANGELOG Markdown
      const changelog = generateChangelog(grouped, cliOptions.version);

      // 6. 输出
      if (options.output) {
        await writeFile(options.output, `# Changelog\n\n${changelog}`, 'utf-8');
        console.log(chalk.green(`  CHANGELOG 已写入: ${options.output}`));
      } else {
        console.log(chalk.gray('  --- CHANGELOG 预览 ---\n'));
        console.log(changelog);
        console.log(chalk.gray('  --- 预览结束 ---'));
        console.log(chalk.gray('\n  使用 --output CHANGELOG.md 输出到文件'));
      }

      console.log();
    } catch (error) {
      console.error(chalk.red(`\n  错误: ${(error as Error).message}`));
      process.exit(1);
    }
  });

program.parse();
