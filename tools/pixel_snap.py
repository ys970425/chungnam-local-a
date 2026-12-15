"""10차 [2] 픽셀 맞춤 — GPT 그림의 '가짜 픽셀' 크기를 찾아 진짜 픽셀 크기로 줄임

쓰는 법:
  python tools\\pixel_snap.py detect            → 아래 JOBS 의 가짜 픽셀 크기만 재서 tools/_peek/pixel_snap.txt
  python tools\\pixel_snap.py make              → 재고 줄여서 assets/img/v10/px_<이름>.png + assets/img/v10/px_sizes.js

방법(모두 Pillow + 순수 파이썬):
 1) 가로로 이웃 픽셀 색이 크게 바뀌는 곳(가장자리)을 x 마다 셈 → E[x]. 세로도 같게 E[y].
 2) 주기 s(1.5~24, 0.01 간격)마다 가장자리 위치를 s 로 나눈 나머지(위상) 히스토그램을 만들고,
    폭 1.5px 창에 몰린 비율 ÷ 우연히 몰릴 비율 = '쏠림'. 가장 큰 쏠림의 92% 이상인 것 중 가장 작은 s = 가짜 픽셀 크기.
    (진짜 크기의 2배·3배도 쏠림이 비슷하게 나와서 가장 작은 것을 고름. 절반 크기는 쏠림이 절반이라 안 뽑힘)
 3) 위상·크기로 칸을 나누고, 칸 가운데 60% 안에서 가장 많이 나온 색을 그 칸 색으로 씀(새 색을 만들지 않음, 테두리 번짐 무시).
 4) 화면에서 '그림 1px = 화면 3~4px' 이 되게, 정한 화면 크기(1920 기준)보다 진짜 크기가 크면
    같은 방법(칸 안 최빈색)으로 더 줄임. 작으면 그대로 두고 화면에서 정수배로 키움.
"""
import os, sys, json
from collections import Counter
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")
OUT = os.path.join(IMG, "v10")
PEEK = os.path.join(ROOT, "tools", "_peek")

# (원본 폴더, 원본 이름, 새 이름, 1920 에서 보일 너비(화면 px), 화면 배율 k)
# 배율 k: 1920×1080 에서 그림 1px = 화면 k px. 너비/k 보다 진짜 크기가 크면 줄임
# 첫 화면은 한 배율 k 를 씀: k = round(지도 너비 / 390) → 1920 에서 3, 1280 에서 2, 휴대폰 1.
# 1920 목표 너비 0 = 줄이지 않음(진짜 크기 그대로 ×k)
JOBS = [
    ("v6", "mini_cheonan", "mini_cheonan", 216, 2),
    ("v6", "mini_asan", "mini_asan", 216, 2),
    ("v6", "mini_yesan", "mini_yesan", 216, 2),
    ("v6", "mini_hongseong", "mini_hongseong", 216, 2),
    ("v6", "flag_cheonan", "flag_cheonan", 60, 2),
    ("v6", "flag_asan", "flag_asan", 60, 2),
    ("v6", "flag_yesan", "flag_yesan", 60, 2),
    ("v6", "flag_hongseong", "flag_hongseong", 60, 2),
    ("v6", "sparkle_s", "sparkle_s", 30, 3),
    ("v6", "sparkle_m", "sparkle_m", 42, 3),
    ("v6", "cloud_1", "cloud_1", 210, 3),
    ("v6", "cloud_2", "cloud_2", 228, 3),
    ("v6", "ui_sound_on", "ui_sound_on", 72, 2),
    ("v6", "ui_sound_off", "ui_sound_off", 72, 2),
    ("v6", "tex_land", "tex_land", 0, 3),
    ("v6", "map_desk", "map_desk", 0, 4),
    ("v6", "ui_ribbon", "ui_ribbon", 0, 3),
    ("v10", "sea_deep", "sea_deep", 0, 3),
    ("v10", "sea_shallow", "sea_shallow", 0, 3),
    ("v10", "sea_foam", "sea_foam", 0, 3),
    ("v10", "sea_gull_1", "sea_gull_1", 96, 3),
    ("v10", "sea_gull_2", "sea_gull_2", 105, 3),
    ("v10", "sea_sailboat", "sea_sailboat", 96, 3),
    ("v10", "sea_fishboat", "sea_fishboat", 102, 3),
    ("v10", "sea_islet_pine", "sea_islet_pine", 108, 3),
    ("v10", "sea_islet_lamp", "sea_islet_lamp", 96, 3),
    ("v10", "sea_glitter", "sea_glitter", 105, 3),
    ("v10", "sea_fish", "sea_fish", 48, 3),
    ("v10", "hanji_cloud_s", "hanji_cloud_s", 0, 3),
    ("v10", "hanji_cloud_m", "hanji_cloud_m", 0, 3),
    ("v10", "hanji_cloud_l", "hanji_cloud_l", 0, 3),
    ("v10", "hanji_cloud_strip", "hanji_cloud_strip", 0, 3),
    ("v10", "hanji_cloud_peel", "hanji_cloud_peel", 0, 3),
    ("v10", "seal_red", "seal_red", 54, 2),
    ("v10", "fx_sparkle_gold", "fx_sparkle_gold", 66, 3),
    ("v10", "btn_wood_plain", "btn_wood_plain", 0, 3),
    ("v10", "btn_gold_plain", "btn_gold_plain", 0, 3),
]


