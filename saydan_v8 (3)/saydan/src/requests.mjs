// Bazada topilmagan ingredient nomlarini sanash (admin keyinroq bazaga qo'shadi).
import { db } from './db.mjs';
import { normInci, clampStr } from './util.mjs';

export function noteMissing(name, source = 'search') {
  const n = clampStr(String(name ?? ''), 90).trim();
  const norm = normInci(n);
  if (n.length < 3 || norm.length < 3 || /^[\d\W]+$/.test(n)) return false;
  db().prepare(`INSERT INTO ingredient_requests(name_norm, name, source) VALUES (?,?,?)
    ON CONFLICT(name_norm) DO UPDATE SET hits = hits + 1, last_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`).run(norm, n, source);
  return true;
}
