# -*- coding: utf-8 -*-
"""13차: inbox 새 GPT 그림을 정리해 assets/img/v13/ 에 저장 — python tools/v13_cut.py [열쇠 ...]
원본은 건드리지 않음. 새로 그리거나 칠하지 않음: 자르기 · 투명 처리 · 픽셀 정리 · 크기 조절(정수배)만.
코덱스 실험실 게임은 v13_<이름> 그림을 '가로로 N칸 같은 크기' 시트로 불러 씀(js/lab/*.js 의 sheets).
그래서 GPT 시트의 칸을 게임이 쓰는 순서대로 골라 같은 크기 칸에 가운데·같은 바닥선으로 놓아 가로 한 줄로 붙임.
 1) 한 색 배경(연두)을 바깥에서 이어진 것만 투명으로(tools/v12_cut.py unkey "out")
 2) 덩어리마다 한가운데가 있는 칸에 나눔 → 칸마다 픽셀 맞추기(pixel_snap 방법) → 배경색 테 지우기
 3) 진짜 픽셀을 정수배로 키워 저장(번짐 없음). 작은 그림을 흐리게 키우지 않음
배경 그림(불투명 한 장)은 픽셀 맞추기만 하고 정수배로 저장."""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE); sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import v12_cut as C
IN = os.path.join(ROOT, "assets", "assets", "inbox"); OUT = os.path.join(ROOT, "assets", "img", "v13"); os.makedirs(OUT, exist_ok=True)

# 시트: 열쇠 → (파일 이름 일부, 줄, 칸)
SRC = {
    "salt": ("소금밭 여섯 칸 모듈 타일-1", 2, 3),
    "lens": ("고풍스러운 청동 확대경 UI 링-2", 1, 1, "all"),   # all = 둘러싸인 안쪽 배경색도 지움(확대경 유리·울타리 안)
    "crystal": ("크기별 바다 소금 결정 3종-3", 1, 3),
    "items": ("해변 보물 픽셀 도감-7", 4, 5),
    "animals": ("물사슴·멧돼지·두더지 픽셀 포즈 도감-9", 3, 3),
    "towers": ("농장 방어 시설 3단계 업그레이드-13", 3, 3, "all", 0.02),
    "guard": ("토끼 수문장의 신호 깃발 6포즈-14", 2, 3),
    "nut": ("밤 굽기와 토끼 손님 스프라이트-17", 3, 4),
    "onsen": ("돌 온천과 구름 플랫폼 5종-19", 1, 5),
    "boat": ("토끼 뱃사공 나룻배 스프라이트 시트-20", 2, 4),
    "power": ("토끼 탐험가의 보호막과 도약 아이템-21", 2, 2),
}
# 만들 그림: 이름 → (시트 열쇠, [칸 번호(왼→오, 위→아래)], 맞춤) 맞춤 bottom=같은 바닥선 / center=가운데
STRIPS = {
    # 태안 · 소금 굴리기(tilt): salt_tiles = 흙·벽·물·갯벌·통
    "salt_tiles": ("salt", [0, 1, 2, 4, 5], "center"),
    "salt_crystal": ("crystal", [1], "bottom"),
    # 태안 · 꽃지 숨은 물건(hidden): 물건 10가지, 확대경
    "hidden_items": ("items", [0, 1, 3, 5, 8, 10, 11, 13, 18, 19], "center"),
    "hidden_lens": ("lens", [0], "center"),
    # 금산 · 인삼밭 지킴이(towerdef): 고라니·멧돼지·두더지 / 허수아비·울타리·물뿌리개(1단계)
    "td_animals": ("animals", [0, 3, 6], "bottom"),
    "td_towers": ("towers", [0, 3, 6], "bottom"),
    # 공주 · 수문장 깃발(gateflag): 칸 = 청기 + 백기×2 → 둘 다 내림 · 청기만 · 백기만 · 둘 다 올림
    # "gate_guard": ("guard", [0, 1, 2, 3], "bottom"),   # 쓰지 않음(12-25 사용자 지시): 토끼가 기존 화풍과 다름(검은 모자·큰 얼굴·쨍한 원색 깃발) → 다시 뽑기
    # 공주 · 군밤 장인(roast): 밤 = 칼집·앞면 굽는 중·노릇·뒷면 굽는 중·완성·탐 / 화로 = 식음·불·식음 / 손님 / 봉지 = 빈·찬·찬
    "chestnut_nut": ("nut", [1, 1, 2, 2, 3, 4], "bottom"),
    "chestnut_stove": ("nut", [5, 6, 5], "bottom"),
    # "chestnut_guest": ("nut", [9, 10, 9, 10], "bottom"),   # 쓰지 않음: 손님 토끼가 기존 화풍과 다름(하얗고 머리가 큰 통통한 모습) → 다시 뽑기
    "chestnut_bag": ("nut", [7, 8, 8], "bottom"),
    # 공주 · 나룻배 사공(ferry): 배 = 멈춤·왼 노·오른 노 / 나뭇가지 / 물살
    "ferry_boat": ("boat", [0, 1, 2], "bottom"),
    "ferry_branch": ("boat", [4, 4], "center"),
    "ferry_wake": ("boat", [6, 6], "bottom"),
    # 아산 · 온천 점프(jump.js): 온천 발판, 보호막, 날개 용수철
    "asan_onsen": ("onsen", [1], "bottom"),
    "asan_shield": ("power", [0], "center"),
    "asan_wing": ("power", [3], "bottom"),
}
# 배경(불투명 한 장): 이름 → (파일 이름 일부, 자르기 함수 이름 또는 None)
BGS = {
    "hidden_scene1": ("꽃지 해변의 숨은그림찾기-5", None),
    "hidden_scene2": ("꽃지 해변의 노을 보물찾기-6", None),
    "hidden_scene3": ("꽃지 해변 밤의 숨은 보물찾기-4", None),
    "td_map": ("금산 인삼밭의 굽이진 길-12", None),
    "gate_bg": ("공산성 돌문과 따뜻한 뜰-15", None),
    "chestnut_bg": ("눈 내린 공주 군밤 장터-18", None),
    "ferry_bg": ("고마나루 금강의 세 나루터-22", None),
    "salt_themes": ("햇살과 바람, 노을의 소금밭-8", "rows3"),
}


