# 그림 크기 목록: python tools/img_sizes.py [폴더(기본 assets/img/v6)] [접두어...]
# 결과는 docs/shots/v6_img_sizes.txt 에도 씀
import os, sys, io
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
folder = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "assets", "img", "v6")
pre = sys.argv[2:]
lines = []
for f in sorted(os.listdir(folder)):
    if not f.lower().endswith(".png"):
        continue
    if pre and not any(f.startswith(p) for p in pre):
        continue
    im = Image.open(os.path.join(folder, f))
    lines.append("%s\t%dx%d\t%s" % (f, im.size[0], im.size[1], im.mode))
out = os.path.join(ROOT, "docs", "shots", "v6_img_sizes.txt")
io.open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
