"""10차 [2]: px_sea_foam 에서 흰 거품 띠가 있는 줄만 잘라 px_sea_foamband.png 로 (바닷가 첫 칸용, 그림은 자르기만)
줄마다 흰 픽셀(밝기 200 이상) 비율을 tools/_peek/v10_foamband.txt 에 적음"""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "assets", "img", "v10")
im = Image.open(os.path.join(D, "px_sea_foam.png")).convert("RGBA")
w, h = im.size
px = im.load()
fr = []
for y in range(h):
    n = sum(1 for x in range(w) if (px[x, y][0] + px[x, y][1] + px[x, y][2]) / 3 >= 200)
    fr.append(n / float(w))
top = max(range(h), key=lambda y: fr[y])
y0 = top
while y0 > 0 and fr[y0 - 1] >= 0.12:
    y0 -= 1
y1 = top
while y1 < h - 1 and fr[y1 + 1] >= 0.12:
    y1 += 1
# 위아래로 2줄씩 여유(물빛과 이어지게)
y0, y1 = max(0, y0 - 2), min(h - 1, y1 + 2)
band = im.crop((0, y0, w, y1 + 1))
band.save(os.path.join(D, "px_sea_foamband.png"))
lines = ["줄 %d: %.2f" % (y, f) for y, f in enumerate(fr)]
lines.append("자른 줄: %d~%d (높이 %d)" % (y0, y1, y1 - y0 + 1))
open(os.path.join(ROOT, "tools", "_peek", "v10_foamband.txt"), "w", encoding="utf-8").write("\n".join(lines))
print(lines[-1])
