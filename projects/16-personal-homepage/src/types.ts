/**
 * 项目 16：静态个人主页 - 类型定义
 */

/** 个人简介 */
export interface Profile {
  name: string;
  title: string;
  bio: string;
  avatar: string;
  links: SocialLink[];
}

/** 社交链接 */
export interface SocialLink {
  name: string;
  url: string;
  icon?: string;
}

/** 技能 */
export interface Skill {
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: string;
}

/** 项目 */
export interface Project {
  name: string;
  description: string;
  techStack: string[];
  url?: string;
  github?: string;
}

/** 主题 */
export type Theme = 'light' | 'dark';
