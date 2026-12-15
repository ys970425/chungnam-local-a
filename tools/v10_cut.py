# -*- coding: utf-8 -*-
"""
10차: inbox 새 GPT 그림(2026-12-13 22:45 이후, 요청 1·2·3)을 잘라 assets/img/v10/ 에 저장
- 원본(inbox)은 건드리지 않음. 새로 그리거나 색을 칠하지 않음 — 자르기·투명 처리(픽셀 지우기)·옮겨 붙이기만.
- 가장자리 정리(v9 tools/v9_cut.py 와 같은 기준):
  1) 알파 ALPHA_MIN 미만 픽셀 지움
  2) 투명 칸과 맞닿은 빨강·노랑 기운이 센 픽셀을 PEEL 번 지움
  3) (white=True 인 시트만) 투명 칸과 맞닿은 흰색에 가까운 픽셀을 WPEEL 번 지움 — 흰 테두리
  4) 넓이 SPECK 미만 조각, 또는 칸에서 가장 큰 조각의 keep 배 미만 조각을 지움
- 칸 나누기: rows×cols 똑같이, 또는 xs/ys 로 칸 경계를 직접 적음(그림이 칸 경계를 넘는 시트)
- mode:
  "fit"      칸마다 그림에 꼭 맞게(+PAD)
  "uniform"  모든 칸을 같은 크기·같은 칸 안 자리로(v9 토끼 걷기 방식)
  "base"     모든 칸을 같은 크기로, 그림 바닥을 같은 줄에 맞추고 가로 가운데(한우 달리기: 같은 바닥선)
  "copy"     통째 복사(배경 그림)
  "split"    가로로 똑같이 나눠 통째 복사(바다 타일 3장)
- 결과: assets/img/v10/<이름>.png, 기록 tools/_peek/v10_cut_log.txt
사용: python tools/v10_cut.py
"""
import datetime
import io
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "assets", "assets", "inbox")
OUT = os.path.join(ROOT, "assets", "img", "v10")
LOG = os.path.join(ROOT, "tools", "_peek", "v10_cut_log.txt")
os.makedirs(OUT, exist_ok=True)

ALPHA_MIN = 64
PEEL = 4
WPEEL = 2
SPECK = 60
PAD = 2

R1 = "ChatGPT 이미지 2026년 12월 13일 오후 10_5"   # 요청 1(22:54~22:55, 같은 그림이 23:02~23:03 에 한 번 더 들어옴 — 앞의 것만 씀)


def r1(n):
    for f in sorted(os.listdir(INBOX)):
        if f.startswith(R1) and f.endswith("-%d.png" % n):
            return f
    raise SystemExit("요청 1 -%d 없음" % n)


