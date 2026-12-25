# -*- coding: utf-8 -*-
"""inbox 에 다시 들어온 그림이 앞 버전과 같은지: v13_cut.py 로 tools/_peek/recut 에 다시 잘라 지금 쓰는 그림과 픽셀 비교.
python tools\\cmp_recut.py 이름 이름 ..."""
import os, sys, subprocess
from PIL import Image, ImageChops
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TMP = os.path.join(ROOT, "tools", "_peek", "recut"); os.makedirs(TMP, exist_ok=True)
names = sys.argv[1:]
env = dict(os.environ, V13_OUT=TMP)
subprocess.run([sys.executable, os.path.join(ROOT, "tools", "v13_cut.py")] + names, env=env, stdout=subprocess.DEVNULL)
for f in sorted(os.listdir(TMP)):
    a_p = os.path.join(TMP, f); b_p = os.path.join(ROOT, "assets", "img", "v13", f)
    if not os.path.exists(b_p): print(f, "→ 지금 그림 없음"); continue
    a = Image.open(a_p).convert("RGBA"); b = Image.open(b_p).convert("RGBA")
    if a.size != b.size: print(f, "크기 다름", a.size, b.size); continue
    d = ImageChops.difference(a, b); bb = d.getbbox()
    if not bb: print(f, "같음"); continue
    n = sum(1 for p in d.getdata() if max(p) > 8)
    print(f, "다름", bb, "8 넘게 다른 픽셀", n, "/", a.size[0] * a.size[1])
