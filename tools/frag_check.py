"""잘못 딸려 온 조각 찾기: 본체에서 떨어져 있고 그림 테두리에 닿은 작은 덩어리. python tools/frag_check.py [폴더=assets/img/v10]"""
import glob, os, sys
from PIL import Image
D = sys.argv[1] if len(sys.argv) > 1 else "assets/img/v10"
for f in sorted(glob.glob(D + "/**/*.png", recursive=True)):
    im = Image.open(f).convert("RGBA"); W, H = im.size; a = bytearray(1 if v > 40 else 0 for v in im.getchannel("A").tobytes())
    if sum(a) > .97 * W * H or W * H > 1200000: continue
    R = []
    for s in range(W * H):
        if a[s] != 1: continue
        st = [s]; a[s] = 2; n = 0; x0 = W; y0 = H; x1 = y1 = 0
        while st:
            p = st.pop(); x = p % W; y = p // W; n += 1; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
            for yy in (y - 1, y, y + 1):
                if 0 <= yy < H:
                    for xx in (x - 1, x, x + 1):
                        if 0 <= xx < W and a[yy * W + xx] == 1: a[yy * W + xx] = 2; st.append(yy * W + xx)
        R.append((n, x0, y0, x1, y1))
    b = max((r[0] for r in R), default=0); o = [r for r in R if r[0] < b * .06 and (r[1] <= 3 or r[2] <= 3 or r[3] >= W - 4 or r[4] >= H - 4)]
    if o: print(os.path.relpath(f, D), im.size, len(R), o[:6])
