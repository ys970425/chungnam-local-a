# -*- coding: utf-8 -*-
"""투명 그림을 어두운 바탕에 올려 크림색 테가 남았는지 보기 — python tools/dark_contact.py 결과이름 폭 v13/이름 [v13/이름 ...]
그림마다 폭에 맞춰(정수배 축소 없이 NEAREST) 줄줄이 쌓음. 바탕은 짙은 남색과 짙은 초록을 번갈아."""
import os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding="utf-8", errors="replace")
out, W = sys.argv[1], int(sys.argv[2]); rows = []
for i, n in enumerate(sys.argv[3:]):
    im = Image.open(os.path.join(ROOT, "assets", "img", n + ".png")).convert("RGBA")
    s = min(1, W / im.width); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.NEAREST)
    if out.startswith("lt_"): col = (250, 246, 232, 255) if i % 2 == 0 else (190, 225, 240, 255)   # 결과 이름이 lt_ 로 시작하면 밝은 바탕
    else: col = (22, 34, 58, 255) if i % 2 == 0 else (24, 52, 30, 255)
    bg = Image.new("RGBA", (W, im.height + 6), col); bg.alpha_composite(im, (0, 3)); rows.append(bg)
H = sum(r.height for r in rows); o = Image.new("RGB", (W, H)); y = 0
for r in rows: o.paste(r.convert("RGB"), (0, y)); y += r.height
d = os.path.join(ROOT, "docs", "shots"); os.makedirs(d, exist_ok=True); o.save(os.path.join(d, out + ".png")); print(out, o.size)
