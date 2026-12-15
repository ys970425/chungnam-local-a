# -*- coding: utf-8 -*-
"""
10차: 나무 단추(요청 1의 9번 → assets/img/v10/btn_*.png)에서 가운데 매듭·술을 걷어 낸 "민 단추"를 만듦
- 새로 그리지 않음: 매듭이 있는 세로 줄들을 같은 단추의 민 나무 줄(매듭·꽃·모서리 장식이 없는 곳)로 덮어씀(복사)
- 매듭이 솟았던 위쪽 빈 줄은 잘라 냄
- 결과: assets/img/v10/<이름>_plain.png, 테두리 자르기 값 tools/_peek/v10_buttons.txt
사용: python tools/v10_buttons.py
"""
import io
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "assets", "img", "v10")
LOG = os.path.join(ROOT, "tools", "_peek", "v10_buttons.txt")


def opaque_cols(im, y0, y1):
    w = im.width
    a = im.getchannel("A").load()
    return [x for x in range(w) if any(a[x, y] for y in range(y0, y1))]


def main():
    out = []
    for name in ("btn_wood", "btn_wood_dark", "btn_gold", "btn_gold_warm"):
        im = Image.open(os.path.join(D, name + ".png")).convert("RGBA")
        w, h = im.size
        A = im.getchannel("A").load()
        # 단추 판의 위 테두리 줄: 왼쪽 30% 자리에서 처음 불투명한 줄
        xq = int(w * 0.3)
        top = next(y for y in range(h) if A[xq, y] > 0)
        # 위 테두리보다 위로 솟은 것 = 매듭·감은 끈(가운데 쪽)
        cols = [x for x in opaque_cols(im, 0, top) if w * 0.25 < x < w * 0.75]
        k0, k1 = min(cols) - 3, max(cols) + 4
        # 매듭 칸(k0~k1)은 위에서 아래까지 통째로 덮음(술까지)
        # 민 나무 줄: 매듭 왼쪽 30~45px 떨어진 곳의 폭 24px 띠(꽃·모서리 장식 밖)
        band_x0 = k0 - 40
        band = im.crop((band_x0, 0, band_x0 + 24, h))
        plain = im.copy()
        x = k0
        while x < k1:
            seg = band.crop((0, 0, min(24, k1 - x), h))
            plain.paste(seg, (x, 0))
            x += 24
        plain = plain.crop(plain.getbbox())   # 매듭이 솟았던 위쪽 빈 줄을 잘라 냄
        plain.save(os.path.join(D, name + "_plain.png"))
        out.append("%s %dx%d 위 테두리 y=%d 매듭 x=%d~%d 민 띠 x=%d~%d → 민 단추 %dx%d" % (name, w, h, top, k0, k1, band_x0, band_x0 + 24, plain.width, plain.height))
    io.open(LOG, "w", encoding="utf-8").write("\n".join(out) + "\n")
    print("\n".join(out))


if __name__ == "__main__":
    main()
