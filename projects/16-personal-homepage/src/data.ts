/**
 * 项目 16：静态个人主页 - 个人数据
 *
 * 所有数据都用类型安全的方式定义
 * 修改此文件的数据即可自定义你的个人主页
 */
import type { Profile, Skill, Project } from './types';

/** 个人简介 */
export const profile: Profile = {
  name: '张三',
  title: '全栈工程师',
  bio: '热爱编程，专注 TypeScript 全栈开发。有多年 Java 后端经验，正在探索前端世界。',
  avatar: '/avatar.png',
  links: [
    { name: 'GitHub', url: 'https://github.com/zhangsan' },
    { name: '博客', url: 'https://blog.zhangsan.dev' },
    { name: '邮箱', url: 'mailto:zhangsan@example.com' },
  ],
};

/** 技能列表 */
export const skills: Skill[] = [
  { name: 'TypeScript', level: 'advanced', category: '语言' },
  { name: 'JavaScript', level: 'advanced', category: '语言' },
  { name: 'Java', level: 'expert', category: '语言' },
  { name: 'React', level: 'intermediate', category: '前端' },
  { name: 'HTML/CSS', level: 'intermediate', category: '前端' },
  { name: 'Node.js', level: 'advanced', category: '后端' },
  { name: 'Express', level: 'advanced', category: '后端' },
  { name: 'Spring Boot', level: 'expert', category: '后端' },
  { name: 'PostgreSQL', level: 'advanced', category: '数据库' },
  { name: 'Docker', level: 'intermediate', category: '工具' },
  { name: 'Git', level: 'advanced', category: '工具' },
];

/** 项目列表 */
export const projects: Project[] = [
  {
    name: '书签管理器',
    description: '全栈书签管理应用，支持标签分类、搜索过滤，前后端 TypeScript 类型共享。',
    techStack: ['TypeScript', 'React', 'Express', 'SQLite'],
    github: 'https://github.com/zhangsan/bookmark-manager',
    url: 'https://bookmarks.zhangsan.dev',
  },
  {
    name: 'CLI 工具集',
    description: '一系列实用的命令行工具，包括目录树生成器、代码行数统计器等。',
    techStack: ['TypeScript', 'Node.js', 'Commander'],
    github: 'https://github.com/zhangsan/cli-tools',
  },
  {
    name: '个人博客',
    description: '基于 Markdown 的静态博客系统，支持标签、搜索、RSS 等功能。',
    techStack: ['TypeScript', 'Vite', 'Markdown'],
    url: 'https://blog.zhangsan.dev',
  },
];
