/**
 * 项目 17：书签管理前端
 * 应用入口 - React 挂载点
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('找不到 #root 挂载点');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
