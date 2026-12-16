# -*- coding: utf-8 -*-
"""12차: inbox 새 GPT 그림(요청 C·D)을 정리해 assets/img/v12/ 에 저장 — python tools/v12_cut.py [시트열쇠 ...]
원본은 건드리지 않음. 새로 그리거나 칠하지 않음: 자르기 · 투명 처리 · 픽셀 정리 · 크기 조절만.
 1) 알파 128 미만은 투명, 이어진 덩어리마다 한가운데가 있는 칸에 나눠 줌(그림이 칸 경계를 넘어도 안 잘림). 작은 부스러기는 버림
 2) 픽셀 맞추기(tools/pixel_snap.py 의 방법): GPT 그림의 '가짜 픽셀' 크기를 재어 칸마다 가장 많은 색 하나로 → 반듯한 진짜 픽셀
 3) 가장자리: 투명과 맞닿은 흰·분홍 찌꺼기 픽셀을 지움
 4) ink: 바깥에서 이어진 물빛 배경을 지우고 물건만 남김 / tile: 무늬 가운데만 네모로 / same: 묶음을 같은 크기·같은 바닥선으로
 5) 진짜 픽셀을 정수배로 키워 저장(번짐 없음)"""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE); sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import pixel_snap as PS
IN = os.path.join(ROOT, "assets", "assets", "inbox"); OUT = os.path.join(ROOT, "assets", "img", "v12"); os.makedirs(OUT, exist_ok=True)
CLEAR = (0, 0, 0, 0)
S = {   # 열쇠: (파일 이름 일부, 줄, 칸, 이름들, 옵션). 이름 "-" = 쓰지 않음(광어 낱장·광어 과녁은 사용자 지시로 뺌)
    "kart": ("12칸 픽셀 아트 아이콘 스프라이트 시트-3", 3, 4, "kart_ginseng_gold kart_sparkle kart_trail kart_shield kart_barrier kart_cone kart_rock kart_log kart_mud kart_hay kart_broken_cart kart_stones", {}),
    "mud": ("해산물과 타깃 보드 픽셀 스프라이트-4", 3, 4, "mud_gim_bundle mud_gim mud_kijogae - mud_crab mud_shells mud_tgt_crab - mud_tgt_kijogae mud_tgt_hit mud_splash mud_sparkle", {"same": ["mud_tgt_crab mud_tgt_kijogae mud_tgt_hit"]}),
    "gate": ("전통 한옥 대문의 개방과 빛나는 정원-5", 1, 5, "fort_gate_1 fort_gate_2 fort_gate_3 fort_gate_4 fort_gate_5", {"same": ["fort_gate_1 fort_gate_2 fort_gate_3 fort_gate_4 fort_gate_5"]}),
    "fort": ("픽셀 아트 게임 아이템 아이콘 시트-6", 2, 4, "fort_shield fort_compass fort_coins fort_boots fort_snail fort_fog fort_chest_good fort_chest_bad", {}),
    "pond": ("16비트 연못 지형 타일셋-7", 2, 4, "cr_lily_big cr_lily_small cr_log cr_boat cr_water cr_water_reed cr_grass cr_dirt", {"ink": "cr_lily_big cr_lily_small cr_log cr_boat", "tile": "cr_water cr_water_reed cr_grass cr_dirt"}),
    "pond2": ("레트로 연못 테마 픽셀 스프라이트 시트-8", 2, 4, "cr_lotus_bank cr_koi cr_ducks cr_frog cr_oxcart cr_handcart cr_bike cr_splash", {}),
}


def comps(A, w, h):
    """불투명 픽셀 덩어리(8방향). [(넓이, x0, y0, x1, y1, 중심x, 중심y, [줄 토막])]"""
    P = []; runs = []; prev = []
    def find(a):
        while P[a] != a: P[a] = P[P[a]]; a = P[a]
        return a
    for y in range(h):
        row = A[y * w:(y + 1) * w]; cur = []; x = row.find(1)
        while x >= 0:
            e = row.find(0, x); e = w if e < 0 else e; i = len(P); P.append(i); cur.append((x, e, i)); runs.append((y, x, e, i)); x = row.find(1, e)
        j = 0
        for (x0, x1, i) in cur:
            while j < len(prev) and prev[j][1] < x0: j += 1
            k = j
            while k < len(prev) and prev[k][0] <= x1:
                a, b = find(i), find(prev[k][2]); P[a] = b; k += 1
        prev = cur
    C = {}
    for (y, x0, x1, i) in runs: C.setdefault(find(i), []).append((y, x0, x1))
    out = []
    for R in C.values():
        n = sum(b - a for _, a, b in R); out.append((n, min(r[1] for r in R), R[0][0], max(r[2] for r in R), R[-1][0] + 1, sum((a + b) * (b - a) / 2 for _, a, b in R) / n, sum(y * (b - a) for y, a, b in R) / n, R))
    return out


