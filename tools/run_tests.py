# -*- coding: utf-8 -*-
# tests.html 을 헤드리스 Chrome 으로 열어(확인 모드, 서버 요청 없음) 결과 요약과 실패 목록을 보여 줌
# 사용: python tools/run_tests.py [기다릴ms(기본 60000)]
# 결과는 docs/shots/v6_tests_result.txt 에도 씀
import os, re, sys, io, subprocess, html

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
BROWSERS = [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"]
browser = next((b for b in BROWSERS if os.path.exists(b)), None)
budget = sys.argv[1] if len(sys.argv) > 1 else "150000"   # 12-25: 흐름 검사 시한 90초에 맞춤
url = "file:///" + os.path.join(ROOT, "tests.html").replace("\\", "/") + "?test=1"
cmd = [browser, "--headless=new", "--disable-gpu", "--allow-file-access-from-files",
       "--virtual-time-budget=" + budget, "--window-size=1280,900", "--dump-dom", url]
r = subprocess.run(cmd, capture_output=True, timeout=300)
dom = r.stdout.decode("utf-8", "replace")
title = re.search(r"<title>(.*?)</title>", dom, re.S)
summ = re.search(r'id="sum"[^>]*>(.*?)</', dom, re.S)
fails = re.findall(r'<ul id="fail-list"[^>]*>(.*?)</ul>', dom, re.S)
items = re.findall(r"<li[^>]*>(.*?)</li>", fails[0], re.S) if fails else []
def clean(s):
    return html.unescape(re.sub(r"<[^>]+>", " ", s)).strip()
lines = ["title: " + (clean(title.group(1)) if title else "?"),
         "sum: " + (clean(summ.group(1)) if summ else "?")]
lines += ["FAIL " + clean(x) for x in items]
# 표에서 실패 줄도 찾아 봄(fail-list 가 없을 때 대비)
if not items:
    for row in re.findall(r'<tr class="fail"[^>]*>(.*?)</tr>', dom, re.S):
        lines.append("FAIL " + clean(row))
# 난이도 줄(판마다 측정값)은 따로 모아 둠 → docs/shots/v6_difficulty.txt
diff = [clean(row) for row in re.findall(r"<tr[^>]*>(.*?)</tr>", dom, re.S) if "난이도" in row]
io.open(os.path.join(ROOT, "docs", "shots", "v6_difficulty.txt"), "w", encoding="utf-8").write("\n".join(re.sub(r"\s+", " ", d) for d in diff) + "\n")
# 8차: 모든 줄(분류·이름·통과·근거)을 남겨 둠 → docs/shots/v8_tests_rows.txt
rows = [re.sub(r"\s+", " ", clean(row)) for row in re.findall(r"<tr[^>]*>(.*?)</tr>", dom, re.S)]
io.open(os.path.join(ROOT, "docs", "shots", "v8_tests_rows.txt"), "w", encoding="utf-8").write("\n".join(rows) + "\n")
out = os.path.join(ROOT, "docs", "shots", "v6_tests_result.txt")
io.open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
sys.stdout.buffer.write(("\n".join(lines) + "\n").encode("utf-8"))
