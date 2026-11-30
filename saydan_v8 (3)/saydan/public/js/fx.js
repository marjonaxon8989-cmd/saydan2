// Yengil animatsiyalar: sahifa kirishi, kartalar ketma-ket paydo bo'lishi, raqamlar sanalishi.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function runFx(root) {
  if (reduce || !root) return;
  root.classList.remove('page-in'); void root.offsetWidth; root.classList.add('page-in');
  const items = root.querySelectorAll('.card, .kpi, .feat .f, .tag-row, details.ing, .grid > *');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.05 });
  items.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = Math.min(i % 8, 7) * 55 + 'ms'; io.observe(el); });
  root.querySelectorAll('.kpi b').forEach((b) => {
    const m = b.textContent.match(/^(\d[\d\s]*)(.*)$/); if (!m) return;
    const to = parseInt(m[1].replace(/\s/g, ''), 10); if (!to || to > 1e9) return;
    const tail = m[2], t0 = performance.now(), dur = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(to * e).toLocaleString('uz-UZ').replace(/,/g, ' ') + tail; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
