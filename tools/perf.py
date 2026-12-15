# -*- coding: utf-8 -*-
# 7차: 판마다 프레임당 처리 시간(update+draw) 재기. 확인(test) 모드라 서버 요청 없음.
#  - tests/perf.html 이 판(게임 화면 1280×800)을 하나씩 열고, 각 판의 프레임 함수를 초×60번 바로 부름
#  - 헤드리스 Chrome 의 가상 시간에서는 JS 시계가 멈춰 있어, Chrome 기록(trace, 실제 시계)에 남긴
#    console.timeStamp("pf0|지역|판") / ("pf1|…") 사이 시간을 여기서 계산
# 결과: docs/shots/v7_frametime.txt (표)
# 사용: python tools/perf.py [판마다 초(기본 3)] [draft] [only=지역]
import os, re, sys, io, json, subprocess, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
BROWSERS = [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"]
browser = next((b for b in BROWSERS if os.path.exists(b)), None)
args = sys.argv[1:]
sec = int(args[0]) if args and args[0].isdigit() else 3
draft = "draft" in args
only = next((a[5:] for a in args if a.startswith("only=")), "")
n_rounds = 42 if draft else 12
budget = n_rounds * (sec + 4) * 1000 + 10000
q = "?test=1&sec=%d%s%s" % (sec, "&draft=1" if draft else "", "&only=" + only if only else "")
url = "file:///" + os.path.join(ROOT, "tests", "perf.html").replace("\\", "/") + q
tmp = os.path.join(ROOT, "tools", "_tmp_perf")
shutil.rmtree(tmp, ignore_errors=True)
os.makedirs(tmp)
trace = os.path.join(tmp, "trace.json")
cmd = [browser, "--headless=new", "--allow-file-access-from-files", "--window-size=1400,900",
       "--user-data-dir=" + os.path.join(tmp, "prof"),
       "--trace-startup=devtools.timeline", "--trace-startup-file=" + trace, "--trace-startup-duration=600", "--trace-startup-format=json",
       "--virtual-time-budget=%d" % budget, "--dump-dom", url]
r1 = subprocess.run(cmd, capture_output=True, timeout=900)
ev = []
if os.path.exists(trace):
    # 기록 파일은 끝이 덜 닫혀 있을 수 있어 줄마다 읽음
    for line in io.open(trace, encoding="utf-8", errors="replace"):
        line = line.strip().rstrip(",")
        if '"TimeStamp"' not in line:
            continue
        try:
            ev.append(json.loads(line))
        except ValueError:
            pass
stamps = []
for e in ev:
    if e.get("name") == "TimeStamp":
        msg = ((e.get("args") or {}).get("data") or {}).get("message", "")
        if msg.startswith("pf"):
            stamps.append((e["ts"], msg))
stamps.sort()
per = {}
open_ = {}
for ts, msg in stamps:
    kind, _, tag = msg.partition("|")
    if kind == "pf0":
        open_[tag] = ts
    elif kind == "pf1" and tag in open_:
        per.setdefault(tag, []).append((ts - open_.pop(tag)) / 1000.0)
# 판 순서·틀 이름은 perf.html 표에서 가져옴
order = []
for rid, rd, tpl in re.findall(r"<tr><td>(\w+)</td><td>(\d)판</td><td>(\w+)</td>", r1.stdout.decode("utf-8", "replace")):
    order.append((rid, rd, tpl))
lines = ["# 프레임당 처리 시간(update+draw), 게임 화면 1280×800, 판마다 %d프레임(=%d초 분량). 기준: 평균 16ms 이하" % (sec * 60, sec),
         "지역 | 판 | 틀 | 프레임 수 | 평균 ms | p95 ms | 최대 ms | 16ms 넘은 프레임 | 판정"]
over = 0
for rid, rd, tpl in order or [(t.split("|")[0], t.split("|")[1], "?") for t in sorted(per)]:
    L = sorted(per.get(rid + "|" + rd, []))
    if not L:
        lines.append("%s | %s판 | %s | 0 | - | - | - | - | 기록 없음" % (rid, rd, tpl)); over += 1; continue
    avg = sum(L) / len(L)
    bad = avg > 16
    over += bad
    lines.append("%s | %s판 | %s | %d | %.2f | %.2f | %.1f | %d | %s" % (rid, rd, tpl, len(L), avg, L[int(len(L) * 0.95)], L[-1], sum(1 for x in L if x > 16), "넘음" if bad else "통과"))
lines.insert(1, "결과: %s (판 %d개, 평균 16ms 넘거나 기록 없는 판 %d)" % ("통과" if not over else "확인 필요", len(order) or len(per), over))
if "keep" not in args:
    shutil.rmtree(tmp, ignore_errors=True)
out = os.path.join(ROOT, "docs", "shots", "v7_frametime.txt")
io.open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
sys.stdout.buffer.write(("\n".join(lines) + "\n").encode("utf-8"))