def edges_1d(px, w, h, axis, has_a):
    """axis=0: x 방향 가장자리 개수 E[x](x=1..w-1). axis=1: y 방향"""
    n = w if axis == 0 else h
    E = [0] * n
    step = 2
    if axis == 0:
        for y in range(0, h, step):
            row = y * w
            prev = px[row]
            for x in range(1, w):
                c = px[row + x]
                if diff(prev, c, has_a):
                    E[x] += 1
                prev = c
    else:
        for x in range(0, w, step):
            prev = px[x]
            for y in range(1, h):
                c = px[y * w + x]
                if diff(prev, c, has_a):
                    E[y] += 1
                prev = c
    return E


def diff(a, b, has_a):
    if has_a:
        if (a[3] < 128) != (b[3] < 128):
            return True
        if a[3] < 128:
            return False
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) > 54


def autocorr(E, maxlag=56):
    m = sum(E) / float(len(E))
    Z = [e - m for e in E]
    z0 = sum(z * z for z in Z) or 1.0
    return [1.0] + [sum(Z[i] * Z[i + L] for i in range(len(Z) - L)) / z0 for L in range(1, maxlag + 1)]


def ac_at(A, t):
    i = int(t)
    if i + 1 >= len(A):
        return A[-1]
    f = t - i
    return A[i] * (1 - f) + A[i + 1] * f


def joint_period(Ex, Ey):
    """가로·세로 자기상관을 합쳐 '정사각 픽셀' 주기를 찾음. 점수 = p, 2p, 3p 의 자기상관 평균 − p/2 의 자기상관"""
    Ax, Ay = autocorr(Ex), autocorr(Ey)
    wx, wy = float(sum(Ex)) or 1.0, float(sum(Ey)) or 1.0
    res = []
    p = 2.5
    while p <= 18.0001:
        sc = 0.0
        for A, wgt in ((Ax, wx), (Ay, wy)):
            ks = [k for k in (1, 2, 3) if k * p <= 54]
            v = sum(ac_at(A, k * p) for k in ks) / len(ks) - 0.5 * ac_at(A, p / 2.0)
            sc += v * wgt
        res.append((p, sc / (wx + wy)))
        p += 0.05
    top = max(r[1] for r in res)
    # 2배·3배 주기도 점수가 비슷 → 가장 높은 것의 85% 이상인 가장 작은 주기(그 근처 꼭대기)
    for i, (p, sc) in enumerate(res):
        if sc >= 0.85 * top:
            j = i
            while j + 1 < len(res) and res[j + 1][1] >= res[j][1]:
                j += 1
            return res[j][0], res[j][1]
    return max(res, key=lambda r: r[1])


