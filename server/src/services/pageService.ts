/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * Pages table CRUD, thin wrapper around better-sqlite3 prepared statements.
 */
import { db } from '../db';

export interface PageRow {
  id: number;
  title: string;
  prompt: string | null;
  html: string;
  css: string;
  gjs_data: string | null;
  created_at: string;
  updated_at: string;
}

export interface PageSummary {
  id: number;
  title: string;
  prompt: string | null;
  created_at: string;
  updated_at: string;
}

export interface PageCreateInput {
  title?: string;
  prompt?: string;
  html?: string;
  css?: string;
  gjsData?: string;
}

export interface PageUpdateInput {
  title?: string;
  html?: string;
  css?: string;
  gjsData?: string;
}

const listStmt = db.prepare(
  `SELECT id, title, prompt, created_at, updated_at
     FROM pages
    ORDER BY updated_at DESC, id DESC
    LIMIT ?`,
);

const getStmt = db.prepare(`SELECT * FROM pages WHERE id = ?`);

const insertStmt = db.prepare(
  `INSERT INTO pages (title, prompt, html, css, gjs_data)
   VALUES (@title, @prompt, @html, @css, @gjs_data)`,
);

const deleteStmt = db.prepare(`DELETE FROM pages WHERE id = ?`);

export function listPages(limit = 50): PageSummary[] {
  return listStmt.all(limit) as PageSummary[];
}

export function getPage(id: number): PageRow | undefined {
  return getStmt.get(id) as PageRow | undefined;
}

export function createPage(input: PageCreateInput): number {
  const info = insertStmt.run({
    title: input.title?.trim() || '未命名页面',
    prompt: input.prompt ?? null,
    html: input.html ?? '',
    css: input.css ?? '',
    gjs_data: input.gjsData ?? null,
  });
  return Number(info.lastInsertRowid);
}

/** 动态拼 UPDATE，只更新传入的字段；始终刷新 updated_at */
export function updatePage(id: number, input: PageUpdateInput): boolean {
  const sets: string[] = [];
  const params: Record<string, unknown> = { id };
  if (input.title !== undefined) {
    sets.push('title = @title');
    params.title = input.title.trim() || '未命名页面';
  }
  if (input.html !== undefined) {
    sets.push('html = @html');
    params.html = input.html;
  }
  if (input.css !== undefined) {
    sets.push('css = @css');
    params.css = input.css;
  }
  if (input.gjsData !== undefined) {
    sets.push('gjs_data = @gjs_data');
    params.gjs_data = input.gjsData;
  }
  if (sets.length === 0) return false;
  sets.push("updated_at = datetime('now','localtime')");
  const sql = `UPDATE pages SET ${sets.join(', ')} WHERE id = @id`;
  const info = db.prepare(sql).run(params);
  return info.changes > 0;
}

export function deletePage(id: number): boolean {
  const info = deleteStmt.run(id);
  return info.changes > 0;
}
