/**
 * @myapp/web — 笔记应用前端入口
 *
 * 演示如何在前端使用 @myapp/shared 的共享类型和工具函数。
 * 这是一个骨架文件，展示 Monorepo 中前后端共享的用法。
 *
 * 完整的 React 前端实现请参考项目 18 的待办事项前端。
 */

import type { Note, CreateNoteRequest, AuthResponse } from '@myapp/shared';
import { createNoteSchema, formatDate, truncate } from '@myapp/shared';

// ============================================================
// API 客户端（使用共享类型）
// ============================================================

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/** 获取笔记列表 */
async function fetchNotes(token: string): Promise<Note[]> {
  const res = await fetch(`${API_BASE}/api/notes`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('获取笔记失败');
  return res.json() as Promise<Note[]>;
}

/** 创建笔记（使用共享的 zod schema 校验） */
async function createNote(
  data: CreateNoteRequest,
  token: string,
): Promise<Note> {
  // 前端也使用共享的 schema 校验
  const parsed = createNoteSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? '输入校验失败');
  }

  const res = await fetch(`${API_BASE}/api/notes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(parsed.data),
  });
  if (!res.ok) throw new Error('创建笔记失败');
  return res.json() as Promise<Note>;
}

// ============================================================
// 页面渲染（简单 DOM 操作示例）
// ============================================================

function renderNote(note: Note): string {
  // 使用共享的工具函数
  return `
    <div class="note-card">
      <h3>${note.title}</h3>
      <p>${truncate(note.content, 100)}</p>
      <time>${formatDate(note.createdAt)}</time>
    </div>
  `;
}

function renderApp(): void {
  const appEl = document.getElementById('app');
  if (!appEl) return;

  appEl.innerHTML = `
    <div class="container">
      <h1>笔记应用</h1>
      <p>这是一个 Monorepo 全栈应用的前端骨架。</p>
      <p>前后端共享类型和校验规则，由 @myapp/shared 包提供。</p>

      <h2>共享包演示</h2>
      <ul>
        <li>类型共享：Note, User, CreateNoteRequest 等</li>
        <li>校验共享：createNoteSchema, loginSchema 等</li>
        <li>工具共享：formatDate(), truncate() 等</li>
      </ul>

      <h2>示例笔记</h2>
      ${renderNote({
        id: 1,
        title: '欢迎使用笔记应用',
        content: '这是一个使用 TypeScript Monorepo 架构构建的全栈应用，前后端共享类型定义和校验规则。',
        userId: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })}

      <p style="color: #888; margin-top: 2rem;">
        提示：完整实现请参考项目 18 的 React 前端。
      </p>
    </div>
  `;
}

// 页面加载后渲染
document.addEventListener('DOMContentLoaded', renderApp);

// 导出供其他模块使用
export { fetchNotes, createNote, renderNote };
