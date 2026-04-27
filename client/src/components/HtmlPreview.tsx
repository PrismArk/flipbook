/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * 用 iframe sandbox 预览 AI 生成的 HTML + CSS。
 * 阶段二只做只读预览；阶段三会在 Editor 页换成 GrapesJS 可编辑画布。
 */
import { useMemo } from 'react';

export interface HtmlPreviewProps {
  html: string;
  css: string;
  height?: number | string;
}

export default function HtmlPreview({ html, css, height = 600 }: HtmlPreviewProps) {
  const srcDoc = useMemo(() => {
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${css}</style>
</head>
<body>${html}</body>
</html>`;
  }, [html, css]);

  return (
    <iframe
      title="preview"
      srcDoc={srcDoc}
      sandbox="allow-same-origin"
      style={{
        width: '100%',
        height,
        border: '1px solid #eee',
        borderRadius: 8,
        background: '#fff',
      }}
    />
  );
}