def open_src(part):
    fs = [f for f in os.listdir(IN) if part in f and f.endswith(".png")]
    if not fs: return None
    return Image.open(os.path.join(IN, fs[0])).convert("RGBA")


_cells = {}
def cells(key):
    """시트를 칸별 진짜 픽셀 그림으로: {칸 번호: (그림, 가짜픽셀 크기)}"""
    if key in _cells: return _cells[key]
    part, rows, cols = SRC[key][:3]; how = SRC[key][3] if len(SRC[key]) > 3 else "out"; im = open_src(part)
    if im is None: print(key, "원본 없음:", part); _cells[key] = {}; return {}
    im, BG = C.unkey(im, "out")
    if how == "all":   # 둘러싸인 안쪽: 배경색과 가까운 색(차이 30 미만)이 넓게(1500px 이상) 이어진 덩어리만 지움 — 작은 밝은 부분은 남김
        p = im.load(); w, h = im.size; seen = bytearray(w * h)
        near = lambda q: q[3] and max(abs(q[0] - BG[0]), abs(q[1] - BG[1]), abs(q[2] - BG[2])) < 30
        for y0 in range(h):
            for x0 in range(w):
                if seen[y0 * w + x0] or not near(p[x0, y0]): continue
                st = [(x0, y0)]; reg = []; seen[y0 * w + x0] = 1
                while st:
                    x, y = st.pop(); reg.append((x, y))
                    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                        if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and near(p[nx, ny]): seen[ny * w + nx] = 1; st.append((nx, ny))
                if len(reg) >= 1500:
                    for q in reg: p[q] = (0, 0, 0, 0)
    least = SRC[key][4] if len(SRC[key]) > 4 else 0.002   # 칸에서 가장 큰 덩어리의 이 비율보다 작은 부스러기는 버림
    w, h = im.size; A = C.alpha(im); tw, th = w / cols, h / rows; cell = {}
    for c in C.comps(A, w, h):
        if c[0] < 60: continue
        i = min(rows - 1, int(c[6] / th)) * cols + min(cols - 1, int(c[5] / tw)); cell.setdefault(i, []).append(c)
    out = {}; pieces = {}
    for i, CC in cell.items():
        big = max(c[0] for c in CC); CC = [c for c in CC if c[0] >= big * least]
        x0, y0, x1, y1 = min(c[1] for c in CC), min(c[2] for c in CC), max(c[3] for c in CC), max(c[4] for c in CC)
        q = Image.new("RGBA", (x1 - x0, y1 - y0)); m = Image.new("L", q.size); mp = m.load()
        for c in CC:
            for y, a, b in c[7]:
                for x in range(a, b): mp[x - x0, y - y0] = 255
        q.paste(im.crop((x0, y0, x1, y1)), (0, 0), m); q.putalpha(m); pieces[i] = q
    # 한 시트는 한 화가가 같은 픽셀 크기로 그린 것 → 칸마다 잰 값의 중앙값 하나로 모두 맞춤(칸끼리 크기가 어긋나지 않게)
    pers = sorted(measure(q) for q in pieces.values()); per = pers[len(pers) // 2]
    for i, q in pieces.items():
        g = C.trim(C.rim(C.spill(snap_at(q, per), BG, 2)))
        out[i] = (g, per); print("  %s 칸 %2d 원본 %4dx%-4d 가짜픽셀 %.2f → 진짜 %dx%d" % (key, i, q.width, q.height, per, g.width, g.height))
    print("  %s 칸별로 잰 가짜픽셀 %s → %.2f" % (key, " ".join("%.2f" % p for p in pers), per))
    _cells[key] = out; return out


def edges(im):
    w, h = im.size; px = list(im.get_flattened_data()); return C.PS.edges_1d(px, w, h, 0, True), C.PS.edges_1d(px, w, h, 1, True)


def measure(im):
    Ex, Ey = edges(im); return C.PS.joint_period(Ex, Ey)[0]


def snap_at(im, s):
    Ex, Ey = edges(im); return C.PS.grid_down(im, s, C.PS.phase_of(Ex, s)[0], s, C.PS.phase_of(Ey, s)[0])


def strip(name):
    key, idx, align = STRIPS[name]; cs = cells(key)
    miss = [i for i in idx if i not in cs]
    if miss: print(name, "칸 없음", miss); return
    pers = sorted(cs[i][1] for i in set(idx)); per = pers[len(pers) // 2]
    W = max(cs[i][0].width for i in idx); H = max(cs[i][0].height for i in idx)
    S = Image.new("RGBA", (W * len(idx), H))
    for n, i in enumerate(idx):
        g = cs[i][0]; x = n * W + (W - g.width) // 2; y = H - g.height if align == "bottom" else (H - g.height) // 2
        S.paste(g, (x, y))
    k = max(2, round(per)); S = S.resize((S.width * k, S.height * k), Image.NEAREST)
    S.save(os.path.join(OUT, name + ".png"), optimize=True); print("%-16s %d칸 한 칸 %dx%d ×%d → %dx%d" % (name, len(idx), W, H, k, S.width, S.height))


def rows3(im):
    """세 줄로 쌓인 파노라마 → 줄마다 가운데를 900:660 비율로 잘라 가로로 나란히"""
    w, h = im.size; parts = []
    for r in range(3):
        y0, y1 = round(h * r / 3) + 4, round(h * (r + 1) / 3) - 4; ph = y1 - y0; pw = round(ph * 900 / 660); x0 = (w - pw) // 2
        parts.append(im.crop((x0, y0, x0 + pw, y1)))
    return parts


def bg(name):
    part, how = BGS[name]; im = open_src(part)
    if im is None: print(name, "원본 없음:", part); return
    parts = rows3(im) if how == "rows3" else [im]; done = []
    per = measure(parts[0].convert("RGBA"))
    for p in parts:
        p = p.convert("RGBA")
        # 2.5(재는 범위의 맨 끝)는 재기 실패 → 원본 픽셀 그대로(키우지도 줄이지도 않음)
        done.append((snap_at(p, per), per) if per >= 3 else (p, 1))
    per = done[0][1]; W = max(d[0].width for d in done); H = max(d[0].height for d in done)
    S = Image.new("RGBA", (W * len(done), H))
    for n, (g, _) in enumerate(done): S.paste(g.resize((W, H), Image.NEAREST) if g.size != (W, H) else g, (n * W, 0))
    k = max(1, round(per)); S = S.resize((S.width * k, S.height * k), Image.NEAREST)
    S.convert("RGB").save(os.path.join(OUT, name + ".png"), optimize=True); print("%-16s 배경 가짜픽셀 %.2f 진짜 %dx%d ×%d → %dx%d" % (name, per, W, H, k, S.width, S.height))


if __name__ == "__main__":
    want = sys.argv[1:]
    for n in STRIPS:
        if not want or n in want: strip(n)
    for n in BGS:
        if not want or n in want: bg(n)
