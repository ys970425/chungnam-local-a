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
IN = os.path.join(ROOT, "assets", "assets", "inbox"); OUT = os.environ.get("V13_OUT") or os.path.join(ROOT, "assets", "img", "v13"); os.makedirs(OUT, exist_ok=True)   # V13_OUT = 비교용으로 다른 폴더에 만들 때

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
    # 12-25 청양·논산계룡(docs/GPT주문_청양논산.md). 이미 투명 바탕 → alpha
    "cy_items": ("여섯 가지 픽셀 아트 식재료와 식물-21", 2, 3, "alpha"),   # 보정본(나중 파일). 처음 것(-8)은 안 씀
    "cy_snd": ("물결·노래새·나무다리·바람 잎사귀-3", 1, 4, "alpha"),
    "cy_scale": ("수평을 이룬 나무 저울대-5", 1, 1, "alpha"),
    "cy_mini": ("고추밭과 호수를 품은 떠다니는 섬-2", 1, 1, "alpha"),
    "ns_items": ("한국 먹거리 다섯 칸 픽셀 아트-12", 1, 5, "alpha"),
    "ns_marks": ("바위와 호숫가 산책로 전망대-17", 1, 3, "alpha"),
    "ns_mini": ("호수와 딸기 온실의 섬 미니어처-14", 1, 1, "alpha"),
    # 12-25 오후 이름 붙은 그림(크림 바탕 → out)
    "fbob": ("v13_fish_bobber", 1, 4),
    "frod": ("v13_fish_rod", 1, 5, "all"),   # 대와 줄 사이에 갇힌 크림 바탕도 지움
    "fspec": ("v13_fish_species", 2, 5),
    "ffx": ("v13_fish_fx", 1, 3),   # all 로 하면 물보라 흰 거품까지 지워짐 → out(물결 고리는 안쪽 크림이 남아 안 씀)
    "coin": ("네 시점의 황금 별코인-16", 1, 4),   # 부여 성벽 금화(앞·비스듬·옆·반대 비스듬)
    "bpl": ("v13_birds_player", 1, 4),
    "bfl": ("v13_birds_flock", 1, 4),
    # 12-25 밤 41장(크림 바탕 → out: 바깥에서 이어진 크림만 지움. 고니·토끼 털·그물·조개의 밝은 색은 윤곽선 안이라 남음)
    "hw": ("v13_harvest_weather", 2, 3),
    "hr": ("v13_harvest_rice", 2, 4),
    "ht": ("v13_harvest_tools", 2, 4),
    "wm": ("v13_watch_mother", 1, 3),
    "wc": ("v13_watch_chicks", 1, 2),
    "wv": ("v13_watch_cover", 2, 2),
    "wr": ("v13_watch_rabbit", 2, 3),
    "gr": ("v13_gf_rabbit", 4, 2),
    "gb": ("v13_gf_bomb", 1, 3),
    "ga": ("v13_gf_animals", 2, 3),
    "bo": ("v13_birds_obstacles", 1, 3),
    "mo": ("v13_mud_tgt_octopus", 1, 1, "alpha"),
    "my": ("v13_mud_tgt_oyster", 1, 1, "alpha"),
    "ma": ("v13_mud_arrow", 1, 2),
    "dl": ("v13_dive_life", 2, 3),
    "mc": ("v13_memory_cards", 4, 4),
}
# 칸마다 따로 저장(청양·논산 게임은 낱장 이름으로 부름): 시트 열쇠 → 이름들(칸 순서)
SPLIT = {
    "cy_items": "cy_pepper cy_gugija cy_chestnut cy_shiitake cy_tomato cy_maekmundong",
    "cy_snd": "cy_snd_water cy_snd_bird cy_snd_bridge cy_snd_wind",
    "cy_scale": "cy_scale",
    "cy_mini": "cy_mini",
    "ns_items": "ns_strawberry ns_jeotgal ns_sweetpotato ns_gotgam ns_jujube",
    "ns_marks": "ns_rock ns_start ns_tower",
    "ns_mini": "ns_mini",
}
PAD = {"cy_scale": 0.86 / 0.2}   # cy_scale.js 가 가로 0.86·세로 0.2 상자에 그림 → 늘리지 않고 위아래 투명 여백으로 이 비율에 가운데 맞춤
# 불투명 칸 그림(칸 전체를 씀): 이름 → (파일 이름 일부, 줄, 칸, 이름들, 안쪽 여백 비율, 정사각으로 가운데 자르기)
TILES = {
    "ns_path": ("잔디 위 네 가지 나무 길 타일-22", 1, 4, "ns_path_straight ns_path_curve ns_path_t ns_path_cross", 0, True),   # 보정본(나중 파일). 처음 것(-15)은 안 씀
    "ns_house": ("열린 딸기 온실과 닫힌 온실-13", 1, 2, "ns_house_open ns_house_closed", 0.006, True),
    # "cy_fact": ("토끼 탐험가의 천장호·칠갑산 모험-4", ...)  쓰지 않음: 토끼가 기준 모습과 다름(얼굴 큰 토끼) → 다시 뽑기
    "geumsan_ginseng": ("고려인삼 수확과 그늘막 재배-10", 1, 2, "geumsan_ginseng_root geumsan_ginseng", 0.012, True),   # 왼 = 인삼 뿌리, 오른 = 그늘막 인삼밭(사실 카드)
    "ns_fact": ("v13_ns_fact", 1, 2, "ns_fact_bridge ns_fact_deck", 0.008, True),   # 보정본(토끼 고침). -10 은 안 씀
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
    # 12-25 저녁 사용자 지시로 다시 씀(아침엔 화풍이 달라 뺐음). 6포즈 = 둘 다 내림·청기만·백기(그림은 빨강)만·둘 다 올림·갸우뚱(틀림)·환호(맞음)
    "gate_guard": ("guard", [0, 1, 2, 3, 4, 5], "keep"),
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
    # 당진 · 왜목마을 낚시왕(fishing): 찌 = 가만·까딱·쑥·잠김 / 낚싯대 5칸 중 곧음·조금·많이 휨 / 물고기 5 / 그림자 = 같은 순서 실루엣 5
    "fish_bobber": ("fbob", [0, 1, 2, 3], "keep"),
    "fish_rod": ("frod", [0, 2, 4], "keep"),
    "fish_species": ("fspec", [0, 1, 2, 3, 4], "center"),
    "fish_shadow": ("fspec", [5, 6, 7, 8, 9], "center"),
    "fish_fx": ("ffx", [0], "center"),   # 물보라만. 물결 고리(안쪽 크림이 바탕색과 같아 깨끗이 못 지움)·셋째 칸(글상자 틀)은 쓰지 않음
    # 서산 · 철새(birds): 가창오리 4 · 큰기러기 4 (날갯짓)
    "wj_coin": ("coin", [0, 1, 2, 3], "center"),
    # 공주 · 군밤 손님(12-25 저녁 사용자 지시로 다시 씀): 손님 두 포즈를 번갈아
    "chestnut_guest": ("nut", [9, 10, 9, 10], "bottom"),
    "birds_player": ("bpl", [0, 1, 2, 3], "keep"),
    "birds_flock": ("bfl", [0, 1, 2, 3], "keep"),
    # 12-25 밤 41장 — 칸 순서는 각 게임 코드 순서에 맞춤
    # 당진 주사위: 날씨 = 맑음·비·흐림·센바람·가뭄·장마(그림 순서 = 코드 순서)
    "harvest_weather": ("hw", [0, 1, 2, 3, 4, 5], "center"),
    # 논 8칸 = 벼 0~4단계(코드 rice 0~4) · 쓰러진 벼 · 마른 논 · 물 넘친 논
    "harvest_field": ("hr", [0, 1, 2, 3, 4, 5, 6, 7], "center"),
    # 대비 카드: 코드 = 물꼬 열기·물꼬 닫기·둑 쌓기·볏단 묶기·허수아비·거름 / 그림 = 열기·닫기·허수아비·볏단·둑·거름·게이지
    "harvest_cards": ("ht", [0, 1, 4, 3, 2, 5], "center"),
    # 12-26: 도구 그림 7번째 칸(물 높이 자)은 게임에서 안 써서 만들지 않음
    # 서천 철새 관찰: 어미(고니) = 고개 숙임·앞·뒤돌아봄 / 새끼 묶음 2 / 풀숲 4 / 토끼 = 걷기 3·서기·숨기·앞
    "watch_mother": ("wm", [0, 1, 2], "bottom"),
    "watch_chick": ("wc", [0, 1], "bottom"),
    "watch_cover": ("wv", [0, 1, 2, 3], "bottom"),
    "watch_rabbit": ("wr", [0, 1, 2, 3, 4, 5], "bottom"),
    # 서산 마늘밭: 토끼 칸 = 코드 방향 순서 left·right·up·down 각 2 / 그림 줄 = 아래·위·왼·오
    "gf_rabbit": ("gr", [4, 5, 6, 7, 2, 3, 0, 1], "bottom"),
    "gf_bomb": ("gb", [0, 1, 2], "bottom"),
    # 동물: 두더지 숨음·멧돼지 숨음·두더지 나옴·멧돼지 나옴·두더지 잡힘·멧돼지 잡힘 (코드 칸 = 종류 + 0/2/4)
    "gf_animals": ("ga", [0, 3, 1, 4, 2, 5], "bottom"),
    # 서산 철새: 돌풍 · 갈대 · 먹구름
    "birds_obstacles": ("bo", [0, 1, 2], "center"),
    # 보령
    "mud_tgt_octopus": ("mo", [0], "center"),
    "mud_tgt_oyster": ("my", [0], "center"),
    "mud_arrow": ("ma", [0, 1], "center"),
    # 잠수 생물: 키조개 · 해파리 2동작 · 물고기 떼 · 물방울
    "dive_life": ("dl", [0, 1, 2, 3, 4], "center"),
    # 기억 카드: 앞면 12 · 뒷면 · 갯벌 배경
    "memory_cards": ("mc", list(range(12)) + [12], "center"),
    # 12-26: 카드 시트 14번째 칸(작은 갯벌)은 화면 전체로 키우면 깨져 쓰지 않음 → 새 그림 '무창포 갯벌 게임 보드' 로 (tools/new10.py)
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
    # 12-25 청양·논산계룡. cy_entry 는 보정본(-20: 글상자 틀 없음, 토끼 모자 없음). 처음 것(-1)은 아래 글상자 틀이 박혀 안 씀
    "cy_entry": ("v13_cy_entry", None),   # 14:20 보정본(토끼를 기준 모습으로 고침). -1(글상자)·-20(얼굴 큰 토끼)은 안 씀
    "cy_bg_table": ("따스한 시장 나무 탁자-6", None),
    "cy_bg_lake": ("청양 천장호의 고요한 출렁다리-7", None),
    "cy_bg_market": ("청양 시골 장터의 고추와 구기자-9", None),
    "ns_entry": ("v13_ns_entry", None),   # 보정본(토끼 고침). -11 은 안 씀
    "ns_bg_lake": ("탑정호 호숫가와 먼 나무다리-18", None),
    "ns_bg_market": ("딸기와 곶감 가득한 논산 시장-19", None),
    "ns_bg_farm": ("논산 딸기밭의 따스한 온실길-16", None),
    # 12-25 오후 이름 붙은 그림: 입구 8곳(home 문·파노라마), 낚시·철새 배경
    "entry_seosan": ("v13_entry_seosan", None), "entry_geumsan": ("v13_entry_geumsan", None),
    "entry_boryeong": ("v13_entry_boryeong", None), "entry_dangjin": ("v13_entry_dangjin", None),
    "entry_taean": ("v13_entry_taean", None), "entry_buyeo": ("v13_entry_buyeo", None),
    "entry_seocheon": ("v13_entry_seocheon", None), "entry_gongju": ("v13_entry_gongju", None),
    "fish_bg": ("v13_fish_bg", None),
    "birds_bg_far": ("v13_birds_bg_far", None),
    "birds_bg_mid": ("v13_birds_bg_mid", "alpha"),   # 위쪽이 투명(하늘 자리) → 투명 그대로 저장
    # 12-25 밤 41장
    "harvest_board": ("v13_harvest_board", None),
    "watch_bg": ("v13_watch_bg", None),
    "dive_bg_surface": ("v13_dive_bg_surface", None),
    "dive_bg_mid_raw": ("v13_dive_bg_mid", None),     # 위 물결 자르기·섞기는 tools/v13b_fix.py
    "dive_bg_deep_raw": ("v13_dive_bg_deep", None),
    "birds_bg_near_raw": ("v13_birds_bg_near", "alpha"),
}
TILES["gf_tiles"] = ("v13_gf_tiles", 2, 2, "gf_t_garlic gf_t_soil gf_t_hole gf_t_rock", 0.012, True)   # 묶기는 v13b_fix.py(코드 순서 흙·마늘·구멍·돌)


