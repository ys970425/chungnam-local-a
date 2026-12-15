# game.html·tests.html 에 <script> 줄을 넣음(이미 있으면 건너뜀)
# 사용: python tools/add_script.py 기준파일 새파일1 [새파일2 ...]
#   예) python tools/add_script.py js/mission/templates/kit.js js/mission/templates/kit6.js
#   새 줄은 기준 줄 바로 뒤에 순서대로 들어감
import os, sys, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
anchor, news = sys.argv[1], sys.argv[2:]
for page in ("game.html", "tests.html"):
    p = os.path.join(ROOT, page)
    txt = io.open(p, encoding="utf-8").read()
    lines = txt.split("\n")
    idx = next((i for i, l in enumerate(lines) if ('src="%s"' % anchor) in l), None)
    if idx is None:
        print(page, "기준 줄 없음:", anchor)
        continue
    indent = lines[idx][:len(lines[idx]) - len(lines[idx].lstrip())]
    added = 0
    for nf in news:
        if ('src="%s"' % nf) in txt:
            continue
        idx += 1
        lines.insert(idx, '%s<script src="%s"></script>' % (indent, nf))
        added += 1
    io.open(p, "w", encoding="utf-8", newline="").write("\n".join(lines))
    print(page, "added", added)
