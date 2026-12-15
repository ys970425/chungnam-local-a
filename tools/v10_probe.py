# -*- coding: utf-8 -*-
"""
10차: inbox 새 그림(2026-12-13 22:45 이후) 크기·투명 여부·알파 분포를 적어 tools/_peek/v10_probe.txt 에 저장
사용: python tools/v10_probe.py
"""
import datetime
import io
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "assets", "assets", "inbox")
OUT = os.path.join(ROOT, "tools", "_peek", "v10_probe.txt")
T0 = datetime.datetime(2026, 12, 13, 22, 45).timestamp()

lines = []
for f in sorted(os.listdir(INBOX)):
    p = os.path.join(INBOX, f)
    if not f.lower().endswith(".png") or os.path.getctime(p) < T0:
        continue
    im = Image.open(p)
    mode = im.mode
    rgba = im.convert("RGBA")
    w, h = rgba.size
    a = rgba.getchannel("A")
    hist = a.histogram()
    zero = hist[0]
    full = sum(hist[250:])
    mid = w * h - zero - full
    # 네 귀퉁이 색
    corners = [rgba.getpixel(q) for q in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))]
    lines.append("%s | %s %dx%d | 투명 %.1f%% 불투명 %.1f%% 중간 %.1f%% | 귀퉁이 %s" % (
        f, mode, w, h, 100.0 * zero / (w * h), 100.0 * full / (w * h), 100.0 * mid / (w * h), corners))
io.open(OUT, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(len(lines), "files ->", OUT)
