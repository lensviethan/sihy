# Sắp xếp thẻ sản phẩm trên các trang danh sách: kính áp tròng theo giá tăng dần, phụ kiện ở cuối (cũng theo giá).
import json, re, sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
os.chdir(root)
s = open('assets/data.js', encoding='utf-8').read()
P = json.loads(s[s.index('{'):s.rindex('}') + 1])
PAGES = ['index.html', 'san-pham.html', 'kinh-ap-trong-mau-nau.html', 'kinh-ap-trong-mau-xam.html',
         'kinh-ap-trong-choco-den.html', 'kinh-ap-trong-trong-suot.html', 'nuoc-ngam-khay-dung-lens.html']
CARD = re.compile(r'<article class="card"[^>]*><a class="im" href="([^"]+)\.html">.*?</article>\n?', re.S)
def key(item):
    i, pid = item[0], item[1]
    p = P.get(pid, {})
    return (1 if p.get('c') == 'Phụ kiện' else 0, p.get('p', 10**9), i)
for f in PAGES:
    if not os.path.exists(f): continue
    h = open(f, encoding='utf-8').read()
    ms = list(CARD.finditer(h))
    if not ms: continue
    a, b = ms[0].start(), ms[-1].end()
    if re.sub(CARD, '', h[a:b]).strip():  # chỉ sắp xếp khi các thẻ nằm liền nhau trong 1 lưới
        print('bỏ qua', f); continue
    visible = sum(1 for m in ms if not re.match(r'<article class="card"[^>]*\bhidden\b', m.group(0)))
    seen, uniq = set(), []
    for i, m in enumerate(ms):  # bỏ thẻ trùng sản phẩm
        if m.group(1) in seen: continue
        seen.add(m.group(1)); uniq.append((i, m.group(1), m.group(0)))
    items = sorted(uniq, key=key)
    out = []
    for k, (_, pid, c) in enumerate(items):
        c = re.sub(r'^(<article class="card"[^>]*?) hidden', r'\1', c)
        if visible < len(items) and k >= visible:
            c = c.replace('<article class="card"', '<article class="card"', 1)
            c = re.sub(r'^(<article class="card"[^>]*)>', r'\1 hidden>', c, count=1)
        out.append(c if c.endswith('\n') else c + '\n')
    h2 = h[:a] + ''.join(out).rstrip('\n') + ('\n' if h[a:b].endswith('\n') else '') + h[b:]
    if h2 != h:
        open(f, 'w', encoding='utf-8').write(h2)
    print(f, [P.get(x[1], {}).get('p') for x in items][:8], '...')
