# -*- coding: utf-8 -*-
"""9차 [0]: v9 그림의 안쪽 투명 구멍까지 거리(테두리 두께) 재기 — CSS border-image-slice 값 정하기용
사용: python tools/v9_frame_measure.py frame_game howto_panel
"""
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for name in sys.argv[1:]:
    im = Image.open(os.path.join(ROOT, "assets", "img", "v9", name + ".png")).convert("RGBA")
    w, h = im.size
    A = im.getchannel("A")

    def run(points):
        # 바깥에서 안으로: 처음 불투명을 만난 뒤 다시 투명(알파 0)이 되는 자리
        seen = False
        for k, (x, y) in enumerate(points):
            a = A.getpixel((x, y))
            if a > 0:
                seen = True
            elif seen:
                return k
        return -1

    res = {}
    for f in (0.3, 0.5, 0.7):
        cx, cy = int(w * f), int(h * f)
        res[f] = (run([(x, cy) for x in range(w)]), run([(w - 1 - x, cy) for x in range(w)]),
                  run([(cx, y) for y in range(h)]), run([(cx, h - 1 - y) for y in range(h)]))
    print(name, "%dx%d" % (w, h), "안쪽 구멍까지(왼·오·위·아래) 30%·50%·70% 자리:", res)
    # 불투명 비율로 본 띠: 가로 가운데 줄의 알파
    row = [A.getpixel((x, h // 2)) for x in range(w)]
    print("   가운데 줄 알파 0 인 칸 수", row.count(0))
