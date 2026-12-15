# -*- coding: utf-8 -*-
"""9차 [12]: inbox "잔잔한 픽셀 아트 바다 타일.png" → assets/img/v9/sea_tile.png (색·모양은 그대로, 복사만)
이어 붙임 확인: 왼쪽 끝 열과 오른쪽 끝 열, 위 끝 줄과 아래 끝 줄의 색 차이(평균, 0~255)를 출력
사용: python tools/v9_sea.py
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "assets", "inbox", "잔잔한 픽셀 아트 바다 타일.png")
DST = os.path.join(ROOT, "assets", "img", "v9", "sea_tile.png")

im = Image.open(SRC).convert("RGB")
w, h = im.size


def diff(a, b):
    return sum(abs(p - q) for x, y in zip(a, b) for p, q in zip(x, y)) / (3.0 * len(a))


col = lambda x: [im.getpixel((x, y)) for y in range(h)]
row = lambda y: [im.getpixel((x, y)) for x in range(w)]
inner = (diff(col(w // 2), col(w // 2 + 1)) + diff(row(h // 2), row(h // 2 + 1))) / 2
print("크기 %dx%d" % (w, h))
print("가로 이음(왼끝↔오른끝) %.1f, 세로 이음(위끝↔아래끝) %.1f, 비교: 안쪽 이웃 열·줄 %.1f" % (diff(col(0), col(w - 1)), diff(row(0), row(h - 1)), inner))
im.save(DST)
print("저장", DST)
