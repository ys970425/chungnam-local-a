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
    # 요청 D (23:22)
    "gar": ("오후 11_22_26-1", 3, 4, "gar_plot gar_plot_seed gar_plot_sprout gar_plot_leaf gar_plot_ripe gar_garlic gar_can gar_weed gar_bug gar_sack gar_basket gar_braid", {"same": ["gar_plot gar_plot_seed gar_plot_sprout gar_plot_leaf gar_plot_ripe"]}),
    "irr": ("오후 11_22_27-2", 2, 4, "irr_field_dry irr_field_wet irr_field_over irr_channel irr_channel_bend irr_gate irr_drop irr_frog", {"same": ["irr_field_dry irr_field_wet"]}),
    "cloth": ("오후 11_22_30-3", 1, 5, "cloth_1 cloth_2 cloth_3 cloth_4 cloth_5", {"raw": 1, "same": ["cloth_1 cloth_2 cloth_3 cloth_4 cloth_5"]}),
    "rt": ("오후 11_22_32-4", 4, 4, "rt_combo rt_full rt_0 rt_1 rt_2 rt_3 rt_4 rt_5 rt_6 rt_7 rt_8 rt_9 rt_gauge rt_bar rt_star rt_note", {"raw": 1, "same": ["rt_0 rt_1 rt_2 rt_3 rt_4 rt_5 rt_6 rt_7 rt_8 rt_9"]}),
    # 12-17 00:09 (배경이 투명이 아니라 한 색. key = 그 색만 지움. pos = 움직임 묶음은 시트 칸 속 자리를 그대로 지킴)
    "goose": ("오전 12_09_45-1", 1, 4, "fort_goose_walk_1 fort_goose_walk_2 fort_goose_chase_1 fort_goose_chase_2", {"key": "all", "pos": ["fort_goose_walk_1 fort_goose_walk_2 fort_goose_chase_1 fort_goose_chase_2"]}),
    "flame": ("오전 12_09_47-2", 1, 3, "kart_flame_1 kart_flame_2 kart_flame_3", {"key": "all", "pos": ["kart_flame_1 kart_flame_2 kart_flame_3"]}),
    "gf": ("오전 12_09_51-4", 3, 4, "gf_tile_garlic gf_tile_soil gf_tile_hole gf_tile_rock gf_net gf_net_cross gf_net_h gf_net_v gf_item_roll gf_item_boots gf_item_nets gf_tile_ruined", {"raw": 1, "key": "out", "same": ["gf_tile_garlic gf_tile_soil gf_tile_hole gf_tile_rock gf_tile_ruined"]}),
    "gf2": ("오전 12_09_49-3", 3, 4, "gf_mole_peek gf_mole_out gf_mole_hide gf_mole_caught gf_boar_peek gf_boar_out gf_boar_hide gf_boar_caught gf_rabbit_down gf_rabbit_up gf_rabbit_left gf_rabbit_right", {"raw": 1, "key": "all", "pos": ["gf_mole_peek gf_mole_out gf_mole_hide gf_mole_caught", "gf_boar_peek gf_boar_out gf_boar_hide gf_boar_caught", "gf_rabbit_down gf_rabbit_up gf_rabbit_left gf_rabbit_right"]}),
    "mt": ("오전 12_09_52-5", 2, 5, "mt_mud_1 mt_mud_2 mt_mud_3 mt_arrow_s mt_arrow_l mt_splat_1 mt_splat_2 mt_splat_3 mt_splat_4 mt_drops", {"key": "all", "pos": ["mt_splat_1 mt_splat_2 mt_splat_3 mt_splat_4"]}),
}
# 요청 D 5번(천안삼거리 한 장면): 쓸 물건만 윤곽선을 따라 오림. 오른쪽 집은 그림 끝에 붙어 있어 화면 오른쪽 끝에, 왼쪽 집은 왼쪽 끝에 붙여 씀
SCENE = ("오후 11_22_33-5", {
    "sam_jeolla": [(0, 540), (40, 528), (66, 532), (84, 580), (120, 600), (134, 625), (200, 648), (236, 685), (236, 706), (200, 722), (166, 738), (166, 752), (272, 792), (286, 772), (288, 722), (312, 696), (322, 696), (356, 722), (356, 776), (361, 846), (462, 886), (468, 988), (424, 1000), (352, 966), (343, 1006), (322, 1020), (300, 1008), (284, 1020), (212, 1018), (204, 1044), (134, 1048), (116, 984), (92, 968), (92, 932), (0, 934)],
    "sam_gyeongsang": [(1254, 92), (1216, 78), (1196, 44), (1060, 18), (1046, 4), (1026, 18), (940, 44), (926, 50), (930, 68), (900, 84), (904, 96), (986, 134), (986, 186), (960, 222), (950, 252), (926, 236), (926, 282), (954, 298), (960, 322), (1106, 366), (1110, 388), (1160, 398), (1176, 376), (1228, 396), (1254, 392)],
    "sam_post": [(626, 392), (662, 408), (662, 444), (712, 440), (738, 466), (708, 490), (650, 516), (650, 546), (684, 542), (714, 566), (712, 592), (722, 606), (716, 628), (684, 646), (596, 648), (560, 634), (520, 618), (530, 592), (526, 566), (558, 536), (582, 540), (606, 566), (606, 516), (540, 492), (518, 464), (546, 442), (602, 456), (602, 408)],
    "sam_willow": [(640, 120), (700, 100), (760, 100), (818, 130), (868, 190), (908, 226), (924, 270), (934, 340), (926, 404), (906, 424), (884, 388), (870, 400), (856, 378), (832, 422), (818, 360), (800, 350), (776, 380), (770, 410), (786, 466), (770, 474), (736, 462), (700, 440), (684, 436), (716, 396), (706, 350), (690, 330), (650, 320), (634, 366), (610, 360), (590, 400), (570, 360), (536, 356), (520, 310), (502, 320), (502, 270), (516, 226), (560, 180), (600, 140)],
})


