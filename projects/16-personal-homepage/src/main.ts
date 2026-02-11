/**
 * 项目 16：静态个人主页
 * 入口文件 - Vite + 原生 TypeScript
 */
import './style.css';
import { profile, skills, projects } from './data';
import { renderProfile, renderSkills, renderProjects } from './render';
import { initTheme } from './theme';

function main(): void {
  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) {
    throw new Error('找不到 #app 挂载点');
  }

  // 初始化主题（从 localStorage 恢复）
  initTheme();

  // 构建页面结构
  app.innerHTML = `
    <header class="header">
      <div class="header-actions">
        <button id="theme-toggle" class="theme-btn" aria-label="切换主题">
          🌙
        </button>
      </div>
      <div id="profile-section" class="profile-section"></div>
    </header>
    <main class="main-content">
      <section id="skills-section" class="section">
        <h2 class="section-title">技能</h2>
        <div id="skills-container" class="skills-container"></div>
      </section>
      <section id="projects-section" class="section">
        <h2 class="section-title">项目</h2>
        <div id="projects-container" class="projects-container"></div>
      </section>
    </main>
    <footer class="footer">
      <p>&copy; ${new Date().getFullYear()} ${profile.name}. All rights reserved.</p>
    </footer>
  `;

  // 渲染各个部分
  renderProfile(profile);
  renderSkills(skills);
  renderProjects(projects);

  // 绑定主题切换按钮
  const themeBtn = document.querySelector<HTMLButtonElement>('#theme-toggle');
  themeBtn?.addEventListener('click', () => {
    // TODO: 调用 toggleTheme() 并更新按钮图标
    console.log('切换主题');
  });
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', main);
