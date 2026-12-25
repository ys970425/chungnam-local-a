# -*- coding: utf-8 -*-
"""12-25 밤 41장 중 v13_cut.py 기본 방법으로 안 되는 것 — python tools/v13b_fix.py [열쇠 ...]  (list = 갇힌 크림 덩어리 목록만)
새로 그리지 않음: 자르기 · 투명 · 픽셀 정리 · 크기(정수배)·돌리기/뒤집기 · 이어 붙인 자리 섞기만.
 watch_mother : 다리 사이에 갇힌 크림 바탕(바탕색과 같은 색, 그림 아래쪽)도 지움
 birds_obstacles : 돌풍의 옅은 물빛 줄기가 '밝은 테 지우기'에 깎여 없어짐 → 테 지우기 없이. 갈대 줄기 사이 갇힌 크림도 지움
 mud_tgt_* : 이미 투명·또렷한 그림이라 픽셀 맞추기를 하지 않음(맞추면 문어 무늬가 뭉개짐) → 투명 테두리만 잘라 냄
 gf_blast : 그물 둘레의 희미한 빛(반투명) 지우기 → 가운데·가로·세로·끝을 같은 네모 칸에
 gf_tiles : 흙·마늘·구멍·돌(코드 순서) 네모 타일
 dive_bg_mid/deep : 위쪽 물결 띠를 잘라 냄. deep 은 윗부분을 투명→불투명으로 서서히(중간 그림과 섞이게)
 birds_bg_near : 위 테두리의 노란·빨간 찌꺼기 지우기 + 오른쪽 끝을 왼쪽 처음과 섞어 이어 붙여도 자리가 안 보이게
 memory_shapes : 카드 앞면의 물빛 바탕을 바깥에서부터 지워 생물만(고급 '그림자' 짝용)"""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import v13_cut as V
import v12_cut as C
ROOT = os.path.dirname(HERE); OUT = os.path.join(ROOT, "assets", "img", "v13"); RAW = os.path.join(ROOT, "tools", "_peek", "v13raw"); os.makedirs(RAW, exist_ok=True)


def enclosed(im, B, tol, keep=lambda reg, box: True, least=40):
    """불투명 픽셀 중 바탕색 B 와 아주 가까운(차이 tol 미만) 덩어리를 찾아, keep(덩어리, 상자) 가 참인 것만 투명으로. 지운 목록을 돌려줌"""
    p = im.load(); w, h = im.size; seen = bytearray(w * h); gone = []
    near = lambda q: q[3] and max(abs(q[0] - B[0]), abs(q[1] - B[1]), abs(q[2] - B[2])) < tol
    for y0 in range(h):
        for x0 in range(w):
            if seen[y0 * w + x0] or not near(p[x0, y0]): continue
            st = [(x0, y0)]; reg = []; seen[y0 * w + x0] = 1
            while st:
                x, y = st.pop(); reg.append((x, y))
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and near(p[nx, ny]): seen[ny * w + nx] = 1; st.append((nx, ny))
            if len(reg) < least: continue
            box = (min(q[0] for q in reg), min(q[1] for q in reg), max(q[0] for q in reg), max(q[1] for q in reg))
            if keep(reg, box):
                for q in reg: p[q] = (0, 0, 0, 0)
                gone.append((len(reg), box))
    return gone


