# -*- coding: utf-8 -*-
"""12-26 새 그림 10종: 한글 원본 이름 → v13 이름. 원본은 건드리지 않고 assets/img/v13 에만 저장.
python tools\\new10.py info        크기·투명·덩어리 위치
python tools\\new10.py 이름 ...    만들기(없으면 전부)"""
import os, sys
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
IN = os.path.join(ROOT, "assets", "assets", "inbox")
OUT = os.environ.get("V13_OUT") or os.path.join(ROOT, "assets", "img", "v13")
SRC = {
    "petals_bg": "궁남지 고요한 연꽃 연못-1",
    "petals_drop": "분홍 연꽃 3종 픽셀 스프라이트-2",
    "mosi_steps": "모시 제작 과정 9종 픽셀 아틀라스-14",
    "dive_swim": "고글 쓴 토끼의 수영 애니메이션-4",
    "gate_guard": "여섯 포즈의 깃발 토끼 경비대-5",
    "birds_obstacles2": "픽셀 비행기·열기구·갈매기 세트-6",
    "soko_goal": "소코반 배달용 컬러 링 4종-7",
    "fish_bg": "노을빛 항구의 토끼 낚시-8",
    "gf_items": "청록 포획망과 황금 그물, 날개 신발-9",
    "td_shots": "짚, 물방울, 먼지의 픽셀 스트립-13",
    # 12-26 마지막 7장
    "dangjin_rice": "당진 황금빛 논과 수확한 쌀-1",
    "dangjin_hapdeokje": "초여름 합덕제 연꽃 저수지-2",
    "cy_fact_chilgapsan": "칠갑산의 초록 능선-3",
    "memory_bg": "무창포 갯벌 게임 보드-4",
    "memory_tide": "청록빛 픽셀 파도 거품 띠-5",
    "mosi_bg": "따스한 한산 모시 공방-6",
    "ns_path_lit": "황금 나무길 네 칸 타일 아틀라스-7",
}


def make_tide():
    """세로 291~451 만 자르고, 오른쪽 끝 O 픽셀을 왼쪽 처음과 겹쳐 섞어 좌우로 이어 붙여도 이음새 없게(폭 = W-O)."""
    im = load("memory_tide").crop((0, 291, 2172, 452)); W, H = im.size; O = 160
    out = im.crop((0, 0, W - O, H)); src = im.load(); px = out.load()
    for x in range(O):
        t = x / O
        for y in range(H):
            a = src[W - O + x, y]; b = src[x, y]
            wa, wb = a[3] * (1 - t), b[3] * t; al = wa + wb   # 알파를 무게로 색 섞기(투명 칸의 검정이 섞여 회색 되는 것 막음)
            if al < 128: px[x, y] = (0, 0, 0, 0); continue
            px[x, y] = tuple(round((a[i] * wa + b[i] * wb) / al) for i in range(3)) + (255,)
    out.save(os.path.join(OUT, "memory_tide.png"), optimize=True); print("memory_tide", out.size)


def make_lit():
    """2172×724 4칸: 가로 543씩, 세로 45~588 → 543×543 정사각 4칸(곧은·굽은·세 갈래·네 갈래)."""
    im = Image.open(os.path.join(IN, SRC["ns_path_lit"] + ".png")).convert("RGB")
    sheet = Image.new("RGB", (543 * 4, 543))
    for i in range(4): sheet.paste(im.crop((543 * i, 45, 543 * (i + 1), 588)), (543 * i, 0))
    sheet.save(os.path.join(OUT, "ns_path_lit.png"), optimize=True); print("ns_path_lit", sheet.size)


def load(n):
    return Image.open(os.path.join(IN, SRC[n] + ".png")).convert("RGBA")


