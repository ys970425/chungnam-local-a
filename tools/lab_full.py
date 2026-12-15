"""실험 게임을 진짜 입력만으로 끝까지 해 보기(사람 흉내): python tools/lab_full.py 게임 [솜씨=1,1.5](클수록 느리고 서툼)"""
import os, subprocess, sys
g = sys.argv[1]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); E = dict(os.environ, BUDGET="260000")
for lv in ("beginner", "normal", "hard"):
    for sk in (sys.argv[2] if len(sys.argv) > 2 else "1,1.5").split(","):
        sys.stdout.flush(); subprocess.run([sys.executable, "tools/probe.py", "1280", "800", "lab.html?lab=1&test=1&level=%s&sk=%s&g=%s#m=round1" % (lv, sk, g), "tools/_probe/lab_full.js"], env=E)
