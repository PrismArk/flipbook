/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * 一次性数据维护任务：服务启动时执行。
 *
 * 目前包含：
 *   cleanupLegacyCodeFences —— 清洗历史数据中 html/css 字段残留的 markdown 围栏
 *     （早期 stripCodeFence 未修复时写入的脏数据）。
 *     幂等：清洗后的内容不会再被二次清洗；无变化的行不写库。
 */
import { db } from '../db';
import { sanitizeStoredHtml } from './htmlExtractor';

interface PageRow {
  id: number;
  html: string;
  css: string;
}

/**
 * 扫描 pages 表，把 html / css 里残留的 ```html / ``` 等围栏剔除并写回。
 * 返回清洗统计，便于启动日志展示。
 */
export function cleanupLegacyCodeFences(): { scanned: number; cleaned: number } {
  const rows = db
    .prepare('SELECT id, html, css FROM pages')
    .all() as PageRow[];

  if (rows.length === 0) {
    return { scanned: 0, cleaned: 0 };
  }

  const update = db.prepare(
    'UPDATE pages SET html = ?, css = ? WHERE id = ?',
  );
  // 只更新 html/css；updated_at 不在 SET 列表里，保持原值（schema 无 ON UPDATE 触发器）

  const run = db.transaction((items: PageRow[]) => {
    let cleaned = 0;
    for (const r of items) {
      const newHtml = sanitizeStoredHtml(r.html);
      const newCss = sanitizeStoredHtml(r.css);
      if (newHtml !== r.html || newCss !== r.css) {
        update.run(newHtml, newCss, r.id);
        cleaned += 1;
      }
    }
    return cleaned;
  });

  const cleaned = run(rows);
  return { scanned: rows.length, cleaned };
}