def phase_of(E, s):
    pts = [(x, e) for x, e in enumerate(E) if e > 0]
    B = 96
    hist = [0.0] * B
    for x, e in pts:
        hist[int(((x % s) / s) * B) % B] += e
    wb = max(1, int(round(1.5 / s * B)))
    best, bi = -1, 0
    for i in range(B):
        v = sum(hist[(i + t) % B] for t in range(wb))
        if v > best:
            best, bi = v, i
    tot = float(sum(hist)) or 1.0
    return (((bi + wb / 2.0) / B) * s) % s, (best / tot) / (wb / float(B))


def find_period(E):
    pts = [(x, e) for x, e in enumerate(E) if e > 0]
    tot = float(sum(e for _, e in pts)) or 1.0
    B = 96
    best = []
    s = 1.5
    while s <= 24.0001:
        hist = [0.0] * B
        for x, e in pts:
            f = (x % s) / s
            hist[int(f * B) % B] += e
        wb = max(1, int(round(1.5 / s * B)))
        cur = sum(hist[:wb])
        mx, mi = cur, 0
        for i in range(1, B):
            cur += hist[(i + wb - 1) % B] - hist[i - 1]
            if cur > mx:
                mx, mi = cur, i
        enrich = (mx / tot) / (wb / float(B))
        phase = ((mi + wb / 2.0) / B) * s   # 칸 경계 위치
        best.append((s, enrich, phase % s))
        s += 0.01
    top = max(b[1] for b in best)
    for s, en, ph in best:
        if s >= 2.0 and en >= 0.92 * top:
            return s, en, ph, top
    s, en, ph = max(best, key=lambda b: b[1])
    return s, en, ph, top


def grid_down(img, sx, phx, sy, phy):
    """칸마다 가운데 60% 안의 최빈색 → 진짜 픽셀 그림"""
    w, h = img.size
    px = list(img.getdata())
    # 칸 경계: phx + k*sx (첫 칸은 0 부터)
    def cuts(n, s, ph):
        c = [0]
        k = ph
        while k < 0.5:
            k += s
        while k < n - 0.5:
            c.append(int(round(k)))
            k += s
        c.append(n)
        # 너무 얇은(반 칸 미만) 첫·끝 칸은 이웃과 합침
        if len(c) > 2 and c[1] - c[0] < s * 0.5:
            c.pop(1)
        if len(c) > 2 and c[-1] - c[-2] < s * 0.5:
            c.pop(-2)
        return c
    cx, cy = cuts(w, sx, phx), cuts(h, sy, phy)
    out = Image.new("RGBA", (len(cx) - 1, len(cy) - 1))
    op = []
    for j in range(len(cy) - 1):
        y0, y1 = cy[j], cy[j + 1]
        my = max(0, int((y1 - y0) * 0.2))
        for i in range(len(cx) - 1):
            x0, x1 = cx[i], cx[i + 1]
            mx = max(0, int((x1 - x0) * 0.2))
            cnt = Counter()
            for y in range(y0 + my, max(y0 + my + 1, y1 - my)):
                r = y * w
                for x in range(x0 + mx, max(x0 + mx + 1, x1 - mx)):
                    c = px[r + x]
                    if c[3] < 128:
                        cnt[None] += 1
                    else:
                        cnt[(c[0] & 0xF8, c[1] & 0xF8, c[2] & 0xF8)] += 1
            key = cnt.most_common(1)[0][0]
            if key is None:
                op.append((0, 0, 0, 0))
            else:
                # 대표 색 = 그 묶음 안 실제 픽셀 하나(새 색 안 만듦)
                found = None
                for y in range(y0 + my, max(y0 + my + 1, y1 - my)):
                    r = y * w
                    for x in range(x0 + mx, max(x0 + mx + 1, x1 - mx)):
                        c = px[r + x]
                        if c[3] >= 128 and (c[0] & 0xF8, c[1] & 0xF8, c[2] & 0xF8) == key:
                            found = (c[0], c[1], c[2], 255)
                            break
                    if found:
                        break
                op.append(found)
    out.putdata(op)
    return out


