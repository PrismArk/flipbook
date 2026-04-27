/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import axios from 'axios';

const api = axios.create({
  baseURL: '/',
  timeout: 60000,
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err?.response?.data?.message || err.message || '请求失败';
    return Promise.reject(new Error(msg));
  }
);

// 健康检查（阶段一用）
export function apiHealth(): Promise<{ ok: boolean; ts: number }> {
  return api.get('/api/health');
}

// TODO 阶段二：AI 生成
// export function apiGenerate(prompt: string) { ... }

// TODO 阶段三：页面 CRUD
// export function apiListPages() { ... }

export default api;
