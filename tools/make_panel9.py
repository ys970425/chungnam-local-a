# ui_board_small(GPT 그림)을 손봐서 9칸 늘이기용 판넬을 만듦 — 새로 그리지 않음
#  1) 왼쪽에 붙어 온 옆 칸 조각을 잘라 냄(가장 큰 덩어리만 남김)
#  2) 위 가운데 꽃 장식을 따로 오려 ui_panel_flower.png 로 저장(화면에서 판넬 위 가운데에 얹음)
#  3) 꽃이 있던 자리는 같은 그림의 민무늬 테두리 세로줄을 복사해 메움 → ui_panel9.png
# 사용: python tools/make_panel9.py [info]   (info: 좌표만 출력)
import os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V6 = os.path.join(ROOT, "assets", "img", "v6")
src = Image.open(os.path.join(V6, "ui_board_small.png")).convert("RGBA")
W, H = src.size
a = src.getchannel("A").load()

# 열마다 불투명 칸 수 → 빈 열(덩어리 사이 틈) 찾기
cols = [sum(1 for y in range(H) if a[x, y] > 40) for x in range(W)]
runs, start = [], None
for x in range(W + 1):
    on = x < W and cols[x] > 0
    if on and start is None:
        start = x
    if not on and start is not None:
        runs.append((start, x)); start = None
main = max(runs, key=lambda r: r[1] - r[0])
x0, x1 = main
rows = [sum(1 for x in range(x0, x1) if a[x, y] > 40) for y in range(H)]
ys = [y for y in range(H) if rows[y] > 0]
y0, y1 = ys[0], ys[-1] + 1
board = src.crop((x0, y0, x1, y1))
bw, bh = board.size
ba = board.getchannel("A").load()

# 위쪽 테두리 윗선: 가운데 아닌 곳(가로 75%)에서 처음 불투명해지는 y
def top_at(x):
    for y in range(bh):
        if ba[x, y] > 40:
            return y
    return bh
edge = top_at(int(bw * 0.75))
# 꽃 범위: 테두리 윗선보다 위로 솟은 열들
fl = [x for x in range(bw) if top_at(x) < edge - 3 and bw * 0.3 < x < bw * 0.7]
fx0, fx1 = min(fl) - 3, max(fl) + 4
# 꽃 아래 끝: 꽃 열 가운데에서 테두리 아래로 꽃 색(밝은 금색)이 끝나는 곳 — 넉넉히 테두리 두께 + 여유
fy1 = edge + int(bh * 0.2)
if len(sys.argv) > 1 and sys.argv[1] == "info":
    print("runs", runs, "main", main, "y", y0, y1, "size", bw, bh, "edge", edge, "flower x", fx0, fx1, "y1", fy1)
    sys.exit(0)

flower = board.crop((fx0, 0, fx1, fy1))
flower.save(os.path.join(V6, "ui_panel_flower.png"))

plain = board.copy()
fw = fx1 - fx0
# 복사해 올 민무늬 열: 꽃 바로 오른쪽에서 윗선 높이가 그대로인(꺾이지 않은) 열들(모자라면 되풀이)
sx0 = fx1 + 1
while sx0 < bw and abs(top_at(sx0) - edge) > 1:
    sx0 += 1
sx1 = sx0
while sx1 < bw and abs(top_at(sx1) - edge) <= 1 and sx1 - sx0 < fw:
    sx1 += 1
sx1 = max(sx0 + 1, sx1 - 2)
srcw = sx1 - sx0
print("plain columns", sx0, sx1)
for i in range(fw):
    sx = sx0 + (i % srcw)
    col = board.crop((sx, 0, sx + 1, fy1))
    plain.paste(col, (fx0 + i, 0))
# 4) 왼쪽 위 잎 장식: 늘이면 세로로 길게 늘어나므로 따로 오려 ui_panel_leaves.png,
#    그 자리는 오른쪽 위 민무늬 귀퉁이를 좌우로 뒤집어 메움
LX, LY = 80, 124
leaves = board.crop((0, 0, LX, LY))
leaves.save(os.path.join(V6, "ui_panel_leaves.png"))
MY = 100   # 이 줄까지만 오른쪽 위를 뒤집어 씀(더 내려가면 오른쪽 아래 꽃이 딸려 옴)
corner = board.crop((bw - LX, 0, bw, MY)).transpose(Image.FLIP_LEFT_RIGHT)
plain.paste(corner, (0, 0))
# MY~LY 줄: 뒤집은 귀퉁이의 바로 위 띠(테두리가 곧은 곳)를 한 번 더 씀
strip = corner.crop((0, MY - (LY - MY), LX, MY))
plain.paste(strip, (0, MY))
plain.save(os.path.join(V6, "ui_panel9.png"))

prev = Image.new("RGBA", (bw * 2 + fw * 2 + 40, max(bh, fy1) * 2), (255, 0, 255, 255))
prev.alpha_composite(board.resize((bw * 2, bh * 2), Image.NEAREST), (0, 0))
pl2 = plain.resize((bw * 2, bh * 2), Image.NEAREST)
prev.alpha_composite(pl2, (0, 0)) if False else None
out = Image.new("RGBA", (bw * 4 + fw * 2 + 60, bh * 2), (255, 0, 255, 255))
out.alpha_composite(board.resize((bw * 2, bh * 2), Image.NEAREST), (0, 0))
out.alpha_composite(pl2, (bw * 2 + 20, 0))
out.alpha_composite(flower.resize((fw * 2, fy1 * 2), Image.NEAREST), (bw * 4 + 40, 0))
out.convert("RGB").save(os.path.join(ROOT, "docs", "shots", "v6_panel9_preview.png"))
print("saved ui_panel9.png", plain.size, "ui_panel_flower.png", flower.size, "edge", edge, "flower", fx0, fx1, fy1)
