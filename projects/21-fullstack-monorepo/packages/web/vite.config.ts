import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    // 开发时代理 API 请求到后端
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
