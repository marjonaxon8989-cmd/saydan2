import { playSplash } from './splash.js';
import { initLang, getLang, chooseLang, LANGS } from './i18n.js';
import { $, $$, html, state, api, refreshMe, loadConfig, parseHash, navigate, toast, errMsg, logoSvg, icon } from './core.js';
import { t } from './i18n.js';

const ROUTES = [
  ['/', () => import('./pages/home.js')], ['/how', () => import('./pages/home.js')],
  ['/analyze', () => import('./pages/analyze.js')], ['/analysis/:id', () => import('./pages/analysis.js')],
  ['/ingredients', () => import('./pages/library.js')], ['/ingredients/:id', () => import('./pages/ingredient.js')],
  ['/login', () => import('./pages/auth.js')], ['/register', () => import('./pages/auth.js')], ['/forgot', () => import('./pages/auth.js')],
  ['/reset', () => import('./pages/auth.js')], ['/verify', () => import('./pages/auth.js')], ['/verify-email-change', () => import('./pages/auth.js')],
  ['/account', () => import('./pages/account.js')], ['/account/:tab', () => import('./pages/account.js')],
  ['/pro', () => import('./pages/pro.js')], ['/diary', () => import('./pages/diary.js')], ['/diary/:tab', () => import('./pages/diary.js')],
  ['/shelf', () => import('./pages/shelf.js')], ['/compare', () => import('./pages/compare.js')], ['/barcode', () => import('./pages/barcode.js')],
  ['/community', () => import('./pages/community.js')], ['/community/:id', () => import('./pages/community.js')],
  ['/admin', () => import('./pages/admin.js')], ['/admin/:tab', () => import('./pages/admin.js')],
  ['/privacy', () => import('./pages/legal.js')], ['/terms', () => import('./pages/legal.js')],
];
function matchRoute(path) {
  for (const [pattern, loader] of ROUTES) {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
    const m = re.exec(path);
    if (m) return { loader, params: Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

let cleanup = null;
async function render() {
  const { path, query } = parseHash();
  const main = $('#main');
  if (cleanup) { try { cleanup(); } catch { /* */ } cleanup = null; }
  const m = matchRoute(path);
  document.body.classList.toggle('admin-mode', path === '/admin' || path.startsWith('/admin/'));
  document.body.classList.remove('side-open', 'drawer-open');
  renderHeader(path); renderSide(path, query);
  if (!m) { main.innerHTML = html`<div class="wrap section center"><h1>404</h1><p class="muted">Sahifa topilmadi.</p><a class="btn primary" href="#/">Bosh sahifa</a></div>`.__raw; return; }
  main.innerHTML = `<div class="loading">${t('common.loading')}</div>`;
  try {
    const mod = await m.loader();
    const res = await mod.default({ path, query, params: m.params, main });
    if (res?.html) main.innerHTML = res.html.__raw;
    if (res?.mount) { const c = await res.mount(main); if (typeof c === 'function') cleanup = c; }
    if (path === '/how') requestAnimationFrame(() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' }));
    else if (!res?.keepScroll) window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    import('./fx.js').then((m) => m.runFx(main)).catch(() => {});
  } catch (e) {
    console.error(e);
    main.innerHTML = html`<div class="wrap section"><div class="notice err">${errMsg(e)}</div></div>`.__raw;
  }
}

const seenKey = () => 'saydan_seen_' + (state.user?.id || 'guest');
const getSeen = () => { try { return JSON.parse(localStorage.getItem(seenKey()) || '[]'); } catch { return []; } };
const setSeen = (a) => { try { localStorage.setItem(seenKey(), JSON.stringify(a.slice(-80))); } catch { /* */ } };
async function initBell() {
  const btn = $('#bellBtn'), pop = $('#bellPop'), cnt = $('#bellCnt');
  if (!btn) return;
  let items = [];
  const paint = () => {
    const seen = getSeen(), unread = items.filter((i) => !seen.includes(i.id));
    cnt.hidden = !unread.length; cnt.textContent = unread.length;
    pop.innerHTML = `<div class="bp-h">Bildirishnomalar</div>` + (items.length ? items.map((i) => `<a class="bp-i ${seen.includes(i.id) ? '' : 'new'}" href="${i.link ? esc2(i.link) : '#/'}"><b>${esc2(i.title)}</b>${i.body ? `<span>${esc2(i.body)}</span>` : ''}</a>`).join('') : `<div class="bp-e">Yangi xabar yo'q</div>`);
  };
  try { items = (await api.get('/api/bell')).items || []; } catch { items = []; }
  paint();
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = pop.hidden; pop.hidden = !open; btn.setAttribute('aria-expanded', open);
    if (open) setSeen([...new Set([...getSeen(), ...items.map((i) => i.id)])]), setTimeout(() => { cnt.hidden = true; }, 400);
  });
  pop.addEventListener('click', () => { pop.hidden = true; });
  document.addEventListener('click', () => { pop.hidden = true; }, { once: true });
}
function renderHeader(path) {
  const u = state.user;
  const cur = (p, exact) => ((exact ? path === p : path === p || path.startsWith(p + '/')) ? 'aria-current="page"' : '');
  $('#header').innerHTML = `<div class="wrap nav">
    <button class="btn ghost side-toggle" id="sideToggle" aria-label="Menyuni ochish" aria-expanded="false">☰</button>
    <a class="brand" href="#/" aria-label="SAYDAN — bosh sahifa">${logoSvg.__raw}<span>SAYDAN</span></a>
    <nav class="nav-links" id="navLinks" aria-label="Asosiy">
      <a href="#/" ${cur('/', true)}>Bosh sahifa</a>
      <a href="#/how" ${cur('/how', true)}>${t('nav.how')}</a>
      <a href="#/ingredients" ${cur('/ingredients')}>${t('nav.ingredients')}</a>
      <a href="#/community" ${cur('/community')}>${t('nav.community')}</a>
    </nav>
    <div class="nav-actions" id="navActions">
      <div class="langsw" role="group" aria-label="Til / Language / Язык" data-notr>${LANGS.map(([c]) => `<button type="button" data-lang="${c}" class="${getLang() === c ? 'on' : ''}" aria-pressed="${getLang() === c}">${c.toUpperCase()}</button>`).join('')}</div>
      <div class="bellbox"><button class="bell" id="bellBtn" aria-label="Bildirishnomalar" aria-expanded="false">${icon('bell').__raw}<em id="bellCnt" hidden></em></button><div class="bellpop" id="bellPop" hidden></div></div>
      <a class="pro-pill" href="#/pro">Pro'ga o'tish</a>
      ${u ? `<a class="btn sm" href="#/account">${esc2(u.nickname)}</a><button class="btn sm ghost" id="logoutBtn">${t('nav.logout')}</button>`
          : `<a class="btn sm" href="#/login">${t('nav.login')}</a><a class="btn sm primary" href="#/register">${t('nav.register')}</a>`}
    </div></div>`;
  initBell();
  $$('.langsw [data-lang]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.lang !== getLang()) chooseLang(b.dataset.lang); }));
  $('#sideToggle')?.addEventListener('click', () => { const o = document.body.classList.toggle('side-open'); $('#sideToggle').setAttribute('aria-expanded', o); });
  $('#logoutBtn')?.addEventListener('click', async () => { try { await api.post('/api/auth/logout'); } catch { /* */ } state.user = null; state.csrf = null; await refreshMe(); toast('Tizimdan chiqdingiz.'); navigate('/'); });
}

let recentLoaded = null;
async function loadRecent() {
  if (!state.user) { recentLoaded = null; return []; }
  if (recentLoaded?.uid === state.user.id && Date.now() - recentLoaded.at < 20000) return recentLoaded.items;
  try {
    const r = await api.get('/api/analyses');
    const items = r.items.filter((i) => !i.locked).slice(0, 4);
    recentLoaded = { uid: state.user.id, at: Date.now(), items };
    return items;
  } catch { return []; }
}
function renderSide(path, query = {}) {
  const u = state.user;
  const on = (p, exact) => ((exact ? path === p : path === p || path.startsWith(p + '/')) ? 'aria-current="page"' : '');
  const used = state.usage;
  const pct = used && used.limit ? Math.min(100, Math.round((used.used / used.limit) * 100)) : 0;
  const li = (href, ic, label, extra = '', attrs = '') => `<a href="${href}" ${attrs}>${icon(ic).__raw}<span>${label}</span>${extra}</a>`;
  $('#side').innerHTML = `
    <a class="brand" href="#/" aria-label="SAYDAN — bosh sahifa">${logoSvg.__raw}<span>SAYDAN</span></a>
    <a class="new-btn" href="#/analyze?new=1">＋ Yangi tekshiruv</a>
    <div><div class="grp">Xizmatlar</div><nav>
      ${li('#/analyze', 'edit', 'Tarkibni tekshirish', '', on('/analyze'))}
      ${li('#/analyze?new=1&m=camera', 'camera', 'Yorliq rasmi')}
      ${li('#/barcode', 'barcode', 'Shtrix-kod', '<span class="tag gold">PRO</span>', on('/barcode'))}
      ${li('#/ingredients', 'search', 'Ingredientlar bazasi', '', on('/ingredients'))}
      ${li('#/account/skin', 'user', 'Mening terim', '', on('/account'))}
      ${li('#/community', 'chat', 'Sharhlar', '', on('/community'))}
      ${u ? li('#/diary', 'book', 'Kundalik', '', on('/diary')) + li('#/shelf', 'list', 'Javonim', '', on('/shelf')) + li('#/compare', 'scale', 'Solishtirish', '', on('/compare')) : ''}
      ${u?.role ? li('#/admin', 'shield', 'Boshqaruv') : ''}
    </nav></div>
    <div class="recent" id="recent"></div>
    <div class="acct">${u
      ? `<a class="who" href="#/account"><span class="av">${esc2((u.nickname || '?')[0].toUpperCase())}</span><span><b>${esc2(u.nickname)}</b><br><span class="small muted">${state.usage?.plan === 'pro' ? 'Pro' : 'Bepul'}${used ? `: ${used.used}/${used.limit} tekshiruv` : ''}</span></span></a>${used ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}`
      : `<b>Ro'yxatdan o'tmasdan ishlating</b><p class="small muted" style="margin:.3rem 0 .6rem">Tekshiruv bepul. Ro'yxatdan o'tsangiz, natijalar va sharhlar saqlanadi.</p><div class="row"><a class="btn sm" href="#/login">Kirish</a><a class="btn sm primary" href="#/register">Ro'yxatdan o'tish</a></div>`}</div>`;
  loadRecent().then((items) => {
    const box = $('#recent'); if (!box || !items.length) return;
    box.innerHTML = `<div class="grp">Oxirgi tekshiruvlar</div>` + items.map((i) => `<a href="#/analysis/${esc2(i.id)}">${esc2(i.product_name || 'Nomsiz mahsulot')}</a>`).join('');
  });
}
const esc2 = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderFooter() {
  $('#footer').innerHTML = `<div class="wrap footer-grid">
    <div><a class="brand" href="#/">${logoSvg.__raw}<span>SAYDAN</span></a><p class="muted small" style="margin-top:.6rem">${t('footer.tag')}</p><p class="small muted">${t('disclaimer')}</p><p class="small muted"><a href="#/login?admin=1">Admin kirish</a> · Versiya 8 · 25.11</p></div>
    <div><b class="serif gold">Platforma</b><a href="#/analyze">${t('nav.check')}</a><a href="#/ingredients">${t('nav.ingredients')}</a><a href="#/community">${t('nav.community')}</a><a href="#/pro">${t('nav.pro')}</a></div>
    <div><b class="serif gold">Huquqiy</b><a href="#/privacy">${t('footer.privacy')}</a><a href="#/terms">${t('footer.terms')}</a></div></div>`;
}

async function boot() {
  const sp = playSplash();
  await initLang();
  try { await Promise.all([refreshMe(), loadConfig()]); } catch (e) { console.error(e); }
  renderFooter();
  // UTM / referral kuzatuvi (shaxsiy ma'lumotsiz)
  const q = new URLSearchParams(location.search);
  if (q.has('utm_source') || q.has('ref')) {
    api.post('/api/track', { type: 'visit', utm_source: q.get('utm_source'), utm_medium: q.get('utm_medium'), utm_campaign: q.get('utm_campaign'), ref: q.get('ref') }).catch(() => {});
    history.replaceState(null, '', location.pathname + location.hash);
  } else if (!sessionStorage.getItem('visited')) { sessionStorage.setItem('visited', '1'); api.post('/api/track', { type: 'visit' }).catch(() => {}); }
  window.addEventListener('hashchange', render);
  // Xuddi shu havolani qayta bosganda (masalan "Yangi tekshiruv") sahifa yangilansin.
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); document.body.classList.remove('side-open', 'drawer-open'); render(); } });
  window.__rerender = render;
  document.getElementById('sideBack')?.addEventListener('click', () => document.body.classList.remove('side-open'));
  try { await render(); } finally { await sp.done; sp.hide(); }
}
// Uzoq vaqtdan keyin qaytilganda yoki orqaga (bfcache) kelganda animatsiya yana o'ynaydi
let hiddenAt = 0;
const replay = () => { const sp2 = playSplash(); sp2.done.then(() => sp2.hide()); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (hiddenAt && Date.now() - hiddenAt > 60000) { hiddenAt = 0; replay(); }
});
window.addEventListener('pageshow', (e) => { if (e.persisted) replay(); });
boot();
export { render };
