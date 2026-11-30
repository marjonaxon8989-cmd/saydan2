# Tarjima lug'atlarini yig'adi: public/i18n/ru.json va en.json
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from funcs import F
from ui import U
from srv import S
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ing = json.load(open('/tmp/qa4/ing.json'))
rows = []
for f in ('ing1.txt', 'ing2.txt', 'ing3.txt'):
    for ln in open(os.path.join(os.path.dirname(__file__), f), encoding='utf8'):
        ln = ln.rstrip('\n')
        if ln: rows.append(ln.split('|', 3))
assert len(rows) == len(ing) == 329, (len(rows), len(ing))
SPECIAL_EN = {'AQUA': 'Water', 'PARFUM': 'Fragrance (Parfum)', 'SODIUM CHLORIDE': 'Sodium chloride (table salt)', 'SULFUR': 'Sulfur'}
ACR = {'PCA','BHT','EDTA','DMDM','PEG','PPG','PHA','TEA','MEA','VP','DHA','UV','CI','AHA','BHA','LHA','MI','MCI','NP','AP','EOP','DNA','SLS','SLES','D5','D6','PVP','VA','MIPA','DEA'}
SMALL = {'of','and','as','from','in','the'}
def cap_tok(w):
    if re.search(r'\d', w) and w.upper() == w and len(w) <= 8: return w
    if w in ACR or (w.isupper() and len(w) <= 3): return w
    if '-' in w: return '-'.join(cap_tok(x) for x in w.split('-'))
    if '/' in w: return '/'.join(cap_tok(x) for x in w.split('/'))
    if w.startswith('(') or w.endswith(')'): return w
    return w.capitalize()
def en_name(inci, uz):
    n = SPECIAL_EN.get(inci) or ' '.join(cap_tok(w) for w in inci.split(' '))
    m = re.search(r'\((vitamin [A-Z0-9/]+|provitamin B5|[A-Z]{2,5}|[A-Z]\d+|Tinosorb [SM]|Mexoryl SX|Uvinul A Plus)\)$', uz)
    if m and inci not in SPECIAL_EN and '(' + m.group(1) + ')' not in n: n += ' (' + m.group(1) + ')'
    return n
def low1(s): return s[:1].lower() + s[1:]
out = {}
for lang, ci in (('ru', 1), ('en', 2)):
    exact, pat = {}, []
    def add(uz, tr):
        if '{}' in uz: pat.append([uz, tr])
        else: exact[uz] = tr
    for uz, ru, en in U: add(uz, ru if lang == 'ru' else en)
    for uz, ru, en in S: add(uz, ru if lang == 'ru' else en)
    for uz, ru_t, en_t, ru_d, en_d in F:
        t = ru_t if lang == 'ru' else en_t; d = ru_d if lang == 'ru' else en_d
        exact[uz] = t
        exact[f'{uz}: ' + [x for x in json.load(open('/tmp/qa4/funcs.json')) if x.lstrip('• ').startswith(uz + ':')][0].lstrip('• ')[len(uz) + 2:]] = f'{t}: {d}'
        # kichik harfli shakl (batafsil izoh ichida): "term — desc"
        uzd = [x for x in json.load(open('/tmp/qa4/funcs.json')) if x.lstrip('• ').startswith(uz + ':')][0].lstrip('• ')[len(uz) + 2:]
        exact[f'{low1(uz)} — {low1(uzd).rstrip(".")}'] = f'{low1(t) if lang=="en" else low1(t)} — {low1(d).rstrip(".")}'
    for r, i in zip(rows, ing):
        name_t = r[1] if lang == 'ru' else en_name(i['inci'], i['n'])
        desc_t = r[2] if lang == 'ru' else r[3]
        if i['n']: exact[i['n']] = name_t
        if i['d']: exact[i['d']] = desc_t
    pat.sort(key=lambda x: -len(x[0]))
    out[lang] = {'exact': exact, 'pat': pat}
os.makedirs(os.path.join(root, 'public', 'i18n'), exist_ok=True)
for lang, d in out.items():
    json.dump(d, open(os.path.join(root, 'public', 'i18n', f'{lang}.json'), 'w', encoding='utf8'), ensure_ascii=False)
    print(lang, len(d['exact']), len(d['pat']))
