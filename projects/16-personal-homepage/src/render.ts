/**
 * 项目 16：静态个人主页 - DOM 渲染函数
 *
 * 类型安全的 DOM 操作，将数据渲染为 HTML 元素
 */
import type { Profile, Skill, Project } from './types';

/**
 * 安全地获取 DOM 元素（带类型推断）
 * 如果元素不存在则抛出错误
 */
function getElement<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) {
    throw new Error(`DOM 元素未找到: ${selector}`);
  }
  return el;
}

/**
 * 创建 HTML 元素的辅助函数
 */
function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: {
    className?: string;
    textContent?: string;
    innerHTML?: string;
  },
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (options?.className) el.className = options.className;
  if (options?.textContent) el.textContent = options.textContent;
  if (options?.innerHTML) el.innerHTML = options.innerHTML;
  return el;
}

/** 渲染个人简介区域 */
export function renderProfile(profile: Profile): void {
  const container = getElement<HTMLDivElement>('#profile-section');

  // TODO: 实现个人简介渲染
  // 提示：创建头像 img、姓名 h1、标题 p、简介 p、社交链接列表
  container.innerHTML = `
    <img class="avatar" src="${profile.avatar}" alt="${profile.name}" onerror="this.style.display='none'" />
    <h1 class="profile-name">${profile.name}</h1>
    <p class="profile-title">${profile.title}</p>
    <p class="profile-bio">${profile.bio}</p>
    <ul class="social-links">
      ${profile.links
        .map(link => `<li><a href="${link.url}" target="_blank">${link.name}</a></li>`)
        .join('')}
    </ul>
  `;
}

/** 渲染技能列表 */
export function renderSkills(skills: Skill[]): void {
  const container = getElement<HTMLDivElement>('#skills-container');

  // TODO: 实现技能标签渲染
  // 提示：为每个技能创建一个 span.skill-tag，可以按 category 分组
  skills.forEach(skill => {
    const tag = createElement('span', {
      className: 'skill-tag',
      textContent: skill.name,
    });
    tag.title = `${skill.category} - ${skill.level}`;
    container.appendChild(tag);
  });
}

/** 渲染项目卡片 */
export function renderProjects(projects: Project[]): void {
  const container = getElement<HTMLDivElement>('#projects-container');

  // TODO: 实现项目卡片渲染
  // 提示：为每个项目创建一个 div.project-card，包含标题、描述、技术栈、链接
  projects.forEach(project => {
    const card = createElement('div', { className: 'project-card' });

    const title = createElement('h3', { textContent: project.name });
    const desc = createElement('p', { textContent: project.description });

    const techContainer = createElement('div', { className: 'project-tech' });
    project.techStack.forEach(tech => {
      const techTag = createElement('span', { textContent: tech });
      techContainer.appendChild(techTag);
    });

    const linksContainer = createElement('div', { className: 'project-links' });
    if (project.github) {
      const githubLink = createElement('a', { textContent: 'GitHub' });
      githubLink.href = project.github;
      githubLink.target = '_blank';
      linksContainer.appendChild(githubLink);
    }
    if (project.url) {
      const siteLink = createElement('a', { textContent: '在线访问' });
      siteLink.href = project.url;
      siteLink.target = '_blank';
      linksContainer.appendChild(siteLink);
    }

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(techContainer);
    card.appendChild(linksContainer);
    container.appendChild(card);
  });
}
