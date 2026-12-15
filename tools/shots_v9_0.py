# -*- coding: utf-8 -*-
"""
9차 [0] 다시: 스크린샷 docs/shots/v9_0_*.png
- clean: 정리 전후(시트 -2~-8, 어두운·밝은 바탕) 1280×800
- game : 새 그림을 쓰는 화면, 1280×800·1920×1080·390×844
사용: python tools/shots_v9_0.py clean | game [이름 ...]
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SIZES = [(1280, 800), (1920, 1080), (390, 844)]
GAME = [
    ("howto", "game.html?region=yesan#m=howto1"),
    ("howto_flag", "game.html?region=cheonan#m=howto3"),
    ("orchard", "game.html?region=yesan#m=round1&ff=8"),
    ("maze", "game.html?region=asan#m=round2&ff=6"),
    ("jump", "game.html?region=asan#m=round1&ff=6"),
    ("stairs", "game.html?region=yesan#m=round2&ff=8"),
    ("flag", "game.html?region=cheonan#m=round3&ff=24"),
    ("ready", "game.html?region=yesan#m=round1&ready=1&readyhold=1"),
    ("runner", "game.html?region=hongseong#m=round3&ff=30"),
    ("panorama", "game.html?region=yesan#m=panorama1"),
    ("end", "game.html?region=yesan#m=end"),
]
mode = sys.argv[1] if len(sys.argv) > 1 else "game"
want = set(sys.argv[2:])
args = []
if mode == "clean":
    for n in "2345678":
        for bg in ("dark", "light"):
            args += ["v9_0_clean_%s_%s" % (n, bg), "1280", "800", "tools/v9_clean_view.html?sheet=%s&bg=%s" % (n, bg)]
else:
    for name, url in GAME:
        if want and name not in want:
            continue
        for w, h in SIZES:
            args += ["v9_0_%s_%d" % (name, w), str(w), str(h), url]
r = subprocess.run([sys.executable, os.path.join(HERE, "shots.py")] + args, capture_output=True, text=True)
print(r.stdout)
print(r.stderr[-2000:])
