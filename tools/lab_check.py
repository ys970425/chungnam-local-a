"""실험 게임 자동 검사 + 사진: python tools/lab_check.py 게임 [ff초=12] [나쁜 단추 없이 사진만: shot]
검사 = LabKit.checks.<게임>() (실제 판과 같은 규칙 코드), 사진 = 1280·1920·390 → docs/shots/v10_7_<게임>_*.png"""
import os, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
g = sys.argv[1]; ff = sys.argv[2] if len(sys.argv) > 2 else "12"; only = len(sys.argv) > 3
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); E = dict(os.environ, BUDGET="120000")
if not only: subprocess.run([sys.executable, "tools/probe.py", "1280", "800", "lab.html?lab=1&test=1&chk=" + g, "tools/_probe/lab_check.js"], env=E)
u = "lab.html?lab=1&g=%s#m=round1&ff=%s&bot=1" % (g, ff); a = []; n = []
for k, w, h in (("1280", 1280, 800), ("1920", 1920, 1080), ("390", 390, 844)): n.append("v10_7_%s_%s" % (g, k)); a += [n[-1], str(w), str(h), u]
subprocess.run([sys.executable, "tools/shots.py"] + a, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, "tools/tile.py", "lab_" + g, "760", "3"] + n)
