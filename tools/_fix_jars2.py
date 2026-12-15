# slice_sheets.py: 옹기 테두리 붙이기 방식 개선 + 잘린 덩어리 건너뛰기(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "slice_sheets.py")
s = io.open(p, encoding="utf-8").read()
a = "            if 0 <= nx < W and 0 <= ny < H and not label[ny * W + nx] and px[nx, ny][3]:\n                nc = px[nx, ny]\n                cost = dist(nc, mean) + (120 if outline(nc) else 0)\n"
b = "            if 0 <= nx < W and 0 <= ny < H and not label[ny * W + nx] and px[nx, ny][3] and not outline(px[nx, ny]):\n                nc = px[nx, ny]\n                cost = dist(nc, mean)\n"
assert s.count(a) == 1; s = s.replace(a, b)
a = "    for i in range(4):\n        out = Image.new(\"RGBA\", (W, H), (0, 0, 0, 0))\n        op = out.load()\n        for y in range(H):\n            for x in range(W):\n                if label[y * W + x] == i + 1:\n                    op[x, y] = px[x, y]\n"
b = '''    for i in range(4):
        # 몸통 마스크를 3px 넓혀서, 그 안에 든 진한 테두리 점만 이 옹기에 붙임(앞 옹기 테두리가 딸려 오지 않게)
        body = Image.new("L", (W, H), 0); bp = body.load()
        for y in range(H):
            for x in range(W):
                if label[y * W + x] == i + 1: bp[x, y] = 255
        near = body.filter(ImageFilter.MaxFilter(7)).load()
        out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        op = out.load()
        for y in range(H):
            for x in range(W):
                c = px[x, y]
                if bp[x, y] or (c[3] and outline(c) and near[x, y]):
                    op[x, y] = c
'''
assert s.count(a) == 1; s = s.replace(a, b)
a = "                if cnt > 60 and (y0 + y1) / 2 * k >= min_cy:"
b = "                if cnt > 60 and (y0 + y1) / 2 * k >= min_cy and y0 > 0:   # 위 끝에 닿은 것은 잘린 다른 그림"
assert s.count(a) == 1; s = s.replace(a, b)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok")
