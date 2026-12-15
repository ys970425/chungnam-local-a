# v6 에셋 정리: inbox 그림 → assets/img/v6/표준이름.png
# - 시트는 칸(grid)이나 덩어리(blobs)로 자르고, 흰색·체크무늬 바탕을 지우고, 반투명 가장자리 찌꺼기를 정리
# - 배경·질감은 불투명(알파 255)으로 바꿔 저장
# - 홍성 물건 시트의 옹기 4개 칸은 색 덩어리 기준으로 jar_1~jar_4로 나눔
# 새로 그리는 것은 없음(자르기·바탕 지우기·가장자리 정리만)
# 사용: python tools/slice_sheets.py
import os, io, sys
from collections import deque
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "assets", "assets", "inbox")
OUT = os.path.join(ROOT, "assets", "img", "v6")
os.makedirs(OUT, exist_ok=True)
LOG = []

def src(name):
    p = os.path.join(INBOX, name)
    if not os.path.exists(p):
        p = os.path.join(INBOX, "미사용", name)
    return p

def save(im, name):
    im.save(os.path.join(OUT, name), optimize=True)
    LOG.append("%s\t%dx%d" % (name, im.width, im.height))

# ---------- 바탕 지우기 ----------
def is_light_neutral(c):
    r, g, b = c[0], c[1], c[2]
    return min(r, g, b) >= 196 and max(r, g, b) - min(r, g, b) <= 20

def remove_light_bg(im):
    """칸 테두리에서 이어진 밝은 무채색(흰색·체크무늬)을 투명으로"""
    im = im.convert("RGBA")
    W, H = im.size
    px = im.load()
    seen = bytearray(W * H)
    q = deque()
    for x in range(W):
        q.append((x, 0)); q.append((x, H - 1))
    for y in range(H):
        q.append((0, y)); q.append((W - 1, y))
    while q:
        x, y = q.popleft()
        i = y * W + x
        if seen[i]:
            continue
        seen[i] = 1
        c = px[x, y]
        if c[3] < 40 or is_light_neutral(c):
            px[x, y] = (0, 0, 0, 0)
            if x > 0: q.append((x - 1, y))
            if x < W - 1: q.append((x + 1, y))
            if y > 0: q.append((x, y - 1))
            if y < H - 1: q.append((x, y + 1))
    return im

def harden(im, cut=110):
    """반투명 가장자리 정리: 알파 cut 미만은 지우고 나머지는 불투명. 자홍·검은 찌꺼기(아주 옅은 점) 제거"""
    im = im.convert("RGBA")
    r, g, b, a = im.split()
    a = a.point(lambda v: 255 if v >= cut else 0)
    im = Image.merge("RGBA", (r, g, b, a))
    px = im.load()
    W, H = im.size
    for y in range(H):
        for x in range(W):
            c = px[x, y]
            if c[3] and c[0] > 170 and c[2] > 170 and c[1] < 90:   # 자홍 바탕 찌꺼기
                px[x, y] = (0, 0, 0, 0)
    return im

def despeckle(im, min_frac=0.004):
    """작은 떨어진 점(찌꺼기) 지우기: 가장 큰 덩어리의 min_frac보다 작은 덩어리 삭제"""
    W, H = im.size
    px = im.load()
    lab = [0] * (W * H)
    comps = []
    n = 0
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and not lab[y * W + x]:
                n += 1
                q = deque([(x, y)]); lab[y * W + x] = n; pts = []
                while q:
                    cx, cy = q.popleft(); pts.append((cx, cy))
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < W and 0 <= ny < H and px[nx, ny][3] and not lab[ny * W + nx]:
                            lab[ny * W + nx] = n; q.append((nx, ny))
                comps.append(pts)
    if not comps:
        return im
    big = max(len(p) for p in comps)
    for pts in comps:
        if len(pts) < max(6, big * min_frac):
            for (x, y) in pts:
                px[x, y] = (0, 0, 0, 0)
    return im

