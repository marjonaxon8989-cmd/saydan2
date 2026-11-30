// Tarjima yadrosi: brauzer ham, server ham ishlatadi. Lug'at: { exact: {uz: tarjima}, pat: [[shablon_with_{}, tarjima]] }.
// Hech narsa uydirilmaydi: lug'atda bo'lmagan matn o'zgarishsiz (o'zbekcha) qoladi.
export function makeTr(dict) {
  const exact = dict.exact || {};
  const pats = (dict.pat || []).map(([u, t]) => [new RegExp('^' + u.split('{}').map((x) => x.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('(.+?)') + '$', 's'), t]);
  const cache = new Map();
  const fill = (tpl, groups) => { let i = 0; return tpl.replace(/\{\}/g, () => groups[i++] ?? ''); };
  function tr(s) {
    if (typeof s !== 'string' || s.length < 2) return s;
    if (cache.has(s)) return cache.get(s);
    const r = run(s); if (cache.size < 20000) cache.set(s, r); return r;
  }
  function run(s) {
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    const c = s.trim();
    if (!c || !/[A-Za-zА-Яа-я]/.test(c)) return s;
    const wrap = (x) => lead + x + trail;
    if (exact[c] !== undefined) return wrap(exact[c]);
    if (c.includes('\n')) { const parts = c.split('\n'); const o = parts.map((p) => tr(p)); return o.every((x, i) => x === parts[i]) ? s : wrap(o.join('\n')); }
    if (c.startsWith('• ')) { const r = tr(c.slice(2)); return r === c.slice(2) ? s : wrap('• ' + r); }
    for (const [re, tpl] of pats) { const m = re.exec(c); if (m) return wrap(fill(tpl, m.slice(1).map((g) => tr(g)))); }
    if (c.endsWith('.') && exact[c.slice(0, -1)] !== undefined) return wrap(exact[c.slice(0, -1)] + '.');
    if (c.includes('; ') || c.includes('.; ')) { const parts = c.split(/(?:\.)?; /); if (parts.length > 1) { const o = parts.map((p) => tr(p)); if (o.some((x, i) => x !== parts[i])) return wrap(o.join('; ')); } }
    const sent = c.split(/(?<=[.!?])\s+/);
    if (sent.length > 1) { const o = sent.map((p) => tr(p)); if (o.some((x, i) => x !== sent[i])) return wrap(o.join(' ')); }
    return s;
  }
  return tr;
}
// Matn ichidagi CIR inglizcha hisobot nomini o'zbekcha jumlaga almashtiradi (tarjimadan oldin).
const CIR_NOTE = "AQSH kosmetika ingredientlari ekspert kengashi (CIR) bu ingredientni xavfsizlik bo'yicha ko'rib chiqqan";
export function preCir(v) {
  if (typeof v !== 'string') return v;
  return v
    .replace(/AQSH Cosmetic Ingredient Review \(CIR\) ekspert paneli ushbu ingredientni quyidagi hisobotda ko'rib chiqqan:[^\n]*?(?=\.\s+(?:EU|CIR|Homilad)|\.?\n|\.?$)/g, CIR_NOTE)
    .replace(/CIR ekspert paneli xavfsizlik hisobotida ko'rib chiqilgan:[^\n]*?(?=\.\s+(?:EU|CIR|Homilad)|\.?\n|\.?$)/g, CIR_NOTE);
}
