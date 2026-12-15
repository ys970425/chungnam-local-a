# -*- coding: utf-8 -*-
"""
화면 문장 대조: data/regions.js 와 js/games/*.js 의 문장이 docs/지역자료.md 와 다르지 않은지
그리고 게임 코드에서 쓰는 에셋 ID 가 manifest.js 에 모두 있는지 검사

- 정확히 같은 문장(원문 안에 그대로 있음) → 같음
- 아니면 → 다름(사람이 보고 판단). 원문과 가장 많이 겹치는 문장을 함께 보여 줌
실행: python tools/check_text.py
"""
import glob
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))


def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


src = read("docs/지역자료.md")
src_flat = re.sub(r"\s+", " ", src)
src_sents = [s.strip() for s in re.split(r"(?<=[.!?요])\s+|\n|- |\(|\)|, (?=[가-힣]+\()", src) if len(s.strip()) > 4]


def best(s):
    def score(a):
        A = set(a[i:i + 2] for i in range(len(a) - 1))
        B = set(s[i:i + 2] for i in range(len(s) - 1))
        return len(A & B) / max(1, len(B))
    return max(src_sents, key=score)


# 1) regions.js 의 사실 문장
reg = read("data/regions.js")
fields = re.findall(r'\b(intro|fact|oh|text):\s*"([^"]*)"', reg)
same = diff = 0
print("== data/regions.js ==")
for k, v in fields:
    if not v:
        print("[빈칸 ]", k, "(자료 없음)")
        continue
    if v in src_flat:
        same += 1
    else:
        diff += 1
        print("[다름 ]", k, v)
        print("        원문 가까운 문장:", best(v))
# more 의 title 도 원문에 있는지
titles = re.findall(r'\{\s*title:\s*"([^"]*)",\s*text:', reg)
for t in titles:
    if t not in src_flat:
        diff += 1
        print("[다름 ] more.title", t)
    else:
        same += 1
# 링크
for u in re.findall(r'url:\s*"([^"]*)"', reg):
    if u in src_flat:
        same += 1
    else:
        diff += 1
        print("[다름 ] url", u)
print("regions.js: 같음 %d / 다름 %d" % (same, diff))

# 2) 게임 코드의 안내 문장 중 사실을 말하는 것(지역 소재 낱말이 들어간 say)
KEY = ["유관순", "이순신", "난중일기", "외암마을", "윤봉길", "농민독본", "황새", "광천", "토굴", "한우", "새조개", "대하", "온천", "호두과자", "삼거리", "국가"]
print("\n== js/games/*.js 안내 문장(사실 낱말이 든 것) ==")
for p in sorted(glob.glob(os.path.join(ROOT, "js", "games", "*.js"))):
    code = open(p, encoding="utf-8").read()
    for s in re.findall(r'api\.say\("([^"]+)"', code):
        if not any(k in s for k in KEY):
            continue
        parts = [x.strip() for x in re.split(r"(?<=[!?.])\s+", s) if x.strip()]
        for part in parts:
            tag = "같음" if part in src_flat else "확인"
            print("[%s] %s: %s" % (tag, os.path.basename(p), part))
            if tag == "확인":
                print("        원문 가까운 문장:", best(part))

# 3) 에셋 ID
man = read("assets/img/manifest.js")
ids = set(re.findall(r'^\s*"([a-z0-9_]+)":', man, re.M))
used = set()
for p in glob.glob(os.path.join(ROOT, "js", "**", "*.js"), recursive=True):
    code = open(p, encoding="utf-8").read()
    used |= set(re.findall(r'(?:api\.img|U\.img|U\.assetPath)\("([a-z0-9_]+)"', code))
missing = sorted(u for u in used if u not in ids)
print("\n== 에셋 ID ==")
print("코드에서 이름으로 쓰는 ID", len(used), "개 / manifest 에 없는 ID:", missing or "없음")
