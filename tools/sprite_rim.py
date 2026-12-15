# -*- coding: utf-8 -*-
# 8차: 김 발판 그림(steam_big/small)에서 돌 테두리(어두운 갈색) 윗면 높이를 세로줄마다 잼.
# 밝은 김(크림색)과 돌(갈색)을 밝기로 나눔. 사용: python tools/sprite_rim.py 파일...
import sys
from PIL import Image
for p in sys.argv[1:]:
    im = Image.open(p).convert("RGBA")
    W, H = im.size
    px = im.load()
    prof = []
    for i in range(11):
        x = int(W * (0.05 + 0.09 * i))
        top = None
        for y in range(H):
            r, g, b, a = px[x, y]
            if a > 128 and (r + g + b) / 3 < 185 and r - b > 25:
                top = y; break
        prof.append("%d:%s" % (x, "-" if top is None else "%.2f" % (top / H)))
    # 돌 픽셀이 있는 가장 위·아래 줄
    rows = [y for y in range(H) if any((lambda c: c[3] > 128 and (c[0] + c[1] + c[2]) / 3 < 185 and c[0] - c[2] > 25)(px[x, y]) for x in range(0, W, 2))]
    print(p, W, H, "stone rows %.2f-%.2f" % (rows[0] / H, rows[-1] / H), " ".join(prof))
