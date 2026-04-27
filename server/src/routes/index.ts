/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import Router from '@koa/router';
import { getStats } from '../services/rateLimiter';

const router = new Router();

// 健康检查
router.get('/api/health', (ctx) => {
  ctx.body = { ok: true, ts: Date.now() };
});

// === AI Generated Code Start edenxpzhang===
// 限流 / AI 运行时状态（调试用）
router.get('/api/rate-limit/stats', (ctx) => {
  ctx.body = { ok: true, data: getStats() };
});
// === AI Generated Code End edenxpzhang===

// TODO: 阶段二/三/四会挂载 generate / pages / preview 路由

export default router;
