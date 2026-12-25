# -*- coding: utf-8 -*-
"""35) 홈 지도 섬 그림(v15/towns.webp)의 1px 가로줄 3개만 완전 투명으로 → v15/towns_v2.webp (무손실, 크기 그대로)
python tools/fix_towns.py        고치고 저장한 뒤 다시 열어 세 줄의 투명도를 잼
python tools/fix_towns.py check  저장된 towns_v2.webp 만 잼"""
import os, sys
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img", "v15")
SRC, DST = os.path.join(D, "towns.webp"), os.path.join(D, "towns_v2.webp")
LINES = {"부여": (11, 528, 791), "금산": (188, 264, 527), "공주": (187, 528, 791)}


def report(im, tag):
    a = im.getchannel("A").load()
    for n, (y, x0, x1) in LINES.items():
        vals = [a[x, y] for x in range(x0, x1 + 1)]
        up = sum(1 for x in range(x0, x1 + 1) if a[x, y - 1]); dn = sum(1 for x in range(x0, x1 + 1) if a[x, y + 1])
        print("%s %s y=%d x=%d~%d  투명도 최대 %d · 0 아닌 픽셀 %d개 (윗줄 %d · 아랫줄 %d)" % (tag, n, y, x0, x1, max(vals), sum(1 for v in vals if v), up, dn))


if "check" not in sys.argv:
    im = Image.open(SRC).convert("RGBA"); print("원본", im.size); report(im, "고치기 전")
    p = im.load()
    for y, x0, x1 in LINES.values():
        for x in range(x0, x1 + 1): p[x, y] = (0, 0, 0, 0)
    im.save(DST, "WEBP", lossless=True, quality=100, method=6, exact=True)
old = Image.open(SRC).convert("RGBA"); new = Image.open(DST).convert("RGBA"); print("저장본", new.size, new.mode); report(new, "저장본")
# 세 줄 말고는 원본과 똑같은지
op, np_ = old.load(), new.load(); skip = {(x, y) for y, x0, x1 in LINES.values() for x in range(x0, x1 + 1)}; diff = 0
for y in range(old.height):
    for x in range(old.width):
        if (x, y) in skip: continue
        a, b = op[x, y], np_[x, y]
        if a != b and (a[3] or b[3]): diff += 1
print("세 줄 밖에서 원본과 다른 픽셀:", diff)
