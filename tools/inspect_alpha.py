# 그림마다 투명(알파) 상태를 확인: 투명 비율, 네 귀퉁이 색
# 사용: python tools/inspect_alpha.py 파일1 파일2 ...   (번호만 주면 docs/shots/v6_inbox_list.txt 순서로 찾음)
import os, sys, io
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "assets", "assets", "inbox")
names = {}
lst = os.path.join(ROOT, "docs", "shots", "v6_inbox_list.txt")
if os.path.exists(lst):
    for line in io.open(lst, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 2:
            names[p[0]] = p[1]
out = []
for a in sys.argv[1:]:
    f = names.get(a.zfill(2), a)
    path = f if os.path.isabs(f) else os.path.join(INBOX, f)
    im = Image.open(path).convert("RGBA")
    px = im.load()
    W, H = im.size
    al = im.getchannel("A")
    hist = al.histogram()
    total = W * H
    zero = hist[0] / total
    semi = sum(hist[1:255]) / total
    corners = [px[0, 0], px[W - 1, 0], px[0, H - 1], px[W - 1, H - 1], px[W // 2, 2]]
    out.append("%s  zero=%.3f semi=%.3f corners=%s" % (a, zero, semi, corners))
io.open(os.path.join(ROOT, "docs", "shots", "v6_alpha.txt"), "w", encoding="utf-8").write("\n".join(out))
print("\n".join(out))
