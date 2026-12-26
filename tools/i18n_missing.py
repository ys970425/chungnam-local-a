# -*- coding: utf-8 -*-
"""data/*.js 와 화면 파일의 한국어 글 중 data/i18n_en.js 에 영어가 없는 것을 tools/_peek/i18n_missing.txt 에 적음.
사용: python tools/i18n_missing.py [파일 ...]  (기본: 지역·미션 데이터)"""
import os, re, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
cat = open(os.path.join(ROOT, "data", "i18n_en.js"), encoding="utf-8").read()
norm = lambda s: re.sub(r"\s+", " ", s).strip()
have = set()
for m in re.finditer(r'"ko":("(?:[^"\\]|\\.)*")', cat):
    have.add(norm(json.loads(m.group(1))))
more = open(os.path.join(ROOT, "data", "i18n_en_more.js"), encoding="utf-8").read()
for m in re.finditer(r'add\("[^"]*", ("(?:[^"\\]|\\.)*")', more):
    have.add(norm(json.loads(m.group(1))))
files = sys.argv[1:] or ["data/regions.js", "data/missions.js", "data/missions_v13.js"]
HAN = re.compile(r"[가-힣]")
out = []
for f in files:
    t = open(os.path.join(ROOT, f), encoding="utf-8").read()
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
    t = "\n".join(line.split("//")[0] if '"' not in line.split("//")[0][-1:] else line for line in t.split("\n"))
    for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"', t):
        s = m.group(1)
        if not HAN.search(s): continue
        if re.search(r"[?]\|", s): continue   # 12-26: missions_v13.js 끝 17차 힌트 표의 열쇠("문제?|정답") — 화면에 안 나옴(문제·정답 영어는 따로 있음)
        try: s = json.loads('"' + s + '"')
        except Exception: pass
        if norm(s) in have: continue
        line = t.count("\n", 0, m.start()) + 1
        out.append("%s:%d\t%s" % (f, line, s))
p = os.path.join(ROOT, "tools", "_peek", "i18n_missing.txt")
os.makedirs(os.path.dirname(p), exist_ok=True)
open(p, "w", encoding="utf-8").write("\n".join(out))
print(len(out), "개 없음 →", p)
