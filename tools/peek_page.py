# -*- coding: utf-8 -*-
# 7차 [9]: 자바스크립트로 그리는 공공 누리집(공공누리·관광공사 등)을 헤드리스 Chrome 으로 열어 글자·링크·그림 주소만 봄(읽기만).
# 결과: tools/_peek/이름.html (사진 출처 확인이 끝나면 지움)
# 사용: python tools/peek_page.py 주소 [이름] [찾을글자]
import os, re, sys, io, subprocess, html

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "_peek")
os.makedirs(OUT, exist_ok=True)
url = sys.argv[1]
name = sys.argv[2] if len(sys.argv) > 2 else "page"
want = sys.argv[3] if len(sys.argv) > 3 else None
b = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
r = subprocess.run([b, "--headless=new", "--disable-gpu", "--virtual-time-budget=10000", "--window-size=1280,900", "--dump-dom", url], capture_output=True, timeout=150)
dom = r.stdout.decode("utf-8", "replace")
io.open(os.path.join(OUT, name + ".html"), "w", encoding="utf-8").write(dom)
text = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", dom, flags=re.S))))
out = ["DOM bytes %d" % len(dom), "TEXT " + text[:2500]]
if want:
    for m in re.finditer(re.escape(want), text):
        out.append("HIT ..." + text[max(0, m.start() - 200): m.end() + 200] + "...")
links = sorted(set(re.findall(r'href="([^"#]+)"', dom)))
imgs = sorted(set(re.findall(r'<img[^>]+src="([^"]+)"', dom)))
out.append("LINKS " + " | ".join(links[:120]))
out.append("IMGS " + " | ".join(imgs[:60]))
sys.stdout.buffer.write(("\n".join(out) + "\n").encode("utf-8"))
