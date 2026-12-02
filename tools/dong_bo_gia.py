# Đồng bộ giá, giá gạch, mô tả và thông số sản phẩm từ assets/data.js ra mọi trang HTML.
# Trang quản trị (admin.html) chỉ sửa assets/data.js; quy trình đăng web chạy file này trước khi đăng.
# Chạy: python3 tools/dong_bo_gia.py [thư-mục-web]
import glob, html, json, os, re, sys

root = sys.argv[1] if len(sys.argv) > 1 else '.'
os.chdir(root)
src = open('assets/data.js', encoding='utf-8').read()
P = json.loads(src[src.index('{'):src.rindex('}') + 1])
U = '<small class="unit">/1 chiếc</small>'


def vnd(n):
    return f"{int(n):,}".replace(',', '.') + 'đ'


def lens(p):
    return p.get('c') != 'Phụ kiện'


def pct(p):
    o, n = p.get('o'), p['p']
    return f"-{round((o - n) * 100 / o)}%" if o and o > n else ''


def pv(p):
    u = U if lens(p) else ''
    o = p.get('o') if p.get('o') and p['o'] > p['p'] else None
    return '<span class="pv"><b>' + vnd(p['p']) + u + '</b>' + (f'<s>{vnd(o)}</s>' if o else '') + '</span>'


changed = []
for f in sorted(glob.glob('*.html')):
    h = open(f, encoding='utf-8').read()
    h0 = h
    # 1) Thẻ sản phẩm ở mọi trang
    def card(m):
        a = m.group(0)
        pid = m.group(1)
        p = P.get(pid)
        if not p:
            return a
        a = re.sub(r'<span class="pv"><b>.*?</b>(?:<s>[^<]*</s>)?</span>', lambda _: pv(p), a, count=1, flags=re.S)
        t = pct(p)
        if re.search(r'<span class="tag">[^<]*</span>', a):
            a = re.sub(r'<span class="tag">[^<]*</span>', f'<span class="tag">{t}</span>' if t else '', a, count=1)
        elif t:
            a = a.replace(f'<a class="im" href="{pid}.html">', f'<a class="im" href="{pid}.html"><span class="tag">{t}</span>', 1)
        return a
    h = re.sub(r'<article class="card"[^>]*><a class="im" href="([^"]+)\.html">.*?</article>', card, h, flags=re.S)
    # 2) Trang chi tiết sản phẩm
    pid = f[:-5]
    p = P.get(pid)
    if p and 'data-pd' in h:
        o = p.get('o') if p.get('o') and p['o'] > p['p'] else None
        u = U if lens(p) else ''
        block = '<div class="price"><b>' + vnd(p['p']) + u + '</b>' + (f'<s>{vnd(o)}</s><em>{pct(p)}</em>' if o else '') + '</div>'
        h = re.sub(r'<div class="price"><b>.*?</b>(?:<s>[^<]*</s>)?(?:<em>[^<]*</em>)?</div>', lambda _: block, h, count=1, flags=re.S)
        h = re.sub(r'(<title>|content=")' + re.escape(html.escape(p['n'], quote=True)) + r' – [\d.]+đ \| ', lambda m: m.group(1) + html.escape(p['n'], quote=True) + ' – ' + vnd(p['p']) + ' | ', h)
        h = re.sub(r'("offers": \{"@type": "Offer", "price": )\d+', lambda m: m.group(1) + str(int(p['p'])), h)
        if p.get('s'):
            rows = ''.join(f'<tr><th>{html.escape(str(k))}</th><td>{html.escape(str(v))}</td></tr>' for k, v in p['s'])
            h = re.sub(r'<table class="specs">.*?</table>', lambda _: '<table class="specs">' + rows + '</table>', h, count=1, flags=re.S)
        if p.get('d'):
            i = h.find('<div class="prose desc">')
            if i > -1:
                j = h.find('</div></section>', i)
                k = h.find('<p>Cần tư vấn độ', i, j)  # đoạn liên hệ cố định cuối mô tả
                if k > -1:
                    j = k
                if j > -1:
                    h = h[:i] + '<div class="prose desc">' + p['d'] + h[j:]
    if h != h0:
        open(f, 'w', encoding='utf-8').write(h)
        changed.append(f)
print('Đồng bộ sản phẩm:', len(changed), 'trang thay đổi', changed[:10])
