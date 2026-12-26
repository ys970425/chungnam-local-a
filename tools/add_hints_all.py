# -*- coding: utf-8 -*-
"""헬피 17차 힌트 — 천안·아산(이미 add_hints17.py 로 넣음)을 뺀 12개 지역.
- helpy/17차/힌트_*.md 표에서 번호·문제·정답·힌트를 읽음("다른 보기가 아닌 까닭" 칸은 안 씀).
- 사용자가 준 문장(USER)이 있으면 그것을 씀.
- 넣는 곳: data/missions_v13.js 맨 끝 "17차 힌트" 묶음(문제+정답 → 힌트 표. 불러올 때 지역 퀴즈 hint 칸을 채움. 홍성·예산(data/missions.js)도 같이)
           서산 13~17(우물 문제)은 js/lab/fort.js QUIZ 항목에 hint: 로.
- 힌트 글에 정답 글이 그대로 있으면 멈춤. 영어는 data/i18n_en.js 끝에 hint.<지역>.<번호>.
- 여러 번 돌려도 같음(묶음은 통째로 바꿔 씀).
사용: python tools/add_hints_all.py"""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V13 = os.path.join(ROOT, "data", "missions_v13.js")
MJS = os.path.join(ROOT, "data", "missions.js")
FORT = os.path.join(ROOT, "js", "lab", "fort.js")
IP = os.path.join(ROOT, "data", "i18n_en.js")

REG = [("홍성", "hongseong"), ("예산", "yesan"), ("서산", "seosan"), ("보령", "boryeong"), ("당진", "dangjin"), ("태안", "taean"),
       ("금산", "geumsan"), ("부여", "buyeo"), ("청양", "cheongyang"), ("공주", "gongju"), ("서천", "seocheon"), ("논산계룡", "nonsan_gyeryong")]
FORT_NO = {13, 14, 15, 16, 17}   # 서산 우물 문제

USER = {  # 사용자가 준 문장(12-26)
 ("hongseong", 3): "속이 비고 마디가 있는 키 큰 식물이 많은 섬이에요.",
 ("hongseong", 4): "물이 빠져 땅이 드러나니 두 발이면 충분해요.",
 ("hongseong", 7): "물 위에 지은 정자인데 모서리가 여섯 개예요.",
 ("hongseong", 10): "400m보다 19m 낮아요.",
 ("yesan", 5): "추운 겨울을 그린 그림으로, 첫소리가 ㅅㅎㄷ이에요.",
 ("seosan", 7): "그 지역의 땅과 날씨 덕분에 유명해진 농산물이라는 뜻이에요.",
 ("seosan", 13): "단풍이 드는 가을에 심어요.",
 ("seosan", 14): "겨울 철새가 많이 찾아오는 서산의 그곳이에요.",
 ("boryeong", 3): "보령에서 유명한 '바다 진흙'을 영어로 부른 이름이 붙었어요.",
 ("boryeong", 5): "곡식을 고르는 농사 도구 '키'를 닮은, 아주 큰 조개예요.",
 ("geumsan", 6): "단풍이 들기 시작하는 가을에 열려요.",
 ("taean", 9): "10년의 열 배보다 더 오래 자란 나무예요.",
 ("buyeo", 1): "연못 위에 피는 분홍 꽃이 주인공이에요.",
 ("buyeo", 7): "신라 공주와 백제 총각의 사랑 이야기예요.",
 ("buyeo", 8): "부여를 도읍으로 삼았던 나라의 왕이에요.",
 ("buyeo", 9): "가지가 아래로 축 늘어지는 나무예요.",
 ("gongju", 2): "공주가 도읍이었던 나라의 때예요.",
 ("gongju", 7): "충청남도를 지나 서해로 흐르는 큰 강이에요.",
 ("cheongyang", 2): "달콤하고, 귤에 많은 영양소도 들어 있어요.",
 ("cheongyang", 5): "그해 우리나라 출렁다리 가운데 길이가 1등이었어요.",
 ("seocheon", 4): "'쪼개다'와 뜻이 비슷한 '째다'에서 온 이름이에요.",
 ("seocheon", 10): "숫자로 읽으면 25만이에요.",
}

