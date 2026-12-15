# -*- coding: utf-8 -*-
"""
스크린샷 여러 장을 한 장으로 모으기(확인용)
사용: python tools/contact.py 결과이름 열수 그림1 그림2 ...   (docs/shots 안의 이름, .png 생략)
"""
import os
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.normpath(os.path.join(HERE, "..", "docs", "shots"))

out, cols, names = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(os.path.join(SHOTS, n + ".png")).convert("RGB") for n in names]
w = max(i.width for i in ims)
h = max(i.height for i in ims) + 20
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (w + 6), rows * (h + 6)), (120, 120, 120))
d = ImageDraw.Draw(sheet)
for k, (n, im) in enumerate(zip(names, ims)):
    x, y = (k % cols) * (w + 6), (k // cols) * (h + 6)
    d.rectangle([x, y, x + w, y + 19], fill=(255, 255, 255))
    d.text((x + 4, y + 4), n, fill=(0, 0, 0))
    sheet.paste(im, (x, y + 20))
sheet.save(os.path.join(SHOTS, out + ".png"))
print("OK", out, sheet.size)
