/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * 把数据库里的 html/css/title 拼接成一份可独立运行的完整 HTML 文档，
 * 同时供 /preview/:id 和 /api/pages/:id/export 复用。
 */

/** 对 title 做 HTML 转义，防止注入到 <title> 标签 */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface BuildHtmlInput {
  title: string;
  html: string;
  css: string;
}

export function buildFullHtml({ title, html, css }: BuildHtmlInput): string {
  const safeTitle = escapeHtml(title || 'FlipBook Page');
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safeTitle}</title>
<style>
/* reset */
*,*::before,*::after{box-sizing:border-box}body,h1,h2,h3,h4,h5,h6,p,figure,blockquote,dl,dd{margin:0}html,body{min-height:100%}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Hiragino Sans GB','Microsoft YaHei',Arial,sans-serif;line-height:1.5;-webkit-font-smoothing:antialiased}img,picture,video,canvas,svg{display:block;max-width:100%}
/* user styles */
${css || ''}
</style>
</head>
<body>
${html || ''}
</body>
</html>
`;
}

/**
 * 将标题转成安全的文件名 slug（去非字符、空格转 -、限长）
 * 纯 ASCII + 中文保留，其余符号替换为 _
 */
export function safeFileName(title: string): string {
  const base = (title || 'page').trim().replace(/\s+/g, '-');
  // 移除 Windows 非法字符：\ / : * ? " < > |
  const cleaned = base.replace(/[\\/:*?"<>|]/g, '_').slice(0, 60);
  return cleaned || 'page';
}
