/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * Footer block.
 */
import type { Editor } from 'grapesjs';

export default function registerFooter(editor: Editor) {
  editor.BlockManager.add('fb-footer', {
    label: 'Footer',
    category: '基础区块',
    media: `<svg viewBox="0 0 24 24" width="28" height="28"><rect x="3" y="15" width="18" height="6" rx="1" fill="#495057" opacity=".6"/><rect x="6" y="17" width="4" height="1" fill="#fff"/><rect x="12" y="17" width="4" height="1" fill="#fff"/></svg>`,
    content: `
<footer class="fb-footer" style="background:#212529;color:#adb5bd;padding:40px 24px;">
  <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:32px;">
    <div>
      <h4 style="color:#fff;margin:0 0 12px;">品牌名称</h4>
      <p style="margin:0;line-height:1.6;font-size:14px;">一句话描述品牌使命，让访客了解你的核心价值。</p>
    </div>
    <div>
      <h5 style="color:#fff;margin:0 0 12px;font-size:14px;">产品</h5>
      <a href="#" style="display:block;color:#adb5bd;text-decoration:none;margin-bottom:6px;font-size:14px;">特性</a>
      <a href="#" style="display:block;color:#adb5bd;text-decoration:none;margin-bottom:6px;font-size:14px;">定价</a>
    </div>
    <div>
      <h5 style="color:#fff;margin:0 0 12px;font-size:14px;">公司</h5>
      <a href="#" style="display:block;color:#adb5bd;text-decoration:none;margin-bottom:6px;font-size:14px;">关于</a>
      <a href="#" style="display:block;color:#adb5bd;text-decoration:none;margin-bottom:6px;font-size:14px;">联系</a>
    </div>
    <div>
      <h5 style="color:#fff;margin:0 0 12px;font-size:14px;">支持</h5>
      <a href="#" style="display:block;color:#adb5bd;text-decoration:none;margin-bottom:6px;font-size:14px;">文档</a>
      <a href="#" style="display:block;color:#adb5bd;text-decoration:none;margin-bottom:6px;font-size:14px;">帮助中心</a>
    </div>
  </div>
  <div style="max-width:1100px;margin:32px auto 0;padding-top:24px;border-top:1px solid #343a40;text-align:center;font-size:13px;">
    © 2026 Brand Name. All rights reserved.
  </div>
</footer>
    `.trim(),
  });
}
