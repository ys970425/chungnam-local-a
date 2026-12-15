# -*- coding: utf-8 -*-
"""
10차: 잘라 낸 조각을 어두운·밝은 바탕에 늘어놓아 한 장으로(가장자리 찌꺼기 눈으로 확인용)
사용: python tools/v10_contact.py 이름앞부분[,이름앞부분...] 결과이름 [칸크기]
예:   python tools/v10_contact.py cow_,obs_,bird_,item_,fx_ c_runner 160
결과: docs/shots/v10_contact_<결과이름>.png (위 줄 = 어두운 바탕, 아래 줄 = 밝은 바탕)
"""
import os
import sys

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "img", "v10")
OUT = os.path.join(ROOT, "docs", "shots")

pre = sys.argv[1].split(",")
name = sys.argv[2]
cell = int(sys.argv[3]) if len(sys.argv) > 3 else 150
files = sorted(f for f in os.listdir(SRC) if f.endswith(".png") and any(f.startswith(p) for p in pre))
cols = min(8, len(files)) or 1
rows = (len(files) + cols - 1) // cols
W, H = cols * cell, rows * (cell + 14) * 2
out = Image.new("RGB", (W, H), (0, 0, 0))
d = ImageDraw.Draw(out)
for half, bg in enumerate([(40, 32, 26), (246, 239, 224)]):
    y0 = half * rows * (cell + 14)
    d.rectangle([0, y0, W, y0 + rows * (cell + 14)], fill=bg)
    for i, f in enumerate(files):
        r, c = divmod(i, cols)
        im = Image.open(os.path.join(SRC, f)).convert("RGBA")
        s = min((cell - 8) / im.width, (cell - 8) / im.height)
        im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.NEAREST)
        x, y = c * cell + (cell - im.width) // 2, y0 + r * (cell + 14) + (cell - im.height) // 2
        out.paste(im, (x, y), im)
        d.text((c * cell + 3, y0 + r * (cell + 14) + cell), f[:-4][:24], fill=(255, 120, 120) if half == 0 else (160, 40, 40))
p = os.path.join(OUT, "v10_contact_%s.png" % name)
out.save(p)
print(p, len(files))
