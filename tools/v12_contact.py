"""정리한 v12 그림 한눈에: python tools/v12_contact.py [이름 앞부분 ...] → docs/shots/v12_contact_<이름>.png (바탕 초록·밝은 흙색 두 가지로 가장자리 찌꺼기 확인)"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, "assets", "img", "v12"); F = ImageFont.truetype("C:/Windows/Fonts/malgun.ttf", 14)
for pre in (sys.argv[1:] or sorted({f.split("_")[0] for f in os.listdir(D)})):
    N = sorted(f[:-4] for f in os.listdir(D) if f.startswith(pre + "_") and f.endswith(".png")); C = 220; cols = min(6, len(N)); rows = -(-len(N) // cols); o = Image.new("RGB", (cols * C, rows * (C + 20)), (40, 30, 24)); d = ImageDraw.Draw(o)
    for i, n in enumerate(N):
        x, y = i % cols * C, i // cols * (C + 20); d.rectangle([x, y, x + C // 2, y + C], fill=(96, 140, 70)); d.rectangle([x + C // 2, y, x + C - 2, y + C], fill=(226, 190, 140)); im = Image.open(os.path.join(D, n + ".png")).convert("RGBA"); s = im.size; im.thumbnail((C - 12, C - 12), Image.NEAREST); o.paste(im, (x + (C - im.width) // 2, y + (C - im.height) // 2), im); d.text((x + 4, y + C + 1), "%s %dx%d" % ((n,) + s), font=F, fill=(255, 244, 214))
    o.save(os.path.join(R, "docs", "shots", "v12_contact_" + pre + ".png")); print(pre, len(N))
