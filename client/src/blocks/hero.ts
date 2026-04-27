/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * Hero block: large title + subtitle + CTA button, ready to drag into canvas.
 */
import type { Editor } from 'grapesjs';

export default function registerHero(editor: Editor) {
  editor.BlockManager.add('fb-hero', {
    label: 'Hero',
    category: '基础区块',
    media: `<svg viewBox="0 0 24 24" width="28" height="28"><rect x="3" y="5" width="18" height="14" rx="2" fill="#4c6ef5" opacity=".25"/><rect x="6" y="9" width="12" height="2" rx="1" fill="#4c6ef5"/><rect x="6" y="13" width="8" height="1.5" rx=".75" fill="#4c6ef5" opacity=".6"/></svg>`,
    content: `
<section class="fb-hero" style="padding:80px 24px;text-align:center;background:linear-gradient(135deg,#4c6ef5 0%,#15aabf 100%);color:#fff;">
  <h1 style="font-size:44px;margin:0 0 16px;font-weight:700;">欢迎来到我的网站</h1>
  <p style="font-size:18px;margin:0 0 32px;opacity:.9;">这是一行简短有力的副标题，用于介绍核心价值。</p>
  <a href="#" style="display:inline-block;padding:12px 32px;background:#fff;color:#4c6ef5;border-radius:6px;text-decoration:none;font-weight:600;">立即开始</a>
</section>
    `.trim(),
  });
}
