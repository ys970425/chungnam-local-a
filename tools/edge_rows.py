# 12-25 가장자리 한 줄이 통째로 불투명한 투명 그림 찾기 / 지우기
# 쓰기: python tools\edge_rows.py            -> 목록만
#       python tools\edge_rows.py fix a.png b.png  -> 그 그림의 통째 불투명 가장자리 줄을 투명으로(다시 칠하지 않음)
import os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img")


def full(px, w, h, line, horiz):
    n = w if horiz else h
    for i in range(n):
        a = px[i, line][3] if horiz else px[line, i][3]
        if a < 200:
            return False
    return True


def scan(path):
    im = Image.open(path)
    if im.mode != "RGBA":
        return None
    w, h = im.size
    px = im.load()
    # 투명한 곳이 거의 없는 그림(배경)은 제외
    a = im.getchannel("A")
    hist = a.histogram()
    if sum(hist[:20]) < w * h * 0.05:
        return None
    out = {}
    for side in ("top", "bottom", "left", "right"):
        k = 0
        while k < 8:
            if side == "top": ok = full(px, w, h, k, True)
            elif side == "bottom": ok = full(px, w, h, h - 1 - k, True)
            elif side == "left": ok = full(px, w, h, k, False)
            else: ok = full(px, w, h, w - 1 - k, False)
            if not ok:
                break
            k += 1
        if k:
            out[side] = k
    return out, im


def main():
    fix = sys.argv[1:2] == ["fix"]
    names = sys.argv[2:] if fix else None
    for d, _, fs in os.walk(ROOT):
        for f in sorted(fs):
            if not f.lower().endswith(".png"):
                continue
            if names and f not in names:
                continue
            p = os.path.join(d, f)
            r = scan(p)
            if not r or not r[0]:
                continue
            sides, im = r
            print(os.path.relpath(p, ROOT), sides)
            if fix:
                w, h = im.size
                px = im.load()
                for side, k in sides.items():
                    for j in range(k):
                        for i in range(w if side in ("top", "bottom") else h):
                            if side == "top": xy = (i, j)
                            elif side == "bottom": xy = (i, h - 1 - j)
                            elif side == "left": xy = (j, i)
                            else: xy = (w - 1 - j, i)
                            c = px[xy]
                            px[xy] = (c[0], c[1], c[2], 0)
                im.save(p)
                print("  -> 투명으로 지움")


main()
