# -*- coding: utf-8 -*-
"""
slice_sheets.py 시험용 가짜 시트 만들기(흰 배경 4×3, 칸마다 다른 색 도형 + 칸 구분선)
실행: python tools/test_slice.py 저장할_폴더
"""
import os
import sys

from PIL import Image, ImageDraw

out_dir = sys.argv[1]
os.makedirs(out_dir, exist_ok=True)
W, H, cols, rows = 1024, 768, 4, 3
im = Image.new("RGB", (W, H), (255, 255, 255))
d = ImageDraw.Draw(im)
colors = [(217, 83, 79), (164, 113, 72), (126, 200, 227), (61, 126, 166), (127, 176, 105), (242, 193, 78)]
cw, ch = W // cols, H // rows
for k in range(cols * rows):
    c, r = k % cols, k // cols
    x, y = c * cw, r * ch
    col = colors[k % len(colors)]
    # 칸마다 크기가 다른 도형(여백 잘림 확인)
    m = 20 + k * 4
    d.ellipse([x + m, y + m, x + cw - m, y + ch - m - k * 3], fill=col, outline=(74, 59, 46), width=6)
for c in range(1, cols):
    d.line([c * cw, 0, c * cw, H], fill=(200, 200, 200), width=3)
for r in range(1, rows):
    d.line([0, r * ch, W, r * ch], fill=(200, 200, 200), width=3)
p = os.path.join(out_dir, "fake_S04.png")
im.save(p)
print(p)
