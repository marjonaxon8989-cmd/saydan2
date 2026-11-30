-- Admin yuboradigan bildirishnomalar. audience: all | free | pro | guest
CREATE TABLE site_notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  audience TEXT NOT NULL DEFAULT 'all' CHECK (audience IN ('all','free','pro','guest')),
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  active INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_site_notices_active ON site_notices(active, id);
