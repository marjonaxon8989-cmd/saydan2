// Til qatlami: uz (asl matnlar) | ru | en. Boshqa tillardagi matnlar lug'at (public/i18n/*.json) orqali DOM ga qo'llanadi.
import uz from './uz.js';
import { makeTr } from './trcore.mjs';
const dicts = { uz };
export const LANGS = [['uz', "O'zbekcha"], ['ru', 'Русский'], ['en', 'English']];
let lang = 'uz', tr = null;
export const getLang = () => lang;
export function setLang(l) { if (LANGS.some((x) => x[0] === l)) { lang = l; document.documentElement.lang = l; } }
export function t(key, vars = {}) {
  const s = dicts[lang]?.[key] ?? dicts.uz[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}
export function chooseLang(l) { try { localStorage.setItem('saydan_lang', l); } catch { /* */ } location.reload(); }

const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const orig = new WeakMap();   // tugun -> asl o'zbekcha matn
function textNode(n) {
  const p = n.parentElement;
  if (!p || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(p.tagName) || document.body.classList.contains('admin-mode') || p.closest('[data-notr]')) return;
  const cur = n.nodeValue, o = orig.get(n);
  if (o && o.out === cur) return;           // allaqachon o'girilgan
  const r = tr(cur);
  if (r !== cur) { orig.set(n, { src: cur, out: r }); n.nodeValue = r; }
}
function attrs(el) {
  if (document.body.classList.contains('admin-mode') || el.closest?.('[data-notr]')) return;
  for (const a of ATTRS) { const v = el.getAttribute?.(a); if (v) { const r = tr(v); if (r !== v) el.setAttribute(a, r); } }
}
function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) return textNode(root);
  if (root.nodeType !== 1) return;
  attrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n; while ((n = w.nextNode())) { if (n.nodeType === 3) textNode(n); else attrs(n); }
}
export async function initLang() {
  let l = 'uz';
  try { l = localStorage.getItem('saydan_lang') || 'uz'; } catch { /* */ }
  setLang(l);
  if (l === 'uz') return;
  try { const d = await (await fetch(`/i18n/${l}.json`)).json(); tr = makeTr(d); } catch { return; }
  document.title = tr(document.title);
  walk(document.body);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') textNode(m.target);
      else if (m.type === 'attributes') attrs(m.target);
      else m.addedNodes.forEach((n) => walk(n));
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
