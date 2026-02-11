/**
 * 项目 16：静态个人主页 - 主题切换逻辑
 *
 * 使用 CSS 自定义属性 + data-theme 属性实现主题切换
 * 主题选择持久化到 localStorage
 */
import type { Theme } from './types';

const THEME_KEY = 'theme';

/** 获取当前主题 */
export function getCurrentTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  // 检测系统主题偏好
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

/** 应用主题到 DOM */
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
}

/** 切换主题，返回新主题 */
export function toggleTheme(): Theme {
  const current = getCurrentTheme();
  const next: Theme = current === 'light' ? 'dark' : 'light';
  applyTheme(next);
  return next;
}

/** 初始化主题（页面加载时调用） */
export function initTheme(): void {
  const theme = getCurrentTheme();
  applyTheme(theme);
}
