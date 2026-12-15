# -*- coding: utf-8 -*-
"""11차 그림 손질(assets/img/v10 안, v10_cut.py 다음에 한 번): 새로 그리지 않고 지우기·옮겨 붙이기만. 이미 고친 그림은 건너뜀
- road_finish: GPT 원본부터 왼쪽 기둥에 세로 틈이 있음 → 멀쩡한 오른쪽 기둥을 왼쪽에, 천 무늬 두 칸 옆을 틈에 옮겨 붙임
- cr_rabbit_*: 서 있을 때도 보이던 움직임 줄·먼지를 지우고, 뒷모습(up)의 얼굴 점을 위쪽 털 픽셀로 덮음, 귀 사이 흰 조각 지움
- cu_cat_happy·cu_bear_happy: 오른쪽 끝에 딸려 온 옆 칸 조각을 지움"""
import os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, "assets", "img", "v10")


def load(n): return Image.open(os.path.join(D, n + ".png")).convert("RGBA")


def comps(im):
    W, H = im.size; a = bytearray(1 if v else 0 for v in im.getchannel("A").tobytes()); out = []
    for s in range(W * H):
        if a[s] != 1: continue
        st = [s]; a[s] = 2; m = []
        while st:
            p = st.pop(); m.append(p); x = p % W; y = p // W
            for yy in range(max(0, y - 1), min(H, y + 2)):
                for xx in range(max(0, x - 1), min(W, x + 2)):
                    if a[yy * W + xx] == 1: a[yy * W + xx] = 2; st.append(yy * W + xx)
        out.append(m)
    return sorted(out, key=len, reverse=True)


def wipe(im, m):
    q = im.load()
    for p in m: q[p % im.width, p // im.width] = (0, 0, 0, 0)


def trim(im, pad=2):
    b = im.getchannel("A").getbbox(); o = Image.new("RGBA", (b[2] - b[0] + pad * 2, b[3] - b[1] + pad * 2)); o.paste(im.crop(b), (pad, pad)); return o


def finish():
    im = load("road_finish"); q = im.load()
    if any(q[55, y][3] for y in range(im.height)): return print("road_finish 이미 고침")
    src = im.copy(); s = src.load()
    for y in range(im.height):
        for x in range(93):
            if x < 47 or y < 34 or y > 101: q[x, y] = (0, 0, 0, 0)
    for y in range(34, 106):                         # 천: 무늬 두 칸(48px) 오른쪽을 복사, 천이 처진 만큼 2px 위로
        for x in range(40, 69):
            p = s[x + 48, y + 2]
            if p[3] and not q[x, y][3]: q[x, y] = p
    for y in range(im.height):                       # 기둥·깃발·받침: 오른쪽 것을 206px 왼쪽에
        for x in range(206, im.width):
            if 34 < y < 106 and x < 221: continue
            p = s[x, y]
            if p[3]: q[x - 206, y] = p
    for m in comps(im):
        if len(m) < 60: wipe(im, m)
    im.save(os.path.join(D, "road_finish.png")); print("road_finish", im.size)


def rabbits():
    for n in ("up", "down", "left", "right"):
        im = load("cr_rabbit_" + n); c = comps(im)
        if len(c) < 2: print("cr_rabbit_" + n, "이미 고침"); continue
        q = im.load()
        for m in c[1:]: wipe(im, m)
        if n == "up":
            for cx, cy in ((57, 144), (109, 144), (82, 159)):
                for y in range(cy - 8, cy + 9):
                    for x in range(cx - 11, cx + 12):
                        q[x, y] = q[x, 116 + (y - cy)]
            for y in range(24, 72):
                for x in range(74, 92):
                    r, g, b, a = q[x, y]
                    if a and min(r, g, b) > 120 and max(r, g, b) - min(r, g, b) < 40: q[x, y] = (0, 0, 0, 0)
        im = trim(im); im.save(os.path.join(D, "cr_rabbit_%s.png" % n)); print("cr_rabbit_" + n, im.size)


def customers():
    for n in ("cu_cat_happy", "cu_bear_happy"):
        im = load(n); k = 0
        for m in comps(im)[1:]:
            if min(p % im.width for p in m) >= 345: wipe(im, m); k += 1
        if k: im.save(os.path.join(D, n + ".png"))
        print(n, "조각", k)


finish(); rabbits(); customers()
