/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 */
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

// 确保 DB 目录存在
const dbAbsPath = path.isAbsolute(config.dbPath)
  ? config.dbPath
  : path.resolve(process.cwd(), config.dbPath);

const dbDir = path.dirname(dbAbsPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(dbAbsPath);
db.pragma('journal_mode = WAL');

// 初始化表结构（内联，避免编译后找不到 sql 文件）
const SCHEMA = `
CREATE TABLE IF NOT EXISTS pages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL DEFAULT '未命名页面',
  prompt     TEXT,
  html       TEXT    NOT NULL DEFAULT '',
  css        TEXT    NOT NULL DEFAULT '',
  gjs_data   TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;
db.exec(SCHEMA);

console.log(`[db] SQLite ready at: ${dbAbsPath}`);
