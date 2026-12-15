"""python tools/img_info.py v6/cow_run_1 v10/cow_run_1 ... → 그림 크기와 보이는 영역"""
import os, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img")
for n in sys.argv[1:]:
    p = os.path.join(R, n + ".png")
    if not os.path.exists(p): print(n, "없음"); continue
    im = Image.open(p).convert("RGBA"); a = im.split()[3].point(lambda v: 255 if v > 40 else 0); b = a.getbbox()
    print(n, im.size, "보이는 곳", b, "크기", (b[2]-b[0], b[3]-b[1]), "넓이", sum(1 for v in a.getdata() if v))