SHEETS = [
    # ---------- 요청 1 ----------
    (r1(1), dict(rows=3, cols=4, mode="base", keep=0.02, names=[
        ["cow_run_1", "cow_run_2", "cow_run_3", "cow_run_4"],
        ["cow_crouch", "cow_jump_up", "cow_jump_fall", "cow_land"],
        ["cow_duck_1", "cow_duck_2", "cow_hurt", "cow_cheer"]])),
    (r1(2), dict(rows=3, cols=4, mode="fit", keep=0.01, names=[
        ["obs_hay", "obs_fence", "obs_rock", "obs_puddle"],
        ["bird_magpie_1", "bird_magpie_2", "bird_sparrows_1", "bird_sparrows_2"],
        ["item_bell", "item_feed", "fx_sparkle", "fx_dust"]])),
    (r1(3), dict(rows=2, cols=4, mode="fit", keep=0.01, names=[
        ["onggi_brown", "onggi_dark", "onggi_ochre", "onggi_gray"],
        ["onggi_brown_crack", "onggi_dark_crack", "onggi_ochre_crack", "onggi_gray_crack"]])),
    (r1(4), dict(mode="copy", names=[["hanji_desk"]])),
    (r1(5), dict(rows=2, cols=4, mode="fit", keep=0.01, names=[
        ["brush_red", "brush_blue", "brush_black", "splash_red"],
        ["splash_blue", "fx_petals", "fx_sparkle_big", "hand_tap"]])),
    (r1(6), dict(mode="split", n=3, names=[["sea_deep", "sea_shallow", "sea_foam"]])),
    (r1(7), dict(rows=2, cols=4, mode="fit", keep=0.01, names=[
        ["sea_gull_1", "sea_gull_2", "sea_sailboat", "sea_fishboat"],
        ["sea_islet_pine", "sea_glitter", "sea_fish", "sea_islet_lamp"]])),
    (r1(8), dict(rows=2, cols=4, mode="fit", keep=0.01, names=[
        ["hanji_cloud_s", "hanji_cloud_m", "hanji_cloud_l", "hanji_cloud_strip"],
        ["seal_red", "cord_red", "hanji_cloud_peel", "fx_sparkle_gold"]])),
    (r1(9), dict(rows=2, cols=3, mode="fit", keep=0.01, names=[
        ["btn_wood", "btn_wood_dark", "btn_gold"],
        ["btn_gold_warm", "btn_round", "btn_round_dark"]])),
    # ---------- 요청 2(실험실 1~4) ----------
    ("01_racing_karts.png", dict(rows=2, cols=4, mode="uniform", white=True, keep=0.02, names=[
        ["kart_rabbit", "kart_rabbit_a", "kart_rabbit_b", "kart_rabbit_boost"],
        ["kart_raccoon_1", "kart_raccoon_2", "kart_squirrel_1", "kart_squirrel_2"]])),
    ("02_racing_roadside.png", dict(ys=[0, 280, 520, 768], xs_rows=[
        [0, 250, 512, 760, 1024], [0, 250, 512, 760, 1024], [0, 250, 450, 760, 1024]],
        mode="fit", white=True, hole_max=4000, keep=0.01, names=[
            ["road_ginseng_bed", "road_pine", "road_rock", "road_stones"],
            ["road_arch", "road_flags", "road_hay", "item_ginseng"],
            ["road_pond", "road_crate", "road_finish", "road_cloud"]])),
    ("03_racing_parallax.png", dict(mode="rows", ys=[0, 214, 432], names=[["race_sky", "race_field"]])),
    ("04_mud_throw_hand.png", dict(rows=1, cols=4, mode="uniform", white=True, keep=0.01, names=[
        ["hand_hold", "hand_wind", "hand_throw", "hand_release"]])),
    ("05_mud_throw_targets.png", dict(rows=3, cols=4, mode="fit", white=True, keep=0.01, names=[
        ["mud_ball", "mud_splat", "balloon_red", "balloon_blue"],
        ["tgt_cans", "tgt_scarecrow", "tgt_duck", "tgt_drum"],
        ["balloon_gold", "balloon_pop", "fx_stars", "mud_splat_2"]])),
    ("06_mud_festival.png", dict(mode="copy", names=[["mud_festival_bg"]])),
    ("07_castle_textures.png", dict(mode="grid_copy", rows=2, cols=4, names=[
        ["tex_wall", "tex_wall_moss", "tex_gate", "tex_wall_rough"],
        ["tex_floor_edge", "tex_roof_wall", "tex_floor", "tex_cobble"]])),
    ("08_castle_objects.png", dict(rows=2, cols=4, mode="fit", white=True, keep=0.01, names=[
        ["fp_flag_red", "fp_flag_blue", "fp_flag_yellow", "fp_chest"],
        ["fp_goose_1", "fp_goose_2", "fp_brazier", "fp_well"]])),
    ("09_wall_jump_tiles.png", dict(rows=3, cols=4, mode="fit", white=True, keep=0.01, names=[
        ["wj_block", "wj_crenel", "wj_block_moss", "wj_burr"],
        ["wj_stone", "wj_tile", "wj_coin", "wj_gem"],
        ["wj_goal", "wj_ladder", "wj_slab", "wj_hay"]])),
    ("10_wall_jump_rabbit.png", dict(rows=2, cols=4, mode="base", white=True, keep=0.02, names=[
        ["wj_rabbit_stand", "wj_rabbit_walk_1", "wj_rabbit_walk_2", "wj_rabbit_walk_3"],
        ["wj_rabbit_cling", "wj_rabbit_jump", "wj_rabbit_fall", "wj_rabbit_hurt"]])),
    # ---------- 요청 3(실험실 5~8) ----------
    ("01_crossing_tiles.png", dict(rows=2, cols=4, mode="fit", keep=0.01, names=[
        ["cr_water", "cr_grass", "cr_path", "cr_bridge"],
        ["cr_lily_big", "cr_lily_small", "cr_lily_flower", "cr_stone"]])),
    ("02_crossing_objects.png", dict(rows=3, cols=4, mode="fit", keep=0.01, names=[
        ["cr_rabbit_up", "cr_rabbit_down", "cr_rabbit_left", "cr_rabbit_right"],
        ["cr_koi", "cr_boat", "cr_oxcart", "cr_wagon"],
        ["cr_ducks", "cr_lotus", "cr_key", "cr_splash"]])),
    ("03_garlic_shop.png", dict(mode="copy", names=[["shop_bg"]])),
    ("04_shop_customers.png", dict(rows=3, cols=4, mode="uniform", keep=0.01, names=[
        ["cu_raccoon", "cu_cat", "cu_bear", "cu_squirrel"],
        ["cu_raccoon_happy", "cu_cat_happy", "cu_bear_happy", "cu_squirrel_happy"],
        ["cu_raccoon_angry", "cu_cat_angry", "cu_bear_angry", "cu_squirrel_angry"]])),
    ("05_garlic_items.png", dict(rows=3, cols=4, mode="fit", keep=0.01, names=[
        ["gi_garlic", "gi_braid", "gi_peeled", "gi_crate"],
        ["gi_basket", "gi_basket_full", "gi_bojagi", "gi_coin"],
        ["gi_coins", "gi_bubble", "gi_hourglass", "gi_star"]])),
    ("06_irrigation_bg.png", dict(mode="copy", names=[["irr_bg"]])),
    ("07_irrigation_items.png", dict(rows=2, cols=4, mode="fit", white=True, keep=0.01, names=[
        ["irr_drop", "irr_splash", "irr_field_dry", "irr_field_wet"],
        ["irr_gate", "irr_gate_open", "irr_rock", "irr_sprout"]])),
    ("08_loom_bg.png", dict(mode="copy", names=[["loom_bg"]])),
    ("09_loom_rhythm.png", dict(rows=3, cols=4, mode="fit", white=True, keep=0.01, names=[
        ["yarn_red", "yarn_blue", "yarn_yellow", "yarn_green"],
        ["loom_shuttle", "ring_red", "ring_blue", "ring_yellow"],
        ["ring_green", "ramie_roll", "janggu", "loom_sparkle"]])),
    ("10_ramie_progress.png", dict(rows=1, cols=4, mode="fit", white=True, keep=0.01, names=[
        ["ramie_1", "ramie_2", "ramie_3", "ramie_jeogori"]])),
]


