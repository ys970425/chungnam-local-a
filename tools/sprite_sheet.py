# -*- coding: utf-8 -*-
"""
그림 여러 장을 한 장으로(번호·이름 붙여) — 그림 확인용
사용: python tools/sprite_sheet.py 결과이름 열수 assets/img/v6/hero_01.png ...
결과: tools/_peek/결과이름.png
"""
import os
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.path.join(HERE, "_peek")
os.makedirs(OUT, exist_ok=True)

out, cols, paths = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
CELL = 160
ims = []
for p in paths:
    im = Image.open(os.path.join(ROOT, p)).convert("RGBA")
    im.thumbnail((CELL, CELL))
    ims.append((os.path.splitext(os.path.basename(p))[0], im))
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGBA", (cols * (CELL + 8), rows * (CELL + 24)), (200, 190, 170, 255))
d = ImageDraw.Draw(sheet)
for k, (n, im) in enumerate(ims):
    x, y = (k % cols) * (CELL + 8), (k // cols) * (CELL + 24)
    sheet.alpha_composite(im, (x + (CELL - im.width) // 2, y + 20 + (CELL - im.height) // 2))
    d.text((x + 4, y + 4), n, fill=(0, 0, 0, 255))
sheet.save(os.path.join(OUT, out + ".png"))
print("OK", out, sheet.size)
