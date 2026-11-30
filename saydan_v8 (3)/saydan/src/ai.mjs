// Sun'iy intellekt (Claude) orqali natijani oddiy o'zbek tilida tushuntirish.
// Kalit faqat muhit o'zgaruvchisida: ANTHROPIC_API_KEY. Kalit yo'q bo'lsa funksiya o'chiq turadi va sayt shablon matn bilan ishlaydi.
// AI faqat SAYDAN bazasidan berilgan faktlarga tayanadi; bazada yo'qni uydirmaydi.
import crypto from 'node:crypto';
const MODEL = () => process.env.AI_MODEL || 'claude-haiku-4-5';
export const aiEnabled = () => !!process.env.ANTHROPIC_API_KEY;
const cache = new Map();

const SYSTEM = `Sen SAYDAN platformasining yordamchisisan. Kosmetika tarkibini oddiy o'zbek tilida (lotin yozuvi) tushuntirasan.
QOIDALAR:
- Faqat quyida berilgan FAKTLARga tayan. Faktlarda yo'q narsani o'ylab topma.
- Bazada topilmagan ingredientlar haqida hech qanday xulosa yoki taxmin berma, ularni shunchaki "bazada yo'q" deb ayt.
- Tibbiy tashxis, davolash, ruxsat/taqiq berma. Homiladorlik uchun "vrach bilan maslahatlashing" de.
- Foiz yoki ball o'ylab topma; faqat berilganini ishlat.
- Mahsulot yoki kompaniya sifatini baholama.
- 3-4 qisqa abzats, har biri 2-3 gap. Ro'yxat, sarlavha, markdown ishlatma.`;

function facts(story) {
  const L = [story.intro];
  for (const s of story.sections) L.push(`[${s.title}] ${s.badge}. ${s.lines.join(' ')}`);
  L.push('Ingredientlar:');
  for (const e of story.explain.slice(0, 40)) L.push(`- ${e.inci}${e.uz ? ' (' + e.uz + ')' : ''}: ${[e.role, e.text].filter(Boolean).join('. ') || 'tavsif yo\'q'}`);
  if (story.unknownList?.length) L.push('Bazada topilmagan: ' + story.unknownList.slice(0, 15).join(', '));
  return L.join('\n').slice(0, 9000);
}

export async function aiSummary(story) {
  if (!aiEnabled()) return null;
  const f = facts(story);
  const key = crypto.createHash('sha1').update(f).digest('hex');
  if (cache.has(key)) return cache.get(key);
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL(), max_tokens: 700, system: SYSTEM, messages: [{ role: 'user', content: `FAKTLAR:\n${f}\n\nShu faktlar asosida foydalanuvchiga umumiy xulosa yoz.` }] }),
    });
    if (!r.ok) return null;
    const j = await r.json();
    const text = (j.content || []).map((c) => c.text || '').join('').trim();
    const paras = text.split(/\n{1,}/).map((s) => s.replace(/[*#_`]/g, '').trim()).filter(Boolean).slice(0, 5);
    if (!paras.length) return null;
    if (cache.size > 300) cache.clear();
    cache.set(key, paras);
    return paras;
  } catch { return null; } finally { clearTimeout(t); }
}
