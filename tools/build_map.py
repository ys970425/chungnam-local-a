# -*- coding: utf-8 -*-
"""
충남 14칸 지도 만들기

입력: assets/map/raw/skorea_municipalities_geo_simple.json
      (southkorea/southkorea-maps, 통계청 KOSTAT 2013 센서스용 행정구역경계 단순화본)
출력: assets/map/chungnam.svg      - 사람이 보는 SVG
      assets/map/chungnam_map.js   - 웹 페이지가 쓰는 같은 내용(window.CHUNGNAM_MAP)
                                    file:// 에서는 SVG 파일을 fetch 할 수 없어서 JS로도 만듭니다.

규칙
- 충청남도(코드 34로 시작)만 사용. 세종·대전은 코드가 달라 자연히 빠짐
- 천안시 동남구·서북구 → "천안" 한 칸
- 논산시 + 계룡시 → "논산계룡" 한 칸
- 같은 칸 안의 맞닿은 경계선은 지워서 하나의 모양으로 합침(공유 변 제거 방식)

실행: python tools/build_map.py
"""
import json
import math
import os
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
SRC = os.path.join(ROOT, "assets", "map", "raw", "skorea_municipalities_geo_simple.json")
OUT_SVG = os.path.join(ROOT, "assets", "map", "chungnam.svg")
OUT_JS = os.path.join(ROOT, "assets", "map", "chungnam_map.js")

# 원본 이름(앞부분) → 칸 ID
NAME_TO_ID = [
    ("천안", "cheonan"), ("공주", "gongju"), ("보령", "boryeong"), ("아산", "asan"),
    ("서산", "seosan"), ("당진", "dangjin"), ("금산", "geumsan"), ("부여", "buyeo"),
    ("서천", "seocheon"), ("청양", "cheongyang"), ("홍성", "hongseong"), ("예산", "yesan"),
    ("태안", "taean"), ("논산", "nonsan_gyeryong"), ("계룡", "nonsan_gyeryong"),
]

WIDTH = 1000  # SVG 가로 폭(세로는 비율대로)
PAD = 20


def region_id(name):
    for key, rid in NAME_TO_ID:
        if name.startswith(key):
            return rid
    return None


def rings_of(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon":
        return geom["coordinates"]
    return []


def main():
    with open(SRC, encoding="utf-8") as f:
        gj = json.load(f)

    groups = defaultdict(list)  # rid -> list of polygons (각 polygon = ring 목록)
    used = []
    for ft in gj["features"]:
        p = ft["properties"]
        code = str(p.get("code", ""))
        name = p.get("name", "")
        if not code.startswith("34"):
            continue
        rid = region_id(name)
        used.append((code, name, rid))
        if rid is None:
            print("WARN 미분류:", code, name)
            continue
        groups[rid].extend(rings_of(ft["geometry"]))

    for u in used:
        print("사용:", *u)

    # 투영: 위도 중앙값 기준 등장방형(경도에 cos(위도) 곱함)
    lons, lats = [], []
    for polys in groups.values():
        for poly in polys:
            for ring in poly:
                for x, y in ring:
                    lons.append(x)
                    lats.append(y)
    lat0 = (min(lats) + max(lats)) / 2
    k = math.cos(math.radians(lat0))
    minx, maxx = min(lons) * k, max(lons) * k
    miny, maxy = min(lats), max(lats)
    scale = (WIDTH - 2 * PAD) / (maxx - minx)
    height = int(round((maxy - miny) * scale + 2 * PAD))

    def proj(pt):
        x = (pt[0] * k - minx) * scale + PAD
        y = (maxy - pt[1]) * scale + PAD
        return (round(x, 1), round(y, 1))

    out = {}
    for rid, polys in groups.items():
        # 1) 모든 고리를 변(edge) 목록으로. 같은 칸 안에서 두 번 나오는 변(맞닿은 경계)은 지움
        edges = []
        for poly in polys:
            for ring in poly:
                pts = [proj(p) for p in ring]
                for a, b in zip(pts, pts[1:]):
                    if a != b:
                        edges.append((a, b))
        count = defaultdict(int)
        for a, b in edges:
            count[frozenset((a, b))] += 1
        keep = [(a, b) for a, b in edges if count[frozenset((a, b))] == 1]
        removed = len(edges) - len(keep)

        # 2) 남은 변을 이어서 고리로 다시 만듦
        nxt = defaultdict(list)
        for a, b in keep:
            nxt[a].append(b)
        rings = []
        unused = set(keep)
        for e in keep:
            if e not in unused:
                continue
            start = e[0]
            ring = [e[0], e[1]]
            unused.discard(e)
            cur = e[1]
            guard = 0
            while cur != start and guard < 100000:
                guard += 1
                cand = [n for n in nxt[cur] if (cur, n) in unused]
                if not cand:
                    break
                n = cand[0]
                unused.discard((cur, n))
                ring.append(n)
                cur = n
            rings.append(ring)

        # 3) path d, 넓이 가장 큰 고리의 무게중심을 이름표 자리로
        d_parts = []
        best_area, label = 0, (0, 0)
        for ring in rings:
            if len(ring) < 4:
                continue
            d_parts.append("M" + "L".join("%g,%g" % p for p in ring[:-1]) + "Z")
            a = cx = cy = 0.0
            for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
                c = x1 * y2 - x2 * y1
                a += c
                cx += (x1 + x2) * c
                cy += (y1 + y2) * c
            if abs(a) > best_area and a != 0:
                best_area = abs(a)
                label = (round(cx / (3 * a), 1), round(cy / (3 * a), 1))
        out[rid] = {"d": "".join(d_parts), "labelX": label[0], "labelY": label[1]}
        print(rid, "고리", len(rings), "지운 변", removed)

    vb = "0 0 %d %d" % (WIDTH, height)
    source = "통계청(KOSTAT) 2013 센서스용 행정구역경계, southkorea/southkorea-maps 가공"

    # SVG
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">' % vb,
             '<!-- 출처: %s / 라이선스: KOSTAT "Free to share or remix" -->' % source]
    for rid in sorted(out):
        lines.append('<path id="%s" d="%s" fill="#FBF6EC" stroke="#4A3B2E" stroke-width="1.5" stroke-linejoin="round"/>' % (rid, out[rid]["d"]))
    lines.append("</svg>")
    with open(OUT_SVG, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    # JS
    js = {"viewBox": vb, "source": source, "regions": out}
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("// 자동 생성 파일입니다. 직접 고치지 말고 tools/build_map.py 를 다시 실행하세요.\n")
        f.write("// 출처: " + source + "\n")
        f.write("window.CHUNGNAM_MAP = ")
        f.write(json.dumps(js, ensure_ascii=False))
        f.write(";\n")
    print("viewBox", vb, "SVG", os.path.getsize(OUT_SVG), "JS", os.path.getsize(OUT_JS))


if __name__ == "__main__":
    main()
