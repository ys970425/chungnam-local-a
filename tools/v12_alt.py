# -*- coding: utf-8 -*-
"""12차 [3]: 마늘 그림(요청 D)이 오기 전에 대신 쓸 조각을 이미 있는 GPT 그림에서 잘라 냄(자르기·투명 처리만, 새로 그리지 않음) — python tools/v12_alt.py
 alt_sprout = v10/irr_sprout 에서 반짝이를 뺀 새싹 · alt_bug = v6/apple_bug 의 벌레만 · alt_weed = v6/signpost 밑동의 풀 한 포기"""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
from v12_cut import comps, alpha, trim, CLEAR
A = os.path.join(ROOT, "assets", "img"); O = lambda n: Image.open(os.path.join(A, n)).convert("RGBA")
def biggest(im):
    C = sorted(comps(alpha(im), *im.size), key=lambda c: -c[0]); o = Image.new("RGBA", im.size); m = Image.new("L", im.size); p = m.load()
    for y, a, b in C[0][7]:
        for x in range(a, b): p[x, y] = 255
    o.paste(im, (0, 0), m); return trim(o)
def keep(im, box, ok, r=7):
    """ok 인 색 가운데 가장 큰 덩어리 + 거기서 r 픽셀 안쪽에 이어진 어두운 테두리 + 그 안에 갇힌 구멍(눈)"""
    im = im.crop(box); w, h = im.size; p = im.load(); q = Image.new("RGBA", im.size); qp = q.load()
    for y in range(h):
        for x in range(w):
            if p[x, y][3] > 128 and ok(*p[x, y][:3]): qp[x, y] = p[x, y]
    C = max(comps(alpha(q), w, h), key=lambda c: c[0]); M = {(x, y) for y, a, b in C[7] for x in range(a, b)}; F = set(M)
    for _ in range(r):
        F = {(x + i, y + j) for x, y in F for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + i < w and 0 <= y + j < h and (x + i, y + j) not in M and p[x + i, y + j][3] > 128 and max(p[x + i, y + j][:3]) < 80}; M |= F
    out = set(); st = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while st:
        x, y = st.pop()
        if (x, y) in out or (x, y) in M or not (0 <= x < w and 0 <= y < h): continue
        out.add((x, y)); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for y in range(h):
        for x in range(w):
            if (x, y) in out: p[x, y] = CLEAR
    return trim(im)
def save(n, im): im.save(os.path.join(A, "v12", n + ".png"), optimize=True); print(n, im.size)
save("alt_sprout", biggest(O("v10/irr_sprout.png")))
b = O("v6/apple_bug.png"); w, h = b.size
save("alt_bug", keep(b, (int(w * .50), int(h * .46), w, int(h * .92)), lambda r, g, bl: g > r * .88 and g > bl * 1.25 and g > 70, 8))
g = O("v6/signpost.png"); w, h = g.size
save("alt_weed", keep(g, (0, int(h * .58), int(w * .37), int(h * .90)), lambda r, gg, bl: gg >= r * .93 and gg > bl * 1.12 and gg > 24, 3))