def is_hot(r, g, b):
    red = r >= 150 and r - g >= 90 and r - b >= 90
    yel = r >= 170 and g >= 130 and b <= 110 and r - b >= 110
    return red or yel


def is_white(r, g, b):
    return r >= 200 and g >= 200 and b >= 200 and max(r, g, b) - min(r, g, b) <= 30


def near_clear(w, h, A, outside_only=True):
    """바깥 투명(시트 테두리와 이어진 투명 칸)과 맞닿은 칸만 True — 그림 속 작은 투명 구멍 옆은 건드리지 않음"""
    tr = Image.new("L", (w, h))
    tr.putdata([255 if a == 0 else 0 for a in A])
    seeds = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for s in seeds:
        if tr.getpixel(s) == 255:
            ImageDraw.floodfill(tr, s, 128)
    out = tr.point(lambda v: 255 if v == 128 or (v == 255 and not outside_only) else 0)
    return list(out.filter(ImageFilter.MaxFilter(3)).getdata())


def clean(im, white, peel=True, hole_max=600):
    w, h = im.size
    px = list(im.getdata())
    A = [p[3] for p in px]
    st = {"low": 0, "peel": 0, "white": 0, "speck": 0}
    for i, a in enumerate(A):
        if 0 < a < ALPHA_MIN:
            A[i] = 0
            st["low"] += 1
    hot = [is_hot(p[0], p[1], p[2]) for p in px] if peel else [False] * (w * h)
    for _ in range(PEEL):
        near = near_clear(w, h, A)
        n = 0
        for i in range(w * h):
            if A[i] and hot[i] and near[i]:
                A[i] = 0
                n += 1
        st["peel"] += n
        if not n:
            break
    if white:
        # 먼저 갇힌 작은 흰 구멍을 메우고(그림의 흰 무늬), 남은 투명(바깥 + 큰 구멍) 옆 흰 테두리를 지움
        st["hole"] = fill_holes(w, h, px, A, hole_max)
        wh = [is_white(p[0], p[1], p[2]) for p in px]
        for _ in range(WPEEL):
            near = near_clear(w, h, A, outside_only=False)
            n = 0
            for i in range(w * h):
                if A[i] and wh[i] and near[i]:
                    A[i] = 0
                    n += 1
            st["white"] += n
            if not n:
                break
    return w, h, px, A, st


