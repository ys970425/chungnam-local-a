# -*- coding: utf-8 -*-
"""9차 [0]: inbox 새 그림(-2~-8)의 투명 가장자리 찌꺼기 통계 — 정리 기준을 정하려고 봄(그림은 바꾸지 않음)
사용: python tools/v9_alpha_stats.py   (Pillow 만 씀)
"""
import glob
import os

from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "assets", "assets", "inbox")


def is_hot(r, g, b):
    red = r >= 150 and r - g >= 90 and r - b >= 90
    yel = r >= 170 and g >= 130 and b <= 110 and r - b >= 110
    return red or yel


BINS = [0, 32, 64, 96, 128, 160, 192, 224, 255]


def bucket(a):
    for i in range(len(BINS) - 1, -1, -1):
        if a >= BINS[i]:
            return BINS[i]


for p in sorted(glob.glob(os.path.join(INBOX, "*2026년 12월 13일*.png"))):
    n = p.rsplit("-", 1)[-1][:-4]
    im = Image.open(p)
    rgba = im.convert("RGBA")
    al = rgba.getchannel("A")
    trans = al.point(lambda v: 255 if v == 0 else 0)
    near = trans.filter(ImageFilter.MaxFilter(3))   # 투명 칸 옆
    px, ed, tp = list(rgba.getdata()), list(near.getdata()), list(trans.getdata())
    semi = edge = edge_hot = 0
    hot_hist, all_hist = {}, {}
    for (r, g, b, a), e, t in zip(px, ed, tp):
        if a == 0:
            continue
        if a < 255:
            semi += 1
        k = bucket(a)
        all_hist[k] = all_hist.get(k, 0) + 1
        h = is_hot(r, g, b)
        if h:
            hot_hist[k] = hot_hist.get(k, 0) + 1
        if e:
            edge += 1
            if h:
                edge_hot += 1
    tot = len(px)
    print("-%s %dx%d mode=%s 투명 %.1f%% 반투명 %d 가장자리 %d 가장자리 빨강·노랑 %d" % (n, im.width, im.height, im.mode, tp.count(255) * 100.0 / tot, semi, edge, edge_hot))
    print("   빨강·노랑 알파:", sorted(hot_hist.items()))
    print("   전체 알파     :", sorted(all_hist.items()))
