/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import type { Context, Next } from 'koa';

export async function errorHandler(ctx: Context, next: Next) {
  try {
    await next();
  } catch (err: any) {
    // 4xx 类业务错误不打完整堆栈，降低日志噪音
    if (!err.status || err.status >= 500) {
      console.error('[error]', err);
    } else {
      console.warn('[warn]', err.status, err.code || '', err.message);
    }

    ctx.status = err.status || 500;

    // 限流错误：带上标准 Retry-After 头，便于客户端/CDN 识别
    if (err.retryAfterSec) {
      ctx.set('Retry-After', String(err.retryAfterSec));
    }

    ctx.body = {
      ok: false,
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal Server Error',
      ...(err.retryAfterSec ? { retryAfterSec: err.retryAfterSec } : {}),
      // === AI Generated Code Start edenxpzhang===
      // 业务侧可通过 err.extra 附加调试信息（例如 AI_BAD_OUTPUT 的原文 raw）
      ...(err.extra && typeof err.extra === 'object' ? { extra: err.extra } : {}),
      // === AI Generated Code End edenxpzhang===
    };
  }
}
