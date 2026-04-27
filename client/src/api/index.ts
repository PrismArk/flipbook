/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import axios, { AxiosError } from 'axios';

const api = axios.create({
  baseURL: '/',
  timeout: 120_000, // 前端给 120s，留出后端 60s 超时 + 重试的时间
});

// 标准化错误：保留后端返回的 code / retryAfterSec，便于 UI 区分展示
export interface ApiErrorShape {
  code: string;
  message: string;
  status?: number;
  retryAfterSec?: number;
}

api.interceptors.response.use(
  (res) => res.data,
  (err: AxiosError<any>) => {
    const data = err.response?.data;
    const shape: ApiErrorShape = {
      code: data?.code || err.code || 'NETWORK_ERROR',
      message: data?.message || err.message || '请求失败',
      status: err.response?.status,
      retryAfterSec: data?.retryAfterSec,
    };
    const e: any = new Error(shape.message);
    Object.assign(e, shape);
    return Promise.reject(e);
  },
);

// 健康检查
export function apiHealth(): Promise<{ ok: boolean; ts: number }> {
  return api.get('/api/health');
}

// === AI Generated Code Start edenxpzhang===
export interface GenerateResp {
  ok: true;
  html: string;
  css: string;
  usage?: { prompt: number; completion: number; total: number };
}

/** 调用 AI 生成页面（注意：prompt 上限 2000 字，后端有限流保护） */
export function apiGenerate(prompt: string): Promise<GenerateResp> {
  return api.post('/api/generate', { prompt });
}
// === AI Generated Code End edenxpzhang===

export default api;
