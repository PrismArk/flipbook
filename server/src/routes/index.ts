/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import Router from '@koa/router';

const router = new Router();

// 健康检查
router.get('/api/health', (ctx) => {
  ctx.body = { ok: true, ts: Date.now() };
});

// TODO: 阶段二/三/四会挂载 generate / pages / preview 路由

export default router;
