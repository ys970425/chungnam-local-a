# -*- coding: utf-8 -*-
"""v13/harvest_board.png 의 논 5칸 자리 재기(흙빛 덩어리) — python tools/board_paddies.py  → 0~1 비율 [x0,y0,x1,y1]"""
import os, sys
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
im = Image.open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img", "v13", "harvest_board.png")).convert("RGB"); w, h = im.size; p = im.load()
dirt = lambda q: q[0] > 150 and 95 < q[1] < 160 and q[2] < 120 and q[0] - q[2] > 70 and q[0] - q[1] > 30
y = int(h * 0.70); runs = []; x = 0
while x < w:
    if dirt(p[x, y]):
        s = x
        while x < w and sum(dirt(p[x + k, y]) for k in range(min(6, w - x))) >= 3: x += 1
        if x - s > w * 0.08: runs.append((s, x))
    x += 1
out = []
for a, b in runs:
    cx = (a + b) // 2; t = y
    while t > 0 and sum(dirt(p[cx + k, t]) for k in range(-20, 21, 4)) >= 5: t -= 1
    bt = y
    while bt < h - 1 and sum(dirt(p[cx + k, bt]) for k in range(-20, 21, 4)) >= 5: bt += 1
    out.append([round(a / w, 4), round(t / h, 4), round(b / w, 4), round(bt / h, 4)])
print(w, h, out)
