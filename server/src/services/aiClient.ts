/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * NVIDIA NIM 调用封装：
 *  - AbortController 超时
 *  - 429/5xx 指数退避重试
 *  - 错误分类（配额 / 鉴权 / 超时 / 网络 / 其他）
 *  - 与 rateLimiter 配合：acquire() -> try { call } finally { release() }
 */
import OpenAI from 'openai';
import { config } from '../config';
import { acquire, RateLimitError } from './rateLimiter';

/** 自定义 AI 错误，方便 Koa 错误中间件统一处理 */
export class AIError extends Error {
  status: number;
  code: string;
  constructor(code: string, message: string, status = 500) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

// OpenAI SDK 兼容任何 OpenAI-compat 供应商（DeepSeek / NVIDIA NIM / OpenAI 等）
const client = new OpenAI({
  apiKey: config.llm.apiKey,
  baseURL: config.llm.baseUrl,
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 根据 HTTP 状态码判断是否可重试
 * - 429 限流、5xx 服务端错误、网络错误 => 重试
 * - 4xx 客户端错误（除 429）=> 不重试
 */
function isRetryable(err: any): boolean {
  const status = err?.status ?? err?.response?.status;
  if (status === 429) return true;
  if (typeof status === 'number' && status >= 500) return true;
  // 超时/网络错
  const code = err?.code || err?.cause?.code;
  if (code === 'ECONNRESET' || code === 'ETIMEDOUT' || code === 'ENETUNREACH') return true;
  if (err?.name === 'AbortError') return true;
  return false;
}

/** 将底层错误翻译成给前端的友好信息 */
function translateError(err: any): AIError {
  const status = err?.status ?? err?.response?.status;
  if (err?.name === 'AbortError') {
    return new AIError('AI_TIMEOUT', 'AI 响应超时，请稍后重试', 504);
  }
  if (status === 401 || status === 403) {
    return new AIError('AI_AUTH_FAILED', 'AI 服务鉴权失败，请联系管理员', 500);
  }
  if (status === 429) {
    return new AIError('AI_UPSTREAM_BUSY', 'AI 服务繁忙，请稍后再试', 429);
  }
  if (typeof status === 'number' && status >= 500) {
    return new AIError('AI_UPSTREAM_ERROR', 'AI 服务暂时不可用，请稍后重试', 502);
  }
  return new AIError('AI_UNKNOWN', err?.message || 'AI 调用失败', 500);
}

export interface ChatOptions {
  /** 调用方 IP，用于限流识别 */
  ip: string;
  /** system prompt */
  system?: string;
  /** 用户输入 */
  user: string;
  /** 采样温度 */
  temperature?: number;
  /** 最大输出 tokens */
  maxTokens?: number;
}

export interface ChatResult {
  content: string;
  usage?: { prompt: number; completion: number; total: number };
  /** 模型结束原因：stop=自然结束, length=被 max_tokens 截断, content_filter=安全过滤, tool_calls=略 */
  finishReason?: string;
}

/**
 * 带限流保护的 chat 调用
 * 注意：限流错误 (RateLimitError) 和 AI 错误 (AIError) 都有 status 字段，
 * 会被全局 errorHandler 正确序列化
 */
export async function chat(opts: ChatOptions): Promise<ChatResult> {
  // 1) 限流预检 + 并发槽占用
  const release = acquire(opts.ip); // 可能抛 RateLimitError，直接冒泡

  try {
    // 2) 超时控制
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.ai.timeoutMs);

    // 3) 带指数退避的重试
    let lastErr: any;
    for (let attempt = 0; attempt <= config.ai.maxRetries; attempt++) {
      try {
        const resp = await client.chat.completions.create(
          {
            model: config.llm.model,
            messages: [
              ...(opts.system ? [{ role: 'system' as const, content: opts.system }] : []),
              { role: 'user' as const, content: opts.user },
            ],
            temperature: opts.temperature ?? 0.3,
            max_tokens: opts.maxTokens ?? 16384,
          },
          { signal: controller.signal },
        );
        clearTimeout(timer);

        const choice = resp.choices?.[0];
        const content = choice?.message?.content ?? '';
        const finishReason = (choice?.finish_reason as string | undefined) || undefined;
        if (finishReason === 'length') {
          console.warn('[ai] 响应被 max_tokens 截断（finish_reason=length）。当前 max_tokens=', opts.maxTokens ?? 16384);
        }
        return {
          content,
          usage: resp.usage
            ? {
                prompt: resp.usage.prompt_tokens ?? 0,
                completion: resp.usage.completion_tokens ?? 0,
                total: resp.usage.total_tokens ?? 0,
              }
            : undefined,
          finishReason,
        };
      } catch (err: any) {
        lastErr = err;
        const status = err?.status ?? err?.response?.status;
        const msg = err?.message || err?.code;
        console.warn(`[ai] call failed: status=${status} msg=${msg}`);
        if (attempt < config.ai.maxRetries && isRetryable(err)) {
          const delay = config.ai.retryBaseDelayMs * Math.pow(2, attempt);
          console.warn(`[ai] retry ${attempt + 1}/${config.ai.maxRetries} after ${delay}ms`);
          await sleep(delay);
          continue;
        }
        break;
      }
    }

    clearTimeout(timer);
    throw translateError(lastErr);
  } finally {
    release();
  }
}

// 重新导出 RateLimitError，方便 routes 层按需捕获
export { RateLimitError };
