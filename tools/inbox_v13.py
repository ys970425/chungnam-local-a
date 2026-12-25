# -*- coding: utf-8 -*-
"""inbox 의 v13_*.png 목록: 크기 · 고친 시각 · 이미 만든 assets/img/v13 그림의 시각 — python tools/inbox_v13.py
같은 이름으로 새 그림이 들어왔는지(원본 시각이 만든 그림보다 나중인지) 보려고 씀."""
import os, sys, time, hashlib
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN = os.path.join(ROOT, "assets", "assets", "inbox"); OUT = os.path.join(ROOT, "assets", "img", "v13")
t = lambda p: time.strftime("%m-%d %H:%M", time.localtime(os.path.getmtime(p)))
for f in sorted(os.listdir(IN)):
    if not (f.startswith("v13_") and f.endswith(".png")): continue
    p = os.path.join(IN, f); im = Image.open(p)
    base = f[4:]; o = os.path.join(OUT, base)
    h = hashlib.md5(open(p, "rb").read()).hexdigest()[:8]
    print("%-26s %4dx%-4d %s 원본 %s  만든것 %s" % (f, im.size[0], im.size[1], im.mode, t(p), t(o) if os.path.exists(o) else "-"), h)
