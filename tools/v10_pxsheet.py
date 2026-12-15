"""10차 [2]: px_ 그림(×3 nearest)과 원본(같은 크기로 부드럽게 줄임)을 나란히 → docs/shots/v10_pxsheet_<묶음>.png
쓰는 법: python tools\\v10_pxsheet.py 이름1,이름2,... 묶음이름"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixel_snap import JOBS, IMG

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
names = sys.argv[1].split(",")
tag = sys.argv[2]
rows = []
for d, src, name, disp, k in JOBS:
    if name not in names:
        continue
    px = Image.open(os.path.join(IMG, "v10", "px_" + name + ".png")).convert("RGBA")
    big = px.resize((px.size[0] * 3, px.size[1] * 3), Image.NEAREST)
    if big.size[0] > 800:
        big = big.crop((0, 0, 800, min(big.size[1], 500)))
    org = Image.open(os.path.join(IMG, d, src + ".png")).convert("RGBA")
    org = org.resize((px.size[0] * 3, px.size[1] * 3), Image.LANCZOS)
    if org.size[0] > 800:
        org = org.crop((0, 0, 800, min(org.size[1], 500)))
    rows.append((name, big, org))
W = max(b.size[0] + o.size[0] for _, b, o in rows) + 60
H = sum(max(b.size[1], o.size[1]) + 30 for _, b, o in rows) + 10
sheet = Image.new("RGBA", (W, H), (70, 90, 110, 255))
dr = ImageDraw.Draw(sheet)
y = 10
for name, b, o in rows:
    dr.text((10, y), name + "  (왼쪽 px_ ×3 / 오른쪽 원본)", fill=(255, 255, 255, 255))
    y += 16
    sheet.alpha_composite(b, (10, y))
    sheet.alpha_composite(o, (30 + b.size[0], y))
    y += max(b.size[1], o.size[1]) + 14
sheet.save(os.path.join(ROOT, "docs", "shots", "v10_pxsheet_" + tag + ".png"))
print("OK", tag, sheet.size)
