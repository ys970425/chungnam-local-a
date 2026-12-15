# -*- coding: utf-8 -*-
"""
6차 6단계: 12판의 '후반(빨리 감기 45초)' 장면을 360·390·1280·1920 폭에서 찍고, 폭마다 한 장으로 모읍니다.
결과: docs/shots/v6_late_<지역><판>_<폭>.png 와 모음 v6_late_sheet_<폭>.png
쓰는 법: python tools/_v6_late_shots.py [ff초=45] [폭들(쉼표)=360,390,1280,1920] [지역들(쉼표)]
확인(test) 모드로만 엽니다(shots.py 가 test=1 을 붙임).
"""
import os, sys, subprocess
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SHOTS = os.path.join(ROOT, "docs", "shots")
FF = int(sys.argv[1]) if len(sys.argv) > 1 else 45
WIDTHS = [int(w) for w in (sys.argv[2] if len(sys.argv) > 2 else "360,390,1280,1920").split(",")]
REGIONS = (sys.argv[3] if len(sys.argv) > 3 else "yesan,cheonan,asan,hongseong").split(",")
HEIGHT = {360: 740, 390: 844, 1280: 800, 1920: 1080}

for w in WIDTHS:
    args, names = [], []
    for r in REGIONS:
        for n in (1, 2, 3):
            name = "v6_late_%s%d_%d" % (r, n, w)
            names.append(name)
            args += [name, str(w), str(HEIGHT.get(w, 900)), "game.html?region=%s#m=round%d&ff=%d" % (r, n, FF)]
    env = dict(os.environ, SHOT_BUDGET="2500")
    subprocess.run([sys.executable, os.path.join(HERE, "shots.py")] + args, env=env, check=False)
    # 모음(작게)
    tw = 300 if w >= 1280 else 200
    ims = []
    for n in names:
        p = os.path.join(SHOTS, n + ".png")
        if os.path.exists(p):
            im = Image.open(p).convert("RGB")
            ims.append((n, im.resize((tw, int(im.height * tw / im.width)))))
    if not ims:
        continue
    cols = 6 if w < 1280 else 4
    h = max(i.height for _, i in ims) + 16
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * (tw + 4), rows * (h + 4)), (110, 110, 110))
    d = ImageDraw.Draw(sheet)
    for k, (n, im) in enumerate(ims):
        x, y = (k % cols) * (tw + 4), (k // cols) * (h + 4)
        d.rectangle([x, y, x + tw, y + 15], fill=(255, 255, 255))
        d.text((x + 3, y + 2), n.replace("v6_late_", ""), fill=(0, 0, 0))
        sheet.paste(im, (x, y + 16))
    sheet.save(os.path.join(SHOTS, "v6_late_sheet_%d.png" % w))
    print("sheet", w, len(ims))