HOLE_MAX = 600      # 이보다 큰 투명 구멍(고리 가운데·사다리 틈)은 원래 그림이므로 그대로
HOLE_LUM = 185      # 구멍 둘레 평균 밝기가 이 값 이상(흰 바탕을 지울 때 같이 지워진 흰 무늬)일 때만 메움


def fill_holes(w, h, px, A, hole_max=600):
    """그림 속에 갇힌 작은 투명 구멍(바깥과 안 이어짐)을 둘레 픽셀 색을 옮겨 메움 — 새 색을 만들지 않고 이웃 픽셀을 복사"""
    tr = Image.new("L", (w, h))
    tr.putdata([255 if a == 0 else 0 for a in A])
    seeds = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for s in seeds:
        if tr.getpixel(s) == 255:
            ImageDraw.floodfill(tr, s, 128)
    inner = list(tr.getdata())
    seen = bytearray(w * h)
    filled = 0
    for i0 in range(w * h):
        if inner[i0] != 255 or seen[i0]:
            continue
        stack, hole = [i0], []
        seen[i0] = 1
        while stack:
            j = stack.pop()
            hole.append(j)
            y, x = divmod(j, w)
            for k in ((j - 1) if x > 0 else -1, (j + 1) if x < w - 1 else -1, j - w, j + w):
                if 0 <= k < w * h and inner[k] == 255 and not seen[k]:
                    seen[k] = 1
                    stack.append(k)
        if len(hole) > hole_max:
            continue
        hs = set(hole)
        ring = set()
        for j in hole:
            y, x = divmod(j, w)
            for k in ((j - 1) if x > 0 else -1, (j + 1) if x < w - 1 else -1, j - w, j + w):
                if 0 <= k < w * h and k not in hs and A[k]:
                    ring.add(k)
        if not ring:
            continue
        lum = sum(0.3 * px[k][0] + 0.59 * px[k][1] + 0.11 * px[k][2] for k in ring) / len(ring)
        if lum < HOLE_LUM:
            continue
        todo = list(hole)
        while todo:
            nxt = []
            for j in todo:
                y, x = divmod(j, w)
                src = [k for k in ((j - 1) if x > 0 else -1, (j + 1) if x < w - 1 else -1, j - w, j + w) if 0 <= k < w * h and A[k]]
                if src:
                    px[j] = px[src[0]][:3] + (255,)
                    A[j] = 255
                    filled += 1
                else:
                    nxt.append(j)
            if len(nxt) == len(todo):
                break
            todo = nxt
    return filled


def components(w, h, A, x0, y0, x1, y1):
    seen = bytearray(w * h)
    comps = []
    for y in range(y0, y1):
        base = y * w
        for x in range(x0, x1):
            i = base + x
            if not A[i] or seen[i]:
                continue
            stack, members = [i], []
            seen[i] = 1
            while stack:
                j = stack.pop()
                members.append(j)
                jy, jx = divmod(j, w)
                for dy in (-1, 0, 1):
                    ny = jy + dy
                    if ny < y0 or ny >= y1:
                        continue
                    for dx in (-1, 0, 1):
                        nx = jx + dx
                        if nx < x0 or nx >= x1:
                            continue
                        k = ny * w + nx
                        if A[k] and not seen[k]:
                            seen[k] = 1
                            stack.append(k)
            comps.append((len(members), members))
    return comps


def cell_boxes(cfg, w, h):
    boxes = []
    if "ys" in cfg:
        ys = cfg["ys"]
        rows = len(ys) - 1
    else:
        rows = cfg["rows"]
        ys = [int(round(r * h / rows)) for r in range(rows + 1)]
    for r in range(rows):
        if "xs_rows" in cfg:
            xs = cfg["xs_rows"][r]
        else:
            cols = cfg["cols"]
            xs = [int(round(c * w / cols)) for c in range(cols + 1)]
        for c in range(len(xs) - 1):
            boxes.append((r, c, (xs[c], ys[r], xs[c + 1], ys[r + 1])))
    return boxes


