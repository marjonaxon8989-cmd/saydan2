// Qo'ng'iroqcha bildirishnomalari. Mehmon, Free va Pro uchun alohida; o'qilganlik holati brauzerda saqlanadi.
import { route, HttpError } from '../http.mjs';
import { db } from '../db.mjs';
import { clampStr } from '../util.mjs';
import { audit } from '../audit.mjs';
import { activeSubscription } from '../entitlements.mjs';
import { can } from '../roles.mjs';

const DAY = 86400000;
route('GET', '/api/bell', async (ctx) => {
  const u = ctx.user;
  const items = [];
  const plan = u ? ctx.plan : 'guest';
  if (!u) {
    items.push({ id: 'sys-guest', title: "Ro'yxatdan o'ting", body: "Natijalar tarixi, sharhlar va tezroq kirish uchun qisqa ro'yxatdan o'ting. Tekshiruv bepul.", link: '#/register' });
  } else {
    if (u.email_verified !== 1) items.push({ id: 'sys-verify', title: 'Emailingizni tasdiqlang', body: "Pochtangizga yuborilgan havolani bosing.", link: '#/account' });
    if (plan === 'pro') {
      const sub = activeSubscription(u.id);
      if (sub) {
        const days = Math.ceil((new Date(sub.period_end).getTime() - Date.now()) / DAY);
        items.push(days <= 7
          ? { id: `sys-proend-${String(sub.period_end).slice(0, 10)}`, title: `Pro obunangiz ${days} kundan keyin tugaydi`, body: "Uzilishsiz foydalanish uchun obunani yangilang.", link: '#/pro' }
          : { id: 'sys-pro', title: 'Pro obunangiz faol', body: `${String(sub.period_end).slice(0, 10)} gacha amal qiladi.`, link: '#/pro' });
      }
    } else {
      items.push({ id: 'sys-free', title: "Pro'da ko'proq imkoniyat", body: "Allergen tekshiruvi, arzonroq muqobillar va to'liq tarix.", link: '#/pro' });
    }
  }
  const rows = db().prepare("SELECT id, title, body, link, created_at FROM site_notices WHERE active = 1 AND audience IN ('all', ?) ORDER BY id DESC LIMIT 20").all(plan === 'guest' ? 'guest' : plan);
  for (const r of rows) items.push({ id: `n${r.id}`, title: r.title, body: r.body, link: r.link, at: r.created_at });
  return { items };
});

route('GET', '/api/admin/notices', { auth: 'required', perm: 'marketing.read' }, async () => ({
  items: db().prepare('SELECT * FROM site_notices ORDER BY id DESC LIMIT 100').all(),
}));
route('POST', '/api/admin/notices', { auth: 'required', perm: 'marketing.write', csrf: true }, async (ctx) => {
  const b = await ctx.json();
  const title = clampStr(b.title, 90), body = clampStr(b.body, 300);
  const audience = ['all', 'free', 'pro', 'guest'].includes(b.audience) ? b.audience : 'all';
  let link = clampStr(b.link, 120) || null;
  if (link && !/^#\//.test(link)) link = null;      // faqat sayt ichidagi havolalar
  if (title.length < 3) throw new HttpError(400, 'invalid', "Sarlavha kamida 3 belgi bo'lsin.");
  const r = db().prepare('INSERT INTO site_notices(audience, title, body, link, created_by) VALUES (?,?,?,?,?)').run(audience, title, body, link, ctx.user.id);
  audit(ctx.user.id, 'notification_created', String(r.lastInsertRowid), { audience });
  return { ok: true, id: Number(r.lastInsertRowid) };
});
route('DELETE', '/api/admin/notices/:id', { auth: 'required', perm: 'marketing.write', csrf: true }, async (ctx) => {
  db().prepare('UPDATE site_notices SET active = 0 WHERE id = ?').run(parseInt(ctx.params.id, 10));
  return { ok: true };
});
