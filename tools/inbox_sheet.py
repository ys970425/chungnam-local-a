# inbox 그림을 번호 붙인 미리보기 판(contact sheet)으로 묶음 — 사람이/Claude가 한눈에 보고 분류하려고
# 사용: python tools/inbox_sheet.py [폴더] [출력접두어] [한판개수]
import os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "assets", "assets", "inbox")
prefix = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "docs", "shots", "v6_inbox")
per = int(sys.argv[3]) if len(sys.argv) > 3 else 6
files = sorted(f for f in os.listdir(src) if f.lower().endswith((".png", ".jpg", ".webp")))
listing = []
T = int(sys.argv[5]) if len(sys.argv) > 5 else 420
COLS = int(sys.argv[4]) if len(sys.argv) > 4 else 3
try:
    font = ImageFont.truetype("C:/Windows/Fonts/malgun.ttf", 28)
except Exception:
    font = ImageFont.load_default()
for s in range(0, len(files), per):
    chunk = files[s:s + per]
    cols = COLS
    rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * T, rows * (T + 40)), (60, 60, 60))
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        im = Image.open(os.path.join(src, f)).convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 0, 255, 255))   # 투명 부분은 자홍색으로 보이게
        bg.alpha_composite(im)
        th = bg.convert("RGB")
        th.thumbnail((T, T))
        x, y = (i % cols) * T, (i // cols) * (T + 40)
        sheet.paste(th, (x, y + 40))
        n = s + i + 1
        d.text((x + 6, y + 4), "%02d %s" % (n, f[:-4][:14]) if T < 300 else "%02d  %dx%d" % (n, im.width, im.height), fill=(255, 255, 0), font=font)
        listing.append("%02d\t%s\t%dx%d\t%s" % (n, f, im.width, im.height, im.mode))
    out = "%s_%02d.png" % (prefix, s // per + 1)
    sheet.save(out)
    print("saved", out)
with open(prefix + "_list.txt", "w", encoding="utf-8") as fp:
    fp.write("\n".join(listing))
print("\n".join(listing))
