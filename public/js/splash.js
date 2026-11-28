// SAYDAN ochilish animatsiyasi: tomchi -> barg -> "S" -> harflar yig'iladi -> kosmetik belgilar -> yana nomga aylanadi.
// Har safar sahifa ochilganda (va uzoq vaqtdan keyin qaytilganda) o'ynaydi. Bosish/Esc bilan o'tkazib yuboriladi.
const TOTAL = 6400;
const EASE = 'cubic-bezier(.16,1,.3,1)', SPRING = 'cubic-bezier(.34,1.56,.64,1)', EIN = 'cubic-bezier(.6,0,.9,.4)';
const LEAF = '<svg viewBox="0 0 48 48" fill="none"><path d="M24 42c-1-10-7-15-14-17 1-9 8-15 17-15 7 0 12 4 12 12 0 10-6 18-15 20z" stroke="#EBCB98" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 42c0-8 3-15 9-21" stroke="#69C69B" stroke-width="1.8" stroke-linecap="round"/><path d="M15 27c4 0 7 2 9 6" stroke="#EBCB98" stroke-width="1.4" stroke-linecap="round"/></svg>';
const BOTTLE = '<svg viewBox="0 0 48 64" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="15" y="4" width="18" height="14" rx="7" fill="#69C69B22" stroke="#69C69B" stroke-width="2"/><rect x="19" y="18" width="10" height="7" fill="none" stroke="#EBCB98" stroke-width="2"/><rect x="8" y="25" width="32" height="34" rx="8" fill="#EBCB9816" stroke="#EBCB98" stroke-width="2"/><path d="M24 36c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z" fill="#69C69B55" stroke="#69C69B" stroke-width="1.6"/></svg>';
const JAR = '<svg viewBox="0 0 64 56" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="52" height="14" rx="5" fill="#EBCB9822" stroke="#EBCB98" stroke-width="2"/><path d="M10 20h44v24a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#69C69B14" stroke="#69C69B" stroke-width="2"/><path d="M20 32h24" stroke="#EBCB98" stroke-width="2"/></svg>';
const WORD = 'SAYDAN';
const SCATTER = [[0, 0, 0], [-320, -170, -80], [260, 190, 70], [-240, 210, 110], [330, -150, -60], [-60, -230, 40]];

export function mountSplash() {
  let el = document.getElementById('splash');
  if (!el) { el = document.createElement('div'); el.id = 'splash'; el.className = 'splash'; el.setAttribute('aria-hidden', 'true'); document.body.prepend(el); }
  el.classList.remove('hide');
  el.innerHTML = `<div class="sp-stage">
    <div class="sp-c"><div class="sp-drop"></div></div>
    <div class="sp-c"><div class="sp-ring"></div></div>
    <div class="sp-c"><div class="sp-leaf">${LEAF}</div></div>
    <div class="sp-c"><div class="sp-word">${[...WORD].map((c) => `<span class="sp-l">${c}</span>`).join('')}</div></div>
    <div class="sp-c sp-icons"><div class="sp-ic">${BOTTLE}</div><div class="sp-ic">${JAR}</div><div class="sp-ic">${LEAF}</div></div>
    <div class="sp-c sp-bubbles">${Array.from({ length: 8 }, (_, i) => `<i class="sp-b" style="left:${18 + i * 9}%;--s:${6 + (i % 3) * 3}px"></i>`).join('')}</div>
    <div class="sp-line"></div><div class="sp-sub">Kosmetika tarkibini biling</div>
  </div><div class="sp-skip">O'tkazib yuborish</div>`;
  return el;
}

