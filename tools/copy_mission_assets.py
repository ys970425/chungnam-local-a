# -*- coding: utf-8 -*-
"""
스토리 미션의 '추사 붓길'(stairs) 판에서 쓸 배경 그림을
vendor/stairs-original/assets 에서 assets/img/mission/stairs 로 복사합니다.
수덕사(bg_05), 황새공원(bg_01)은 빼고 복사합니다(2차 결정).

사용: python tools/copy_mission_assets.py
"""
import os
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
SRC = os.path.join(ROOT, "vendor", "stairs-original", "assets")
DST = os.path.join(ROOT, "assets", "img", "mission", "stairs")

KEEP = ["bg_02.webp", "bg_03.webp", "bg_04.webp", "bg_06.webp", "bg_07.webp", "bg_08.webp", "bg_09.webp"]


def main():
    os.makedirs(DST, exist_ok=True)
    n = 0
    for name in KEEP:
        s = os.path.join(SRC, name)
        d = os.path.join(DST, name)
        if os.path.exists(s):
            shutil.copyfile(s, d)
            n += 1
        else:
            print("없음", s)
    print("OK", n, "개 복사 ->", DST)


if __name__ == "__main__":
    main()
