// Natijani sun'iy intellekt javobiga o'xshab pastga qarab birin-ketin chiqaradi.
// Matn SAYDAN bazasidan shablon bo'yicha tuziladi (server tomonida), bu yerda faqat ko'rsatiladi.
import { esc } from '../core.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function playStory(box, story, { onDone, ai } = {}) {
  const aiP = story.ai && ai ? ai().catch(() => null) : null;
  let cancelled = false, instant = false;
  const skip = () => { instant = true; };
  const stop = () => { cancelled = true; };
  const wait = async (ms) => { if (!instant) await sleep(ms); return !cancelled; };
  const keep = (el) => { if (!instant) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };

  async function typeLine(p, text) {
    p.classList.add('cursor');
    if (instant) { p.textContent = text; p.classList.remove('cursor'); return; }
    // Odam o'qib ulguradigan tezlik (~60 belgi/soniya); uzun matnda biroz tezroq.
    const step = text.length > 320 ? 2 : 1;
    for (let i = 0; i < text.length && !cancelled; i += step) {
      if (instant) break;
      p.textContent = text.slice(0, i + step);
      const ch = text[i];
      await sleep(/[.!?]/.test(ch) ? 180 : /[,;:]/.test(ch) ? 90 : 16);
    }
    p.textContent = text; p.classList.remove('cursor');
  }
  async function bubble(html0, lines, { dots = 300 } = {}) {
    const b = document.createElement('div'); b.className = 'bubble'; b.innerHTML = html0;
    box.appendChild(b); keep(b);
    const body = document.createElement('div'); b.appendChild(body);
    if (!instant) { body.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; if (!(await wait(dots))) return b; body.innerHTML = ''; }
    for (const ln of lines) {
      if (cancelled) return b;
      const p = document.createElement('p'); body.appendChild(p);
      await typeLine(p, ln);
      await wait(120);
    }
    return b;
  }

  async function run() {
    box.innerHTML = '';
    await bubble('<h3>Umumiy ko\'rinish</h3>', [story.intro], { dots: 450 });
    let n = 0;
    for (const s of story.sections) {
      if (cancelled) return;
      n++;
      const pill = s.badge ? `<span class="pill ${s.percent != null ? 'ok' : ''}">${esc(s.badge)}</span>` : '';
      await bubble(`<h3><span class="n">${n}</span>${esc(s.title)} ${pill}</h3>`, s.lines);
    }
    if (cancelled) return;
    // 5-bo'lim: ishlatilgan moddalar sharhi
    const b5 = document.createElement('div'); b5.className = 'bubble';
    b5.innerHTML = `<h3><span class="n">5</span>Ishlatilgan moddalar sharhi</h3>`;
    box.appendChild(b5); keep(b5);
    const list = document.createElement('div'); list.className = 'explain-list'; b5.appendChild(list);
    if (!story.explain.length) { const p = document.createElement('p'); p.textContent = "Bazamizdan aniq mos modda topilmadi, shuning uchun sharh berilmaydi."; list.appendChild(p); }
    if (!instant) { list.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; await wait(500); list.innerHTML = ''; }
    for (const e of story.explain) {
      if (cancelled) return;
      const d = document.createElement('div'); d.className = 'e';
      d.innerHTML = `<b>${esc(e.uz || e.inci)}</b>${e.uz ? ` <span class="muted inci">· ${esc(e.inci)}</span>` : ''}${e.role ? `<div class="role">${esc(e.role)}</div>` : ''}<div class="small"></div>`;
      const tgt = d.querySelector('.small');
      if (!e.text) tgt.innerHTML = '<span class="muted">Bu modda uchun bazada tavsif yozilmagan.</span>';
      list.appendChild(d); keep(d);
      if (e.text) await typeLine(tgt, e.text);
      await wait(instant ? 0 : 250);
      continue;
      list.appendChild(d); keep(d);
      await wait(instant ? 0 : 140);
    }
    if (story.unknownNote) {
      const u = await bubble('<h3>Bazamizda topilmagan moddalar</h3>', [story.unknownNote]);
      u.classList.add('unknown-box');
    }
    if (aiP) {
      const ab = await bubble('<h3>Oddiy tilda xulosa <span class="tag">AI</span></h3>', [], { dots: 0 });
      ab.insertAdjacentHTML('beforeend', '<span class="typing"><i></i><i></i><i></i></span>');
      const paras = await Promise.race([aiP, sleep(22000).then(() => null)]);
      ab.querySelector('.typing')?.remove();
      if (paras?.length) { for (const t of paras) { const p = document.createElement('p'); p.textContent = t; ab.appendChild(p); } const n = document.createElement('p'); n.className = 'small muted'; n.textContent = "Bu xulosa sun'iy intellekt yordamida SAYDAN bazasidagi ma'lumotlardan tuzildi; xato bo'lishi mumkin."; ab.appendChild(n); }
      else ab.remove();
    }
    if (cancelled) return;
    const d = document.createElement('div'); d.className = 'disc-box'; d.textContent = story.disclaimer; box.appendChild(d); keep(d);
    onDone?.();
  }
  run();
  return { skip, stop };
}