export function playSplash() {
  const el = mountSplash();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anims = []; let finished = false, resolve;
  const done = new Promise((r) => { resolve = r; });
  const add = (n, f, o) => { const a = n.animate(f, { fill: 'both', easing: EASE, ...o }); anims.push(a); return a; };
  const q = (s) => el.querySelector(s), qa = (s) => [...el.querySelectorAll(s)];
  const hide = () => { el.classList.add('hide'); setTimeout(() => { if (el.classList.contains('hide')) el.remove(); }, 800); };
  const finish = () => { if (finished) return; finished = true; anims.forEach((a) => a.cancel()); resolve(); };
  const skip = () => { finish(); hide(); };
  el.addEventListener('click', skip, { once: true });
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { skip(); document.removeEventListener('keydown', onKey); } };
  document.addEventListener('keydown', onKey);

  const letters = qa('.sp-l');
  if (reduce) {
    letters.forEach((l) => { l.style.opacity = 1; });
    q('.sp-sub').style.opacity = 1; q('.sp-line').style.width = '220px';
    setTimeout(finish, 700);
    return { done, hide, skip };
  }
  const stage = q('.sp-stage').getBoundingClientRect();
  const cx = stage.left + stage.width / 2, cy = stage.top + stage.height / 2;
  const off = letters.map((l) => { const r = l.getBoundingClientRect(); return [cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)]; });

  // 1) tomchi tushadi, to'lqin, barg chiziladi
  add(q('.sp-drop'), [{ transform: 'translateY(-230px) scaleY(1.4)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translateY(0) scaleY(1)', opacity: 1, offset: .88 }, { transform: 'translateY(8px) scale(1.7,.3)', opacity: 0 }], { duration: 820, easing: EIN });
  add(q('.sp-ring'), [{ transform: 'scale(.2)', opacity: .9 }, { transform: 'scale(3.4)', opacity: 0 }], { duration: 1000, delay: 780 });
  add(q('.sp-leaf'), [{ transform: 'scale(0) rotate(-50deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 750, delay: 800, easing: SPRING });
  qa('.sp-leaf path').forEach((p) => add(p, [{ strokeDashoffset: 140 }, { strokeDashoffset: 0 }], { duration: 900, delay: 820 }));
  add(q('.sp-leaf'), [{ transform: 'scale(1) rotate(0)' }, { transform: 'translateY(-118px) scale(.5) rotate(0)' }], { duration: 650, delay: 1500, fill: 'forwards' });
  // 2) katta "S"
  const [sx, sy] = off[0];
  add(letters[0], [{ transform: `translate(${sx}px,${sy}px) scale(.3)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(2.8)`, opacity: 1 }], { duration: 650, delay: 1450, easing: SPRING });
  add(letters[0], [{ transform: `translate(${sx}px,${sy}px) scale(2.8)` }, { transform: 'none' }], { duration: 750, delay: 2300, fill: 'forwards' });
  // 3) qolgan harflar uchib kelib yig'iladi
  letters.slice(1).forEach((l, k) => { const i = k + 1, [dx, dy, r] = SCATTER[i];
    add(l, [{ transform: `translate(${dx}px,${dy}px) rotate(${r}deg) scale(.4)`, opacity: 0, filter: 'blur(10px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 850, delay: 2250 + i * 110, easing: SPRING }); });
  // 4) harflar markazga yig'ilib, kosmetik belgilarga aylanadi
  letters.forEach((l, i) => add(l, [{ transform: 'none', opacity: 1 }, { transform: `translate(${off[i][0]}px,${off[i][1]}px) scale(.1)`, opacity: 0 }], { duration: 450, delay: 3700 + i * 25, easing: EIN, fill: 'forwards' }));
  qa('.sp-ic').forEach((n, i) => {
    add(n, [{ transform: 'translateY(34px) scale(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, delay: 4000 + i * 140, easing: SPRING });
    add(n, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-16px) scale(0)', opacity: 0 }], { duration: 380, delay: 4850 + i * 60, easing: EIN, fill: 'forwards' });
  });
  qa('.sp-b').forEach((n, i) => add(n, [{ transform: 'translateY(50px) scale(.3)', opacity: 0 }, { opacity: .9, offset: .3 }, { transform: 'translateY(-120px) scale(1)', opacity: 0 }], { duration: 1050, delay: 4000 + i * 90, easing: 'ease-out' }));
  // 5) nom qayta paydo bo'ladi
  letters.forEach((l, i) => add(l, [{ transform: `translate(${off[i][0]}px,${off[i][1]}px) scale(.1)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 5000 + i * 80, easing: SPRING, fill: 'forwards' }));
  add(q('.sp-line'), [{ width: '0px' }, { width: 'min(300px,70vw)' }], { duration: 700, delay: 5450 });
  add(q('.sp-sub'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 5650 });
  add(q('.sp-skip'), [{ opacity: 0 }, { opacity: .65 }], { duration: 500, delay: 700 });
  setTimeout(() => { if (!finished) { finish(); } }, TOTAL);
  return { done, hide, skip };
}
