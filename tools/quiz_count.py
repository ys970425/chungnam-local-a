# -*- coding: utf-8 -*-
"""지역마다 퀴즈 수(판별 원래 퀴즈 1 + quizAlt)를 헤드리스 크롬으로 tools/quiz_count.html 을 열어 셈.
결과는 tools/_peek/quiz_count.txt 에도 남김. 사용: python tools/quiz_count.py"""
import os, re, subprocess, sys, html
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HERE = os.path.dirname(os.path.abspath(__file__))
B = next((b for b in [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                      r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"] if os.path.exists(b)), None)
if not B:
    print("브라우저 없음"); sys.exit(1)
url = "file:///" + os.path.join(HERE, "quiz_count.html").replace("\\", "/")
r = subprocess.run([B, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--dump-dom", url],
                   capture_output=True, timeout=120)
dom = r.stdout.decode("utf-8", "replace")
m = re.search(r'<pre id="out">(.*?)</pre>', dom, re.S)
text = html.unescape(m.group(1)) if m else "읽지 못함"
os.makedirs(os.path.join(HERE, "_peek"), exist_ok=True)
open(os.path.join(HERE, "_peek", "quiz_count.txt"), "w", encoding="utf-8").write(text + "\n")
print(text)
