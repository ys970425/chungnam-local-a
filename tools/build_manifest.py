# -*- coding: utf-8 -*-
"""
assets/img/manifest.js 만들기 (에셋 ID → 파일 경로)

- assets/img/gpt/<ID>.png 가 있으면 그것(GPT 그림)을 쓰고,
  없으면 assets/img/temp/<ID>.svg(임시 그림)를 씁니다.
- 고정 에셋(태극기 등)은 asset_list.FIXED 그대로.
- GPT 그림을 새로 넣었으면 이 스크립트만 다시 실행하면 교체됩니다.

실행: python tools/build_manifest.py
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from asset_list import FIXED, SHEETS, all_ids  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.path.join(ROOT, "assets", "img", "manifest.js")

# GPT 그림이 있어도 사람이 확인하기 전까지 임시 그림을 쓸 ID(이유). 확인이 끝나면 줄을 지우고 다시 실행
HOLD = {
    "asan_turtleship_model": "GPT 그림이 거북선 모형이 아니라 거북이로 그려짐",
}


def main():
    m = {}
    src = {"gpt": 0, "temp": 0, "fixed": 0, "missing": []}
    for aid in all_ids():
        gpt = "assets/img/gpt/%s.png" % aid
        tmp = "assets/img/temp/%s.svg" % aid
        if os.path.exists(os.path.join(ROOT, gpt)) and aid not in HOLD:
            m[aid] = gpt
            src["gpt"] += 1
        elif os.path.exists(os.path.join(ROOT, tmp)):
            m[aid] = tmp
            src["temp"] += 1
        else:
            src["missing"].append(aid)
    for aid, path in FIXED.items():
        m[aid] = path
        src["fixed"] += 1
        if not os.path.exists(os.path.join(ROOT, path)):
            src["missing"].append(aid)

    sheet_of = {}
    for sid, s in SHEETS.items():
        for aid in s["ids"]:
            sheet_of[aid] = sid

    lines = [
        "/* =====================================================================",
        "   에셋 목록(자동 생성) — 직접 고치지 말고 python tools/build_manifest.py 실행",
        "   그림은 반드시 이 ID 로만 불러 씁니다: U.img(\"yesan_apple\")",
        "   경로가 assets/img/gpt/ 이면 GPT 그림, assets/img/temp/ 이면 임시 그림입니다.",
        "   ===================================================================== */",
        "window.ASSET_MANIFEST = {",
    ]
    keys = list(m.keys())
    for i, k in enumerate(keys):
        comma = "," if i < len(keys) - 1 else ""
        note = sheet_of.get(k, "고정")
        lines.append('  %s: %s%s  // %s' % (json.dumps(k), json.dumps(m[k]), comma, note))
    lines.append("};")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("manifest", len(m), "GPT", src["gpt"], "임시", src["temp"], "고정", src["fixed"], "없음", src["missing"])
    for k, why in HOLD.items():
        print("보류(임시 그림 사용):", k, "-", why)


if __name__ == "__main__":
    main()
