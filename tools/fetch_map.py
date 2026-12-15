# -*- coding: utf-8 -*-
"""
공개 행정경계 원본 내려받기 (1회용)

출처: GitHub southkorea/southkorea-maps (통계청 통계지리정보 기반, 2013년 시군구 경계)
저장: assets/map/raw/ 아래에 원본 그대로 저장합니다. 원본은 고치지 않습니다.

실행: python tools/fetch_map.py
"""
import os
import urllib.request

BASE = "https://raw.githubusercontent.com/southkorea/southkorea-maps/master/"
FILES = {
    # 시군구 경계(단순화본) GeoJSON
    "kostat/2013/json/skorea_municipalities_geo_simple.json": "skorea_municipalities_geo_simple.json",
    # 라이선스·출처 확인용
    "README.md": "southkorea-maps_README.md",
    "LICENSE": "southkorea-maps_LICENSE.txt",
}

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.normpath(os.path.join(HERE, "..", "assets", "map", "raw"))
os.makedirs(RAW, exist_ok=True)

for src, dst in FILES.items():
    url = BASE + src
    out = os.path.join(RAW, dst)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "map-fetch-script"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        with open(out, "wb") as f:
            f.write(data)
        print("OK", dst, len(data))
    except Exception as e:
        print("FAIL", src, e)
