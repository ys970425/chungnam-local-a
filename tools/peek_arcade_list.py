# -*- coding: utf-8 -*-
# 8차 [0]: 아케이드 게임 목록(GET, 읽기만)에서 눈사람 맞추기 항목을 찾아 봄. 결과: tools/_arcade/list.json
import os, io, json, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "_arcade")
os.makedirs(OUT, exist_ok=True)
u = "https://myolab-econ-production.up.railway.app/api/arcade/games"
data = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
io.open(os.path.join(OUT, "list.json"), "wb").write(data)
j = json.loads(data)
games = j.get("games", [])
out = []
for g in games:
    out.append(json.dumps({k: g.get(k) for k in g if k not in ("reviews",)}, ensure_ascii=False)[:400])
io.open(os.path.join(OUT, "list.txt"), "w", encoding="utf-8").write("\n".join(out))
print("games", len(games), "keys", list(games[0].keys()) if games else None)
# 눈사람 맞추기 썸네일(목록에 들어 있는 그림)만 저장해 봄
import base64
for g in games:
    if g.get("name") == "눈사람 맞추기" and str(g.get("image", "")).startswith("data:image"):
        io.open(os.path.join(OUT, "snowman_thumb.jpg"), "wb").write(base64.b64decode(g["image"].split(",", 1)[1]))
        print("thumb saved", g.get("description"), g.get("makers"))
