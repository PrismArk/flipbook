/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * GET /preview/:id
 *   直接返回渲染好的完整 HTML 页面，供用户/访客通过浏览器访问查看。
 *   非 API（不走 /api/*），Vite 代理也已放行此前缀。
 */
import Router from '@koa/router';
import { getPage } from '../services/pageService';
import { buildFullHtml } from '../services/htmlBuilder';
import { sanitizeStoredHtml } from '../services/htmlExtractor';

const router = new Router();

router.get('/preview/:id', (ctx) => {
  const id = Number(ctx.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    ctx.status = 400;
    ctx.type = 'text/html; charset=utf-8';
    ctx.body = '<h1>400 Bad Request</h1><p>id 不合法</p>';
    return;
  }
  const row = getPage(id);
  if (!row) {
    ctx.status = 404;
    ctx.type = 'text/html; charset=utf-8';
    ctx.body = '<h1>404 Not Found</h1><p>页面不存在</p>';
    return;
  }
  ctx.type = 'text/html; charset=utf-8';
  ctx.body = buildFullHtml({
    title: row.title,
    // 兜底清洗：剔除历史数据中可能残留的 ```html / ``` 等 markdown 围栏
    html: sanitizeStoredHtml(row.html),
    css: sanitizeStoredHtml(row.css),
  });
});

export default router;
