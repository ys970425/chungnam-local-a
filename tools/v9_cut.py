# -*- coding: utf-8 -*-
"""
9차 [0]: inbox 새 GPT 그림(파일 이름에 "2026년 12월 13일", 끝 번호 -2 ~ -8)을 잘라 assets/img/v9/ 에 저장
- 원본(inbox)은 건드리지 않음. 새로 그리거나 색을 칠하지 않음 — 픽셀을 지우기(투명하게)만 함.
- 가장자리 정리(Pillow 만 씀):
  1) 알파가 낮은 픽셀(ALPHA_MIN 미만)은 지움
  2) 빨강·노랑 기운이 센 가장자리 픽셀(투명 칸과 맞닿은)을 지움 — PEEL 번 되풀이(찌꺼기가 몇 겹이라)
  3) 남은 작은 점(조각 넓이 SPECK 미만, 또는 그 칸의 가장 큰 조각의 KEEP 배 미만)은 지움
- 칸 자르기: 시트를 가로 cols × 세로 rows 로 똑같이 나눔.
  uniform=True(토끼 걷기·옆 동작): 모든 칸을 같은 크기·같은 자리로 잘라 프레임이 흔들리지 않게(칸 안 자리 그대로)
  그 밖: 칸마다 그림에 꼭 맞게 자름(+여백 PAD)
- 결과: assets/img/v9/<이름>.png, 통계 tools/_peek/v9_cut_log.txt
사용: python tools/v9_cut.py
"""
import glob
import io
import os

from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "assets", "assets", "inbox")
OUT = os.path.join(ROOT, "assets", "img", "v9")
LOG = os.path.join(ROOT, "tools", "_peek", "v9_cut_log.txt")
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.dirname(LOG), exist_ok=True)

ALPHA_MIN = 64
PEEL = 4
SPECK = 80
PAD = 2

SIDE = [
    ["hero_side_stand", "hero_side_walk_4", "hero_side_walk_1", "hero_side_walk_2"],
    ["hero_side_walk_3", "hero_side_ready", "hero_side_prep", "hero_side_rise"],
    ["hero_side_top", "hero_side_fall", "hero_side_land", "hero_side_cheer_1"],
    ["hero_side_cheer_2", "hero_side_hurt", "hero_side_run_1", "hero_side_run_2"],
]
SHEETS = {
    "2": dict(rows=4, cols=4, uniform=True, keep=0.02,
              names=[["hero_top_%s_%d" % (d, i) for i in range(1, 5)] for d in ("down", "up", "left", "right")]),
    "3": dict(rows=4, cols=4, uniform=True, keep=0.004, names=SIDE),
    "4": dict(rows=2, cols=4, uniform=False, keep=0.0,
              names=[["judge_perfect", "judge_great", "judge_good", "judge_miss"],
                     ["judge_combo", "judge_clear", "judge_ready", "judge_go"]]),
    "5": dict(rows=1, cols=1, uniform=False, keep=0.0, names=[["howto_panel"]]),
    "6": dict(rows=4, cols=4, uniform=False, keep=0.01,
              names=[["ctl_up", "ctl_down", "ctl_left", "ctl_right"],
                     ["ctl_space", "ctl_tap", "ctl_drag", "ctl_swipe"],
                     ["ctl_click", "hourglass", "heart", "star"],
                     ["icon_apple", "icon_brush", "icon_arrow", "icon_net"]]),
    "7": dict(rows=4, cols=4, uniform=False, keep=0.01,
              names=[["oeam_thatch_s", "oeam_thatch_l", "oeam_tile_house", "oeam_gate_wood"],
                     ["oeam_gate_tile", "oeam_jars", "oeam_well", "oeam_persimmon"],
                     ["oeam_ginkgo", "oeam_strawstack", "oeam_mill", "oeam_wall_corner"],
                     ["oeam_flowers", "oeam_woodshed", "oeam_coop", "oeam_pavilion"]]),
    "8": dict(rows=1, cols=1, uniform=False, keep=0.0, names=[["frame_game"]]),
}


def is_hot(r, g, b):
    red = r >= 150 and r - g >= 90 and r - b >= 90
    yel = r >= 170 and g >= 130 and b <= 110 and r - b >= 110
    return red or yel