def trim(im, pad=2):
    bb = im.getchannel("A").getbbox()
    if not bb:
        return im
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))

def clean_sprite(cell, light_bg):
    if light_bg:
        cell = remove_light_bg(cell)
    cell = harden(cell)
    cell = despeckle(cell, 0.015)
    return trim(cell)

# ---------- 자르기 방식 ----------
def grid(fname, rows, cols, names, light_bg=False, inset=4):
    im = Image.open(src(fname)).convert("RGBA")
    W, H = im.size
    cw, ch = W / cols, H / rows
    for i, nm in enumerate(names):
        if not nm:
            continue
        r, c = divmod(i, cols)
        box = (int(c * cw) + inset, int(r * ch) + inset, int((c + 1) * cw) - inset, int((r + 1) * ch) - inset)
        cell = im.crop(box)
        if nm == "@jars":
            split_jars(cell, light_bg)
            continue
        save(clean_sprite(cell, light_bg), nm + ".png")

def blobs(fname, region, names, min_cy=0, light_bg=False, grow=8):
    """region 안에서 떨어진 덩어리를 찾아 왼쪽→오른쪽 순서로 저장"""
    im = Image.open(src(fname)).convert("RGBA").crop(region)
    if light_bg:
        im = remove_light_bg(im)
    im = harden(im)
    # 덩어리 찾기: 줄인 마스크에서(빠르게) + 넓혀서 가까운 조각 묶기
    k = 4
    m = im.getchannel("A").resize((im.width // k, im.height // k), Image.BOX).point(lambda v: 255 if v > 20 else 0)
    m = m.filter(ImageFilter.MaxFilter(2 * (grow // k) + 1))
    W, H = m.size
    mp = m.load()
    lab = [0] * (W * H)
    boxes = []
    n = 0
    for y in range(H):
        for x in range(W):
            if mp[x, y] and not lab[y * W + x]:
                n += 1
                q = deque([(x, y)]); lab[y * W + x] = n
                x0 = x1 = x; y0 = y1 = y; cnt = 0
                while q:
                    cx, cy = q.popleft(); cnt += 1
                    x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < W and 0 <= ny < H and mp[nx, ny] and not lab[ny * W + nx]:
                            lab[ny * W + nx] = n; q.append((nx, ny))
                if cnt > 60 and (y0 + y1) / 2 * k >= min_cy and y0 > 0:   # 위 끝에 닿은 것은 잘린 다른 그림
                    boxes.append((x0 * k, y0 * k, (x1 + 1) * k, (y1 + 1) * k))
    boxes.sort(key=lambda b: (b[0]))
    LOG.append("# %s: 덩어리 %d개 찾음 %s" % (fname, len(boxes), boxes))
    for nm, b in zip(names, boxes):
        save(trim(despeckle(im.crop(b))), nm + ".png")

def background(fname, name, size=None):
    im = Image.open(src(fname)).convert("RGBA")
    bg = Image.new("RGB", im.size, (0, 0, 0))
    bg.paste(im.convert("RGB"))      # 알파 무시하고 색만(불투명)
    if size:
        bg = bg.resize(size, Image.LANCZOS)
    save(bg, name + ".png")
    return bg

# ---------- 옹기 4개 나누기(색 덩어리 기준) ----------
def split_jars(cell, light_bg):
    im = harden(remove_light_bg(cell) if light_bg else cell)
    W, H = im.size
    px = im.load()
    # 씨앗 위치(칸 안 비율): 뒤 왼쪽 갈색, 뒤 오른쪽 검붉은색, 앞 왼쪽 노란색, 앞 오른쪽 회색
    seeds = [(0.21, 0.47), (0.72, 0.36), (0.47, 0.75), (0.79, 0.68)]
    def lum(c): return (c[0] * 3 + c[1] * 6 + c[2]) / 10
    outline = lambda c: lum(c) < 62
    label = [0] * (W * H)
    cols = []
    for (fx, fy) in seeds:
        x, y = int(fx * W), int(fy * H)
        # 씨앗 둘레 평균색
        acc = [0, 0, 0]; cnt = 0
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                c = px[min(W - 1, max(0, x + dx)), min(H - 1, max(0, y + dy))]
                if c[3] and not outline(c):
                    acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; cnt += 1
        cols.append(tuple(v / max(1, cnt) for v in acc))
    def nearest(c):
        best, bd = 0, 1e9
        for i, s in enumerate(cols):
            d = (c[0] - s[0]) ** 2 + (c[1] - s[1]) ** 2 + (c[2] - s[2]) ** 2
            if d < bd: bd, best = d, i
        return best + 1
    # 씨앗 영역 키우기: 네 씨앗이 동시에 자라며, 자기 평균색과 가장 가까운 이웃 점부터 차지함.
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
            if 0 <= nx < W and 0 <= ny < H and not label[ny * W + nx] and px[nx, ny][3] and not outline(px[nx, ny]):
                nc = px[nx, ny]
                cost = dist(nc, mean)
                heapq.heappush(heap, (cost, nx, ny, lid))
    # 아직 주인 없는 몸통 점(테두리로 둘러싸인 입구 테 등): 보이는 점을 따라 가장 가까운 옹기에서 퍼져 나가 붙임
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
        save(trim(despeckle(out)), "jar_%d.png" % (i + 1))

# ---------- 이음새 크로스페이드 ----------
def seamless(im, axis, frac=0.12):
    """axis='x': 오른쪽 끝을 왼쪽 시작과 섞어 좌우로 이어 붙여도 티 안 나게. 'y'는 위아래"""
    im = im.convert("RGB")
    W, H = im.size
    if axis == "x":
        w = int(W * frac)
        base = im.crop((0, 0, W - w, H))
        tail = im.crop((W - w, 0, W, H))
        head = base.crop((0, 0, w, H))
        mask = Image.new("L", (w, 1)); mask.putdata([int(255 * (1 - i / max(1, w - 1))) for i in range(w)]); mask = mask.resize((w, H))   # 왼쪽 255 → 오른쪽 0
        mixed = Image.composite(tail, head, mask)   # x=0에서는 tail(원래 오른쪽 끝 다음), x=w에서는 head
        base.paste(mixed, (0, 0))
        return base
    else:
        h = int(H * frac)
        base = im.crop((0, 0, W, H - h))
        tail = im.crop((0, H - h, W, H))
        head = base.crop((0, 0, W, h))
        mask = Image.new("L", (1, h)); mask.putdata([int(255 * (1 - i / max(1, h - 1))) for i in range(h)]); mask = mask.resize((W, h))  # 위 255 → 아래 0
        mixed = Image.composite(tail, head, mask)
        base.paste(mixed, (0, 0))
        return base

def preview_tiles(im, axis, out, n=2, maxw=1600):
    W, H = im.size
    if axis == "x":
        P = Image.new("RGB", (W * n, H))
        for i in range(n): P.paste(im, (i * W, 0))
    elif axis == "y":
        P = Image.new("RGB", (W, H * n))
        for i in range(n): P.paste(im, (0, i * H))
    else:
        P = Image.new("RGB", (W * n, H * n))
        for i in range(n):
            for j in range(n): P.paste(im, (i * W, j * H))
    if P.width > maxw:
        P = P.resize((maxw, int(P.height * maxw / P.width)), Image.LANCZOS)
    P.save(os.path.join(ROOT, "docs", "shots", out))
    LOG.append("미리보기 docs/shots/" + out)

def tile_bg(fname, name, axis, shot, frac=0.12, crop=None):
    im = Image.open(src(fname)).convert("RGB")
    if crop:
        im = im.crop(crop)
    if axis == "xy":
        out = seamless(seamless(im, "x", frac), "y", frac)
    else:
        out = seamless(im, axis, frac)
    save(out, name + ".png")
    preview_tiles(out, axis, shot)

# ======================= 설정 =======================
F = {
    "pins": "ChatGPT 이미지 2026년 12월 8일 오후 10_23_20-2.png",
    "hero": "ChatGPT 이미지 2026년 12월 8일 오후 10_23_22-3.png",
    "ui": "ChatGPT 이미지 2026년 12월 8일 오후 10_23_24-4.png",
    "gate_cheonan": "ChatGPT 이미지 2026년 12월 8일 오후 10_23_25-5.png",
    "gate_asan": "ChatGPT 이미지 2026년 12월 8일 오후 10_23_27-6.png",
    "gate_yesan": "ChatGPT 이미지 2026년 12월 8일 오후 10_23_29-7.png",
    "gate_hongseong": "ChatGPT 이미지 2026년 12월 8일 오후 10_23_30-8.png",
    "bg_yesan_orchard": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_28-1.png",
    "bg_yesan_brushpath": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_29-2.png",
    "bg_yesan_night": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_31-3.png",
    "bg_cheonan_samgeori": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_33-4.png",
    "bg_cheonan_bakery": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_34-5.png",
    "bg_cheonan_aunae": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_36-6.png",
    "bg_asan_steam": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_37-7.png",
    "bg_asan_maze": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_38-8.png",
    "bg_asan_archery": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_39-9.png",
    "bg_hongseong_sea": "ChatGPT 이미지 2026년 12월 8일 오후 10_55_41-10.png",
    "tex_land": "16비트 봄날 초원 타일맵-10.png",
    "tex_sea": "반짝이는 레트로 픽셀 바다 물결-14.png",
    "map_desk": "따뜻한 픽셀 아트 서재 책상-1.png",
    "bg_hongseong_ranch": "나무 장난감풍 목가적 초원 풍경-3.png",
    "bg_hongseong_cave": "전통 옹기 저장굴의 따뜻한 등불-1.png",
    "mini_cheonan": "천안 전통시장 이정표 마을-17.png",
    "mini_yesan": "가을 사과 한옥마을 정원-23.png",
    "mini_asan": "한국 전통 온천마을 섬 디오라마-20.png",
    "mini_hongseong": "홍성 해안 어촌 동굴 항구-4.png",
    "items_yesan": "따뜻한 레트로 픽셀 아트 아이콘 시트-4.png",
    "items_cheonan": "픽셀 아트 토끼 호두과자 카라반 스프라이트 시트-5.png",
    "items_asan": "아산 테마 픽셀 아이템 스프라이트 시트-6.png",
    "items_hongseong": "바다 농촌 픽셀 아이콘 시트-7.png",
    "fog_sheet": "픽셀 아트 RPG 지도 에셋 시트-7.png",
    "cloud_sheet": "픽셀 아트 마을과 모험 자산 시트-6.png",
}

def main(only=None):
    def want(k): return not only or k in only
    # 배경(불투명)
    for k in ("gate_cheonan", "gate_asan", "gate_yesan", "gate_hongseong", "bg_yesan_orchard", "bg_yesan_night",
              "bg_cheonan_samgeori", "bg_cheonan_bakery", "bg_cheonan_aunae", "bg_asan_maze", "bg_asan_archery",
              "bg_hongseong_cave", "map_desk"):
        if want(k): background(F[k], k)
    # 이어 붙이는 배경: 이음새 섞기 + 미리보기
    if want("bg_hongseong_ranch"): tile_bg(F["bg_hongseong_ranch"], "bg_hongseong_ranch", "x", "v6_ranch_seam.png", 0.15, (540, 0, 1420, 941))
    if want("bg_yesan_brushpath"): tile_bg(F["bg_yesan_brushpath"], "bg_yesan_brushpath", "y", "v6_brushpath_seam.png", 0.2, (0, 0, 941, 1050))
    if want("bg_asan_steam"): tile_bg(F["bg_asan_steam"], "bg_asan_steam", "y", "v6_steam_seam.png")
    if want("bg_hongseong_sea"): tile_bg(F["bg_hongseong_sea"], "bg_hongseong_sea", "y", "v6_sea_seam.png")
    if want("tex_land"): tile_bg(F["tex_land"], "tex_land", "xy", "v6_land_seam.png")
    if want("tex_sea"): tile_bg(F["tex_sea"], "tex_sea", "xy", "v6_texsea_seam.png")
    # 미니어처(투명 바탕)
    for k in ("mini_cheonan", "mini_yesan", "mini_asan", "mini_hongseong"):
        if want(k):
            im = Image.open(src(F[k])).convert("RGBA")
            save(trim(despeckle(harden(im), 0.01)), k + ".png")
    # 시트
    if want("pins"):
        grid(F["pins"], 2, 4, ["flag_cheonan", "flag_asan", "flag_yesan", "flag_hongseong",
                               "pin_lock", "sparkle_s", "sparkle_m", "sparkle_l"])
    if want("hero"):
        grid(F["hero"], 4, 4, ["hero_%02d" % i for i in range(1, 17)])
    if want("ui"):
        grid(F["ui"], 4, 4, ["ui_board", "ui_board_small", "ui_scroll", "ui_ribbon",
                             "ui_round", "ui_round2", "ui_square", "ui_square2",
                             "ui_star_empty", "ui_star", "ui_heart_empty", "ui_heart",
                             "ui_coin", "ui_sound_on", "ui_sound_off", "ui_close"])
    if want("items_yesan"):
        grid(F["items_yesan"], 4, 4, ["apple", "apple_gold", "apple_bug", "apple_basket",
                                      "brush_step_1", "brush_step_2", "brush_step_3", "scroll_frame",
                                      "ink_drop", "ink_splat", "inkstone", "lantern",
                                      "books", "sparkle_gold", "fire_small", "fire_big"], light_bg=True)
    if want("items_cheonan"):
        grid(F["items_cheonan"], 4, 4, ["walnut", "jige_bundle", "rabbit_peddler", "rabbit_pack",
                                        "rabbit_bundle", "signpost", "mold_empty", "mold_dough",
                                        "mold_redbean", "mold_walnut", "mold_baked", "beat_ring",
                                        "star_burst", "sparkle_small", "coin", "puzzle_piece"], light_bg=True)
    if want("items_asan"):
        grid(F["items_asan"], 4, 4, ["steam_big", "steam_small", "hotspring", "straw",
                                     "straw_gold", "chicken_1", "chicken_2", "stonewall",
                                     "stone_pillar", "stonewall_corner", "thatch_roof", "bow",
                                     "arrow", "target", "wind_flag_1", "wind_flag_2"], light_bg=True)
    if want("items_hongseong"):
        grid(F["items_hongseong"], 4, 4, ["boat", "net", "water_cannon", "daeha",
                                          "saejogae", "can", "plastic_bag", "jellyfish",
                                          "@jars", "cow_run_1", "cow_run_2", "cow_jump",
                                          "fence", "hay", None, None], light_bg=True)
    if want("fog"):
        blobs(F["fog_sheet"], (0, 560, 1672, 941), ["fog_1", "fog_2", "fog_3", "fog_4"], min_cy=90)
    if want("cloud"):
        blobs(F["cloud_sheet"], (0, 680, 1536, 1024), ["cloud_1", "cloud_2", "cloud_3", "cloud_4"], min_cy=0, grow=4)
    io.open(os.path.join(ROOT, "docs", "shots", "v6_slice_log.txt"), "w", encoding="utf-8").write("\n".join(LOG))
    print("done", len(LOG))

if __name__ == "__main__":
    main(set(sys.argv[1:]) or None)