def split(key):
    names = SPLIT[key].split(); cs = cells(key)
    for i, n in enumerate(names):
        if i not in cs: print(n, "칸 없음", i); continue
        g, per = cs[i]
        if key in PAD:
            r = PAD[key]; W = max(g.width, round(g.height * r)); H = max(g.height, round(W / r)); b = Image.new("RGBA", (W, H)); b.paste(g, ((W - g.width) // 2, (H - g.height) // 2)); g = b
        k = max(2, round(per)); g.resize((g.width * k, g.height * k), Image.NEAREST).save(os.path.join(OUT, n + ".png"), optimize=True)
        print("%-18s 진짜 %dx%d ×%d" % (n, g.width, g.height, k))


def tiles(key):
    part, rows, cols, names, inset, square = TILES[key]; im = open_src(part)
    if im is None: print(key, "원본 없음:", part); return
    im = im.convert("RGBA"); w, h = im.size; tw, th = w / cols, h / rows; parts = []
    for i, n in enumerate(names.split()):
        x0, y0 = (i % cols) * tw, (i // cols) * th; e = round(min(tw, th) * inset)
        box = [round(x0) + e, round(y0) + e, round(x0 + tw) - e, round(y0 + th) - e]
        if square:
            cw, ch = box[2] - box[0], box[3] - box[1]; s = min(cw, ch)
            box = [box[0] + (cw - s) // 2, box[1] + (ch - s) // 2]; box += [box[0] + s, box[1] + s]
        parts.append((n, im.crop(tuple(box))))
    pers = sorted(measure(p) for _, p in parts); per = pers[len(pers) // 2]
    snapped = [(n, p) + ((snap_at(p, per), max(1, round(per))) if per >= 3 else (p, 1)) for n, p in parts]
    if square:   # 진짜 픽셀로 줄이면 한 칸씩 어긋나 82x81 같은 것이 생김 → 모두 가장 작은 정사각으로(왼쪽 위 기준, 길 가운데 재어 봄)
        m = min(min(g.width, g.height) for _, _, g, _ in snapped)
        snapped = [(n, p, g.crop((0, 0, m, m)), k) for n, p, g, k in snapped]
    for n, p, g, k in snapped:
        g.resize((g.width * k, g.height * k), Image.NEAREST).convert("RGB").save(os.path.join(OUT, n + ".png"), optimize=True)
        print("%-22s 칸 %dx%d 가짜픽셀 %.2f → 진짜 %dx%d ×%d" % (n, p.width, p.height, per, g.width, g.height, k))


def open_src(part):
    fs = [f for f in os.listdir(IN) if part in f and f.endswith(".png")]
    if not fs: return None
    return Image.open(os.path.join(IN, fs[0])).convert("RGBA")


_cells = {}; _offs = {}
def cells(key):
    """시트를 칸별 진짜 픽셀 그림으로: {칸 번호: (그림, 가짜픽셀 크기)}"""
    if key in _cells: return _cells[key]
    part, rows, cols = SRC[key][:3]; how = SRC[key][3] if len(SRC[key]) > 3 else "out"; im = open_src(part)
    if im is None: print(key, "원본 없음:", part); _cells[key] = {}; return {}
    if how == "alpha":   # 이미 투명 바탕(GPT 가 투명으로 줌): 배경 지우기 없이 알파 그대로
        BG = None
    else:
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
        _offs[(key, i)] = (x0 - (i % cols) * tw, y0 - (i // cols) * th)   # 칸 안 원래 자리(keep 맞춤용, 원본 픽셀)
    # 한 시트는 한 화가가 같은 픽셀 크기로 그린 것 → 칸마다 잰 값의 중앙값 하나로 모두 맞춤(칸끼리 크기가 어긋나지 않게)
    pers = sorted(measure(q) for q in pieces.values()); per = pers[len(pers) // 2]
    for i, q in pieces.items():
        g = snap_at(q, per); g = C.trim(C.rim(C.spill(g, BG, 2) if BG else g))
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
    if align == "keep":   # 칸 안 원래 자리 그대로(찌 물높이·새 몸통이 프레임마다 흔들리지 않게)
        off = {i: (round(_offs[(key, i)][0] / per), round(_offs[(key, i)][1] / per)) for i in idx}
        mx = min(o[0] for o in off.values()); my = min(o[1] for o in off.values())
        W = max(off[i][0] - mx + cs[i][0].width for i in idx); H = max(off[i][1] - my + cs[i][0].height for i in idx)
        S = Image.new("RGBA", (W * len(idx), H))
        for n, i in enumerate(idx): S.paste(cs[i][0], (n * W + off[i][0] - mx, off[i][1] - my))
    else:
        W = max(cs[i][0].width for i in idx); H = max(cs[i][0].height for i in idx)
        S = Image.new("RGBA", (W * len(idx), H))
    for n, i in enumerate(idx):
        if align == "keep": break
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
    (S if how == "alpha" else S.convert("RGB")).save(os.path.join(OUT, name + ".png"), optimize=True); print("%-16s 배경 가짜픽셀 %.2f 진짜 %dx%d ×%d → %dx%d" % (name, per, W, H, k, S.width, S.height))


def dock():
    """ferry_dock: 정리된 ferry_bg 의 왼쪽 위 나루(나무 잔교)만 잘라, 나무(갈색)·테두리(어두운 색) 말고는 투명으로. 새로 그리지 않음"""
    im = Image.open(os.path.join(OUT, "ferry_bg.png")).convert("RGBA"); w, h = im.size
    box = (round(w * 287 / 1672), round(h * 250 / 941), round(w * 379 / 1672), round(h * 337 / 941))
    q = im.crop(box); px = q.load()
    for y in range(q.height):
        for x in range(q.width):
            r, g, b, a = px[x, y]
            wood = r > g + 6 and r > b + 25
            dark = max(r, g, b) < 75 and r >= b
            if not (wood or dark): px[x, y] = (0, 0, 0, 0)
    q = C.trim(q); q.save(os.path.join(OUT, "ferry_dock.png"), optimize=True); print("ferry_dock       나루 잘라냄", q.size)


if __name__ == "__main__":
    if "ferry_dock" in sys.argv[1:]: dock()
    want = sys.argv[1:]
    for n in STRIPS:
        if not want or n in want: strip(n)
    for n in BGS:
        if not want or n in want: bg(n)
    for n in SPLIT:
        if not want or n in want: split(n)
    for n in TILES:
        if not want or n in want: tiles(n)
