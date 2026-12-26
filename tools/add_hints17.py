# -*- coding: utf-8 -*-
"""헬피 17차 천안·아산 힌트를 data/missions.js 의 quiz·quizAlt 에 hint 칸으로 넣고, 영어 줄을 data/i18n_en.js 끝에 더함.
- 짝 맞추기: 번호가 아니라 "문제 글 + 정답 글"로 찾음(태극기 7개는 문제가 같아 정답으로 구분). 못 찾거나 둘 이상이면 멈춤.
- 이미 hint 가 있는 문제는 건너뜀(여러 번 돌려도 같음).
- 힌트 글: helpy/17차/힌트_천안.md·힌트_아산.md. 단 천안 1·7·10~16, 아산 1·4·8·13·14 는 12-26 사용자가 준 문장.
- 영어: 첫소리(초성) 힌트는 영어 보기의 첫 글자로(다른 보기와 겹치면 둘째 글자까지).
사용: python tools/add_hints17.py"""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MP = os.path.join(ROOT, "data", "missions.js")
IP = os.path.join(ROOT, "data", "i18n_en.js")

# (지역, 번호, 문제, 정답, 한국어 힌트, 영어 힌트, 출처)
U = "사용자 12-26"
H = "helpy/17차"
HINTS = [
 ("cheonan", 1, "천안삼거리는 어디로 가는 길이 갈라지던 곳일까요?", "서울·경상도·전라도",
  "서울에서 남쪽으로 내려가는 길이에요. 강원도로 가는 길은 아니에요.", "It is the road going south from Seoul. It does not go to Gangwon-do.", U),
 ("cheonan", 2, "천안삼거리공원 곳곳에 있어 이 공원을 대표하는 나무는 무엇일까요?", "능수버들",
  "가지가 머리카락처럼 아래로 길게 늘어져요.", "Its branches hang down long, like hair.", H),
 ("cheonan", 3, "천안삼거리공원 연못가에 있는 누각은 무엇일까요?", "영남루",
  "누각 이름의 첫소리가 ㅇㄴㄹ이에요.", 'Its name starts with "Y".', H),
 ("cheonan", 4, "성성호수공원은 원래 무엇을 하던 곳일까요?", "농사에 쓸 물을 모아 두던 곳",
  "논에 대려고 둑으로 막아 둔 곳이었어요.", "A bank held water here for the rice fields.", H),
 ("cheonan", 5, "성성호수공원에 사는 금개구리는 어떤 동물일까요?", "멸종 위기 동물",
  "사라질까 걱정해 보호하는 동물이에요.", "People protect it because they worry it may disappear.", H),
 ("cheonan", 6, "천안 호두과자는 언제쯤 시작되었을까요?", "1930년대",
  "철도역 근처에서 팔기 시작한 지 90여 년쯤 됐어요.", "People started selling it near the train station about 90 years ago.", H),
 ("cheonan", 7, "광덕산의 높이는 얼마일까요?", "699m",
  "700m보다 딱 1m 낮아요.", "It is just 1 m lower than 700 m.", U),
 ("cheonan", 8, "광덕산은 어느 계절에 경관이 아름다울까요?", "봄·여름·가을·겨울 모두",
  "일 년 내내 등산객이 찾는 산이에요.", "Hikers visit this mountain all year round.", H),
 ("cheonan", 9, "아라리오조각광장에 설치된 작품은 몇 점일까요?", "28점",
  "서른보다 두 개 적은 수만큼 놓여 있어요.", "The number is two less than thirty.", H),
 ("cheonan", 10, "이 태극기의 이름은 무엇일까요?", "데니 태극기",
  "이 태극기를 간직했던 미국 사람의 이름이 붙었어요.", "It is named after the American who kept this flag.", U),
 ("cheonan", 11, "이 태극기의 이름은 무엇일까요?", "김구 서명문 태극기",
  "독립운동가가 글을 쓰고 자기 이름을 적은 태극기예요.", "An independence fighter wrote words on this flag and signed his name.", U),
 ("cheonan", 12, "이 태극기의 이름은 무엇일까요?", "불원복 태극기",
  "'머지않아 나라를 되찾는다'는 뜻의 한자 세 글자가 적혀 있어요.", "It has three Chinese characters that mean 'We will soon get our country back.'", U),
 ("cheonan", 13, "이 태극기의 이름은 무엇일까요?", "대한민국 임시의정원 태극기",
  "지금의 국회처럼 모여서 회의하던 곳의 이름이 붙었어요.", "It is named after a place where people met to talk, like today's National Assembly.", U),
 ("cheonan", 14, "이 태극기의 이름은 무엇일까요?", "뉴욕 월도프 아스토리아 호텔 게양 태극기",
  "미국의 큰 도시에서 손님들이 묵는 건물에 걸렸던 태극기예요.", "It hung in a building where guests stay, in a big American city.", U),
 ("cheonan", 15, "이 태극기의 이름은 무엇일까요?", "남상락 자수 태극기",
  "실과 바늘로 수를 놓아 만든 태극기예요.", "It was made by sewing with thread and a needle.", U),
 ("cheonan", 16, "이 태극기의 이름은 무엇일까요?", "한국광복군 서명문 태극기",
  "나라를 되찾으려던 군인들이 이름과 글을 남긴 태극기예요.", "Soldiers who fought to win back the country wrote their names and words on it.", U),
 ("asan", 1, "임금이 궁궐을 떠나 잠시 머물던 곳은 어디일까요?", "임시 궁궐",
  "왕이 사는 집과 같은 곳인데, 잠깐만 쓰던 곳이에요.", "It is like a king's home, but it was used only for a short time.", U),
 ("asan", 2, "세종이 온양온천을 찾은 까닭은 무엇일까요?", "눈병을 치료하려고",
  "1433년 세종이 고치려 한 병은 보는 것과 관련 있어요.", "In 1433, the illness King Sejong wanted to cure had to do with seeing.", H),
 ("asan", 3, "온양행궁에는 무엇이 있었을까요?", "온천욕을 하는 탕실",
  "행궁 안에는 따뜻한 물에 몸을 담그는 방이 있었어요.", "Inside, there was a room for sitting in warm water.", H),
 ("asan", 4, "신정호수는 몇 년에 만들어졌을까요?", "1926년",
  "2026년에 딱 100살이 된 호수예요.", "The lake turned exactly 100 years old in 2026.", U),
 ("asan", 5, "신정호수에서 볼 수 있는 것은 무엇일까요?", "음악분수공원",
  "노래에 맞춰 물줄기가 춤추는 곳이 있어요.", "There is a place where water dances to music.", H),
 ("asan", 6, "아산 외암마을에 대해 맞는 것은?", "지금도 사람이 사는 마을이에요",
  "빈집만 남은 곳이 아니라 주민이 실제로 살고 있어요.", "It is not just empty houses. People really live there.", H),
 ("asan", 7, "외암마을이라는 이름은 어디에서 왔을까요?", "이간이 지은 호 '외암'에서",
  "마을 이름은 옛 학자가 지은 또 다른 이름에서 왔어요.", "The village name came from another name an old scholar gave himself.", H),
 ("asan", 8, "외암마을을 지나 흐르는 냇물은 어느 산에서 시작될까요?", "설화산",
  "산 이름의 첫소리가 ㅅㅎㅅ이에요.", 'Its name starts with "S".', U),
 ("asan", 9, "외암마을은 얼마나 오랜 역사를 간직했을까요?", "500년",
  "100년의 다섯 배쯤 되는 세월을 간직했어요.", "Its history is about five times 100 years.", H),
 ("asan", 10, "외암마을은 무엇이라고 불릴까요?", "살아있는 민속박물관",
  "옛 집과 생활 모습을 그대로 지닌 채 사람이 사는 곳이에요.", "People live there, keeping the old houses and old ways of life.", H),
 ("asan", 11, "지중해마을은 몇 동의 건물로 이루어져 있을까요?", "66동",
  "60보다 여섯 동 더 많은 건물이 모여 있어요.", "There are six more buildings than 60.", H),
 ("asan", 12, "지중해마을 건물의 특징은 무엇일까요?", "파란 지붕과 하얀 벽",
  "지붕은 맑은 하늘빛, 벽은 구름빛이에요.", "The roofs are the color of a clear sky, and the walls are the color of clouds.", H),
 ("asan", 13, "이순신 장군을 기억하려고 만든, 아산에 있는 곳은 어디일까요?", "현충사",
  "첫소리가 ㅎㅊㅅ이에요.", 'Its name starts with "Hy".', U),
 ("asan", 14, "영인산자연휴양림의 넓이는 얼마일까요?", "39만 평",
  "40만 평에서 1만 평이 모자라요.", "It is 10,000 pyeong less than 400,000 pyeong.", U),
 ("asan", 15, "영인산자연휴양림에서 묵을 수 있는 곳은 무엇일까요?", "숲속의 집",
  "나무 사이에 지은 숙소에서 잘 수 있어요.", "You can sleep in a lodge built among the trees.", H),
]

