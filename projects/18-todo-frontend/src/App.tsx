/**
 * 项目 18：待办事项前端（完整全栈）
 * 根组件 - 路由配置 + 认证守卫
 *
 * 使用 React Router 管理页面路由
 * 使用 Zustand 管理全局状态
 */
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { LoginPage } from './pages/LoginPage';
import { MainLayout } from './pages/MainLayout';

/**
 * 路由守卫组件
 * 未登录时重定向到登录页
 * 类似 Java Spring Security 的拦截器
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore(state => state.isLoggedIn);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  const checkAuth = useAuthStore(state => state.checkAuth);

  // 应用启动时检查登录状态（从 localStorage 恢复 token）
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        {/* 登录页 —— 无需认证 */}
        <Route path="/login" element={<LoginPage />} />

        {/* 主页面 —— 需要认证 */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* TODO: 嵌套路由 */}
          {/* <Route index element={<TaskPanel />} /> */}
          {/* <Route path="lists/:listId" element={<TaskPanel />} /> */}
        </Route>

        {/* 未匹配的路由重定向到首页 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