EN = {
 "hongseong": ["It is famous for big shrimp and a kind of clam from the sea.",
  "It is held around Chuseok in autumn.",
  "The island has many tall plants that are hollow inside and have joints.",
  "When the water goes out, the ground shows, so your two feet are enough.",
  "It stays cool all year, a little above 10 degrees.",
  "It keeps things cool and damp, away from sunlight.",
  "It is a pavilion built on the water, and it has six corners.",
  'The name of this government building starts with "A".',
  "It is an animal that gives milk and is very strong.",
  "It is 19 m lower than 400 m.",
  "It is full of bumpy rocks."],
 "yesan": ["It is red and round, the main crop grown in this area.",
  "It was sold to an island in Asia, a cold country, and Southeast Asia.",
  "It is about as long as running 100 m four times.",
  "The ropes on the bridge look like a big bird spreading its wings.",
  'It is a painting of a cold winter, and its name starts with "S".',
  "It shows the life of people who carried goods on their backs and traded at markets.",
  "He taught them how to read and write.",
  "It has been known for five to six times 100 years.",
  "It is hot water, a little below 50 degrees."],
 "seosan": ["It is held inside an old fortress built of stone.",
  "It is the same as running 100 m eighteen times.",
  "It is about three times as tall as an adult.",
  "It was built on low, wide land, not on a mountain.",
  "When you peel one bulb, it splits into several cloves.",
  "One bulb has about seven cloves.",
  "It means a farm product that became famous thanks to the land and weather of that area.",
  "Its root is thick and soft.",
  "They fly in from far away in the cold, snowy season.",
  "People pick it at the seaside in the snowy season.",
  "It grows in the sea in thin, string-like shapes.",
  "People cannot grow it, so they gather it straight from the sea.",
  "It is planted in autumn, when the leaves change color.",
  "It is the place in Seosan where many winter birds come.",
  "It gets cold enough to snow and freeze water.",
  "It is a crop with a strong smell, and people eat its root.",
  "It is harvested in early summer."],
 "boryeong": ["It is held in the hot season, when vacation starts.",
  "It is soft soil gathered from where the sea water goes out.",
  "It is named after the soft, wet soil from the sea.",
  "It was the first place where artworks were set up by the beach.",
  'It is a very big shellfish shaped like a "ki," a farm tool for sorting grain.',
  "It has a lot of lean meat and little fat.",
  "Seven out of every ten are caught at this port.",
  "The road comes out of the water so you can walk on it.",
  "It is as long as running 100 m fifteen times.",
  "It shows stones dug from the ground and traces of ancient living things.",
  "It is a little less than 4,000."],
 "dangjin": ["It is the main rice grown in Dangjin's fields.",
  "It is a food made by stretching rice-flour dough long.",
  "You can see the sun come up in the morning and go down in the evening.",
  "It faces where the morning sun is first seen.",
  "It is as long as running 100 m twelve times.",
  "You can see fresh water and salt water at a glance.",
  "People kept it there to send to the rice fields.",
  "The bank winds and stretches far.",
  "It is twisted from the dry stalks left after the rice harvest."],
 "taean": ["Grains blown from the seaside piled up.",
  "It is a little longer than three times 1 km.",
  "It was made a very long time ago, after the ice melted.",
  "Salty water is pumped up and dried.",
  "It is about sixteen times 1,000.",
  "It came from a muddy flat stretching far along the sea.",
  "Your feet touch the bottom, and the bottom is not steep.",
  "They are two rocks named after a grandmother and a grandfather.",
  "These trees have grown longer than ten times 10 years.",
  "It is hard and straight, so it was used to build the king's big house."],
 "geumsan": ["It is fifteen times 100 years.",
  "There is no tall pillar holding up the bridge.",
  "The riverside cliff looks red like fire.",
  "Pebbles cover the land across the river.",
  "It is cooked with steam, then dried for a long time.",
  "It is held in autumn, when the leaves start to change color.",
  "People buy and sell roots and plants that are good for your body.",
  "It is ginseng that is simply dried without cooking."],
 "buyeo": ["The pink flower that blooms on the pond is the star.",
  "It is a boat people ride to enjoy the river view.",
  "It grows in rich land by the river.",
  "It is grown in a newly built, good place.",
  "It took as long as seeing seventeen New Years.",
  "They rebuilt the king's house and the town where Baekje people lived.",
  "It is a love story of a Silla princess and a young Baekje man.",
  "He was a king of the kingdom that had its capital in Buyeo.",
  "Its branches hang down low."],
 "cheongyang": ["Its small red fruits are dried and used as medicine.",
  "It is sweet and also has a nutrient that tangerines have a lot of.",
  "It is grown at the foot of a mountain with clean air.",
  "An imaginary animal that rides clouds and a striped wild animal appear.",
  "That year, it was number one in length among Korea's swaying bridges.",
  "A little more than 8,000 kinds of plants live there.",
  "It cares for five more than 30 kinds of rare plants.",
  "It is a place where it gets much colder after the sun goes down.",
  "It is held at the end of summer.",
  "It is 61 m higher than 500 m."],
 "gongju": ["It is a little longer than two times 1 km.",
  "It is from the time of the kingdom that had its capital in Gongju.",
  "In the daytime, people march, and they sing and dance on stage.",
  "It is a winter party where people cook nuts on a stove and eat them.",
  "The nuts are big and sweet.",
  "They only pick up the ones that come down by themselves, without shaking the tree.",
  "It is a big river that flows through Chungcheongnam-do into the West Sea.",
  "There are five times twelve rooms.",
  "It warms the room from under the floor."],
 "seocheon": ["It is the hot season with a lot of moisture in the air.",
  "It is as long as running 100 m fifteen times.",
  "It is 36 m longer than 200 m.",
  'The name comes from "jjaeda," a Korean word that means "to split."',
  "It is a place to ask what you wonder about the sea and find answers.",
  "It is a place in salty water where seaweed is grown.",
  "They come in the cold, snowy season.",
  "TV series and big-screen works were filmed there.",
  "In the middle of spring, the leaves are a fresh color.",
  "Read as a number, it is two hundred fifty thousand."],
 "nonsan_gyeryong": ["It is a swaying path you walk on over the lake.",
  "The water is clear, and the sky turns red at sunset.",
  "It is one of the five special products, made by drying fruit.",
  "You enjoy a salty preserved food and a sweet root crop together.",
  "At least four out of ten come here.",
  "It is held in the season when leaves change color.",
  "It is number one in production among all regions.",
  "It is a little less than 100 years.",
  "They are sweet, and they do not get soft easily."],
}

