# -*- coding: utf-8 -*-
"""시작 화면 그림(카드 items·icon, missions 의 items/it(...)) 가운데 여러 칸짜리 가로 시트를 찾아 칸 수와 함께 적음.
칸 수는 각 실험 게임의 sheets={"이름":[칸 수,...]} 표에서 가져옴. 결과: tools/_peek/item_sheets.txt
사용: python tools/item_sheets.py"""
import os, re, glob, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
man = open(os.path.join(ROOT, "assets", "img", "manifest.js"), encoding="utf-8").read()
paths = dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', man))
frames = {}
for f in glob.glob(os.path.join(ROOT, "js", "lab", "*.js")):
    t = open(f, encoding="utf-8").read()
    for m in re.finditer(r'sheets\s*=\s*\{(.*?)\};', t, re.S):
        for k, n in re.findall(r'"([a-z0-9_]+)"\s*:\s*\[\s*(\d+)', m.group(1)):
            frames.setdefault("v13_" + k, set()).add(int(n))
ids = set()
for f in glob.glob(os.path.join(ROOT, "js", "lab", "*.js")) + [os.path.join(ROOT, "data", x) for x in ("missions.js", "missions_v13.js")]:
    t = open(f, encoding="utf-8").read()
    for blk in re.findall(r'"items"\s*:\s*\[(.*?)\]\s*\]', t, re.S): ids.update(re.findall(r'"([a-z0-9_]+)"', blk))
    ids.update(re.findall(r'"icon"\s*:\s*"([a-z0-9_]+)"', t))
    ids.update(re.findall(r'\bit\("([a-z0-9_]+)"', t))
    ids.update(re.findall(r'img:\s*"([a-z0-9_]+)"', t))
out = []
for i in sorted(ids):
    p = paths.get(i)
    if not p or not os.path.exists(os.path.join(ROOT, p)): continue
    w, h = Image.open(os.path.join(ROOT, p)).size
    if w / h < 1.8 and i not in frames: continue
    n = sorted(frames.get(i, []))
    out.append("%s\t%dx%d\t비 %.2f\t칸 %s" % (i, w, h, w / h, n or "?"))
p = os.path.join(ROOT, "tools", "_peek", "item_sheets.txt")
open(p, "w", encoding="utf-8").write("\n".join(out))
print(len(out), "→", p)