def blobs(im, least=400, thr=24):
    """알파 > thr 인 연결 덩어리(8방향)의 상자. 작은 것은 버림."""
    w, h = im.size; a = im.getchannel("A").load(); seen = bytearray(w * h); out = []
    for y in range(h):
        for x in range(w):
            i = y * w + x
            if seen[i] or a[x, y] <= thr: continue
            st = [(x, y)]; seen[i] = 1; n = 0; x0 = x1 = x; y0 = y1 = y
            while st:
                cx, cy = st.pop(); n += 1
                x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h:
                            j = ny * w + nx
                            if not seen[j] and a[nx, ny] > thr: seen[j] = 1; st.append((nx, ny))
            if n >= least: out.append((x0, y0, x1 + 1, y1 + 1, n))
    return out


def info():
    for n in SRC:
        im = load(n); a = im.getchannel("A"); lo, hi = a.getextrema()
        clear = sum(1 for v in a.getdata() if v == 0) / (im.size[0] * im.size[1])
        print(n, im.size, "알파", lo, hi, "투명 비율 %.2f" % clear)
        if clear > .05:
            for b in sorted(blobs(im, least=max(300, im.size[0] * im.size[1] // 2000)), key=lambda b: (b[1] // 80, b[0])):
                print("    ", b)


def halo(n):
    """반투명 픽셀이 알파 구간별로 몇 개, 그 가운데 빨간 것(r>140, g,b<100)이 몇 개."""
    im = load(n); px = im.load(); w, h = im.size; bk = {}
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if 0 < a < 255:
                k = a // 32; t = bk.setdefault(k, [0, 0]); t[0] += 1
                if r > 140 and g < 100 and b < 100: t[1] += 1
    # 불투명 테두리 픽셀(이웃이 투명) 가운데 빨간 것
    edge_red = 0
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 200 and r > 140 and g < 100 and b < 100 and min(px[x + 1, y][3], px[x - 1, y][3], px[x, y + 1][3], px[x, y - 1][3]) < 30: edge_red += 1
    print(n, {k * 32: v for k, v in sorted(bk.items())}, "테두리 빨강", edge_red)


# 이름: (칸 나누기, 칸 순서, 맞춤, 작은 조각 버림 기준)
#   칸 나누기 = 가로 칸 수 n 또는 (가로, 세로) 격자 또는 x 경계 목록
#   맞춤: keep = 원본 칸 안 자리 그대로(같은 동작 애니메이션) / center = 가운데 / bottom = 발 맞춤
SHEETS = {
    "petals_drop": (3, [0, 1, 2], "center", 300),
    "mosi_steps": ((3, 3), list(range(9)), "center", 600),
    "dive_swim": (4, [0, 1, 2, 3], "keep", 300),
    "gate_guard": (6, [0, 1, 2, 3, 4, 5], "keep", 300),
    "birds_obstacles2": ([0, 760, 1400, 2172], [0, 1, 2], "center", 300),
    "soko_goal": (4, [0, 1, 2, 3], "center", 300),
    "gf_items": (3, [1, 2, 0], "center", 300),   # 그림: 그물 주머니(개수) / 말린 그물(길이) / 신발 → 코드: 길이, 신발, 개수
    "td_shots": (3, [0, 1, 2], "center", 400),
}
PAD = 8


def binar(im):
    """반투명 가장자리(빨간 번짐 포함)를 없애고 알파를 0/255 로."""
    px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    return im


def cells(n, size):
    w, h = size; spec = SHEETS[n][0]
    if isinstance(spec, int): return [(w * i // spec, 0, w * (i + 1) // spec, h) for i in range(spec)]
    if isinstance(spec, tuple):
        cx, cy = spec; return [(w * i // cx, h * j // cy, w * (i + 1) // cx, h * (j + 1) // cy) for j in range(cy) for i in range(cx)]
    return [(spec[i], 0, spec[i + 1], h) for i in range(len(spec) - 1)]


ABOVE = {"gate_guard": 215}   # 이 y 보다 위에서 끝나는 조각은 지움(환호 칸 머리 위 반짝이 조각 — 빨간 번짐을 지우고 나면 한 획만 남아 어색함)


def clean(cell, least, above=0):
    """칸 안에서 작은 조각(먼지)을 지움."""
    w, h = cell.size; px = cell.load(); seen = bytearray(w * h)
    for y in range(h):
        for x in range(w):
            if seen[y * w + x] or not px[x, y][3]: continue
            st = [(x, y)]; seen[y * w + x] = 1; pts = []
            while st:
                cx, cy = st.pop(); pts.append((cx, cy))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and px[nx, ny][3]:
                            seen[ny * w + nx] = 1; st.append((nx, ny))
            if len(pts) < least or max(p[1] for p in pts) < above:
                for p in pts: px[p] = (0, 0, 0, 0)
    return cell


def make_sheet(n):
    spec, order, align, least = SHEETS[n]
    im = binar(load(n)); cs = cells(n, im.size); parts = []
    for c in cs:
        cell = clean(im.crop(c), least, ABOVE.get(n, 0) - c[1]); bb = cell.getbbox()
        parts.append((cell, bb))
    if align == "keep":
        # 모든 칸에 같은 자르기(칸 안 자리 그대로)
        x0 = min(bb[0] for _, bb in parts); y0 = min(bb[1] for _, bb in parts)
        x1 = max(bb[2] for _, bb in parts); y1 = max(bb[3] for _, bb in parts)
        fw, fh = x1 - x0 + 2 * PAD, y1 - y0 + 2 * PAD
        frames = []
        for cell, _ in parts:
            f = Image.new("RGBA", (fw, fh), (0, 0, 0, 0)); f.paste(cell.crop((x0, y0, x1, y1)), (PAD, PAD)); frames.append(f)
    else:
        fw = max(bb[2] - bb[0] for _, bb in parts) + 2 * PAD; fh = max(bb[3] - bb[1] for _, bb in parts) + 2 * PAD
        if n in ("mosi_steps", "soko_goal", "petals_drop", "td_shots"): fw = fh = max(fw, fh)   # 정사각 칸
        frames = []
        for cell, bb in parts:
            o = cell.crop(bb); f = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
            ox = (fw - o.size[0]) // 2; oy = fh - PAD - o.size[1] if align == "bottom" else (fh - o.size[1]) // 2
            f.paste(o, (ox, oy)); frames.append(f)
    sheet = Image.new("RGBA", (fw * len(order), fh), (0, 0, 0, 0))
    for i, k in enumerate(order): sheet.paste(frames[k], (i * fw, 0))
    p = os.path.join(OUT, n + ".png"); sheet.save(p, optimize=True)
    print(n, "칸", len(order), "칸 크기", (fw, fh), "→", sheet.size)


def make_bg(n):
    im = Image.open(os.path.join(IN, SRC[n] + ".png")).convert("RGB")
    p = os.path.join(OUT, n + ".png"); im.save(p, optimize=True); print(n, "배경", im.size)


if __name__ == "__main__":
    if sys.argv[1:2] == ["info"]: info(); sys.exit()
    if sys.argv[1:2] == ["tidecheck"]:   # 두 장 이어 붙인 이음새 부분(가운데 ±300)을 어두운 바탕에
        t = Image.open(os.path.join(OUT, "memory_tide.png")); W, H = t.size
        o = Image.new("RGBA", (W * 2, H), (22, 34, 58, 255)); o.alpha_composite(t, (0, 0)); o.alpha_composite(t, (W, 0))
        o.crop((W - 300, 0, W + 300, H)).convert("RGB").resize((1200, H * 2), Image.NEAREST).save(os.path.join(ROOT, "docs", "shots", "tide_seam.png")); sys.exit()
    if sys.argv[1:2] == ["halo"]:
        for n in sys.argv[2:] or [k for k in SRC if not k.endswith("bg")]: halo(n)
        sys.exit()
    for n in sys.argv[1:] or list(SRC):
        if n in SHEETS: make_sheet(n)
        elif n == "memory_tide": make_tide()
        elif n == "ns_path_lit": make_lit()
        elif n in SRC: make_bg(n)
    if sys.argv[1:2] == ["halo"]:
        for n in sys.argv[2:] or [k for k in SRC if not k.endswith("bg")]: halo(n)
