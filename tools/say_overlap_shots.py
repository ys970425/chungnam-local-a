# -*- coding: utf-8 -*-
"""12-26: 판이 시작될 때 3초 안내 상자(play-say)와 게임 첫 글이 겹치는지 14개 지역 1~3판을 1024×768 로 찍음.
사용: python tools/say_overlap_shots.py [wait(ms) 기본 900] [접두어 기본 so]"""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
wait = sys.argv[1] if len(sys.argv) > 1 else "900"
pre = sys.argv[2] if len(sys.argv) > 2 else "so"
R = "cheonan asan hongseong yesan seosan boryeong geumsan dangjin taean buyeo gongju cheongyang nonsan_gyeryong seocheon".split()
args = []
for r in R:
    for n in (1, 2, 3):
        args += ["%s_%s_%d" % (pre, r, n), "1024", "768", "game.html?region=%s&test=1#m=round%d&wait=%s" % (r, n, wait)]
subprocess.run([sys.executable, os.path.join(HERE, "shots.py")] + args)
