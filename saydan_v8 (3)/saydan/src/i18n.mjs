// Server tomonidagi tarjima: javob JSON ichidagi o'zbekcha matnlarni so'ralgan tilga o'giradi (lug'atda bo'lsa).
import fs from 'node:fs';
import { makeTr, preCir } from '../public/js/trcore.mjs';
const LANGS = ['ru', 'en'];
const fns = {};
function get(lang) {
  if (!LANGS.includes(lang)) return null;
  if (!fns[lang]) {
    try { fns[lang] = makeTr(JSON.parse(fs.readFileSync(new URL(`../public/i18n/${lang}.json`, import.meta.url), 'utf8'))); }
    catch { fns[lang] = null; }
  }
  return fns[lang];
}
export function langOf(req) {
  const l = String(req.headers['x-lang'] || '').toLowerCase();
  return LANGS.includes(l) ? l : 'uz';
}
const SKIP = new Set(['inci', 'raw', 'text', 'name', 'brand', 'body', 'nickname', 'email', 'hints', 'imageId', 'sources', 'source_urls', 'url', 'urls', 'sccs', 'link']);
export function translateJson(lang, v, key = '') {
  const tr = get(lang);
  if (!tr) return v;
  const walk = (x, k) => {
    if (typeof x === 'string') return SKIP.has(k) ? x : tr(preCir(x));
    if (Array.isArray(x)) return x.map((y) => walk(y, k));
    if (x && typeof x === 'object') { const o = {}; for (const [kk, vv] of Object.entries(x)) o[kk] = walk(vv, kk); return o; }
    return x;
  };
  return walk(v, key);
}
