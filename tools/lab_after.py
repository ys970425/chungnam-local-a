"""실험 게임 전후 비교: python tools/lab_after.py [게임...]  → docs/shots/v11_after_<게임>_{1280,1920,390}.png 을 찍고, v11_before_ 와 위아래로 붙여 docs/shots/v11_compare_<게임>.png"""
import os, subprocess, sys
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
for g in sys.argv[1:] or ["kart", "mud", "fort", "walljump", "lily", "shop", "water", "loom"]:
    a = []
    for k, w, h in (("1280", 1280, 800), ("1920", 1920, 1080), ("390", 390, 844)): a += ["v11_after_%s_%s" % (g, k), str(w), str(h), "lab.html?lab=1&test=1&g=%s#m=round1&ff=12&bot=1" % g]
    subprocess.run([sys.executable, "tools/shots.py"] + a, stdout=subprocess.DEVNULL)
    H = 620; rows = []
    for t in ("before", "after"):
        im = [Image.open("docs/shots/v11_%s_%s_%s.png" % (t, g, k)).convert("RGB") for k in ("1280", "1920", "390")]
        rows.append([i.resize((round(i.width * H / i.height), H), Image.LANCZOS) for i in im])
    W = max(sum(i.width + 8 for i in r) for r in rows); s = Image.new("RGB", (W, H * 2 + 8), (255, 0, 255))
    for j, r in enumerate(rows):
        x = 0
        for i in r: s.paste(i, (x, j * (H + 8))); x += i.width + 8
    s.save("docs/shots/v11_compare_%s.png" % g); print(g, "ok")
