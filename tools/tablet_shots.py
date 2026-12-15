"""태블릿 크기로 주요 화면 훑기: python tools/tablet_shots.py 너비 높이 → tools/_peek/tab_<너비>.png (낱장은 지움)"""
import os, subprocess, sys
w, h = sys.argv[1], sys.argv[2]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); a = []; n = []
def add(k, u): n.append("_t%s_%s" % (w, k)); a.extend([n[-1], w, h, u])
for r in ("cheonan", "asan", "yesan", "hongseong"):
    for i in (1, 2, 3): add(r + str(i), "game.html?region=%s#m=round%d&ff=7" % (r, i))
for k in ("intro", "howto1", "panorama1", "fact1", "quiz1&pick=0", "end"): add(k[:6], "game.html?region=yesan#m=" + k)
add("lab", "lab.html?lab=1")
for g in "kart mud fort walljump lily shop water loom".split(): add(g, "lab.html?lab=1&g=%s#m=round1&ff=9&bot=1" % g)
subprocess.run([sys.executable, "tools/shots.py"] + a, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, "tools/tile.py", "tab_" + w, "420" if int(w) > int(h) else "300", "6" if int(w) > int(h) else "9"] + n)
for x in n: os.remove("docs/shots/" + x + ".png")
