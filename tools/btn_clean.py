# 12-25 밤 [12]: 나무·금색 단추 그림 둘레의 옅은(반투명) 밝은 점을 투명으로, 단추 안쪽은 완전 불투명으로(다시 칠하지 않음, 알파만)
# 쓰기: python tools\btn_clean.py            -> 재기만
#       python tools\btn_clean.py fix        -> 고쳐 저장(원본은 git 기록에 있음)
import os, sys
from PIL import Image

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["assets/img/v10/btn_wood_plain.png", "assets/img/v10/btn_gold_plain.png", "assets/img/v10/btn_wood_dark_plain.png"]
CUT = 128   # 이보다 옅으면 둘레(투명), 진하면 단추(불투명)

for f in FILES:
    p = os.path.join(R, f); im = Image.open(p).convert("RGBA"); px = im.load(); W, H = im.size
    faint = []; bright = 0
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if 0 < a < CUT:
                faint.append(a)
                if r + g + b > 450: bright += 1
    print(f, "%dx%d" % (W, H), "옅은 점", len(faint), "그중 밝은 점", bright, "평균 알파", round(sum(faint) / len(faint), 1) if faint else 0)
    if sys.argv[1:2] == ["fix"]:
        for y in range(H):
            for x in range(W):
                r, g, b, a = px[x, y]
                px[x, y] = (r, g, b, 0) if a < CUT else (r, g, b, 255)
        im.save(p); print("  -> 고침")
