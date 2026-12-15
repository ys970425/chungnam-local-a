# slice_sheets.py: 테두리에 갇힌 옹기 입구(테) 같은 조각을 가장 가까운 옹기 몸통에 붙임(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "slice_sheets.py")
s = io.open(p, encoding="utf-8").read()
a = "    for i in range(4):\n        # 몸통 마스크를"
b = '''    # 아직 주인 없는 몸통 점(테두리로 둘러싸인 입구 테 등): 보이는 점을 따라 가장 가까운 옹기에서 퍼져 나가 붙임
    reach = label[:]
    q = deque((j % W, j // W) for j in range(W * H) if reach[j])
    while q:
        x, y = q.popleft()
        lid = reach[y * W + x]
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < W and 0 <= ny < H:
                j = ny * W + nx
                if not reach[j] and px[nx, ny][3]:
                    reach[j] = lid; q.append((nx, ny))
                    if not outline(px[nx, ny]):
                        label[j] = lid
    for i in range(4):
        # 몸통 마스크를'''
assert s.count(a) == 1; s = s.replace(a, b)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok")
