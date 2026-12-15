# -*- coding: utf-8 -*-
"""
10차 [1]: tools/measure_v10.html 을 헤드리스 Chrome 으로 열어 화면 비율 표를 docs/shots/v10_measure_<set>.txt 에 저장
사용: python tools/measure_v10.py [win|boards] [크기들]
예:   python tools/measure_v10.py win 1280x800,1366x768,1920x1080,2560x1440,390x844
"""
import html
import io
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
BROWSERS = [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"]
browser = next((b for b in BROWSERS if os.path.exists(b)), None)
st = sys.argv[1] if len(sys.argv) > 1 else "win"
sizes = sys.argv[2] if len(sys.argv) > 2 else "1280x800,1366x768,1920x1080,2560x1440,390x844"
url = "file:///" + os.path.join(HERE, "measure_v10.html").replace("\\", "/") + "?set=" + st + "&sizes=" + sizes
cmd = [browser, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--force-device-scale-factor=1",
       "--virtual-time-budget=240000", "--window-size=1280,900", "--dump-dom", url]
r = subprocess.run(cmd, capture_output=True, timeout=600)
dom = r.stdout.decode("utf-8", "replace")
rows = []
for tr in re.findall(r"<tr>(.*?)</tr>", dom, re.S):
    cells = [html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<t[dh]>(.*?)</t[dh]>", tr, re.S)]
    rows.append(" | ".join(cells))
out = os.path.join(ROOT, "docs", "shots", "v10_measure_%s.txt" % st)
io.open(out, "w", encoding="utf-8").write("\n".join(rows) + "\n")
sys.stdout.buffer.write(("\n".join(rows) + "\n").encode("utf-8"))
