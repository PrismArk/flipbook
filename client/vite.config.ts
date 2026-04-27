/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        // 与后端 AI 超时（30min）对齐并留 1min 余量
        timeout: 31 * 60_000,
        proxyTimeout: 31 * 60_000,
      },
      '/preview': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
