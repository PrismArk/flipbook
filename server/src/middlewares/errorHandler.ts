/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import type { Context, Next } from 'koa';

export async function errorHandler(ctx: Context, next: Next) {
  try {
    await next();
  } catch (err: any) {
    console.error('[error]', err);
    ctx.status = err.status || 500;
    ctx.body = {
      ok: false,
      message: err.message || 'Internal Server Error',
    };
  }
}
