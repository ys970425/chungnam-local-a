# -*- coding: utf-8 -*-
"""inbox 그림의 몇 점 색 보기 — python tools/px_at.py 파일이름일부 x,y [x,y ...]  (점 둘레 5x5 평균도)"""
import os, sys
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
IN = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "assets", "inbox")
f = [f for f in os.listdir(IN) if sys.argv[1] in f and f.endswith(".png")][0]; im = Image.open(os.path.join(IN, f)).convert("RGBA"); p = im.load()
print(f, im.size, "구석", p[3, 3], p[im.width - 4, im.height - 4])
for s in sys.argv[2:]:
    x, y = map(int, s.split(",")); q = [p[x + i, y + j] for i in range(-2, 3) for j in range(-2, 3)]
    print(s, p[x, y], "평균", tuple(sum(c[k] for c in q) // 25 for k in range(4)))