def palette_mode(img, tw, th, ncol=40):
    """더 줄일 때: 원래 그림을 ncol 색으로 묶은 뒤, 칸마다 가장 많은 색(어두운 테두리 색은 1.6배 가중 → 윤곽 보존)"""
    w, h = img.size
    a = img.split()[3]
    rgb = img.convert("RGB")
    q = rgb.quantize(colors=ncol, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = q.getpalette()[:ncol * 3]
    cols = [tuple(pal[i * 3:i * 3 + 3]) for i in range(ncol)]
    lum = [0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] for c in cols]
    qi = list(q.getdata())
    ai = list(a.getdata())
    out = []
    for j in range(th):
        y0, y1 = int(j * h / th), max(int(j * h / th) + 1, int((j + 1) * h / th))
        for i in range(tw):
            x0, x1 = int(i * w / tw), max(int(i * w / tw) + 1, int((i + 1) * w / tw))
            cnt = {}
            op = tot = 0
            for y in range(y0, y1):
                r = y * w
                for x in range(x0, x1):
                    tot += 1
                    if ai[r + x] < 128:
                        continue
                    op += 1
                    k = qi[r + x]
                    cnt[k] = cnt.get(k, 0) + (1.6 if lum[k] < 70 else 1.0)
            if op * 2 >= tot and cnt:
                k = max(cnt, key=cnt.get)
                out.append(cols[k] + (255,))
            else:
                out.append((0, 0, 0, 0))
    im = Image.new("RGBA", (tw, th))
    im.putdata(out)
    return im


def box_palette(img, tw, th, ncol=48):
    """더 줄일 때: 칸 평균(모양 보존) → 원래 그림의 팔레트(ncol 색) 중 가장 가까운 색으로 맞춤(새 색 없음)
    투명: 칸 안 불투명 비율 50% 이상이면 불투명"""
    w, h = img.size
    a = img.split()[3]
    rgb = Image.new("RGB", img.size, (0, 0, 0))
    rgb.paste(img.convert("RGB"), mask=a)
    # 미리 곱한 색 평균 ÷ 알파 평균 = 투명 바탕에 물들지 않은 평균색
    sm = rgb.resize((tw, th), Image.BOX)
    am = a.resize((tw, th), Image.BOX)
    sp, ap = list(sm.getdata()), list(am.getdata())
    fix = []
    for (r, g, b), al in zip(sp, ap):
        if al < 1:
            fix.append((0, 0, 0))
        else:
            f = 255.0 / al
            fix.append((min(255, int(r * f)), min(255, int(g * f)), min(255, int(b * f))))
    avg = Image.new("RGB", (tw, th))
    avg.putdata(fix)
    # 팔레트 = 원래(진짜 픽셀) 그림의 불투명 색들에서 뽑은 ncol 색
    opaque = [p[:3] for p in img.getdata() if p[3] >= 128]
    pim = Image.new("RGB", (len(opaque), 1))
    pim.putdata(opaque)
    pal = pim.quantize(colors=ncol, method=Image.MEDIANCUT)
    q = avg.quantize(palette=pal, dither=Image.NONE).convert("RGB")
    out = Image.new("RGBA", (tw, th))
    out.putdata([(c[0], c[1], c[2], 255 if al >= 128 else 0) for c, al in zip(q.getdata(), ap)])
    return out


def _mode_blocks(img, tw, th):
    """진짜 픽셀 그림을 tw×th 로 더 줄임 — 칸 안 최빈색(새 색 없음)"""
    w, h = img.size
    px = list(img.getdata())
    out = Image.new("RGBA", (tw, th))
    op = []
    for j in range(th):
        y0, y1 = int(j * h / th), max(int(j * h / th) + 1, int((j + 1) * h / th))
        for i in range(tw):
            x0, x1 = int(i * w / tw), max(int(i * w / tw) + 1, int((i + 1) * w / tw))
            cnt = Counter()
            first = {}
            for y in range(y0, y1):
                for x in range(x0, x1):
                    c = px[y * w + x]
                    k = None if c[3] < 128 else c[:3]
                    cnt[k] += 1
                    if k not in first:
                        first[k] = c
            # 투명이 절반을 넘지 않으면 색을 씀(가는 선이 사라지지 않게)
            opaque = sum(v for k, v in cnt.items() if k is not None)
            if opaque * 2 >= sum(cnt.values()) * 0.8 and opaque:
                k = max((kk for kk in cnt if kk is not None), key=lambda kk: cnt[kk])
                op.append(k + (255,))
            else:
                op.append((0, 0, 0, 0))
    out.putdata(op)
    return out


