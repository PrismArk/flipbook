/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import axios, { AxiosError } from 'axios';

const api = axios.create({
  baseURL: '/',
  // 前端给 31 分钟：要大于后端 AI 超时（30 分钟），否则后端优雅错误回传不到页面
  timeout: 31 * 60_000,
});

// 标准化错误：保留后端返回的 code / retryAfterSec，便于 UI 区分展示
export interface ApiErrorShape {
  code: string;
  message: string;
  status?: number;
  retryAfterSec?: number;
  // 可选的调试信息（例如 AI_BAD_OUTPUT 时带回 raw 原文）
  extra?: Record<string, any>;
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
      extra: data?.extra,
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
  /** 模型原始输出（调试用，可能含 markdown/解说文字） */
  raw?: string;
  /** 当前使用的模型名 */
  model?: string;
  /** 模型结束原因：stop=自然结束 / length=被截断 / content_filter=安全过滤 */
  finishReason?: string;
}

/** 调用 AI 生成页面（注意：prompt 上限 2000 字，后端有限流保护） */
export function apiGenerate(prompt: string): Promise<GenerateResp> {
  return api.post('/api/generate', { prompt });
}

// ---- Pages CRUD ----
export interface PageSummary {
  id: number;
  title: string;
  prompt: string | null;
  created_at: string;
  updated_at: string;
}

export interface PageDetail {
  id: number;
  title: string;
  prompt: string | null;
  html: string;
  css: string;
  gjsData: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageSaveInput {
  title?: string;
  prompt?: string;
  html?: string;
  css?: string;
  gjsData?: string;
}

export function apiListPages(limit = 50): Promise<{ ok: true; list: PageSummary[] }> {
  return api.get(`/api/pages?limit=${limit}`);
}

export function apiGetPage(id: number): Promise<{ ok: true; data: PageDetail }> {
  return api.get(`/api/pages/${id}`);
}

export function apiCreatePage(input: PageSaveInput): Promise<{ ok: true; id: number }> {
  return api.post('/api/pages', input);
}

export function apiUpdatePage(id: number, input: PageSaveInput): Promise<{ ok: true }> {
  return api.put(`/api/pages/${id}`, input);
}

export function apiDeletePage(id: number): Promise<{ ok: true }> {
  return api.delete(`/api/pages/${id}`);
}

/** 触发浏览器下载页面为独立 HTML 文件 */
export function apiExportPage(id: number): void {
  // 直接用 <a download> 方式发起 GET，让浏览器处理 Content-Disposition
  const a = document.createElement('a');
  a.href = `/api/pages/${id}/export`;
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/** 获取公开预览链接（相对路径，前端 Vite proxy 已放行 /preview/*） */
export function getPreviewUrl(id: number): string {
  return `/preview/${id}`;
}
// === AI Generated Code End edenxpzhang===

export default api;
