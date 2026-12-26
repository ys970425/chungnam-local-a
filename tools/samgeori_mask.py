# -*- coding: utf-8 -*-
"""천안 1판(snake) 길 지도: assets/img/v14/samgeori.png 에서 흙길(주황) 자리를 찾아 작은 글자 지도로 만듦.
- 화면은 file:// 로 열려 그림 픽셀을 읽을 수 없으므로(크롬 보안) 미리 만들어 js/mission/templates/snake.js 의 ROAD 줄에 넣음.
- 한 글자 = 그림의 가로 1/96 · 세로 1/54 칸. '#' = 흙길(칸 안 픽셀의 절반 넘게가 R > G + 14), '.' = 풀밭.
- 그림이 바뀌면 다시 돌림: python tools/samgeori_mask.py  → tools/_peek/samgeori_mask.txt 와 snake.js 를 고침
"""
import os, re, sys
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IM = os.path.join(ROOT, "assets", "img", "v14", "samgeori.png")
JS = os.path.join(ROOT, "js", "mission", "templates", "snake.js")
CW, CH = 96, 54
im = Image.open(IM).convert("RGB")
W, H = im.size
px = im.load()
rows = []
for j in range(CH):
    y0, y1 = int(j * H / CH), int((j + 1) * H / CH)
    line = ""
    for i in range(CW):
        x0, x1 = int(i * W / CW), int((i + 1) * W / CW)
        n = road = 0
        for y in range(y0, y1, 2):
            for x in range(x0, x1, 2):
                r, g, b = px[x, y]; n += 1
                if r > g + 14: road += 1
        line += "#" if road * 2 > n else "."
    rows.append(line)
os.makedirs(os.path.join(ROOT, "tools", "_peek"), exist_ok=True)
open(os.path.join(ROOT, "tools", "_peek", "samgeori_mask.txt"), "w", encoding="utf-8").write("\n".join(rows))
js = open(JS, encoding="utf-8", newline="").read()
eol = "\r\n" if "\r\n" in js else "\n"
body = "  var ROAD = [" + eol + ("," + eol).join('    "%s"' % r for r in rows) + eol + "  ];"
new, n = re.subn(r"  var ROAD = \[\r?\n.*?\r?\n  \];", lambda m: body, js, flags=re.S)
if n:
    open(JS, "w", encoding="utf-8", newline="").write(new)
print("그림", W, "x", H, "· 지도", CW, "x", CH, "· 흙길 칸", sum(r.count("#") for r in rows), "· snake.js", "고침" if n else "ROAD 줄 없음(먼저 자리 만들기)")
