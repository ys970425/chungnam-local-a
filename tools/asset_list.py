# -*- coding: utf-8 -*-
"""
에셋 목록 — 시트 ID와 칸 순서(왼쪽 위부터 오른쪽으로, 줄 바꿔 아래로)
slice_sheets.py, build_manifest.py, make_temp_art.py 가 함께 씁니다.

grid: (가로 칸 수, 세로 칸 수). None 이면 자르지 않는 배경 그림
"""

SHEETS = {
    "S01": {"grid": (2, 2), "ids": ["guide_idle", "guide_wave", "guide_point", "guide_cheer"]},
    "S02": {"grid": (4, 4), "ids": [
        "icon_star_full", "icon_star_empty", "icon_stamp", "icon_lock",
        "icon_sound_on", "icon_sound_off", "icon_home", "icon_retry",
        "icon_medal_gold", "icon_medal_silver", "icon_medal_bronze", "icon_heart",
        "icon_clock", "icon_check", "icon_cross", "icon_pin"]},
    "S03": {"grid": (2, 2), "ids": ["badge_cheonan", "badge_asan", "badge_yesan", "badge_hongseong"]},
    "S04": {"grid": (4, 4),  # 2차: 실제 시트가 4×4(맨 아래 줄 빈칸)로 옴
            "ids": [
        "cheonan_walnut", "cheonan_walnut_cracked", "cheonan_walnut_kernel", "cheonan_hodugwaja",
        "cheonan_hodugwaja_mold", "cheonan_redbean", "cheonan_dough", "cheonan_signpost",
        "cheonan_willow", "cheonan_bundle", "cheonan_road_tile", "cheonan_traveler"]},
    "S05": {"grid": (4, 4), "ids": [
        "asan_hotspring", "asan_steam", "asan_waterdrop", "asan_bucket",
        "asan_thatched_house", "asan_tile_house", "asan_stonewall", "asan_straw_rope",
        "asan_straw_shoes", "asan_straw_basket", "asan_diary", "asan_brush",
        "asan_inkstone", "asan_hanji", "asan_turtleship_model", "asan_ginkgo_leaf"]},
    "S06": {"grid": (4, 4),  # 2차: 실제 시트가 4×4(맨 아래 줄 빈칸)로 옴
            "ids": [
        "yesan_apple", "yesan_apple_tree", "yesan_apple_basket", "yesan_crate",
        "yesan_stork_stand", "yesan_stork_fly", "yesan_stork_nest", "yesan_loach",
        "yesan_paddy", "yesan_dokbon", "yesan_desk", "yesan_pencil"]},
    "S07": {"grid": (4, 4),  # 2차: 실제 시트가 4×4(맨 아래 줄 빈칸)로 옴
            "ids": [
        "hongseong_hanwoo", "hongseong_calf", "hongseong_hay", "hongseong_trough",
        "hongseong_togul_door", "hongseong_onggi", "hongseong_small_shrimp", "hongseong_daeha",
        "hongseong_saejogae", "hongseong_boat", "hongseong_gim", "hongseong_fish_crate"]},
    "S08": {"grid": None, "ids": ["bg_cheonan"]},
    "S09": {"grid": None, "ids": ["bg_asan"]},
    "S10": {"grid": None, "ids": ["bg_yesan"]},
    "S11": {"grid": None, "ids": ["bg_hongseong"]},
    "S12": {"grid": None, "ids": ["bg_title"]},
}

# 시트에 없는 고정 에셋(정식 그림)
FIXED = {
    "common_taegukgi": "assets/img/common/taegukgi.svg",
    # 천안 3판용(tools/make_taegukgi.py 가 함께 만듦)
    "common_taegukgi_blank": "assets/img/common/taegukgi_blank.svg",
    "common_gwae_geon": "assets/img/common/gwae_geon.svg",
    "common_gwae_gon": "assets/img/common/gwae_gon.svg",
    "common_gwae_gam": "assets/img/common/gwae_gam.svg",
    "common_gwae_ri": "assets/img/common/gwae_ri.svg",
    "common_gwae_geon_icon": "assets/img/common/gwae_geon_icon.svg",
    "common_gwae_gon_icon": "assets/img/common/gwae_gon_icon.svg",
    "common_gwae_gam_icon": "assets/img/common/gwae_gam_icon.svg",
    "common_gwae_ri_icon": "assets/img/common/gwae_ri_icon.svg",
}


def all_ids():
    out = []
    for sid in sorted(SHEETS):
        out.extend(SHEETS[sid]["ids"])
    return out


if __name__ == "__main__":
    total = 0
    for sid in sorted(SHEETS):
        s = SHEETS[sid]
        g = s["grid"]
        cells = g[0] * g[1] if g else 1
        print(sid, len(s["ids"]), "개", "칸", cells, "OK" if cells >= len(s["ids"]) else "칸 부족")
        total += len(s["ids"])
    print("합계", total)
