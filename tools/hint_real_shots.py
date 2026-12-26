# -*- coding: utf-8 -*-
"""12-26: 실제로 넣은 힌트(자료의 hint)를 힌트 단추를 누른 화면으로 찍음.
사용: python tools/hint_real_shots.py 접두어 지역:퀴즈:qv [지역:퀴즈:qv ...]   (예: cheonan:3:0)
크기 1024×768, 390×844 · 한국어·영어"""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
pre, items = sys.argv[1], sys.argv[2:]
args = []
for it in items:
    rid, qn, qv = it.split(":")
    for lang in ("ko", "en"):
        for w, h in ((1024, 768), (390, 844)):
            args += ["%s_%s%s_%s_%s_%d" % (pre, rid[:2], qn, qv, lang, w), str(w), str(h),
                     "game.html?region=%s&test=1&lang=%s#m=quiz%s&qv=%s&showhint=1" % (rid, lang, qn, qv)]
subprocess.run([sys.executable, os.path.join(HERE, "shots.py")] + args)
