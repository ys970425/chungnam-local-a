# -*- coding: utf-8 -*-
"""
임시 도트 그림(SVG) 만들기 → assets/img/temp/<에셋ID>.svg

- 16×16 칸(배경은 64×36 칸)에 점을 찍어 SVG 로 저장합니다.
- 진짜 그림(GPT 그림)이 오기 전까지 자리만 채우는 용도입니다. 글자는 넣지 않습니다.
- 황새: 흰 몸, 검은 날개 끝, 검은 부리, 붉은 다리. 머리에 붉은 점 없음(두루미와 구분)
- 거북선: 받침대 위 장식 모형으로만

실행: python tools/make_temp_art.py
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from asset_list import all_ids  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "assets", "img", "temp"))
os.makedirs(OUT, exist_ok=True)

C = {
    "paper": "#FBF6EC", "ink": "#4A3B2E", "apple": "#D9534F", "walnut": "#A47148",
    "spring": "#7EC8E3", "sea": "#3D7EA6", "grass": "#7FB069", "ginkgo": "#F2C14E",
    "white": "#FFFFFF", "tan": "#D9B38C", "dbrown": "#6B4A2E", "gray": "#9C9389",
    "lgray": "#CFC8BC", "black": "#2B2B2B", "bean": "#7A2E2E", "gold": "#E3B23C",
    "silver": "#C0C4C8", "bronze": "#C07F4A", "pink": "#F4A6A0", "straw": "#E2C27A",
    "cream": "#F3E3C3", "dgreen": "#4E7D3A", "water": "#BFE6F3", "clay": "#B5651D",
    "onggi": "#7A4B2A", "skin": "#F6D2B0", "lred": "#F08A80", "dsea": "#2C5F80",
    "sky": "#D8EEF6", "field": "#CFE3B4", "mud": "#B79A72", "stone": "#B8AE9E",
    "navy": "#2E3A6B", "rose": "#F29BB0",
}


class Grid:
    def __init__(self, w=16, h=16):
        self.w, self.h = w, h
        self.p = [[None] * w for _ in range(h)]

    def px(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[y][x] = C.get(c, c)
        return self

    def rect(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.px(i, j, c)
        return self

    def ellipse(self, cx, cy, rx, ry, c):
        for j in range(self.h):
            for i in range(self.w):
                if ((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 <= 1:
                    self.px(i, j, c)
        return self

    def circle(self, cx, cy, r, c):
        return self.ellipse(cx, cy, r, r, c)

    def line(self, x0, y0, x1, y1, c):
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
        err = dx + dy
        while True:
            self.px(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x0 += sx
            if e2 <= dx:
                err += dx
                y0 += sy
        return self

    def outline(self, c="ink", diag=False):
        col = C.get(c, c)
        add = []
        nb = ((1, 0), (-1, 0), (0, 1), (0, -1))
        if diag:   # 대각선 이웃까지 보면 외곽선이 끊기지 않음
            nb = nb + ((1, 1), (1, -1), (-1, 1), (-1, -1))
        for j in range(self.h):
            for i in range(self.w):
                if self.p[j][i] is None:
                    for di, dj in nb:
                        a, b = i + di, j + dj
                        if 0 <= a < self.w and 0 <= b < self.h and self.p[b][a] not in (None, col):
                            add.append((i, j))
                            break
        for i, j in add:
            self.p[j][i] = col
        return self

    def svg(self, size=128):
        rects = []
        for j in range(self.h):
            i = 0
            while i < self.w:
                c = self.p[j][i]
                if c is None:
                    i += 1
                    continue
                k = i
                while k < self.w and self.p[j][k] == c:
                    k += 1
                rects.append('<rect x="%d" y="%d" width="%d" height="1" fill="%s"/>' % (i, j, k - i, c))
                i = k
        h = int(size * self.h / self.w)
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" '
                'shape-rendering="crispEdges"><!-- 임시 그림 -->%s</svg>') % (self.w, self.h, size, h, "".join(rects))


def G():
    return Grid()


# ---------------------------------------------------------------- 안내 캐릭터
# 묘랩 토끼(임시): 흰 토끼, 긴 귀 안쪽 분홍, 분홍 볼, 남색 넥타이. 24×24 칸
def guide(pose):
    g = Grid(24, 24)
    # 팔(몸보다 먼저 그려 몸 뒤로 가게)
    if pose == "idle":
        g.rect(6, 18, 2, 3, "white").rect(16, 18, 2, 3, "white")
    elif pose == "wave":
        g.rect(6, 18, 2, 3, "white").rect(16, 17, 4, 2, "white").rect(19, 11, 2, 7, "white")
    elif pose == "point":
        g.rect(6, 18, 2, 3, "white").rect(16, 17, 6, 2, "white")
    elif pose == "cheer":
        g.rect(4, 17, 4, 2, "white").rect(3, 11, 2, 7, "white")
        g.rect(16, 17, 4, 2, "white").rect(19, 11, 2, 7, "white")
    # 귀
    g.ellipse(8.5, 5.5, 2.4, 5, "white").ellipse(15.5, 5.5, 2.4, 5, "white")
    g.ellipse(8.5, 5.8, 1.1, 3.6, "pink").ellipse(15.5, 5.8, 1.1, 3.6, "pink")
    # 몸·발
    g.ellipse(12, 19.5, 5, 4, "white")
    g.ellipse(9, 22.6, 2.2, 1.2, "white").ellipse(15, 22.6, 2.2, 1.2, "white")
    # 머리
    g.ellipse(12, 12, 7, 5.2, "white")
    g.rect(9, 11, 1, 2, "ink").rect(14, 11, 1, 2, "ink")          # 눈
    g.rect(6, 13, 2, 1, "rose").rect(16, 13, 2, 1, "rose")      # 볼
    g.px(11, 13, "rose").px(12, 13, "rose")                      # 코
    g.px(11, 14, "ink").px(12, 14, "ink")                        # 입
    # 남색 넥타이
    g.rect(11, 17, 2, 1, "navy").rect(11, 18, 2, 3, "navy").px(11, 21, "navy").px(12, 21, "navy")
    g.px(10, 17, "navy").px(13, 17, "navy")
    if pose == "cheer":
        g.px(9, 12, "white").px(14, 12, "white")                 # 눈을 짧게(웃는 눈)
    return g.outline(diag=True)


# ---------------------------------------------------------------- 아이콘
def star(full):
    g = G()
    pts = []
    for k in range(10):
        r = 7 if k % 2 == 0 else 3
        a = -math.pi / 2 + k * math.pi / 5
        pts.append((8 + r * math.cos(a), 8.5 + r * math.sin(a)))

    def inside(x, y):
        n, ins = len(pts), False
        for i in range(n):
            x1, y1 = pts[i]
            x2, y2 = pts[(i + 1) % n]
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                ins = not ins
        return ins
    for j in range(16):
        for i in range(16):
            if inside(i + .5, j + .5):
                g.px(i, j, "ginkgo" if full else "paper")
    return g.outline()


def medal(c):
    g = G()
    g.rect(5, 0, 2, 6, "apple").rect(9, 0, 2, 6, "sea")
    g.circle(8, 10, 5, c)
    g.circle(8, 10, 2.5, "white")
    g.circle(8, 10, 1.8, c)
    return g.outline()


def icons():
    d = {}
    d["icon_star_full"] = star(True)
    d["icon_star_empty"] = star(False)
    g = G(); g.circle(8, 8, 7, "apple"); g.circle(8, 8, 5, "white"); g.circle(8, 8, 4, "apple"); g.rect(6, 6, 4, 4, "white"); d["icon_stamp"] = g.outline()
    g = G(); g.rect(3, 7, 10, 8, "ginkgo"); g.rect(5, 2, 6, 2, "gray"); g.rect(4, 3, 2, 4, "gray"); g.rect(10, 3, 2, 4, "gray"); g.rect(7, 10, 2, 3, "ink"); d["icon_lock"] = g.outline()
    g = G(); g.rect(2, 6, 3, 4, "ink"); g.rect(5, 4, 2, 8, "ink"); g.rect(7, 2, 2, 12, "ink"); g.line(11, 5, 12, 7, "sea"); g.line(12, 8, 11, 10, "sea"); g.line(13, 3, 14, 7, "sea"); g.line(14, 8, 13, 12, "sea"); d["icon_sound_on"] = g
    g = G(); g.rect(2, 6, 3, 4, "ink"); g.rect(5, 4, 2, 8, "ink"); g.rect(7, 2, 2, 12, "ink"); g.line(10, 5, 14, 10, "apple"); g.line(14, 5, 10, 10, "apple"); d["icon_sound_off"] = g
    g = G()
    for k in range(6):
        g.rect(7 - k, 2 + k, 2 + 2 * k, 1, "apple")
    g.rect(3, 8, 10, 7, "cream"); g.rect(7, 11, 2, 4, "walnut"); d["icon_home"] = g.outline()
    g = G(); g.circle(8, 8, 6, "grass"); g.circle(8, 8, 3.5, None); g.rect(9, 1, 6, 6, None); g.rect(11, 2, 4, 1, "grass"); g.rect(13, 2, 1, 4, "grass"); d["icon_retry"] = g.outline()
    d["icon_medal_gold"] = medal("gold")
    d["icon_medal_silver"] = medal("silver")
    d["icon_medal_bronze"] = medal("bronze")
    g = G(); g.circle(5, 6, 3.5, "apple"); g.circle(11, 6, 3.5, "apple")
    for k in range(7):
        g.rect(2 + k, 7 + k, 12 - 2 * k, 1, "apple")
    g.px(4, 5, "white"); d["icon_heart"] = g.outline()
    g = G(); g.circle(8, 8, 7, "white"); g.rect(8, 3, 1, 6, "ink"); g.rect(8, 8, 4, 1, "ink"); g.rect(7, 0, 2, 1, "ink"); d["icon_clock"] = g.outline()
    g = G()
    for k in range(4):
        g.rect(2 + k, 8 + k, 2, 2, "grass")
    for k in range(8):
        g.rect(5 + k, 11 - k, 2, 2, "grass")
    d["icon_check"] = g.outline()
    g = G()
    for k in range(11):
        g.rect(2 + k, 2 + k, 2, 2, "apple"); g.rect(12 - k, 2 + k, 2, 2, "apple")
    d["icon_cross"] = g.outline()
    g = G(); g.circle(8, 6, 5, "apple"); g.circle(8, 6, 2, "white")
    for k in range(5):
        g.rect(4 + k, 9 + k, 8 - 2 * k, 1, "apple")
    d["icon_pin"] = g.outline()
    return d


# ---------------------------------------------------------------- 지역 배지
def badge(color, inner):
    g = G()
    g.circle(8, 8, 7.5, color)
    g.circle(8, 8, 6, "paper")
    inner(g)
    return g.outline()


def badges():
    d = {}
    d["badge_cheonan"] = badge("walnut", lambda g: (g.circle(8, 8, 4, "walnut"), g.line(8, 4, 8, 12, "dbrown")))
    d["badge_asan"] = badge("spring", lambda g: (g.rect(4, 9, 8, 3, "spring"), g.line(6, 4, 6, 7, "gray"), g.line(9, 4, 9, 7, "gray")))
    d["badge_yesan"] = badge("apple", lambda g: (g.circle(8, 9, 3.5, "apple"), g.rect(8, 4, 1, 2, "dbrown"), g.px(9, 4, "grass")))
    d["badge_hongseong"] = badge("sea", lambda g: (g.rect(3, 8, 10, 4, "sea"), g.line(3, 7, 6, 6, "white"), g.line(7, 7, 10, 6, "white")))
    return d


# ---------------------------------------------------------------- 천안
def cheonan():
    d = {}
    g = G(); g.ellipse(8, 8.5, 6, 6.5, "walnut"); g.line(8, 2, 8, 15, "dbrown"); g.px(5, 6, "tan").px(10, 10, "tan"); d["cheonan_walnut"] = g.outline()
    g = G(); g.ellipse(4.5, 9, 3.5, 5, "walnut"); g.ellipse(11.5, 9, 3.5, 5, "walnut"); g.ellipse(5, 9, 2, 3.5, "tan"); g.ellipse(11, 9, 2, 3.5, "tan"); d["cheonan_walnut_cracked"] = g.outline()
    g = G(); g.ellipse(8, 8.5, 6, 5, "tan"); g.line(8, 4, 8, 13, "walnut"); g.line(4, 7, 6, 9, "walnut"); g.line(10, 9, 12, 7, "walnut"); d["cheonan_walnut_kernel"] = g.outline()
    g = G(); g.ellipse(8, 9, 6, 5.5, "clay"); g.ellipse(8, 8, 5, 4, "gold"); g.line(8, 4, 8, 13, "clay"); g.px(5, 7, "cream"); d["cheonan_hodugwaja"] = g.outline()
    g = G(); g.rect(1, 4, 14, 9, "black"); g.circle(5, 8.5, 2.5, "gray"); g.circle(11, 8.5, 2.5, "gray"); g.rect(13, 7, 3, 2, "dbrown"); d["cheonan_hodugwaja_mold"] = g.outline()
    g = G()
    for (x, y) in [(5, 10), (8, 9), (11, 10), (6.5, 12), (9.5, 12), (8, 7)]:
        g.ellipse(x, y, 2, 1.6, "bean")
    g.px(7, 8, "lred"); d["cheonan_redbean"] = g.outline()
    g = G(); g.ellipse(8, 10, 6.5, 4.5, "cream"); g.px(6, 8, "white").px(7, 8, "white"); d["cheonan_dough"] = g.outline()
    g = G(); g.rect(7, 4, 2, 12, "walnut"); g.rect(2, 3, 6, 3, "tan"); g.px(1, 4, "tan"); g.rect(9, 6, 6, 3, "tan"); g.px(15, 7, "tan"); g.rect(3, 9, 5, 3, "tan"); g.px(2, 10, "tan"); d["cheonan_signpost"] = g.outline()
    g = G(); g.rect(7, 8, 2, 8, "walnut"); g.ellipse(8, 5, 6, 4.5, "grass")
    for x in (3, 5, 11, 13):
        g.rect(x, 7, 1, 6, "dgreen")
    d["cheonan_willow"] = g.outline()
    g = G(); g.ellipse(8, 10, 6.5, 5, "sea"); g.rect(6, 3, 4, 3, "sea"); g.rect(4, 4, 2, 2, "sea"); g.rect(10, 4, 2, 2, "sea"); g.px(5, 10, "white").px(9, 12, "white").px(11, 8, "white"); d["cheonan_bundle"] = g.outline()
    g = G(); g.rect(0, 0, 16, 16, "tan"); g.px(3, 4, "walnut").px(10, 2, "walnut").px(12, 11, "walnut").px(5, 13, "walnut").px(8, 8, "mud"); d["cheonan_road_tile"] = g
    g = G(); g.ellipse(8, 2.5, 5, 1.2, "black"); g.rect(6, 1, 4, 2, "black"); g.circle(8, 5.5, 2.5, "skin"); g.rect(5, 8, 6, 6, "white"); g.rect(6, 14, 2, 2, "dbrown"); g.rect(9, 14, 2, 2, "dbrown"); g.rect(11, 9, 3, 3, "sea"); g.px(7, 5, "ink").px(9, 5, "ink"); d["cheonan_traveler"] = g.outline()
    return d


# ---------------------------------------------------------------- 아산
def asan():
    d = {}
    g = G(); g.ellipse(8, 11, 7, 3.5, "stone"); g.ellipse(8, 11, 5.5, 2.3, "spring"); g.line(5, 2, 5, 6, "lgray"); g.line(8, 1, 8, 6, "lgray"); g.line(11, 2, 11, 6, "lgray"); d["asan_hotspring"] = g.outline()
    g = G()
    for x in (4, 8, 12):
        for k in range(12):
            g.px(x + (1 if (k // 2) % 2 else 0), 2 + k, "lgray")
    d["asan_steam"] = g
    g = G(); g.circle(8, 10, 4.5, "spring")
    for k in range(5):
        g.rect(8 - k // 2, 2 + k, 1 + k, 1, "spring")
    g.px(6, 9, "white").px(6, 10, "white"); d["asan_waterdrop"] = g.outline()
    g = G(); g.rect(3, 6, 10, 9, "walnut"); g.rect(3, 8, 10, 1, "dbrown"); g.rect(3, 12, 10, 1, "dbrown"); g.rect(4, 6, 8, 2, "spring"); g.line(3, 6, 8, 1, "gray"); g.line(8, 1, 12, 6, "gray"); d["asan_bucket"] = g.outline()
    g = G(); g.ellipse(8, 6, 7.5, 4, "straw"); g.rect(2, 8, 12, 6, "cream"); g.rect(7, 10, 2, 4, "walnut"); g.rect(3, 10, 2, 2, "sky"); g.rect(11, 10, 2, 2, "sky"); d["asan_thatched_house"] = g.outline()
    g = G(); g.rect(1, 4, 14, 2, "gray"); g.rect(0, 6, 16, 2, "black"); g.px(0, 5, "black").px(15, 5, "black"); g.rect(2, 8, 12, 6, "cream"); g.rect(4, 8, 1, 6, "walnut"); g.rect(11, 8, 1, 6, "walnut"); g.rect(7, 10, 2, 4, "walnut"); d["asan_tile_house"] = g.outline()
    g = G()
    for j, row in enumerate([(0, 5), (2, 5), (0, 5)]):
        for i in range(4):
            g.ellipse(row[0] + i * 4 + 2, 5 + j * 4 + 2, 2.2, 1.9, "stone")
    g.rect(0, 2, 16, 2, "straw"); d["asan_stonewall"] = g.outline()
    g = G()
    for k in range(14):
        g.px(1 + k, 8 + (1 if k % 3 == 0 else 0) - (1 if k % 3 == 2 else 0), "straw")
        g.px(1 + k, 9 + (1 if k % 3 == 0 else 0) - (1 if k % 3 == 2 else 0), "clay")
    d["asan_straw_rope"] = g.outline()
    g = G(); g.ellipse(5, 9, 2.5, 6, "straw"); g.ellipse(11, 9, 2.5, 6, "straw"); g.line(5, 4, 5, 14, "clay"); g.line(11, 4, 11, 14, "clay"); d["asan_straw_shoes"] = g.outline()
    g = G(); g.ellipse(8, 10, 7, 4.5, "straw"); g.rect(1, 6, 14, 2, "clay")
    for x in range(2, 15, 3):
        g.line(x, 8, x, 14, "clay")
    d["asan_straw_basket"] = g.outline()
    g = G(); g.rect(3, 2, 10, 13, "cream"); g.rect(3, 2, 2, 13, "walnut")
    for y in (5, 8, 11):
        g.rect(7, y, 4, 1, "gray")
    d["asan_diary"] = g.outline()
    g = G(); g.line(3, 13, 11, 5, "walnut"); g.line(4, 13, 12, 5, "walnut"); g.rect(11, 2, 3, 3, "black"); g.px(14, 1, "black"); d["asan_brush"] = g.outline()
    g = G(); g.rect(3, 3, 10, 11, "black"); g.rect(5, 5, 6, 4, "gray"); g.rect(5, 10, 6, 2, "dsea"); d["asan_inkstone"] = g.outline()
    g = G(); g.rect(3, 2, 10, 12, "cream"); g.px(5, 4, "tan").px(10, 7, "tan").px(7, 11, "tan"); d["asan_hanji"] = g.outline()
    # 거북선: 받침대 위의 장식 모형
    g = G(); g.rect(3, 13, 10, 2, "walnut"); g.rect(5, 11, 1, 2, "dbrown"); g.rect(10, 11, 1, 2, "dbrown")
    g.ellipse(8, 9, 6.5, 2.5, "clay"); g.ellipse(8, 7.5, 5, 2.5, "dsea"); g.rect(1, 7, 2, 2, "clay"); g.px(6, 7, "ginkgo").px(9, 7, "ginkgo"); d["asan_turtleship_model"] = g.outline()
    g = G()
    for k in range(6):
        g.rect(8 - k - 1, 3 + k, 2 * k + 2, 1, "ginkgo")
    g.rect(2, 9, 12, 1, "ginkgo"); g.px(8, 3, None).px(8, 4, None); g.rect(8, 10, 1, 5, "gold"); d["asan_ginkgo_leaf"] = g.outline()
    return d


# ---------------------------------------------------------------- 예산
def stork(g, fly=False):
    # 황새: 흰 몸, 검은 날개깃, 검은 부리, 붉은 다리. 머리 붉은 점 없음
    if fly:
        g.ellipse(8, 8, 4, 1.8, "white"); g.rect(1, 6, 5, 2, "white"); g.rect(10, 6, 5, 2, "white")
        g.rect(0, 6, 2, 2, "black"); g.rect(14, 6, 2, 2, "black")
        g.circle(13.5, 8.5, 1.4, "white"); g.rect(15, 9, 1, 1, "black")
        g.line(3, 9, 1, 10, "apple")
    else:
        g.ellipse(7, 8, 4, 2.6, "white"); g.rect(4, 8, 5, 2, "black")
        g.rect(10, 3, 1, 5, "white"); g.circle(11, 3, 1.5, "white"); g.rect(12, 3, 3, 1, "black")
        g.rect(6, 11, 1, 5, "apple"); g.rect(8, 11, 1, 5, "apple")
    return g


def yesan():
    d = {}
    g = G(); g.circle(8, 9.5, 5.5, "apple"); g.rect(8, 2, 1, 3, "dbrown"); g.rect(9, 2, 3, 2, "grass"); g.px(6, 7, "white").px(5, 8, "white"); d["yesan_apple"] = g.outline()
    g = G(); g.rect(7, 9, 2, 7, "walnut"); g.circle(8, 6, 6, "grass"); g.px(5, 4, "apple").px(10, 5, "apple").px(7, 8, "apple").px(11, 8, "apple").px(4, 7, "apple"); d["yesan_apple_tree"] = g.outline()
    g = G(); g.circle(5, 7, 2.5, "apple"); g.circle(10, 7, 2.5, "apple"); g.circle(7.5, 5.5, 2.5, "apple"); g.rect(2, 8, 12, 6, "straw"); g.rect(2, 10, 12, 1, "clay"); d["yesan_apple_basket"] = g.outline()
    g = G(); g.rect(1, 5, 14, 9, "tan"); g.rect(1, 8, 14, 1, "walnut"); g.rect(1, 11, 14, 1, "walnut"); g.rect(3, 5, 1, 9, "walnut"); g.rect(12, 5, 1, 9, "walnut"); d["yesan_crate"] = g.outline()
    d["yesan_stork_stand"] = stork(G()).outline()
    d["yesan_stork_fly"] = stork(G(), True).outline()
    g = G(); g.ellipse(8, 11, 7, 3, "walnut"); g.ellipse(8, 10.5, 5, 1.8, "tan"); g.circle(6.5, 10, 1.3, "white"); g.circle(9.5, 10, 1.3, "white")
    g.line(1, 11, 4, 13, "dbrown"); g.line(15, 11, 12, 13, "dbrown"); d["yesan_stork_nest"] = g.outline()
    g = G()
    for k in range(13):
        y = 8 + int(round(math.sin(k / 2.0)))
        g.rect(1 + k, y, 1, 2, "mud")
    g.px(13, 8, "ink"); d["yesan_loach"] = g.outline()
    g = G(); g.rect(0, 6, 16, 10, "water")
    for x in range(1, 16, 3):
        for y in (8, 12):
            g.rect(x, y - 2, 1, 3, "grass")
    g.rect(0, 5, 16, 1, "mud"); d["yesan_paddy"] = g
    g = G(); g.rect(3, 2, 10, 13, "cream"); g.rect(3, 2, 1, 13, "bean"); g.rect(5, 4, 6, 2, "bean")
    for y in (8, 10, 12):
        g.rect(5, y, 6, 1, "gray")
    d["yesan_dokbon"] = g.outline()
    g = G(); g.rect(1, 6, 14, 3, "walnut"); g.rect(2, 9, 2, 6, "dbrown"); g.rect(12, 9, 2, 6, "dbrown"); g.rect(4, 4, 5, 2, "cream"); d["yesan_desk"] = g.outline()
    g = G(); g.line(3, 13, 12, 4, "ginkgo"); g.line(4, 13, 13, 4, "ginkgo"); g.line(4, 14, 13, 5, "gold"); g.rect(12, 2, 3, 2, "pink"); g.px(2, 14, "black"); d["yesan_pencil"] = g.outline()
    return d


# ---------------------------------------------------------------- 홍성
def cow(g, s=1.0, ox=0):
    g.ellipse(7 + ox, 9, 5.5 * s, 3.2 * s, "clay")
    g.circle(12.5 + ox * 0.5, 6.5, 2.4 * s, "clay")
    g.px(13, 6, "ink"); g.rect(11, 4, 1, 1, "cream"); g.rect(14, 4, 1, 1, "cream")
    g.rect(3, 11, 1, 4, "onggi"); g.rect(5, 11, 1, 4, "onggi"); g.rect(9, 11, 1, 4, "onggi"); g.rect(11, 11, 1, 4, "onggi")
    g.px(1, 8, "onggi").px(1, 9, "onggi")
    return g


def hongseong():
    d = {}
    d["hongseong_hanwoo"] = cow(G()).outline()
    g = G(); g.ellipse(7, 10, 4, 2.4, "clay"); g.circle(11.5, 8, 2, "clay"); g.px(12, 8, "ink"); g.rect(4, 12, 1, 3, "onggi"); g.rect(9, 12, 1, 3, "onggi"); d["hongseong_calf"] = g.outline()
    g = G(); g.ellipse(8, 10, 7, 5, "straw")
    for x in range(2, 15, 2):
        g.line(x, 6, x + 1, 14, "gold")
    d["hongseong_hay"] = g.outline()
    g = G(); g.rect(1, 8, 14, 5, "walnut"); g.rect(2, 8, 12, 2, "straw"); g.rect(2, 13, 2, 2, "dbrown"); g.rect(12, 13, 2, 2, "dbrown"); d["hongseong_trough"] = g.outline()
    g = G(); g.circle(8, 10, 8, "stone"); g.rect(4, 6, 8, 10, "black"); g.ellipse(8, 6.5, 4, 3, "black"); g.rect(7, 9, 2, 7, "dbrown"); d["hongseong_togul_door"] = g.outline()
    g = G(); g.ellipse(8, 9.5, 6, 5.5, "onggi"); g.rect(5, 2, 6, 2, "onggi"); g.rect(4, 2, 8, 1, "dbrown"); g.px(5, 7, "clay").px(5, 8, "clay"); d["hongseong_onggi"] = g.outline()
    g = G()
    for (x, y) in [(4, 5), (10, 6), (6, 11), (12, 11)]:
        g.ellipse(x, y, 2.2, 1.2, "pink"); g.px(x - 2, y, "lred")
    d["hongseong_small_shrimp"] = g.outline()
    g = G()
    for k in range(10):
        g.rect(3 + k, 8 - int(round(math.sin(k / 3.0) * 2)), 2, 3, "lred")
    g.line(13, 6, 15, 2, "apple"); g.line(12, 6, 13, 1, "apple"); g.rect(1, 9, 3, 2, "apple"); d["hongseong_daeha"] = g.outline()
    g = G(); g.ellipse(8, 9, 6.5, 5.5, "cream")
    for x in range(3, 14, 2):
        g.line(8, 14, x, 4, "tan")
    g.rect(6, 13, 4, 2, "walnut"); d["hongseong_saejogae"] = g.outline()
    g = G(); g.rect(2, 10, 12, 3, "walnut"); g.rect(4, 13, 8, 1, "walnut"); g.rect(1, 9, 2, 2, "walnut"); g.rect(7, 2, 1, 8, "dbrown"); g.rect(8, 3, 5, 5, "white"); g.rect(0, 14, 16, 2, "spring"); d["hongseong_boat"] = g.outline()
    g = G(); g.rect(2, 3, 12, 10, "dgreen"); g.rect(2, 3, 12, 10, "black"); g.px(4, 5, "dgreen").px(9, 8, "dgreen").px(11, 11, "dgreen").px(6, 10, "dgreen"); d["hongseong_gim"] = g.outline()
    g = G(); g.rect(1, 7, 14, 7, "sea"); g.rect(1, 9, 14, 1, "dsea"); g.ellipse(5, 6, 3, 1.3, "silver"); g.ellipse(11, 6, 3, 1.3, "silver"); d["hongseong_fish_crate"] = g.outline()
    return d


# ---------------------------------------------------------------- 배경(64×36)
def bg(kind):
    g = Grid(64, 36)
    g.rect(0, 0, 64, 36, "sky")
    if kind == "cheonan":
        g.rect(0, 22, 64, 14, "field"); g.rect(0, 26, 64, 4, "tan"); g.rect(30, 22, 4, 14, "tan")
        for x in (8, 50):
            g.rect(x, 12, 2, 10, "walnut"); g.ellipse(x + 1, 11, 6, 4, "grass")
    elif kind == "asan":
        g.rect(0, 24, 64, 12, "field")
        for x in range(0, 64, 4):
            g.ellipse(x + 2, 27, 2, 1.5, "stone")
        g.ellipse(16, 18, 9, 4, "straw"); g.rect(9, 19, 14, 6, "cream")
        g.rect(38, 15, 18, 2, "black"); g.rect(40, 17, 14, 7, "cream")
    elif kind == "yesan":
        g.rect(0, 20, 64, 16, "field"); g.rect(0, 28, 64, 8, "water")
        for x in (10, 22, 46):
            g.rect(x, 14, 2, 8, "walnut"); g.circle(x + 1, 12, 5, "grass"); g.px(x - 1, 11, "apple").px(x + 3, 13, "apple")
    elif kind == "hongseong":
        g.rect(0, 22, 64, 14, "sea"); g.ellipse(14, 22, 16, 9, "dgreen"); g.rect(0, 22, 30, 3, "mud")
        g.rect(44, 18, 10, 3, "walnut"); g.rect(48, 10, 1, 8, "dbrown")
    elif kind == "title":
        g.rect(0, 0, 64, 36, "paper")
        for x in range(0, 64, 8):
            g.rect(x, 0, 1, 36, "cream")
        for y in range(0, 36, 8):
            g.rect(0, y, 64, 1, "cream")
        g.ellipse(32, 18, 14, 11, "field")
        g.circle(26, 14, 2, "walnut"); g.circle(36, 13, 2, "spring"); g.circle(30, 20, 2, "apple"); g.circle(24, 22, 2, "sea")
    return g


def main():
    art = {}
    for p in ("idle", "wave", "point", "cheer"):
        art["guide_" + p] = guide(p)
    art.update(icons())
    art.update(badges())
    art.update(cheonan())
    art.update(asan())
    art.update(yesan())
    art.update(hongseong())
    for k in ("cheonan", "asan", "yesan", "hongseong", "title"):
        art["bg_" + k] = bg(k)

    missing = [i for i in all_ids() if i not in art]
    extra = [i for i in art if i not in all_ids()]
    for aid, g in art.items():
        size = 640 if aid.startswith("bg_") else 128
        with open(os.path.join(OUT, aid + ".svg"), "w", encoding="utf-8") as f:
            f.write(g.svg(size))
    print("만든 그림", len(art), "빠진 ID", missing, "목록에 없는 ID", extra)


if __name__ == "__main__":
    main()
