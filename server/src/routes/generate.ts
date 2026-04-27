/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import Router from '@koa/router';
import { chat, AIError } from '../services/aiClient';
import { extractHtmlCss } from '../services/htmlExtractor';
import { HTML_GEN_SYSTEM_PROMPT, buildUserPrompt } from '../services/prompts';

const router = new Router();

interface GenerateBody {
  prompt?: string;
}

router.post('/api/generate', async (ctx) => {
  const body = (ctx.request.body || {}) as GenerateBody;
  const prompt = (body.prompt || '').trim();

  if (!prompt) {
    ctx.status = 400;
    ctx.body = { ok: false, code: 'EMPTY_PROMPT', message: 'prompt 不能为空' };
    return;
  }
  if (prompt.length > 2000) {
    ctx.status = 400;
    ctx.body = { ok: false, code: 'PROMPT_TOO_LONG', message: 'prompt 过长（上限 2000 字）' };
    return;
  }

  // 调用 AI（限流/超时/重试 由 chat 内部统一处理）
  const { content, usage } = await chat({
    ip: ctx.ip || 'unknown',
    system: HTML_GEN_SYSTEM_PROMPT,
    user: buildUserPrompt(prompt),
    temperature: 0.3,
    maxTokens: 4096,
  });

  const { html, css, ok } = extractHtmlCss(content);
  if (!ok) {
    // 模型没返回可用 HTML
    throw new AIError(
      'AI_BAD_OUTPUT',
      'AI 未能生成有效的 HTML，请换一种描述重试',
      502,
    );
  }

  ctx.body = { ok: true, html, css, usage };
});

export default router;