def alpha(im, t=128): return bytes(1 if a >= t else 0 for a in im.getchannel("A").tobytes())


def snap(im):
    w, h = im.size; px = list(im.get_flattened_data()); Ex, Ey = PS.edges_1d(px, w, h, 0, True), PS.edges_1d(px, w, h, 1, True)
    s, sc = PS.joint_period(Ex, Ey); return PS.grid_down(im, s, PS.phase_of(Ex, s)[0], s, PS.phase_of(Ey, s)[0]), s, sc


def rim(im, n=2):
    """투명과 맞닿은 흰·분홍 찌꺼기만 지움"""
    w, h = im.size; p = im.load()
    for _ in range(n):
        D = []
        for y in range(h):
            for x in range(w):
                r, g, b, a = p[x, y]
                if not a or not any(not (0 <= x + i < w and 0 <= y + j < h) or not p[x + i, y + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): continue
                if (r > 170 and b > 150 and g < min(r, b) - 45) or (min(r, g, b) > 238): D.append((x, y))
        if not D: break
        for q in D: p[q] = CLEAR
    return im


def ink(im):
    """바깥에서부터 이어진 물빛·흰 물결만 지움(물결 배경 제거)"""
    w, h = im.size; p = im.load(); seen = set(); st = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while st:
        x, y = st.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h): continue
        r, g, b, a = p[x, y]
        if a and not (b > r + 8 or (min(r, g, b) > 180 and b >= r - 14)): continue
        seen.add((x, y)); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for q in seen: p[q] = CLEAR
    C = sorted(comps(alpha(im), w, h), reverse=True, key=lambda c: c[0])
    for c in C[1:]:
        for y, a, b in c[7]:
            for x in range(a, b): p[x, y] = CLEAR
    return im


def trim(im, pad=0):
    b = im.getchannel("A").getbbox(); im = im.crop(b)
    if pad: o = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2)); o.paste(im, (pad, pad)); im = o
    return im


def sheet(key):
    part, rows, cols, names, o = S[key]; names = names.split(); fs = [f for f in os.listdir(IN) if part in f and f.endswith(".png")]
    if not fs: print(key, "원본 없음:", part); return
    im = Image.open(os.path.join(IN, fs[0])).convert("RGBA"); w, h = im.size; A = alpha(im); cell = {}; tw, th = w / cols, h / rows; inks = o.get("ink", "").split(); tiles = o.get("tile", "").split(); done = {}
    for c in comps(A, w, h):
        if c[0] < 60: continue
        i = min(rows - 1, int(c[6] / th)) * cols + min(cols - 1, int(c[5] / tw)); cell.setdefault(i, []).append(c)
    for i, n in enumerate(names):
        if n == "-" or i not in cell: continue
        C = cell[i]; big = max(c[0] for c in C); C = [c for c in C if c[0] >= big * 0.002]; x0, y0, x1, y1 = min(c[1] for c in C), min(c[2] for c in C), max(c[3] for c in C), max(c[4] for c in C)
        q = Image.new("RGBA", (x1 - x0, y1 - y0)); m = Image.new("L", q.size); mp = m.load()
        for c in C:
            for y, a, b in c[7]:
                for x in range(a, b): mp[x - x0, y - y0] = 255
        q.paste(im.crop((x0, y0, x1, y1)), (0, 0), m); q.putalpha(m)
        if n in tiles: e = round(min(q.size) * 0.085); q = q.crop((e, e, q.width - e, q.height - e))
        g, per, sc = snap(q)
        if n in inks: g = ink(g)
        if n not in tiles: g = trim(rim(g))
        done[n] = (g, per); print("%-20s 원본 %4dx%-4d 가짜픽셀 %.2f(점수 %.2f) → 진짜 %dx%d" % (n, q.width, q.height, per, sc, g.width, g.height))
    for grp in o.get("same", []):   # 같은 크기·같은 바닥선
        G = [x for x in grp.split() if x in done]; W, H = max(done[x][0].width for x in G), max(done[x][0].height for x in G)
        for x in G: g, per = done[x]; b = Image.new("RGBA", (W, H)); b.paste(g, ((W - g.width) // 2, H - g.height)); done[x] = (b, per)
    for n, (g, per) in done.items(): k = max(2, round(per)); g.resize((g.width * k, g.height * k), Image.NEAREST).save(os.path.join(OUT, n + ".png"), optimize=True)
    return done


if __name__ == "__main__":
    for k in (sys.argv[1:] or S): print("==", k); sheet(k)
