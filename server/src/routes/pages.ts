/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * /api/pages CRUD router
 *   GET    /api/pages           list
 *   GET    /api/pages/:id       detail (with gjs_data)
 *   POST   /api/pages           create
 *   PUT    /api/pages/:id       update
 *   DELETE /api/pages/:id       delete
 */
import Router from '@koa/router';
import {
  createPage,
  deletePage,
  getPage,
  listPages,
  updatePage,
} from '../services/pageService';
import { buildFullHtml, safeFileName } from '../services/htmlBuilder';
import { sanitizeStoredHtml } from '../services/htmlExtractor';

const router = new Router();

/** parse id param, throw 400 if invalid */
function parseId(ctx: any): number | null {
  const id = Number(ctx.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    ctx.status = 400;
    ctx.body = { ok: false, code: 'BAD_ID', message: 'id 不合法' };
    return null;
  }
  return id;
}

router.get('/api/pages', (ctx) => {
  const limit = Math.min(Number(ctx.query.limit) || 50, 200);
  ctx.body = { ok: true, list: listPages(limit) };
});

router.get('/api/pages/:id', (ctx) => {
  const id = parseId(ctx);
  if (id == null) return;
  const row = getPage(id);
  if (!row) {
    ctx.status = 404;
    ctx.body = { ok: false, code: 'NOT_FOUND', message: '页面不存在' };
    return;
  }
  ctx.body = {
    ok: true,
    data: {
      id: row.id,
      title: row.title,
      prompt: row.prompt,
      // 兜底清洗：剔除历史数据中可能残留的 ```html / ``` 等 markdown 围栏
      html: sanitizeStoredHtml(row.html),
      css: sanitizeStoredHtml(row.css),
      gjsData: row.gjs_data,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
  };
});

router.post('/api/pages', (ctx) => {
  const body = (ctx.request.body || {}) as any;
  const id = createPage({
    title: body.title,
    prompt: body.prompt,
    html: body.html,
    css: body.css,
    gjsData: body.gjsData,
  });
  ctx.body = { ok: true, id };
});

router.put('/api/pages/:id', (ctx) => {
  const id = parseId(ctx);
  if (id == null) return;
  const body = (ctx.request.body || {}) as any;
  const ok = updatePage(id, {
    title: body.title,
    html: body.html,
    css: body.css,
    gjsData: body.gjsData,
  });
  if (!ok) {
    ctx.status = 404;
    ctx.body = { ok: false, code: 'NOT_FOUND', message: '页面不存在或无字段更新' };
    return;
  }
  ctx.body = { ok: true };
});

router.delete('/api/pages/:id', (ctx) => {
  const id = parseId(ctx);
  if (id == null) return;
  const ok = deletePage(id);
  if (!ok) {
    ctx.status = 404;
    ctx.body = { ok: false, code: 'NOT_FOUND', message: '页面不存在' };
    return;
  }
  ctx.body = { ok: true };
});

// === AI Generated Code Start edenxpzhang===
// 导出页面为独立 HTML 文件（下载）
router.get('/api/pages/:id/export', (ctx) => {
  const id = parseId(ctx);
  if (id == null) return;
  const row = getPage(id);
  if (!row) {
    ctx.status = 404;
    ctx.body = { ok: false, code: 'NOT_FOUND', message: '页面不存在' };
    return;
  }
  const fullHtml = buildFullHtml({
    title: row.title,
    html: sanitizeStoredHtml(row.html),
    css: sanitizeStoredHtml(row.css),
  });
  const filename = `${safeFileName(row.title)}.html`;
  ctx.type = 'text/html; charset=utf-8';
  // 文件名用 RFC 5987 的 filename*，保证中文标题在浏览器下载时不会乱码
  ctx.set(
    'Content-Disposition',
    `attachment; filename="page_${id}.html"; filename*=UTF-8''${encodeURIComponent(filename)}`,
  );
  ctx.body = fullHtml;
});
// === AI Generated Code End edenxpzhang===

export default router;
