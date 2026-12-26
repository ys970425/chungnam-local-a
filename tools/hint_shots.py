# -*- coding: utf-8 -*-
"""12-26 퀴즈 힌트 단추 화면 확인: 임시 힌트(짧은 것 · 40자)를 test 모드 주소(#…&hint=)로만 줘서 찍음(자료는 건드리지 않음).
크기 1920×1080, 1024×768, 390×844 / 누르기 전(a) · 힌트 누른 뒤(b) · 답 고른 뒤(c, hinttest=1 이 힌트→정답을 누름)
사용: python tools/hint_shots.py [base]   (base 기본 game.html, 배포 확인은 https://…/game.html)"""
import os, subprocess, sys, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__))
base = sys.argv[1] if len(sys.argv) > 1 else "game.html"
SHORT = "시험용 짧은 힌트"
LONG = "화면 확인용으로 잠깐 넣은 긴 힌트 문장이에요. 마흔 글자쯤 되게 썼어요"
print("40자 힌트 글자 수:", len(LONG))
cases = [  # 이름, 지역, 퀴즈, qv, 힌트, 언어
    ("ys_s", "yesan", 1, 0, SHORT, "ko"),
    ("ys_l", "yesan", 1, 0, LONG, "ko"),
    ("cn_flag", "cheonan", 3, 0, LONG, "ko"),
    ("ys_en", "yesan", 1, 0, LONG, "en"),
]
sizes = [(1920, 1080), (1024, 768), (390, 844)]
args = []
for name, rid, qn, qv, h, lang in cases:
    for w, hh in sizes:
        u = "%s?region=%s&test=1&lang=%s#m=quiz%d&qv=%d&hint=%s" % (base, rid, lang, qn, qv, urllib.parse.quote(h))
        for st, extra in (("a", ""), ("b", "&showhint=1"), ("c", "&hinttest=1")):
            if lang == "en" and st == "a": continue
            args += ["h_%s_%d_%s" % (name, w, st), str(w), str(hh), u + extra]
subprocess.run([sys.executable, os.path.join(HERE, "shots.py")] + args)
