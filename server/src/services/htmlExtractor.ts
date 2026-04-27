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

/** 去除 markdown 代码块围栏，容忍多种格式：
 *  1. 首尾完整包裹：```html\n...\n``` 
 *  2. 前后有解释文字：好的\n```html\n...\n```\n希望对你有帮助
 *  3. 只有开围栏无闭围栏（被截断）：```html\n...
 *  4. 开围栏后未换行：```html<!DOCTYPE html>...
 */
function stripCodeFence(raw: string): string {
  let s = raw.trim();

  // 优先：用宽松的"搜索"模式匹配任意位置的围栏代码块
  // 允许 ```lang 后没换行，允许结尾无 ```
  const loose = /```[a-zA-Z0-9_-]*\s*([\s\S]*?)(?:```|$)/;
  const m = s.match(loose);
  if (m && m[1]) {
    const inner = m[1].trim();
    // 只在提取后的内容看起来确实是 HTML 时才采用（避免误伤）
    if (/<[a-zA-Z!][\s\S]*?>/.test(inner)) {
      return inner;
    }
  }

  // 兜底：去掉可能的残留围栏字符
  s = s.replace(/^```[a-zA-Z0-9_-]*\s*\n?/, '').replace(/\n?```\s*$/, '');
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

// === AI Generated Code Start edenxpzhang===
/**
 * 兜底清洗已入库字段（html / css）中可能残留的 markdown 围栏。
 *
 * 适用场景：历史数据在早期 stripCodeFence 尚未修复时被写入，首部残留 ```html / ```css / ```；
 * 或者 LLM 在结构里插入了孤立的 ``` 行。此函数只做"安全剔除"，不改变真实内容。
 *
 * 规则：
 *   1. 去掉开头的 ```xxx（可带语言标识）和结尾的 ```
 *   2. 去掉正文中独占一行的 ``` / ```html / ```css 行
 *   3. 不触碰任何 <tag> 或 { } 内部内容
 */
export function sanitizeStoredHtml(input: string | null | undefined): string {
  if (!input) return '';
  let s = String(input);

  // 1. 去掉首部的 ```lang（可能带换行，也可能紧跟内容）
  s = s.replace(/^\s*```[a-zA-Z0-9_-]*\s*\r?\n?/, '');
  // 2. 去掉尾部的 ```
  s = s.replace(/\r?\n?```\s*$/, '');
  // 3. 去掉正文中独占一行的围栏（前后只有空白）
  s = s.replace(/^[ \t]*```[a-zA-Z0-9_-]*[ \t]*\r?\n/gm, '');

  return s;
}
// === AI Generated Code End edenxpzhang===
