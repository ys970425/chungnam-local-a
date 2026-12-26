# -*- coding: utf-8 -*-
"""docs/shots 의 그림 여러 장을 한 장에 모아 봄(위쪽 일부만 잘라 작게).
사용: python tools/contact_sheet.py 결과이름 열수 위쪽비율 배율 그림이름 [그림이름 ...]   (그림이름은 docs/shots 안, .png 빼고)"""
import os, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(ROOT, "docs", "shots")
out, cols, top, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
names = sys.argv[5:]
tiles = []
for n in names:
    im = Image.open(os.path.join(S, n + ".png")).convert("RGB")
    im = im.crop((0, 0, im.width, int(im.height * top)))
    im = im.resize((int(im.width * scale), int(im.height * scale)))
    ImageDraw.Draw(im).text((4, 4), n, fill=(255, 0, 0))
    tiles.append(im)
w, h = tiles[0].size
rows = (len(tiles) + cols - 1) // cols
sheet = Image.new("RGB", (w * cols, h * rows), (40, 40, 40))
for i, t in enumerate(tiles):
    sheet.paste(t, ((i % cols) * w, (i // cols) * h))
sheet.save(os.path.join(S, out + ".png"))
print(out, sheet.size)
