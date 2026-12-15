"""10차 [2]: pixel_snap 뒤에 하는 손질(자르기·뒤집어 잇기만)
 1) px_sea_deep/shallow/foam: 타일 가장자리 2px(점선 찌꺼기) 잘라 냄
 2) px_hanji_tile: 한지 구름 그림 안쪽(찢어진 갈색 테두리 없는 곳)만 잘라 좌우·상하로 뒤집어 이어 붙임(이음매 없음)
pixel_snap.py make 를 다시 돌리면 이것도 다시 돌림 → v10_foamband.py → build_manifest_v6.py"""
import os, json, re
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "assets", "img", "v10")
js = open(os.path.join(D, "px_sizes.js"), encoding="utf-8").read()
sizes = json.loads(js[js.index("{"):js.rindex("}") + 1])
for n in ("sea_deep", "sea_shallow", "sea_foam"):
    p = os.path.join(D, "px_" + n + ".png")
    im = Image.open(p).convert("RGB")
    if im.size[0] > 108:
        im = im.crop((2, 2, im.size[0] - 2, im.size[1] - 2)); im.load(); im.save(p)
    sizes[n] = [im.size[0], im.size[1], 3]
im = Image.open(os.path.join(D, "px_hanji_cloud_l.png")).convert("RGBA")
w, h = im.size
px = im.load()
def ok(x0, y0, x1, y1):   # 투명·짙은 갈색이 없는 네모인가
    for y in range(y0, y1):
        for x in range(x0, x1):
            c = px[x, y]
            if c[3] < 255 or (c[0] + c[1] + c[2]) / 3 < 120:
                return False
    return True
m = 2
while not ok(m, m, w - m, h - m):
    m += 1
t = im.crop((m, m, w - m, h - m)).convert("RGB")
tw, th = t.size
o = Image.new("RGB", (tw * 2, th * 2))
o.paste(t, (0, 0)); o.paste(t.transpose(Image.FLIP_LEFT_RIGHT), (tw, 0))
o.paste(t.transpose(Image.FLIP_TOP_BOTTOM), (0, th)); o.paste(t.transpose(Image.ROTATE_180), (tw, th))
o.save(os.path.join(D, "px_hanji_tile.png"))
sizes["hanji_tile"] = [tw * 2, th * 2, 3]
open(os.path.join(D, "px_sizes.js"), "w", encoding="utf-8").write(js[:js.index("{")] + json.dumps(sizes, ensure_ascii=False) + ";\n")
print("안쪽 여백", m, "한지 타일", o.size, {k: sizes[k] for k in ("sea_deep", "sea_foam")})
