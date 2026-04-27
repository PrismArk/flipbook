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
      html: row.html,
      css: row.css,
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

export default router;