def sand(im):
    """바깥에서 이어진 흙길 색만 지움(이정표 둘레)"""
    w, h = im.size; p = im.load(); seen = set(); st = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while st:
        x, y = st.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h): continue
        r, g, b, a = p[x, y]
        if a and (y < h * 0.52 or not (r > 150 and 85 < g < 190 and b < 135 and r > g + 38)): continue
        seen.add((x, y)); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for q in seen: p[q] = CLEAR
    C = sorted(comps(alpha(im), w, h), reverse=True, key=lambda c: c[0])
    for c in C[1:]:
        for y, a, b in c[7]:
            for x in range(a, b): p[x, y] = CLEAR
    return trim(im)


def scene():
    from PIL import ImageDraw
    part, P = SCENE; f = [f for f in os.listdir(IN) if part in f][0]; im = Image.open(os.path.join(IN, f)).convert("RGBA")
    for n, pts in P.items():
        m = Image.new("L", im.size); ImageDraw.Draw(m).polygon(pts, fill=255); q = Image.new("RGBA", im.size); q.paste(im, (0, 0), m); q = trim(q); q = sand(q) if n == "sam_post" else q
        q.save(os.path.join(OUT, n + ".png"), optimize=True); print(n, q.size)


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


def unkey(im, how):
    """한 색으로 깔린 배경만 투명하게. how = all(같은 색이면 안쪽 틈도) / out(바깥에서 이어진 것만 — 크림색 배경처럼 물건에도 비슷한 색이 있을 때)"""
    w, h = im.size; px = list(im.convert("RGB").get_flattened_data()); B = [px[i] for i in range(0, w * 6, 7)]; B = tuple(sorted(c[k] for c in B)[len(B) // 2] for k in range(3)); lim = 78 if how == "all" else 34
    vivid = lambda p: how != "all" or (p[1] > p[0] + 12 and p[1] > p[2] + 12 if B[1] == max(B) else p[0] > p[1] + 60 and p[2] > p[1] + 40)   # 배경과 같은 색 갈래(초록·분홍)일 때만: 살구색 그림자를 지우지 않게
    near = bytearray(1 if vivid(p) and max(abs(p[0] - B[0]), abs(p[1] - B[1]), abs(p[2] - B[2])) < lim and sum(abs(p[k] - B[k]) for k in range(3)) < lim * 1.7 else 0 for p in px)
    if how == "out":
        st = [x for x in range(w)] + [(h - 1) * w + x for x in range(w)] + [y * w for y in range(h)] + [y * w + w - 1 for y in range(h)]; seen = bytearray(w * h)
        while st:
            i = st.pop()
            if seen[i] or not near[i]: continue
            seen[i] = 1; x = i % w
            if x: st.append(i - 1)
            if x < w - 1: st.append(i + 1)
            if i >= w: st.append(i - w)
            if i < w * (h - 1): st.append(i + w)
        near = seen
    im.putalpha(Image.frombytes("L", (w, h), bytes(0 if n else 255 for n in near))); return im, B


def spill(im, B, n=2):
    """투명과 맞닿은 픽셀 중 배경색이 섞인 것만 지움(초록·분홍 테)"""
    w, h = im.size; p = im.load(); hue = [k for k in range(3) if B[k] > sum(B) / 3 + 20]; low = [k for k in range(3) if k not in hue]
    cream = not low or min(B) > 140   # 크림색 배경: 물건이 모두 짙은 윤곽선이라, 투명과 맞닿은 밝은 픽셀은 배경 찌꺼기
    bad = (lambda q: sum(q[:3]) > 390) if cream else (lambda q: min(q[k] for k in hue) > max(q[k] for k in low) + 22)
    for _ in range(n):
        D = [(x, y) for y in range(h) for x in range(w) if p[x, y][3] and any(not (0 <= x + i < w and 0 <= y + j < h) or not p[x + i, y + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))) and bad(p[x, y])]
        if not D: break
        for q in D: p[q] = CLEAR
    return im


def sheet(key):
    part, rows, cols, names, o = S[key]; names = names.split(); fs = [f for f in os.listdir(IN) if part in f and f.endswith(".png")]
    if not fs: print(key, "원본 없음:", part); return
    im = Image.open(os.path.join(IN, fs[0])).convert("RGBA"); BG = None
    if o.get("key"): im, BG = unkey(im, o["key"])
    pos = {n: g.split() for g in o.get("pos", []) for n in g.split()}; org = {}; w, h = im.size; A = alpha(im); cell = {}; tw, th = w / cols, h / rows; inks = o.get("ink", "").split(); tiles = o.get("tile", "").split(); done = {}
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
        g, per, sc = (q, 1, 0) if o.get("raw") else snap(q)   # raw = 묶음마다 픽셀 크기가 다르게 재지는 시트는 원본 픽셀 그대로(크기가 서로 어긋나지 않게)
        if n in inks: g = ink(g)
        if BG: g = spill(g, BG, 4 if o.get("raw") else 2)
        if n in pos: org[n] = (x0 - (i % cols) * tw, y0 - (i // cols) * th)
        elif n not in tiles: g = trim(rim(g) if not BG else g)
        done[n] = (g, per); print("%-20s 원본 %4dx%-4d 가짜픽셀 %.2f(점수 %.2f) → 진짜 %dx%d" % (n, q.width, q.height, per, sc, g.width, g.height))
    for grp in o.get("same", []):   # 같은 크기·같은 바닥선
        G = [x for x in grp.split() if x in done]; W, H = max(done[x][0].width for x in G), max(done[x][0].height for x in G)
        for x in G: g, per = done[x]; b = Image.new("RGBA", (W, H)); b.paste(g, ((W - g.width) // 2, H - g.height)); done[x] = (b, per)
    for grp in {" ".join(g) for g in pos.values()}:   # 칸 속 자리를 지킨 채 같은 크기로
        G = [x for x in grp.split() if x in done]; per = sorted(done[x][1] for x in G)[len(G) // 2]; L = {x: (round(org[x][0] / per), round(org[x][1] / per)) for x in G}; X, Y = min(v[0] for v in L.values()), min(v[1] for v in L.values())
        W, H = max(L[x][0] - X + done[x][0].width for x in G), max(L[x][1] - Y + done[x][0].height for x in G)
        for x in G: b = Image.new("RGBA", (W, H)); b.paste(done[x][0], (L[x][0] - X, L[x][1] - Y)); done[x] = (b, per)
    for n, (g, per) in done.items(): k = 1 if S[key][4].get("raw") else max(2, round(per)); g.resize((g.width * k, g.height * k), Image.NEAREST).save(os.path.join(OUT, n + ".png"), optimize=True)
    return done


if __name__ == "__main__":
    for k in (sys.argv[1:] or list(S) + ["scene"]): print("==", k); scene() if k == "scene" else sheet(k)
