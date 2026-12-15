# -*- coding: utf-8 -*-
"""
웹폰트 내려받기 → assets/fonts/
- Pretendard v1.3.9 (OFL-1.1): 보통·굵게 woff2 + LICENSE
- Galmuri (OFL-1.1): Galmuri11 보통·굵게 woff2 + 라이선스 파일
학교 와이파이가 인터넷 글꼴(CDN)을 막아도 같은 모습이 나오게 하려는 것입니다.
실행: python tools/fetch_fonts.py   (한 번만 하면 됨)
"""
import json
import os
import re
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "assets", "fonts"))
os.makedirs(OUT, exist_ok=True)

PRE = "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/"
GAL_PKG = "https://cdn.jsdelivr.net/npm/galmuri@%s/"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "font-fetch"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def save(name, data):
    with open(os.path.join(OUT, name), "wb") as f:
        f.write(data)
    print("저장", name, len(data), "bytes")


# ---- Pretendard (npm 꾸러미의 static CSS 에 적힌 파일 경로를 그대로 따름)
pcss = get(PRE + "dist/web/static/pretendard.css").decode("utf-8")
save("pretendard-original.css.txt", pcss.encode("utf-8"))   # 참고용(직접 쓰지 않음)
for w in ("Regular", "Bold"):
    m = re.search(r"url\(['\"]?([^'\")]*Pretendard-%s\.woff2)" % w, pcss)
    print("CSS 경로", w, m and m.group(1))
    if m:
        rel = m.group(1).lstrip("./")
        save("Pretendard-%s.woff2" % w, get(PRE + "dist/web/static/" + rel))
save("Pretendard-LICENSE.txt", get("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/LICENSE"))

# ---- Galmuri (버전 고정을 위해 package.json 에서 버전을 읽음)
ver = json.loads(get(GAL_PKG % "latest" + "package.json").decode("utf-8"))["version"]
print("Galmuri 버전", ver)
base = GAL_PKG % ver
css = get(base + "dist/galmuri.css").decode("utf-8")
save("galmuri-original.css.txt", css.encode("utf-8"))   # 참고용(직접 쓰지 않음)
files = sorted(set(re.findall(r"url\(['\"]?([^'\")]+Galmuri11[^'\")]*\.woff2)", css)))
print("Galmuri11 파일", files)
for f in files:
    save(os.path.basename(f), get(base + "dist/" + f.lstrip("./")))
for lic in ("LICENSE", "LICENSE.txt", "OFL.txt", "ofl.md", "LICENSE.md"):
    try:
        save("Galmuri-LICENSE.txt", get(base + lic))
        break
    except Exception as e:  # noqa: BLE001
        print("라이선스 파일 없음", lic, e)
save("VERSIONS.txt", ("Pretendard v1.3.9 (orioncactus/pretendard)\nGalmuri %s (npm galmuri, quiple/galmuri)\n" % ver).encode("utf-8"))