def curve(name):
    """확인용: 주기별 쏠림 + 가장자리 자기상관 → tools/_peek/pixel_curve_<이름>.txt"""
    for d, src, nm, disp, k in JOBS:
        if nm != name:
            continue
        im = Image.open(os.path.join(IMG, d, src + ".png")).convert("RGBA")
        w, h = im.size
        has_a = im.getextrema()[3][0] < 255
        px = list(im.getdata())
        out = []
        for axis, n in ((0, w), (1, h)):
            E = edges_1d(px, w, h, axis, has_a)
            m = sum(E) / float(len(E))
            Z = [e - m for e in E]
            z0 = sum(z * z for z in Z) or 1
            out.append("축 %d 자기상관(지연: 값)" % axis)
            out.append(" ".join("%d:%.2f" % (L, sum(Z[i] * Z[i + L] for i in range(len(Z) - L)) / z0) for L in range(1, 33)))
            # 가장자리 사이 간격 히스토그램(행마다 이웃 가장자리 사이 거리)
        open(os.path.join(PEEK, "pixel_curve_" + name + ".txt"), "w", encoding="utf-8").write("\n".join(out))
        print("\n".join(out))


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "detect"
    if mode == "curve":
        for nm in sys.argv[2].split(","):
            curve(nm)
        return
    only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
    os.makedirs(PEEK, exist_ok=True)
    lines = ["이름 | 원본 | 가짜px 가로 | 가짜px 세로 | 쏠림 | 진짜 크기 | 1920 목표 너비 | 배율 | 최종 그림 크기 | 1920 화면 크기"]
    sizes = {}
    for d, src, name, disp, k in JOBS:
        if only and name not in only:
            continue
        p = os.path.join(IMG, d, src + ".png")
        if not os.path.exists(p):
            lines.append("%s | 없음" % name)
            continue
        im = Image.open(p).convert("RGBA")
        w, h = im.size
        has_a = im.getextrema()[3][0] < 255
        px = list(im.getdata())
        Ex = edges_1d(px, w, h, 0, has_a)
        Ey = edges_1d(px, w, h, 1, has_a)
        s, score = joint_period(Ex, Ey)
        sx = sy = s
        phx, ex = phase_of(Ex, s)
        phy, ey = phase_of(Ey, s)
        line = "%s | %dx%d | %.2f | %.2f | 점수 %.2f 쏠림 %.1f/%.1f" % (name, w, h, sx, sy, score, ex, ey)
        if mode == "make":
            nat = grid_down(im, sx, phx, sy, phy)
            nw, nh = nat.size
            tw = max(1, int(round(disp / float(k)))) if disp else nw
            if nw > tw:
                th = max(1, int(round(nh * tw / float(nw))))
                fin = palette_mode(nat, tw, th)
            else:
                fin = nat
            fw, fh = fin.size
            fin.save(os.path.join(OUT, "px_" + name + ".png"))
            sizes[name] = [fw, fh, k]
            line += " | %dx%d | %d | %d | %dx%d | %dx%d" % (nw, nh, disp, k, fw, fh, fw * k, fh * k)
        lines.append(line)
        print(line)
    open(os.path.join(PEEK, "pixel_snap.txt"), "w", encoding="utf-8").write("\n".join(lines))
    if mode == "make" and not only:
        js = "/* 10차 [2] tools/pixel_snap.py 가 만듦 — px_<이름>.png 의 [너비, 높이, 1920 배율] */\nwindow.PX_SIZES = " + json.dumps(sizes, ensure_ascii=False) + ";\n"
        open(os.path.join(OUT, "px_sizes.js"), "w", encoding="utf-8").write(js)


if __name__ == "__main__":
    main()
