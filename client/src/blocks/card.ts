/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * Card block: 3-column feature cards.
 */
import type { Editor } from 'grapesjs';

export default function registerCard(editor: Editor) {
  editor.BlockManager.add('fb-cards', {
    label: '三列卡片',
    category: '基础区块',
    media: `<svg viewBox="0 0 24 24" width="28" height="28"><rect x="2" y="7" width="6" height="10" rx="1" fill="#37b24d" opacity=".6"/><rect x="9" y="7" width="6" height="10" rx="1" fill="#37b24d" opacity=".6"/><rect x="16" y="7" width="6" height="10" rx="1" fill="#37b24d" opacity=".6"/></svg>`,
    content: `
<section class="fb-cards" style="padding:64px 24px;background:#f8f9fa;">
  <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;">
    <div style="background:#fff;padding:28px;border-radius:10px;box-shadow:0 2px 12px rgba(0,0,0,.06);">
      <div style="width:44px;height:44px;border-radius:10px;background:#e7f5ff;margin-bottom:16px;"></div>
      <h3 style="margin:0 0 8px;font-size:18px;">特性一</h3>
      <p style="margin:0;color:#666;line-height:1.6;">简短描述此特性的价值和带给用户的好处。</p>
    </div>
    <div style="background:#fff;padding:28px;border-radius:10px;box-shadow:0 2px 12px rgba(0,0,0,.06);">
      <div style="width:44px;height:44px;border-radius:10px;background:#e6fcf5;margin-bottom:16px;"></div>
      <h3 style="margin:0 0 8px;font-size:18px;">特性二</h3>
      <p style="margin:0;color:#666;line-height:1.6;">简短描述此特性的价值和带给用户的好处。</p>
    </div>
    <div style="background:#fff;padding:28px;border-radius:10px;box-shadow:0 2px 12px rgba(0,0,0,.06);">
      <div style="width:44px;height:44px;border-radius:10px;background:#fff4e6;margin-bottom:16px;"></div>
      <h3 style="margin:0 0 8px;font-size:18px;">特性三</h3>
      <p style="margin:0;color:#666;line-height:1.6;">简短描述此特性的价值和带给用户的好处。</p>
    </div>
  </div>
</section>
    `.trim(),
  });
}
