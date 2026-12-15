# -*- coding: utf-8 -*-
# 8차 [4]: 활 그림(bow.png)의 활대와 시위 사이가 불투명한 흰색으로 차 있어(배경 지우기 덜 됨) 허옇게 보임.
# 안쪽 한 점에서 시작해 '거의 흰색·무채색' 픽셀만 따라가며(flood fill) 투명하게 만듦. 활대·시위(갈색)·감은 끈(크림색, 테두리로 막힘)은 그대로.
# 새 그림을 그리는 것이 아니라 투명 처리만 고침. 원본은 C:\projects\backups\A_20261210_before8.zip 에 있음.
# 사용: python tools/fix_bow.py [입력] [출력]   (기본: assets/img/v6/bow.png 를 제자리에)
import os, sys
from collections import deque
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "assets", "img", "v6", "bow.png")
dst = sys.argv[2] if len(sys.argv) > 2 else src
im = Image.open(src).convert("RGBA")
W, H = im.size
px = im.load()
def whiteish(c):
    r, g, b, a = c
    return a > 0 and min(r, g, b) >= 222 and max(r, g, b) - min(r, g, b) <= 16
seeds = [(int(W * fx), int(H * fy)) for fx, fy in ((0.45, 0.5), (0.5, 0.3), (0.35, 0.7), (0.6, 0.45))]
seen = set()
q = deque(s for s in seeds if whiteish(px[s]))
n = 0
while q:
    x, y = q.popleft()
    if (x, y) in seen or not (0 <= x < W and 0 <= y < H):
        continue
    seen.add((x, y))
    if not whiteish(px[x, y]):
        continue
    px[x, y] = (0, 0, 0, 0)
    n += 1
    q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
im.save(dst)
print("cleared", n, "of", W * H, "->", dst)