def cut_cells(part, rows, cols, fix=None, spill=True, snap=True):
    """v13_cut.cells 와 같은 순서(바깥 크림 지움 → 덩어리를 칸에 → 칸마다 픽셀 맞춤) + 칸마다 fix(원본 픽셀 그림, 칸 번호, 바탕색)"""
    im = V.open_src(part); im, BG = C.unkey(im, "out"); w, h = im.size; tw, th = w / cols, h / rows; cell = {}
    for c in C.comps(C.alpha(im), w, h):
        if c[0] < 60: continue
        i = min(rows - 1, int(c[6] / th)) * cols + min(cols - 1, int(c[5] / tw)); cell.setdefault(i, []).append(c)
    pieces = {}; offs = {}
    for i, CC in cell.items():
        big = max(c[0] for c in CC); CC = [c for c in CC if c[0] >= big * 0.002]
        x0, y0, x1, y1 = min(c[1] for c in CC), min(c[2] for c in CC), max(c[3] for c in CC), max(c[4] for c in CC)
        q = Image.new("RGBA", (x1 - x0, y1 - y0)); m = Image.new("L", q.size); mp = m.load()
        for c in CC:
            for y, a, b in c[7]:
                for x in range(a, b): mp[x - x0, y - y0] = 255
        q.paste(im.crop((x0, y0, x1, y1)), (0, 0), m); q.putalpha(m)
        if fix: fix(q, i, BG)
        pieces[i] = q
    per = sorted(V.measure(q) for q in pieces.values())[len(pieces) // 2] if snap else 1
    out = {}
    for i, q in pieces.items():
        g = V.snap_at(q, per) if snap else q
        if spill: g = C.spill(g, BG, 2)
        out[i] = C.trim(g)
    return out, per


def strip(name, cells, idx, per, align="bottom", W=None, H=None):
    W = W or max(cells[i].width for i in idx); H = H or max(cells[i].height for i in idx); S = Image.new("RGBA", (W * len(idx), H))
    for n, i in enumerate(idx):
        g = cells[i]; S.paste(g, (n * W + (W - g.width) // 2, H - g.height if align == "bottom" else (H - g.height) // 2))
    k = max(1, round(per)); S = S.resize((S.width * k, S.height * k), Image.NEAREST); S.save(os.path.join(OUT, name + ".png"), optimize=True)
    print("%-16s %d칸 한 칸 %dx%d ×%d → %dx%d" % (name, len(idx), W, H, k, S.width, S.height))


def watch_mother():
    def fix(q, i, B):   # 다리 사이: 그림 아래 30% 안에 있는, 바탕색과 거의 같은 덩어리만(몸통 흰 깃털은 파란 기가 16 이상 적어 안 걸림)
        g = enclosed(q, B, 9, lambda reg, box: box[1] > q.height * 0.7 and len(reg) >= 1500)   # 목록으로 재 보니 다리 사이는 2500px 남짓, 깃털 밝은 곳은 350px 이하
        print("  어미", i, "다리 사이 지움", g)
    cells, per = cut_cells("v13_watch_mother", 1, 3, fix); strip("watch_mother", cells, [0, 1, 2], per)


def birds_obstacles():
    def fix(q, i, B):
        if i == 1: print("  갈대 갇힌 크림 지움", len(enclosed(q, B, 12, least=3)), "덩어리")   # 갈대에는 크림색 부분이 없음 → 작은 점까지
    cells, per = cut_cells("v13_birds_obstacles", 1, 3, fix, spill=False)
    p = cells[1].load()   # 픽셀 맞춘 뒤 줄기 사이에 남는 흰 점(갈대엔 흰색이 없음)
    for y in range(cells[1].height):
        for x in range(cells[1].width):
            q = p[x, y]
            if q[3] and (min(q[:3]) > 215 or (y > cells[1].height * 0.45 and sum(q[:3]) > 600)): p[x, y] = (0, 0, 0, 0)   # 이삭(위쪽) 아래 줄기 사이 크림 점
    strip("birds_obstacles", cells, [0, 1, 2], per, "center")


def mud_targets():
    for n in ("mud_tgt_octopus", "mud_tgt_oyster"):
        im = V.open_src("v13_" + n); a = im.getchannel("A").point(lambda v: 255 if v >= 128 else 0); im.putalpha(a); im = C.trim(im)
        im.save(os.path.join(OUT, n + ".png"), optimize=True); print(n, "원본 픽셀 그대로, 투명 테두리만 자름", im.size)


def gf_blast():
    """반투명 빛(알파 200 미만)을 지우고 덩어리 4개(가운데·가로·세로·끝)를 같은 네모 칸에. 끝은 왼쪽(이어지는 쪽)에 붙임 — 방향 돌리기는 게임에서"""
    im = V.open_src("v13_gf_blast"); a = im.getchannel("A").point(lambda v: 255 if v >= 200 else 0); im.putalpha(a)
    w, h = im.size; tw = w / 4; cell = {}
    for c in C.comps(C.alpha(im), w, h):
        if c[0] < 200: continue
        cell.setdefault(min(3, int(c[5] / tw)), []).append(c)
    pieces = {}
    for i, CC in cell.items():
        x0, y0, x1, y1 = min(c[1] for c in CC), min(c[2] for c in CC), max(c[3] for c in CC), max(c[4] for c in CC)
        q = Image.new("RGBA", (x1 - x0, y1 - y0)); m = Image.new("L", q.size); mp = m.load()
        for c in CC:
            for y, aa, b in c[7]:
                for x in range(aa, b): mp[x - x0, y - y0] = 255
        q.paste(im.crop((x0, y0, x1, y1)), (0, 0), m); q.putalpha(m); pieces[i] = q
    per = sorted(V.measure(q) for q in pieces.values())[len(pieces) // 2]
    g = {i: C.trim(V.snap_at(q, per)) for i, q in pieces.items()}
    S = max(max(x.width, x.height) for x in g.values()); out = Image.new("RGBA", (S * 4, S))
    for n in range(4):
        x = g[n]; ox = 0 if n == 3 else (S - x.width) // 2
        out.paste(x, (n * S + ox, (S - x.height) // 2))
    k = max(1, round(per)); out = out.resize((out.width * k, out.height * k), Image.NEAREST); out.save(os.path.join(OUT, "gf_blast.png"), optimize=True)
    print("gf_blast  가짜픽셀 %.2f 칸 %d → %s" % (per, S, out.size), {i: x.size for i, x in g.items()})


def gf_tiles():
    V.OUT = RAW; V.tiles("gf_tiles"); V.OUT = OUT
    T = [Image.open(os.path.join(RAW, n + ".png")).convert("RGB") for n in ("gf_t_soil", "gf_t_garlic", "gf_t_hole", "gf_t_rock")]
    s = min(t.width for t in T); o = Image.new("RGB", (s * 4, s))
    for i, t in enumerate(T): o.paste(t.crop((0, 0, s, s)), (i * s, 0))
    o.save(os.path.join(OUT, "gf_tiles.png"), optimize=True); print("gf_tiles 흙·마늘·구멍·돌", o.size)


def dive_bgs():
    # 픽셀 맞추기를 하면 중간 그림이 9px 격자로 재져 작은 물고기가 덩어리가 됨 → 원본 픽셀 그대로 자르기만
    mid = V.open_src("v13_dive_bg_mid").convert("RGB"); w, h = mid.size
    mid = mid.crop((0, round(h * 0.13), w, h)); mid.save(os.path.join(OUT, "dive_bg_mid.png"), optimize=True); print("dive_bg_mid 위 13% 물결 띠 자름", mid.size)
    deep = V.open_src("v13_dive_bg_deep").convert("RGBA"); w, h = deep.size
    deep = deep.crop((0, round(h * 0.30), w, h)); dh = deep.height; ramp = round(dh * 0.35); a = deep.getchannel("A").load()
    for y in range(ramp):
        v = round(255 * (y / ramp) ** 1.4)
        for x in range(w): a[x, y] = v
    deep.save(os.path.join(OUT, "dive_bg_deep.png"), optimize=True); print("dive_bg_deep 위 30% 자르고 윗부분 35% 를 투명→불투명으로", deep.size)


def birds_near():
    im = V.open_src("v13_birds_bg_near"); a = im.getchannel("A").point(lambda v: 255 if v >= 128 else 0); im.putalpha(a)
    p = im.load(); w, h = im.size; total = 0
    junk = lambda q: (q[0] > 200 and q[1] > 170 and q[2] < 100) or (q[0] > 170 and q[1] < 90 and q[2] < 90)   # 노란·빨간 찌꺼기(바탕 지우다 남은 테)
    for _ in range(3):
        D = [(x, y) for y in range(h) for x in range(w) if p[x, y][3] and junk(p[x, y]) and any(not (0 <= x + i < w and 0 <= y + j < h) or not p[x + i, y + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for q in D: p[q] = (0, 0, 0, 0)
        total += len(D)
        if not D: break
    # 떨어져 떠 있는 부스러기(테 지우고 남은 점) 지움
    for c in C.comps(C.alpha(im), w, h):
        if c[0] < 400:
            for y, x0, x1 in c[7]:
                for x in range(x0, x1): p[x, y] = (0, 0, 0, 0)
    b = im.getchannel("A").getbbox(); im = im.crop((0, b[1], w, h)); w, h = im.size
    ov = 140; left = im.crop((0, 0, ov, h)); right = im.crop((w - ov, 0, w, h)); m = Image.new("L", (ov, h)); mp = m.load()
    for x in range(ov):
        for y in range(h): mp[x, y] = round(255 * x / (ov - 1))
    seam = Image.composite(left, right, m); out = im.crop((0, 0, w - ov, h)); out.paste(seam, (0, 0))
    out.save(os.path.join(OUT, "birds_bg_near.png"), optimize=True); print("birds_bg_near 찌꺼기 %d px 지움, 위 빈 곳 자름, 이음 %dpx 섞음 →" % (total, ov), out.size)


def memory_shapes():
    """카드 앞면 12장 → 물빛 바탕(청록·흰 물결·반짝이)을 카드 안쪽 테에서부터 지워 생물만 남김"""
    S = Image.open(os.path.join(OUT, "memory_cards.png")).convert("RGBA"); k = 5; S = S.resize((S.width // k, S.height // k), Image.NEAREST)
    fw = S.width // 13; fh = S.height; out = Image.new("RGBA", (fw * 12, fh))
    water = lambda q: (q[2] > q[0] + 15 and q[1] > q[0] + 5) or (min(q[:3]) > 190 and q[2] >= q[0] - 12)
    for i in range(12):
        f = S.crop((i * fw, 0, (i + 1) * fw, fh)); p = f.load(); e = 6; seen = set()
        st = [(x, y) for x in range(e, fw - e) for y in (e, fh - e - 1)] + [(x, y) for y in range(e, fh - e) for x in (e, fw - e - 1)]
        while st:
            x, y = st.pop()
            if (x, y) in seen or not (e <= x < fw - e and e <= y < fh - e) or not water(p[x, y]): continue
            seen.add((x, y)); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
        g = Image.new("RGBA", (fw, fh)); gp = g.load()
        for y in range(e, fh - e - 2):   # 맨 아래 2줄 = 카드 안쪽 테 그림자 → 버림
            for x in range(e, fw - e):
                if (x, y) not in seen: gp[x, y] = p[x, y]
        for c in C.comps(C.alpha(g), fw, fh):   # 작은 부스러기(물결 조각) 버림
            if c[0] < 12 or c[2] >= fh - e - 2 and c[4] - c[2] <= 2:   # 부스러기 · 카드 안쪽 아래 테에 붙은 얇은 줄
                for y, x0, x1 in c[7]:
                    for x in range(x0, x1): gp[x, y] = (0, 0, 0, 0)
        out.paste(g, (i * fw, 0))
    out = out.resize((out.width * k, out.height * k), Image.NEAREST); out.save(os.path.join(OUT, "memory_shapes.png"), optimize=True); print("memory_shapes 12칸", out.size)


def list_mode():
    for part, rows, cols in (("v13_watch_mother", 1, 3), ("v13_birds_obstacles", 1, 3)):
        def fix(q, i, B): print(part, i, q.size, enclosed(q.copy(), B, 9))
        cut_cells(part, rows, cols, fix)


if __name__ == "__main__":
    want = sys.argv[1:]
    if "list" in want: list_mode(); sys.exit()
    for n, f in (("watch_mother", watch_mother), ("birds_obstacles", birds_obstacles), ("mud", mud_targets), ("gf_blast", gf_blast), ("gf_tiles", gf_tiles),
                 ("dive", dive_bgs), ("near", birds_near), ("shapes", memory_shapes)):
        if not want or n in want: f()
