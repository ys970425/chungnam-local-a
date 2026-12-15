# -*- coding: utf-8 -*-
"""inbox 그림 목록(바뀐 시각 순, 크기). 사용: python tools/list_inbox.py [폴더]"""
import os, sys, time
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "assets", "assets", "inbox")
rows = []
for base, dirs, files in os.walk(D):
    for f in files:
        p = os.path.join(base, f)
        try:
            w, h = Image.open(p).size
        except Exception:
            w = h = 0
        rows.append((max(os.path.getmtime(p), os.path.getctime(p)), os.path.relpath(p, D), w, h, os.path.getsize(p)))
rows.sort()
for t, n, w, h, s in rows:
    print(time.strftime("%Y-%m-%d %H:%M", time.localtime(t)), w, h, s, n)
