"""새 지역 판을 세 난이도로 끝까지 돌려 봄: python tools/region_run.py [지역 ...]  (저장 없음 test=1)"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
G = sys.argv[1:] or "seosan geumsan boryeong dangjin taean buyeo gongju seocheon".split()
def one(a):
    g, n, l = a
    r = subprocess.run([sys.executable, "tools/probe.py", "1280", "800", "game.html?region=%s&test=1&level=%s#m=round%d&bot=1" % (g, l, n), "tools/_probe/round_end.js"], capture_output=True, env=dict(os.environ, BUDGET="185000"))
    return "%s %d판 %s: %s" % (g, n, l, r.stdout.decode("utf-8", "replace").strip().replace("\r", "").replace("\n", " / "))
with ThreadPoolExecutor(4) as ex:
    for x in ex.map(one, [(g, n, l) for g in G for n in (1, 2, 3) for l in ("beginner", "normal", "hard")]): print(x, flush=True)
