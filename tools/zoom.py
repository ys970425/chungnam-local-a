# -*- coding: utf-8 -*-
"""docs/shots 그림의 몇 곳을 잘라 크게 키워 한 장으로 — python tools/zoom.py 원본 결과 배율 x0,y0,x1,y1 [x0,y0,x1,y1 ...]"""
import os, sys
from PIL import Image
S = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs", "shots")
src, out, k = sys.argv[1], sys.argv[2], int(sys.argv[3]); im = Image.open(os.path.join(S, src + ".png")).convert("RGB")
parts = [im.crop(tuple(int(v) for v in b.split(","))) for b in sys.argv[4:]]
parts = [p.resize((p.width * k, p.height * k), Image.NEAREST) for p in parts]
W = max(p.width for p in parts); H = sum(p.height + 8 for p in parts); o = Image.new("RGB", (W, H), (255, 0, 255)); y = 0
for p in parts: o.paste(p, (0, y)); y += p.height + 8
o.save(os.path.join(S, out + ".png")); print(out, o.size)
