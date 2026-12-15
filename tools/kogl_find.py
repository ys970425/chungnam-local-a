# -*- coding: utf-8 -*-
# 7차 [9]: 공공누리(kogl.or.kr)에서 장소 이름으로 이미지 '원문 공공저작물'을 찾아, 상세 쪽마다
#   제목 · 촬영기관/소장기관 · 공공누리 유형 문장(쪽에 적힌 그대로) · 쪽에 보이는 사진 주소 를 뽑아 보여 줌(읽기만, 내려받지 않음).
# 헤드리스 Chrome 으로 그려서 봄(공공누리 쪽은 자바스크립트로 그림). 결과: tools/_peek/kogl_find_<이름>.txt
# 사용: python tools/kogl_find.py 검색어 [이름] [최대개수(기본 6)]
import os, re, sys, io, subprocess, html, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "_peek")
os.makedirs(OUT, exist_ok=True)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
q = sys.argv[1]
name = sys.argv[2] if len(sys.argv) > 2 else "q"
limit = int(sys.argv[3]) if len(sys.argv) > 3 else 6
BASE = "https://www.kogl.or.kr"


import time
T0 = time.time()
BUDGET = 180   # 한 장소에 3분 넘으면 그만(지금까지 찾은 것만 남기고 "TIMEOUT")


class Late(Exception):
    pass


def dom(url):
    left = BUDGET - (time.time() - T0)
    if left < 15:
        raise Late()
    try:
        r = subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--virtual-time-budget=9000", "--window-size=1280,900", "--dump-dom", url],
                           capture_output=True, timeout=min(90, left))
    except subprocess.TimeoutExpired:
        raise Late()
    return r.stdout.decode("utf-8", "replace")


def text(d):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", d, flags=re.S))))


lines = []
seen = []


def search():
    for tab in ("tabDivision=img&division=img", "division=img"):
        url = BASE + "/search/search.do?query=" + urllib.parse.quote(q) + "&" + tab
        d = dom(url)
        for m in re.finditer(r'href="(/recommend/recommendDivView\.do\?[^"]*recommendIdx=(\d+)[^"]*division=img)"', d):
            idx = m.group(2)
            if idx not in [s[0] for s in seen]:
                seen.append((idx, html.unescape(m.group(1))))
        if len(seen) >= limit:
            break
    lines.append("QUERY %s  후보 %d개" % (q, len(seen)))
    for idx, path in seen[:limit]:
        detail(idx, path)


def detail(idx, path):
    url = BASE + path
    d = dom(url)
    t = text(d)
    title = re.search(r"이전 01 / \d+ 다음 [\d ]+ 페이스북 엑스\(X\) 카카오톡 링크주소 복사 (.*?) (#|촬영연도|촬영기관|저작물 정보)", t)
    shot = re.search(r"촬영기관 : (\S+)", t)
    own = re.search(r"소장기관 : (\S+)", t)
    lic = re.search(r'(\S+)이\(가\) 보유한 본 저작물은 "공공누리[“"] (제\d유형[^조]*)조건에 따라', t)
    size = re.search(r"저작물 정보 : (\d+ X \d+ Pixel)", t)
    imgs = []
    for s in re.findall(r'(?:src|data-src)="([^"]*upload_recommend[^"]*)"|url\(\'([^\']*upload_recommend[^\']*)\'\)', d):
        s = s[0] or s[1]
        if "/thumb_L/" in s:
            continue   # 다른 저작물 추천 칸의 작은 그림
        full = s if s.startswith("http") else BASE + (s if s.startswith("/") else "/" + s)
        if full not in imgs:
            imgs.append(full)
    lines.append("---- idx %s" % idx)
    lines.append("PAGE " + url)
    lines.append("TITLE " + (title.group(1) if title else "?"))
    lines.append("촬영기관 %s / 소장기관 %s / 크기 %s" % (shot.group(1) if shot else "?", own.group(1) if own else "?", size.group(1) if size else "?"))
    lines.append("LICENSE " + (lic.group(0) if lic else "(유형 문장 못 찾음)"))
    for s in imgs[:6]:
        lines.append("IMG " + s)


try:
    search()
except Late:
    lines.append("TIMEOUT %d초 넘음 — 여기까지만(사진 못 찾음으로 처리)" % BUDGET)
lines.append("ELAPSED %d초" % (time.time() - T0))
out ="\n".join(lines) + "\n"
io.open(os.path.join(OUT, "kogl_find_" + name + ".txt"), "w", encoding="utf-8").write(out)
sys.stdout.buffer.write(out.encode("utf-8"))