rows, errs = [], []
for kname, rid in REG:
    path = os.path.join(ROOT, "helpy", "17차", "힌트_%s.md" % kname)
    for line in open(path, encoding="utf-8"):
        if not re.match(r"^\|\s*\d+\s*\|", line): continue
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        no, q, ans, hint = int(c[0]), c[2], c[3], c[4]
        src = "helpy/17차"
        if (rid, no) in USER: hint, src = USER[(rid, no)], "사용자 12-26"
        if ans in hint: errs.append("%s %d: 힌트에 정답 '%s'" % (rid, no, ans))
        en = EN[rid][no - 1] if no - 1 < len(EN[rid]) else None
        if not en: errs.append("%s %d: 영어 없음" % (rid, no))
        rows.append((rid, no, q, ans, hint, en, src))
for rid in EN:
    n = sum(1 for r in rows if r[0] == rid)
    if n != len(EN[rid]): errs.append("%s: 표 %d줄 · 영어 %d줄" % (rid, n, len(EN[rid])))

# 문제 글이 자료에 있는지(문제·정답 둘 다 글자로)
v13 = open(V13, encoding="utf-8", newline="").read()
mjs = open(MJS, encoding="utf-8").read()
fort = open(FORT, encoding="utf-8", newline="").read()
for rid, no, q, ans, *_ in rows:
    src_txt = fort if (rid == "seosan" and no in FORT_NO) else (mjs if rid in ("hongseong", "yesan") else v13)
    if json.dumps(q, ensure_ascii=False) not in src_txt: errs.append("%s %d: 문제 글을 자료에서 못 찾음: %s" % (rid, no, q))
    if json.dumps(ans, ensure_ascii=False) not in src_txt: errs.append("%s %d: 정답 글을 자료에서 못 찾음: %s" % (rid, no, ans))