raw = open(MP, encoding="utf-8", newline="").read()
eol = "\r\n" if "\r\n" in raw else "\n"
lines = raw.split(eol)

def region_range(rid):
    s = next(i for i, l in enumerate(lines) if l.startswith("window.MISSIONS.%s = {" % rid))
    e = next((i for i in range(s + 1, len(lines)) if lines[i].startswith("window.MISSIONS.")), len(lines))
    return s, e

def block(i):
    """i 줄의 q: 부터 explain: 이 있는 줄까지"""
    j = i
    while "explain:" not in lines[j]: j += 1
    return j

added, skipped, errs = 0, 0, []
for rid, no, q, ans, hko, hen, src in HINTS:
    s, e = region_range(rid)
    hits = []
    for i in range(s, e):
        if 'q: ' + json.dumps(q, ensure_ascii=False) not in lines[i]: continue
        j = block(i)
        txt = " ".join(lines[i:j + 1])
        ch = json.loads(re.search(r"choices:\s*(\[.*?\])", txt).group(1))
        a = int(re.search(r"answer:\s*(\d+)", txt).group(1))
        if ch[a] == ans: hits.append((i, j))
    if len(hits) != 1:
        errs.append("%s %d: 찾은 수 %d (%s / %s)" % (rid, no, len(hits), q, ans)); continue
    i, j = hits[0]
    if any("hint:" in lines[k] for k in range(i, j + 1)) or (j + 1 < len(lines) and re.match(r"^\s*hint:", lines[j + 1])):
        skipped += 1; continue
    hj = json.dumps(hko, ensure_ascii=False)
    if i == j:   # 한 줄 문제: 마지막 } 앞에
        k = lines[i].rfind("}")
        lines[i] = lines[i][:k].rstrip() + ", hint: " + hj + " " + lines[i][k:]
    else:        # 여러 줄 문제: explain 줄 끝에 쉼표 + 다음 줄에 hint
        ind = re.match(r"^\s*", lines[j]).group(0)
        lines[j] = lines[j].rstrip() + ","
        lines.insert(j + 1, ind + "hint: " + hj)
    added += 1

if errs:
    print("멈춤 — 짝을 못 맞춘 것:"); print("\n".join(errs)); sys.exit(1)
open(MP, "w", encoding="utf-8", newline="").write(eol.join(lines))

# 영어 줄
t = open(IP, encoding="utf-8").read()
have_keys = set(re.findall(r'^\s*"([^"]+)":\s*\{', t, re.M))
n = max(int(x) for x in re.findall(r'"n":(\d+)', t))
rows = []
for rid, no, q, ans, hko, hen, src in HINTS:
    key = "hint.%s.%d" % (rid, no)
    if key in have_keys: continue
    n += 1
    rows.append('  %s: {"n":%d,"file":"data/missions.js","source":%s,"ko":%s,"en":%s}' % (
        json.dumps(key), n, json.dumps(src, ensure_ascii=False), json.dumps(hko, ensure_ascii=False), json.dumps(hen, ensure_ascii=False)))
if rows:
    k = t.rstrip().rfind("};")
    t = t[:k].rstrip() + ",\n" + ",\n".join(rows) + "\n};\n"
    open(IP, "w", encoding="utf-8", newline="\r\n").write(t)
print("힌트 넣음", added, "· 이미 있음", skipped, "· 영어 줄", len(rows))
