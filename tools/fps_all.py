"""전체 빠르기 표(그래픽 카드 끔 = 약한 기기 흉내, 헬피 측정과 같은 조건): python tools/fps_all.py [초=15] [12|lab|all] → tools/_peek/fps_all.txt
12판은 손을 대지 않고(부딪히는 장면 포함), 실험 게임은 bot=1 로 잼"""
import os, re, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
S = sys.argv[1] if len(sys.argv) > 1 else "15"; W = sys.argv[2] if len(sys.argv) > 2 else "all"; J = []
if W != "lab": J += [("%s %d판" % (k, i), "game.html?test=1&region=%s#m=round%d" % (r, i)) for k, r in (("천안", "cheonan"), ("아산", "asan"), ("예산", "yesan"), ("홍성", "hongseong")) for i in (1, 2, 3)]
if W != "12": J += [(g, "lab.html?lab=1&test=1&level=hard&g=%s#m=round1&bot=1" % g) for g in "kart mud fort walljump lily shop water loom".split()]
out = open("tools/_peek/fps_all.txt", "w", encoding="utf-8")
for n, u in J:
    v = []
    for w, h in (("1280", "800"), ("1920", "1080")):
        t = subprocess.run([sys.executable, "tools/fps.py", w, h, S, u], env=dict(os.environ, SOFT="1"), capture_output=True).stdout.decode("utf-8", "replace")
        m = re.search(r"([\d.]+) fps\s+최대\s+(\d+)ms\s+느린 프레임 (\d+)", t); v.append("%s (최대 %sms, 34ms+ %s)" % m.groups() if m else "못 잼")
    l = "| %s | %s | %s |" % (n, v[0], v[1]); print(l, flush=True); print(l, file=out, flush=True)
