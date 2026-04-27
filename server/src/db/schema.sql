-- FlipBook SQLite Schema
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
