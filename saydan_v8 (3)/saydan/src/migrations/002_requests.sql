-- Foydalanuvchilar qidirgan yoki yorliqda uchragan, lekin bazada yo'q ingredientlar.
-- Admin bu ro'yxatdan keyinroq bazaga qo'shadi. Shaxsiy ma'lumot saqlanmaydi.
CREATE TABLE ingredient_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_norm TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'search',      -- search | label
  hits INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'new',         -- new | added | ignored
  first_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX ingredient_requests_status ON ingredient_requests(status, hits);
