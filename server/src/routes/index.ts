/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import Router from '@koa/router';
import { getStats } from '../services/rateLimiter';
import generateRouter from './generate';
import pagesRouter from './pages';

const router = new Router();

// 健康检查
router.get('/api/health', (ctx) => {
  ctx.body = { ok: true, ts: Date.now() };
});

// 限流 / AI 运行时状态（调试用）
router.get('/api/rate-limit/stats', (ctx) => {
  ctx.body = { ok: true, data: getStats() };
});

// 挂载 /api/generate
router.use(generateRouter.routes(), generateRouter.allowedMethods());

// 挂载 /api/pages CRUD
router.use(pagesRouter.routes(), pagesRouter.allowedMethods());

// TODO: 阶段三/四会挂载 pages / preview 路由

export default router;
