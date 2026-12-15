# -*- coding: utf-8 -*-
# 8차: 그림의 불투명 영역(상자)과 '윗면' 높이를 잼 → 발판 밟는 판정을 그림에 맞추려고.
# 각 세로줄에서 처음 불투명(알파>128)이 나오는 높이를 모아, 가운데 60% 폭의 중앙값을 윗면으로 봄.
# 사용: python tools/sprite_top.py assets/img/v6/steam_big.png ...
import sys
from PIL import Image
for p in sys.argv[1:]:
    im = Image.open(p).convert("RGBA")
    W, H = im.size
    a = im.getchannel("A")
    bb = a.point(lambda v: 255 if v > 128 else 0).getbbox()
    px = a.load()
    tops = []
    x0, x1 = bb[0], bb[2]
    for x in range(x0 + (x1 - x0) // 5, x1 - (x1 - x0) // 5):
        for y in range(H):
            if px[x, y] > 128:
                tops.append(y); break
    tops.sort()
    med = tops[len(tops) // 2] if tops else 0
    print("%s size %dx%d bbox x %d-%d y %d-%d | top(median, mid 60%%) %d = %.3f of H | bbox w %.3f of W" % (
        p, W, H, bb[0], bb[2], bb[1], bb[3], med, med / H, (bb[2] - bb[0]) / W))
