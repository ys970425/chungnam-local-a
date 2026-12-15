# -*- coding: utf-8 -*-
"""
9차 [14] 스크린샷: docs/shots/v9_<이름>_<폭>.png 를 세 크기(1280×800, 1920×1080, 390×844)로 찍음
사용: python tools/shots_v9.py [이름 ...]   (이름을 주면 그것만)
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SIZES = [(1280, 800), (1920, 1080), (390, 844)]
SHOTS = [
    ("home", "index.html"),
    ("yesan_howto", "game.html?region=yesan#m=howto1"),
    ("yesan_orchard", "game.html?region=yesan#m=round1&ff=8"),
    ("yesan_stairs", "game.html?region=yesan#m=round2&ff=8"),
    ("yesan_quiz", "game.html?region=yesan#m=quiz1&pick=0"),
    ("asan_maze", "game.html?region=asan#m=round2&ff=6"),
    ("cheonan_flag", "game.html?region=cheonan#m=round3&ff=24"),
    ("hongseong_runner_late", "game.html?region=hongseong#m=round3&ff=30"),
    ("judge_ready", "game.html?region=yesan#m=round1&ready=1&readyhold=1"),
    ("asan_quiz_new", "game.html?region=asan#m=quiz2&qv=1&pick=0"),
]
want = set(sys.argv[1:])
args = []
for name, url in SHOTS:
    if want and name not in want:
        continue
    for w, h in SIZES:
        args += ["v9_%s_%d" % (name, w), str(w), str(h), url]
r = subprocess.run([sys.executable, os.path.join(HERE, "shots.py")] + args, capture_output=True, text=True)
print(r.stdout)
print(r.stderr[-2000:])
