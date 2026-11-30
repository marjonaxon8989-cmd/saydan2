// Natijani tushunarli, birin-ketin o'qiladigan matnga aylantiradi.
// MUHIM: bu sun'iy intellekt EMAS. Matn faqat SAYDAN bazasidagi yozuvlardan shablon bo'yicha tuziladi;
// bazada yo'q narsa uydirilmaydi.
const cut = (s, n = 170) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  const sent = t.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() || t;
  const out = sent.length <= n ? sent : t.slice(0, n).replace(/\s+\S*$/, '') + '…';
  return out;
};
const plural = (n, one) => `${n} ta ${one}`;

export function buildStory(full, plan) {
  const pro = plan === 'pro';
  const ing = full.ingredients || [];
  const c = full.counts;
  const dimsOf = (k) => ing.map((i) => ({ inci: i.inci, uz: i.uz_name, text: i.detail?.dims?.[k]?.text, a: i.detail?.dims?.[k]?.assessment })).filter((x) => x.text || x.a);
  const sections = [];

  sections.push({
    key: 'climate', title: "O'zbekiston iqlimi konteksti", badge: 'Faqat ma\'lumot',
    lines: ["O'zbekistonda yoz quruq va issiq, qish sovuq; hududlar orasida farq katta. Shu sababli iqlim bo'yicha umumiy xulosa berilmaydi.",
      "Ingredientga xos tasdiqlangan baho bo'lmasa, SAYDAN iqlimga moslik haqida foiz yoki hukm chiqarmaydi."],
  });

  const preg = dimsOf('pregnancy');
  sections.push({
    key: 'pregnancy', title: 'Homiladorlik davri', badge: 'Faqat ma\'lumot',
    lines: [
      preg.length ? `${plural(preg.length, 'moddada')} homiladorlik davriga oid umumiy yozuv bor.` : "Bu tarkibdagi moddalar uchun bazada homiladorlikka oid yozuv topilmadi.",
      ...(pro ? preg.slice(0, 4).map((x) => `${x.inci}: ${cut(x.text, 150)}`) : (preg.length ? ["Batafsil yozuvlar Pro'da ko'rinadi."] : [])),
      "Bu ruxsat yoki taqiq emas. Homiladorlik davrida mahsulotni vrach yoki farmatsevt bilan kelishib ishlating.",
    ],
  });

  for (const [k, title, word] of [['dry', 'Quruq teri', 'quruq'], ['oily', "Yog'li teri", "yog'li"]]) {
    const d = full.dimensions[k];
    const info = dimsOf(k);
    const lines = [];
    if (d.status === 'scored') {
      lines.push(`Taxminiy moslik: ${d.percent}%. Bu ${d.assessed} ta tasdiqlangan baho asosida hisoblangan.`);
      lines.push("Foiz aniq o'lchov emas: ingredientning tarkibdagi miqdori yorliqda yozilmaydi, shuning uchun u faqat tartib va tasdiqlangan baholarga tayanadi.");
    } else {
      lines.push(`${word[0].toUpperCase() + word.slice(1)} teri uchun foiz berilmadi: tasdiqlangan baholar yetarli emas (${d.assessed}/${d.total}).`);
      if (info.length) lines.push(`Shunga qaramay, ${plural(info.length, 'modda')} haqida ${word} teriga oid yozuv bor${pro ? '.' : " (batafsili Pro'da)."}`);
    }
    if (pro) info.slice(0, 3).forEach((x) => lines.push(`${x.inci}: ${cut(x.text || x.a?.note, 150)}`));
    sections.push({ key: k, title, badge: d.status === 'scored' ? `Taxminiy ${d.percent}%` : 'Ma\'lumot yetarli emas', percent: d.status === 'scored' ? d.percent : null, lines });
  }

  const explain = ing.map((i) => {
    const fn = i.function_uz || i.cosing_functions;
    const desc = cut(i.description_uz, 600);
    const firstFn = fn ? String(fn).split('\n')[0].trim().replace(/^•\s*/, '') : null;
    return { id: i.id, inci: i.inci, uz: i.uz_name || null, role: firstFn || null, text: desc || null, draft: i.evidence?.status !== 'approved' };
  });

  const unmatchedNames = (full.unmatched || []).map((u) => u.raw);
  const uncertainNames = (full.uncertain || []).map((u) => u.raw);
  const unknown = [...unmatchedNames, ...uncertainNames];
  const parts = [];
  if (unmatchedNames.length) parts.push(`Yorliqdagi ${plural(unmatchedNames.length, 'band')} (${unmatchedNames.slice(0, 6).join(', ')}${unmatchedNames.length > 6 ? ' va boshqalar' : ''}) bazamizda topilmadi. Ular haqida taxmin yoki xulosa berilmaydi. Nomlari bazani kengaytirish uchun navbatga olindi.`);
  if (uncertainNames.length) parts.push(`${plural(uncertainNames.length, 'bandning')} (${uncertainNames.slice(0, 6).join(', ')}) yozilishi bazadagi nomlarga to'liq mos kelmadi. Batafsil bo'limda to'g'ri variantni tanlashingiz mumkin.`);
  const unknownNote = parts.length ? parts.join(' ') : null;

  const intro = c.total
    ? `Yorliqdagi ${plural(c.total, 'band')} ko'rib chiqildi: ${c.confirmed} tasi bazamizda aniq topildi${c.uncertain ? `, ${c.uncertain} tasi noaniq` : ''}${c.unmatched ? `, ${c.unmatched} tasi topilmadi` : ''}.`
    : "Ingredientlar topilmadi.";
  return { intro, sections, explain, unknownNote, unknownList: unknown,
    disclaimer: "Bu ma'lumot tibbiy maslahat emas va shifokor tasdig'i o'rnini bosmaydi. Ma'lumotlar bazadagi manbalarga tayanadi, lekin biz kompaniya mahsulotining sifatini baholay yoki aniqlay olmaymiz.",
    generated_by: 'SAYDAN bazasi (shablon asosida, sun\'iy intellekt emas)' };
}
