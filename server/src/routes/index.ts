/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import Router from '@koa/router';
import { getStats } from '../services/rateLimiter';
import generateRouter from './generate';
import pagesRouter from './pages';
import previewRouter from './preview';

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

// 挂载 /api/pages CRUD（含 /api/pages/:id/export）
router.use(pagesRouter.routes(), pagesRouter.allowedMethods());

// 挂载 /preview/:id 公开预览
router.use(previewRouter.routes(), previewRouter.allowedMethods());

export default router;
