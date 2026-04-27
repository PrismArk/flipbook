/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * 把大模型返回的文本拆成 { html, css }，供 GrapesJS 分别 setComponents / setStyle。
 *
 * 处理流程：
 * 1. 去掉 markdown 代码块包裹（```html ... ``` / ``` ... ```）
 * 2. 抽取全部 <style>...</style> 内容合并为 css
 * 3. 抽取 <body>...</body> 内部作为 html；无 body 时兜底用整个正文
 * 4. 若完全没拿到 HTML 标签，视为失败返回空
 */

export interface ExtractResult {
  html: string;
  css: string;
  /** 是否识别到 HTML 结构 */
  ok: boolean;
}

/** 去除首尾的 markdown 代码块 */
function stripCodeFence(raw: string): string {
  let s = raw.trim();
  // ```lang\n ... \n```
  const fence = /^```[a-zA-Z0-9_-]*\s*\n([\s\S]*?)\n?```$/;
  const m = s.match(fence);
  if (m) return m[1].trim();
  // 纯 ``` 包裹
  if (s.startsWith('```') && s.endsWith('```')) {
    s = s.slice(3, -3).trim();
    // 可能第一行是语言标记
    const nl = s.indexOf('\n');
    if (nl > 0 && /^[a-zA-Z0-9_-]+$/.test(s.slice(0, nl).trim())) {
      s = s.slice(nl + 1);
    }
  }
  return s.trim();
}

/** 抽取并移除所有 <style>...</style>，返回合并后的 css + 剩余文本 */
function splitStyles(input: string): { css: string; rest: string } {
  const styleRe = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  const cssChunks: string[] = [];
  const rest = input.replace(styleRe, (_, inner) => {
    cssChunks.push(String(inner).trim());
    return '';
  });
  return { css: cssChunks.join('\n\n').trim(), rest };
}

/** 抽取 <body>...</body> 内部；无 body 时返回剔除 <html><head> 后的主体 */
function extractBody(input: string): string {
  const bodyMatch = input.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) return bodyMatch[1].trim();

  // 兜底：去掉 <!doctype>、<html>、<head>...</head> 这类结构标签
  let s = input
    .replace(/<!doctype[^>]*>/gi, '')
    .replace(/<\/?html[^>]*>/gi, '')
    .replace(/<head[\s\S]*?<\/head>/gi, '')
    .replace(/<\/?body[^>]*>/gi, '');
  return s.trim();
}

export function extractHtmlCss(raw: string): ExtractResult {
  if (!raw) return { html: '', css: '', ok: false };

  const cleaned = stripCodeFence(raw);
  const { css, rest } = splitStyles(cleaned);
  const html = extractBody(rest);

  const ok = /<[a-zA-Z][\s\S]*?>/.test(html); // 至少要有一个 HTML 标签
  return { html, css, ok };
}
