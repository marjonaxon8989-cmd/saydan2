// Inglizcha matnlarni o'zbekchaga/oddiy tilga moslash yordamchilari. Hech narsa uydirilmaydi: faqat bazadagi o'zbekcha maydonlar ishlatiladi.
const CIR_NOTE = "AQSH kosmetika ingredientlari ekspert kengashi (CIR) bu ingredientni xavfsizlik bo'yicha ko'rib chiqqan";

// CIR hisobot nomi inglizcha rasmiy hujjat nomi; foydalanuvchiga o'zbekcha izoh + (kichik) asl nom beriladi.
export function cirUz(v) {
  if (!v) return '';
  if (/topilmadi/i.test(v) && !/[A-Za-z]{4,}.*Assessment/.test(v)) return v;
  return CIR_NOTE + '.';
}
export const cirTitle = (v) => (v && /assessment|report|review/i.test(v) ? v : '');

// Matn ichidagi inglizcha hisobot nomini olib tashlaydi (o'zbekcha jumla qoladi).
export function plainText(v) {
  if (!v) return v;
  return String(v)
    .replace(/AQSH Cosmetic Ingredient Review \(CIR\) ekspert paneli ushbu ingredientni quyidagi hisobotda ko'rib chiqqan:[^\n]*?(?=\.\s+(?:EU|CIR|Homilad)|\.?\n|\.?$)/g, CIR_NOTE)
    .replace(/CIR ekspert paneli xavfsizlik hisobotida ko'rib chiqilgan:[^\n]*?(?=\.\s+(?:EU|CIR|Homilad)|\.?\n|\.?$)/g, CIR_NOTE)
    .replace(/CIR xulosasining aniq matni farmatsevt tomonidan hisobotdan tekshirilsin\./g, "Aniq xulosani farmatsevt tekshiradi.");
}

const lc = (s) => String(s || '').toLowerCase();
// "Oddiy tilda" qisqa xulosa: nomi + nima ekanligi + asosiy vazifalari.
export function simpleUz(i) {
  const name = i.uz_name || i.inci;
  const parts = [];
  if (i.description_uz) parts.push(String(i.description_uz).replace(/\s+/g, ' ').trim());
  const fn = String(i.cosing_functions || '').split(';').map((s) => s.trim()).filter(Boolean).slice(0, 3);
  if (fn.length) parts.push(`Mahsulotda asosan shu uchun ishlatiladi: ${fn.map(lc).join(', ')}.`);
  if (!parts.length) return '';
  const body = parts.join(' ');
  return (body.startsWith(name) ? body : `${name} — ${body}`).replace(/\s+/g, ' ');
}
