# -*- coding: utf-8 -*-
"""docs/필요그림_목록.md 표의 줄마다 받은 그림이면 마지막 칸 앞에 '받음' 을 붙임. 한 번만 돌림(이미 붙은 줄은 건너뜀)."""
import io, os, re
P = os.path.join(os.path.dirname(__file__), "..", "docs", "필요그림_목록.md")
A = "**받음(12-25, 41장)** "
B = "**받음(12-26, 10종)** "
PART = "**일부 받음** "
FULL1 = ["v13_gf_tiles", "v13_gf_rabbit", "v13_gf_bomb", "v13_gf_blast", "v13_gf_animals", "v13_birds_bg_near",
         "v13_birds_obstacles |", "v13_mud_tgt_oyster", "v13_dive_bg_surface", "v13_dive_life", "v13_memory_cards",
         "v13_harvest_weather", "v13_watch_bg", "v13_mud_tgt_octopus | 과녁 하나", "v13_watch_mother(×3) ·"]
FULL2 = ["v13_dive_swim", "v13_soko_goal", "v13_gf_items", "v13_td_shots", "v13_birds_obstacles2", "v13_petals_bg", "v13_gate_guard"]
PARTS = {"v13_mud_arrow,": "화살(mud_arrow)만 받음, 나머지는 아직", "v13_memory_bg, memory_tide": "배경은 카드 시트에 들어 있어 받음, 물결 띠는 아직",
         "v13_mosi_steps, mosi_bg": "단계 그림(12-26)만 받음, 공방 배경은 아직", "v13_dive_ray": None, "v13_dive_fish_school": None}
src = io.open(P, encoding="utf-8").read().split("\n")
out = []
for ln in src:
    if ln.startswith("|") and "받음" not in ln:
        cells = ln.split("|")
        mark = None
        for k in FULL2:
            if k in ln: mark = B
        if mark is None:
            for k in FULL1:
                if k in ln: mark = A
        for k, note in PARTS.items():
            if k in ln:
                mark = None if note is None else PART + "(" + note + ") "
        if ln.count("v13_mosi_steps") and "과정 카드 9장" in ln: mark = B
        if "v13_dive_fish_school" in ln: mark = "**대신 받음**(물고기 떼는 v13_dive_life 4번째 칸으로 들어옴) "
        if mark and len(cells) > 3:
            cells[-2] = " " + mark + cells[-2].lstrip()
            ln = "|".join(cells)
    out.append(ln)
io.open(P, "w", encoding="utf-8", newline="\n").write("\n".join(out))
print("ok", sum(1 for l in out if "받음" in l), "줄")
