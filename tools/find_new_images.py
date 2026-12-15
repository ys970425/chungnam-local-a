# -*- coding: utf-8 -*-
"""작업 폴더 안에서 어느 날 이후 바뀐 그림 찾기. 사용: python tools/find_new_images.py 2026-12-12"""
import os, sys, time
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
since = time.mktime(time.strptime(sys.argv[1] if len(sys.argv) > 1 else "2026-12-12", "%Y-%m-%d"))
SKIP = {"vendor", "backups", "docs", "node_modules"}
for base, dirs, files in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in SKIP]
    for f in files:
        if not f.lower().endswith((".png", ".jpg", ".jpeg", ".webp", ".gif")):
            continue
        p = os.path.join(base, f)
        t = max(os.path.getmtime(p), os.path.getctime(p))   # 복사한 파일은 ctime 이 새로움(Windows)
        if t >= since:
            try:
                w, h = Image.open(p).size
            except Exception:
                w = h = 0
            print(time.strftime("%Y-%m-%d %H:%M", time.localtime(t)), w, h, os.path.relpath(p, ROOT))