def clean(im):
    """반환: 정리한 RGBA 그림, 통계"""
    w, h = im.size
    px = list(im.getdata())
    A = [p[3] for p in px]
    hot = [is_hot(p[0], p[1], p[2]) for p in px]
    st = {"low": 0, "peel": 0, "speck": 0}
    for i, a in enumerate(A):
        if 0 < a < ALPHA_MIN:
            A[i] = 0
            st["low"] += 1
    for _ in range(PEEL):
        tr = Image.new("L", (w, h))
        tr.putdata([255 if a == 0 else 0 for a in A])
        near = list(tr.filter(ImageFilter.MaxFilter(3)).getdata())
        n = 0
        for i in range(w * h):
            if A[i] and hot[i] and near[i]:
                A[i] = 0
                n += 1
        st["peel"] += n
        if not n:
            break
    return w, h, px, A, st


def components(w, h, A, x0, y0, x1, y1):
    """칸(x0..x1, y0..y1) 안의 이어진 조각(8방향) 목록: [(넓이, [인덱스...])]"""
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


def main():
    log = []
    files = sorted(glob.glob(os.path.join(INBOX, "*2026년 12월 13일*.png")))
    total = 0
    for p in files:
        num = p.rsplit("-", 1)[-1][:-4]
        if num not in SHEETS:
            continue
        cfg = SHEETS[num]
        im = Image.open(p).convert("RGBA")
        w, h, px, A, st = clean(im)
        rows, cols = cfg["rows"], cfg["cols"]
        cw, ch = w / cols, h / rows
        cells = []
        for r in range(rows):
            for c in range(cols):
                x0, y0, x1, y1 = int(round(c * cw)), int(round(r * ch)), int(round((c + 1) * cw)), int(round((r + 1) * ch))
                comps = components(w, h, A, x0, y0, x1, y1)
                big = max([n for n, _ in comps] or [0])
                for n, mem in comps:
                    if n < SPECK or n < big * cfg["keep"]:
                        for j in mem:
                            A[j] = 0
                        st["speck"] += n
                # 칸 안 그림 범위
                bx0, by0, bx1, by1 = x1, y1, x0, y0
                for y in range(y0, y1):
                    row = A[y * w + x0:y * w + x1]
                    if any(row):
                        by0 = min(by0, y); by1 = max(by1, y + 1)
                        xs = [k for k, a in enumerate(row) if a]
                        bx0 = min(bx0, x0 + xs[0]); bx1 = max(bx1, x0 + xs[-1] + 1)
                cells.append((r, c, (x0, y0, x1, y1), (bx0, by0, bx1, by1)))
        out = Image.new("RGBA", (w, h))
        out.putdata([(q[0], q[1], q[2], a) if a else (0, 0, 0, 0) for q, a in zip(px, A)])
        if cfg["uniform"]:
            # 칸 안 자리(칸 왼쪽 위 기준)의 합집합 → 모든 칸을 같은 틀로
            ux0 = min(b[0] - box[0] for _, _, box, b in cells)
            uy0 = min(b[1] - box[1] for _, _, box, b in cells)
            ux1 = max(b[2] - box[0] for _, _, box, b in cells)
            uy1 = max(b[3] - box[1] for _, _, box, b in cells)
        n_saved = 0
        for r, c, box, b in cells:
            name = cfg["names"][r][c]
            if cfg["uniform"]:
                crop = (box[0] + ux0 - PAD, box[1] + uy0 - PAD, box[0] + ux1 + PAD, box[1] + uy1 + PAD)
            else:
                crop = (max(0, b[0] - PAD), max(0, b[1] - PAD), min(w, b[2] + PAD), min(h, b[3] + PAD))
            piece = out.crop(crop)
            piece.save(os.path.join(OUT, name + ".png"))
            n_saved += 1
            log.append("  %s %dx%d" % (name, piece.width, piece.height))
        total += n_saved
        before = sum(1 for q in px if q[3])
        after = sum(1 for a in A if a)
        line = "-%s %s: %d조각, 보이는 픽셀 %d → %d (낮은 알파 %d, 빨강·노랑 가장자리 %d, 작은 점 %d 지움)" % (
            num, os.path.basename(p), n_saved, before, after, st["low"], st["peel"], st["speck"])
        print(line)
        log.insert(len(log) - n_saved, line)
    log.append("합계 %d조각" % total)
    io.open(LOG, "w", encoding="utf-8").write("\n".join(log) + "\n")
    print("합계", total)


if __name__ == "__main__":
    main()