def main():
    log = ["10차 자르기 %s" % datetime.datetime.now().strftime("%Y-%m-%d %H:%M")]
    total = 0
    for fname, cfg in SHEETS:
        p = os.path.join(INBOX, fname)
        mode = cfg["mode"]
        src = Image.open(p)
        if mode == "copy":
            name = cfg["names"][0][0]
            src.convert("RGB").save(os.path.join(OUT, name + ".png"))
            log.append("%s → %s (통째 복사 %dx%d)" % (fname, name, src.width, src.height))
            total += 1
            continue
        if mode in ("split", "rows", "grid_copy"):
            im = src.convert("RGB")
            w, h = im.size
            n = 0
            if mode == "split":
                k = cfg["n"]
                for i, name in enumerate(cfg["names"][0]):
                    im.crop((int(round(i * w / k)), 0, int(round((i + 1) * w / k)), h)).save(os.path.join(OUT, name + ".png"))
                    n += 1
            elif mode == "rows":
                ys = cfg["ys"]
                for i, name in enumerate(cfg["names"][0]):
                    im.crop((0, ys[i], w, ys[i + 1])).save(os.path.join(OUT, name + ".png"))
                    n += 1
            else:
                for r, c, box in cell_boxes(cfg, w, h):
                    im.crop(box).save(os.path.join(OUT, cfg["names"][r][c] + ".png"))
                    n += 1
            log.append("%s → %d장 (나눠 복사)" % (fname, n))
            total += n
            continue
        im = src.convert("RGBA")
        w, h, px, A, st = clean(im, cfg.get("white", False), not fname[:2].isdigit(), cfg.get("hole_max", 600))
        cells = []
        for r, c, (x0, y0, x1, y1) in cell_boxes(cfg, w, h):
            comps = components(w, h, A, x0, y0, x1, y1)
            big = max([n for n, _ in comps] or [0])
            for n, mem in comps:
                # 요청 2·3(이름이 숫자로 시작)은 반투명 찌꺼기가 없는 깨끗한 시트 — 화난 표시·"!!"·반짝 점 같은 작은 부분을 지키려고 비율 기준을 거의 끔
                keep = 0.003 if fname[:2].isdigit() else cfg.get("keep", 0)
                if n < SPECK or n < big * keep:
                    for j in mem:
                        A[j] = 0
                    st["speck"] += n
            bx0, by0, bx1, by1 = x1, y1, x0, y0
            for y in range(y0, y1):
                row = A[y * w + x0:y * w + x1]
                if any(row):
                    by0 = min(by0, y)
                    by1 = max(by1, y + 1)
                    xs = [k for k, a in enumerate(row) if a]
                    bx0 = min(bx0, x0 + xs[0])
                    bx1 = max(bx1, x0 + xs[-1] + 1)
            cells.append((r, c, (x0, y0, x1, y1), (bx0, by0, bx1, by1)))
        out = Image.new("RGBA", (w, h))
        out.putdata([(q[0], q[1], q[2], a) if a else (0, 0, 0, 0) for q, a in zip(px, A)])
        if mode == "uniform":
            ux0 = min(b[0] - box[0] for _, _, box, b in cells)
            uy0 = min(b[1] - box[1] for _, _, box, b in cells)
            ux1 = max(b[2] - box[0] for _, _, box, b in cells)
            uy1 = max(b[3] - box[1] for _, _, box, b in cells)
        if mode == "base":
            mw = max(b[2] - b[0] for _, _, _, b in cells) + 2 * PAD
            mh = max(b[3] - b[1] for _, _, _, b in cells) + 2 * PAD
        n_saved = 0
        for r, c, box, b in cells:
            name = cfg["names"][r][c]
            if mode == "uniform":
                piece = out.crop((box[0] + ux0 - PAD, box[1] + uy0 - PAD, box[0] + ux1 + PAD, box[1] + uy1 + PAD))
            elif mode == "base":
                part = out.crop(b)
                piece = Image.new("RGBA", (mw, mh))
                piece.paste(part, ((mw - part.width) // 2, mh - PAD - part.height))
            else:
                piece = out.crop((max(0, b[0] - PAD), max(0, b[1] - PAD), min(w, b[2] + PAD), min(h, b[3] + PAD)))
            piece.save(os.path.join(OUT, name + ".png"))
            n_saved += 1
            log.append("  %s %dx%d" % (name, piece.width, piece.height))
        total += n_saved
        before = sum(1 for q in px if q[3])
        after = sum(1 for a in A if a)
        line = "%s: %d조각, 보이는 픽셀 %d → %d (낮은 알파 %d, 빨강·노랑 가장자리 %d, 흰 가장자리 %d, 작은 점 %d 지움, 갇힌 흰 구멍 %d 메움)" % (
            fname, n_saved, before, after, st["low"], st["peel"], st["white"], st["speck"], st.get("hole", 0))
        print(line)
        log.insert(len(log) - n_saved, line)
    log.append("합계 %d장" % total)
    io.open(LOG, "w", encoding="utf-8").write("\n".join(log) + "\n")
    print("합계", total)


if __name__ == "__main__":
    main()
