# slice_sheets.py: 옹기 나누기를 '씨앗 영역 키우기(SRG)'로 바꾸고, 구름 덩어리 찾기 값을 조정(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "slice_sheets.py")
s = io.open(p, encoding="utf-8").read()
start = s.index("    near = [0] * (W * H)")
end = s.index("    for i in range(4):\n        out = Image.new")
new = '''    # 씨앗 영역 키우기: 네 씨앗이 동시에 자라며, 자기 평균색과 가장 가까운 이웃 점부터 차지함.
    # 진한 테두리는 어느 색과도 멀어서 맨 나중에 채워져 경계가 테두리를 따라감.
    import heapq
    def dist(c, m):
        return ((c[0] - m[0]) ** 2 + (c[1] - m[1]) ** 2 + (c[2] - m[2]) ** 2) ** 0.5
    sums = [[m[0], m[1], m[2], 1] for m in cols]
    heap = []
    for i, (fx, fy) in enumerate(seeds):
        sx, sy = int(fx * W), int(fy * H)
        heapq.heappush(heap, (0.0, sx, sy, i + 1))
    while heap:
        d, x, y, lid = heapq.heappop(heap)
        j = y * W + x
        if label[j] or not px[x, y][3]:
            continue
        label[j] = lid
        c = px[x, y]
        if not outline(c):
            sm = sums[lid - 1]; sm[0] += c[0]; sm[1] += c[1]; sm[2] += c[2]; sm[3] += 1
        sm = sums[lid - 1]
        mean = (sm[0] / sm[3], sm[1] / sm[3], sm[2] / sm[3])
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < W and 0 <= ny < H and not label[ny * W + nx] and px[nx, ny][3]:
                nc = px[nx, ny]
                cost = dist(nc, mean) + (120 if outline(nc) else 0)
                heapq.heappush(heap, (cost, nx, ny, lid))
'''
s = s[:start] + new + s[end:]
# 앞부분에서 쓰지 않게 된 '퍼지기' 코드 정리 없이도 동작(label은 위에서 채움)
s = s.replace('blobs(F["cloud_sheet"], (0, 600, 1536, 1024), ["cloud_1", "cloud_2", "cloud_3", "cloud_4"], min_cy=60)',
              'blobs(F["cloud_sheet"], (0, 680, 1536, 1024), ["cloud_1", "cloud_2", "cloud_3", "cloud_4"], min_cy=0, grow=4)')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok")
