/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * Generic Section block: empty colored container for layout.
 */
import type { Editor } from 'grapesjs';

export default function registerSection(editor: Editor) {
  editor.BlockManager.add('fb-section', {
    label: '通用分块',
    category: '基础区块',
    media: `<svg viewBox="0 0 24 24" width="28" height="28"><rect x="3" y="6" width="18" height="12" rx="1" fill="none" stroke="#868e96" stroke-dasharray="2 2"/></svg>`,
    content: `
<section class="fb-section" style="padding:64px 24px;background:#ffffff;">
  <div style="max-width:900px;margin:0 auto;text-align:center;">
    <h2 style="font-size:32px;margin:0 0 16px;color:#212529;">分块标题</h2>
    <p style="font-size:16px;color:#495057;line-height:1.7;margin:0;">双击文字可修改内容，拖拽边缘可调整尺寸。把任意区块拖入此容器即可嵌套布局。</p>
  </div>
</section>
    `.trim(),
  });
}