if errs:
    print("멈춤:"); print("\n".join(errs)); sys.exit(1)

# 1) missions_v13.js 끝 묶음
B0, B1 = "/* ===== 17차 힌트 시작", "/* ===== 17차 힌트 끝 ===== */"
eol = "\r\n" if "\r\n" in v13 else "\n"
if B0 in v13: v13 = v13[:v13.index(B0)].rstrip() + eol
out = [B0 + " (tools/add_hints_all.py 가 만듦. 손으로 고치지 말고 도구를 고쳐 다시 돌림) =====",
       "   문제+정답 → 힌트. 불러올 때 지역 퀴즈(quiz·quizAlt)의 hint 칸을 채움(이미 hint 가 있으면 그대로). 천안·아산은 data/missions.js 에 바로 있음. */",
       "(function () {", '  "use strict";', "  var M = window.MISSIONS || {}, H = {"]
by = {}
for r in rows:
    if r[0] == "seosan" and r[1] in FORT_NO: continue
    by.setdefault(r[0], []).append(r)
rids = list(by)
for i, rid in enumerate(rids):
    out.append("    %s: {" % rid)
    for j, (_, no, q, ans, hint, en, src) in enumerate(by[rid]):
        out.append("      %s: %s%s   // %d" % (json.dumps(q + "|" + ans, ensure_ascii=False), json.dumps(hint, ensure_ascii=False), "," if j < len(by[rid]) - 1 else "", no))
    out.append("    }" + ("," if i < len(rids) - 1 else ""))
out += ["  };",
        "  Object.keys(H).forEach(function (rid) {",
        "    var m = M[rid]; if (!m || !m.rounds) return;",
        "    m.rounds.forEach(function (r) {",
        "      [r.quiz].concat(r.quizAlt || []).forEach(function (z) {",
        "        if (!z || z.hint || !z.choices) return;",
        '        var h = H[rid][z.q + "|" + z.choices[z.answer]]; if (h) z.hint = h;',
        "      });", "    });", "  });", "})();", B1, ""]
open(V13, "w", encoding="utf-8", newline="").write(v13 + eol.join(out))

# 2) fort.js 우물 문제
feol = "\r\n" if "\r\n" in fort else "\n"
fl = fort.split(feol); nf = 0
for rid, no, q, ans, hint, *_ in rows:
    if not (rid == "seosan" and no in FORT_NO): continue
    for k, l in enumerate(fl):
        if l.lstrip().startswith("{ q: " + json.dumps(q, ensure_ascii=False)):
            if "hint:" in l: break
            e = l.rstrip().rstrip(",")
            comma = l.rstrip().endswith(",")
            e = e[:e.rfind("}")].rstrip() + ", hint: " + json.dumps(hint, ensure_ascii=False) + " }"
            fl[k] = e + ("," if comma else ""); nf += 1; break
open(FORT, "w", encoding="utf-8", newline="").write(feol.join(fl))

# 3) 영어
t = open(IP, encoding="utf-8").read()
have = set(re.findall(r'^\s*"([^"]+)":\s*\{', t, re.M))
n = max(int(x) for x in re.findall(r'"n":(\d+)', t))
add = []
for rid, no, q, ans, hint, en, src in rows:
    key = "hint.%s.%d" % (rid, no)
    if key in have: continue
    n += 1
    f = "js/lab/fort.js" if (rid == "seosan" and no in FORT_NO) else ("data/missions.js" if rid in ("hongseong", "yesan") else "data/missions_v13.js")
    add.append('  %s: {"n":%d,"file":"%s","source":%s,"ko":%s,"en":%s}' % (json.dumps(key), n, f, json.dumps(src, ensure_ascii=False), json.dumps(hint, ensure_ascii=False), json.dumps(en, ensure_ascii=False)))
if add:
    k = t.rstrip().rfind("};")
    t = t[:k].rstrip() + ",\n" + ",\n".join(add) + "\n};\n"
    open(IP, "w", encoding="utf-8", newline="\r\n").write(t)
print("힌트", len(rows), "· 우물 문제에 넣음", nf, "· 영어 줄", len(add))
