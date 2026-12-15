# -*- coding: utf-8 -*-
# 8차 [0]: 참고 아케이드(학생 게임) 페이지를 헤드리스 Chrome 으로 열어 그려진 화면(DOM)·링크·스크립트 주소를 봄.
# 그림·코드를 가져오지 않고 원리만 보려는 것. 결과: tools/_arcade/ 아래 텍스트(보고서 작성 뒤 지움)
# 사용: python tools/peek_arcade.py 주소 [이름]
import os, re, sys, io, subprocess, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "_arcade")
os.makedirs(OUT, exist_ok=True)
url = sys.argv[1]
name = sys.argv[2] if len(sys.argv) > 2 else "page"
b = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
r = subprocess.run([b, "--headless=new", "--virtual-time-budget=8000", "--window-size=1280,900", "--dump-dom", url], capture_output=True, timeout=120)
dom = r.stdout.decode("utf-8", "replace")
io.open(os.path.join(OUT, name + ".html"), "w", encoding="utf-8").write(dom)
links = sorted(set(re.findall(r'href="([^"#]+)"', dom)))
scripts = sorted(set(re.findall(r'<script[^>]+src="([^"]+)"', dom)))
text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", dom, flags=re.S)))
print("DOM bytes", len(dom))
print("TEXT", text[:1500])
print("LINKS", links[:80])
print("SCRIPTS", scripts)
# 스크립트 파일도 받아 둠(읽기만)
base = re.match(r"https?://[^/]+", url).group(0)
for i, s in enumerate(scripts):
    full = s if s.startswith("http") else base + (s if s.startswith("/") else "/" + s)
    try:
        data = urllib.request.urlopen(urllib.request.Request(full, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
        io.open(os.path.join(OUT, "%s_js%d.js" % (name, i)), "wb").write(data)
        print("JS", i, full, len(data))
    except Exception as e:
        print("JS FAIL", full, e)
