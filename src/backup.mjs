// Avtomatik zaxira: bazaning nusxasi data/backups/ ga (ishga tushganda va har 6 soatda), oxirgi 14 tasi saqlanadi.
import fs from 'node:fs';
import path from 'node:path';
import { db } from './db.mjs';
import { cfg } from './config.mjs';

export function makeBackup() {
  const dir = path.join(cfg().dataDir, 'backups');
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
  const file = path.join(dir, `saydan-${stamp}.db`);
  if (fs.existsSync(file)) return file;
  db().exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const old = fs.readdirSync(dir).filter((f) => /^saydan-.*\.db$/.test(f)).sort().slice(0, -14);
  for (const f of old) { try { fs.unlinkSync(path.join(dir, f)); } catch { /* ignore */ } }
  return file;
}
