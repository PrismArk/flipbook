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
  const { content, usage, finishReason } = await chat({
    ip: ctx.ip || 'unknown',
    system: HTML_GEN_SYSTEM_PROMPT,
    user: buildUserPrompt(prompt),
    temperature: 0.3,
    // 8192 是 DeepSeek V3/V4 官方上限，避免 <style>/<body> 写到一半被截断
    maxTokens: 8192,
  });

  const { html, css, ok } = extractHtmlCss(content);
  if (!ok) {
    // === AI Generated Code Start edenxpzhang===
    // 模型没返回可用 HTML——把原文也带回去，前端展示调试日志，便于分析
    const e = new AIError(
      'AI_BAD_OUTPUT',
      'AI 未能生成有效的 HTML，请换一种描述重试',
      502,
    );
    (e as any).extra = { raw: content, usage };
    throw e;
    // === AI Generated Code End edenxpzhang===
  }

  // === AI Generated Code Start edenxpzhang===
  // 除了解析后的 html/css，同时把原始模型输出带回前端用于调试面板
  ctx.body = {
    ok: true,
    html,
    css,
    usage,
    raw: content,
    finishReason,
    model: (process.env.LLM_MODEL || process.env.NVIDIA_MODEL || '') || undefined,
  };
  // === AI Generated Code End edenxpzhang===
});

export default router;
