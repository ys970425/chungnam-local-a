# -*- coding: utf-8 -*-
"""영어로 한 지역을 입구부터 엔딩까지 넘기며 '영어가 없던 한국어'(I18N.misses)와 넘친 글을 모음.
판 화면은 #bot=1(확인 모드 자동 플레이)로 몇 초 돌려 게임 중 글도 모음.
사용: python tools/en_flow.py seosan buyeo cheongyang
결과: tools/_peek/en_flow.txt (probe.py 가 file:// 틀 안에서 재므로 배포 주소는 못 잼 → 배포 사이트는 사진으로 봄)"""
import os, sys, json, subprocess
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
live = False
LANG = "ko" if "--ko" in sys.argv else "en"   # 12-26: --ko 면 한국어로 같은 흐름(콘솔 오류 확인용). 결과 en_flow_ko.txt
base = "game.html"
screens = ["", "#m=intro"]
for n in (1, 2, 3):
    screens += ["#m=howto%d" % n, "#m=round%d&bot=1&wait=9000" % n, "#m=panorama%d&score=600" % n,
                "#m=fact%d" % n, "#m=quiz%d&pick=1" % n]
screens += ["#m=end&score=2400"]
lines, allmiss = [], {}
for rid in args:
    for s in screens:
        url = "%s?region=%s&test=1&lang=%s%s" % (base, rid, LANG, s)
        env = dict(os.environ, BUDGET="20000")
        r = subprocess.run([sys.executable, os.path.join(HERE, "probe.py"), "1024", "768", url, os.path.join(HERE, "_probe", "i18n.js")],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=240, env=env)
        out = r.stdout.strip().splitlines()
        js = next((l for l in out if l.startswith("{")), None)
        err = next((l for l in out if l.startswith("콘솔 오류")), "")
        try:
            d = json.loads(js) if js else {}
        except Exception:
            d = {}
        miss, over = d.get("misses", []), d.get("overflow", [])
        for m in miss:
            allmiss.setdefault(m, set()).add(rid + s.split("&")[0])
        lines.append("%s %s | 한글 %d | 넘침 %d | %s" % (rid, s or "(입구)", len(miss), len(over), err))
        for o in over:
            lines.append("    넘침: " + o)
lines.append("")
lines.append("== 영어가 없던 한국어 (%d) ==" % len(allmiss))
for k in sorted(allmiss):
    lines.append("%s    <- %s" % (k, ", ".join(sorted(allmiss[k]))))
os.makedirs(os.path.join(HERE, "_peek"), exist_ok=True)
p = os.path.join(HERE, "_peek", "en_flow%s%s.txt" % ("_live" if live else "", "_ko" if LANG == "ko" else ""))
open(p, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines[-60:]))
print("->", p)
