"""실험 게임을 여러 순간에서 찍어 한 장으로: python tools/lab_multi.py 게임 초,초,... [너비 높이] [난이도] → tools/_peek/m_게임.png"""
import os, subprocess, sys
g, t = sys.argv[1], sys.argv[2].split(","); w, h = (sys.argv[3:5] + ["1280", "800"])[:2] if len(sys.argv) > 4 else ("1280", "800"); lv = sys.argv[5] if len(sys.argv) > 5 else "normal"
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); a = []; n = []
for s in t: n.append("_m_%s_%s" % (g, s)); a += [n[-1], w, h, "lab.html?lab=1&level=%s&g=%s#m=round1&ff=%s&bot=1" % (lv, g, s)]
subprocess.run([sys.executable, "tools/shots.py"] + a, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, "tools/tile.py", "m_" + g, "900" if int(w) > int(h) else "450", "2" if int(w) > int(h) else "4"] + n)
for x in n: os.remove("docs/shots/" + x + ".png")
