# -*- coding: utf-8 -*-
# 8차: 미션 틀(js/mission/templates/*.js)이 K.sprites([...]) 로 쓰는 그림 ID 가 manifest 에 있는지 봄.
# 없는 ID = 활성 지역 놀이 화면에서 빠지는 요소(회색 상자 대신 그리지 않음) → 보고서 목록
import os, re, io, glob
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
man = io.open(os.path.join(ROOT, "assets", "img", "manifest.js"), encoding="utf-8").read()
ids = set(re.findall(r'"?([A-Za-z0-9_]+)"?\s*:\s*"assets/', man))
for p in sorted(glob.glob(os.path.join(ROOT, "js", "mission", "templates", "*.js"))):
    s = io.open(p, encoding="utf-8").read()
    used = set()
    for arr in re.findall(r"K\.sprites\(\[(.*?)\]", s, re.S):
        used |= set(re.findall(r'"([A-Za-z0-9_]+)"', arr))
    miss = sorted(u for u in used if u not in ids)
    if used:
        print(os.path.basename(p), "사용", len(used), "없음", miss)
