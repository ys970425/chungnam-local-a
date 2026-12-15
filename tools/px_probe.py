# -*- coding: utf-8 -*-
# 그림의 몇 점 색(RGBA)을 찍어 봄. 사용: python tools/px_probe.py 파일 x비율,y비율 ...
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA")
W, H = im.size
for a in sys.argv[2:]:
    fx, fy = [float(v) for v in a.split(",")]
    print(a, im.getpixel((int(fx * W), int(fy * H))))
