# -*- coding: utf-8 -*-
"""12-26 새 게임 영어: 공주 3판 ferry.js(새로 만듦) · 서천 2판 mosirun.js · data/missions_v13.js 의 두 판 글.
- 사전에 같은 한국어가 이미 있으면 건너뜀(여러 번 돌려도 같음). {n} 은 숫자 자리(js/i18n.js 틀).
- 이어 붙인 글(" · ", " / ")과 여러 문장은 js/i18n.js 가 토막·문장마다 바꾸므로 토막·문장만 넣어도 됨.
사용: python tools/add_en_1226b.py"""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IP = os.path.join(ROOT, "data", "i18n_en.js")
F, M, R = "js/lab/ferry.js", "data/missions_v13.js", "js/lab/mosirun.js"
ROWS = [
 # ---- 공주 3판 ferry
 ("lab.ferry2.title", F, "고마나루 나룻배 사공", "Gomanaru Ferry Rower"),
 ("lab.ferry2.rule", F, "눌러서 노를 저어 나무 사이로 지나가요!", "Tap to row and pass between the trees!"),
 ("lab.ferry2.how1", F, "누르면 위로", "Tap: go up"),
 ("lab.ferry2.how2", F, "가만히 있으면 아래로", "Do nothing: drift down"),
 ("lab.ferry2.how3", F, "위아래 나무 사이로 지나기", "Pass between the trees above and below"),
 ("lab.ferry2.how4", F, "알밤 5개 = 하트 1개", "5 chestnuts = 1 heart"),
 ("lab.ferry2.step1", F, "눌러서 위로 올라가기", "Tap to row up"),
 ("lab.ferry2.step3", F, "나무 사이로 지나기", "Pass between the trees"),
 ("lab.ferry2.item1", F, "나룻배", "Ferry boat"),
 ("lab.ferry2.item2", F, "나무", "Trees"),
 ("lab.ferry2.item3", F, "알밤", "Chestnuts"),
 ("lab.ferry2.win", F, "고마나루에 도착했어요!", "You arrived at Gomanaru!"),
 ("lab.ferry2.lose", F, "나무 {n}곳을 지났어요.", "You passed {n} trees."),
 ("lab.ferry2.nut5", F, "알밤 5개!", "5 chestnuts!"),
 ("lab.ferry2.combo", F, "{n}번 연속!", "{n} in a row!"),
 ("lab.ferry2.dock", F, "고마나루", "Gomanaru"),
 ("lab.ferry2.hud1", F, "나무 {n}", "Trees {n}"),
 ("lab.ferry2.hud2", F, "알밤 {n}", "Chestnuts {n}"),
 ("lab.ferry2.hud3", F, "연속 {n}", "Streak {n}"),
 ("lab.ferry2.start", F, "누르면 노를 저어 위로 올라가요", "Tap to row up"),
 ("lab.ferry2.arrive", F, "고마나루 도착!", "Arrived at Gomanaru!"),
 ("gongju.r3.howto2", M, "누르면 노를 저어 위로 올라가고, 가만히 있으면 물살에 밀려 아래로 내려가요. 위아래 나무 사이로 지나가요. 알밤 5개를 모으면 하트가 1개 늘어요. 끝까지 가면 고마나루에 도착해요!",
  "Tap to row up. If you do nothing, the current pushes you down. Pass between the trees above and below. Collect 5 chestnuts to get 1 more heart. Reach the end to arrive at Gomanaru!"),
 ("gongju.r3.howto2.s1", M, "누르면 노를 저어 위로 올라가고, 가만히 있으면 물살에 밀려 아래로 내려가요.", "Tap to row up. If you do nothing, the current pushes you down."),
 ("gongju.r3.howto2.s2", M, "위아래 나무 사이로 지나가요.", "Pass between the trees above and below."),
 ("gongju.r3.howto2.s3", M, "알밤 5개를 모으면 하트가 1개 늘어요.", "Collect 5 chestnuts to get 1 more heart."),
 ("gongju.r3.howto2.s4", M, "끝까지 가면 고마나루에 도착해요!", "Reach the end to arrive at Gomanaru!"),
 # ---- 천안 1판 snake 윗줄(영어 화면에 한글로 남던 것)
 ("snake.hud.deliv", "js/mission/templates/snake.js", "배달 {n}번", "Deliveries {n}"),
 ("snake.bump.wall", "js/mission/templates/snake.js", "-{n} 벽", "-{n} Wall"),
 ("snake.bump.pack", "js/mission/templates/snake.js", "-{n} 짐", "-{n} Bundle"),
 ("snake.bump.wall0", "js/mission/templates/snake.js", "벽", "Wall"),
 ("snake.bump.pack0", "js/mission/templates/snake.js", "짐", "Bundle"),
 # ---- 서천 2판 mosirun
 ("lab.mosirun.title", R, "모시 배달 리듬 달리기", "Mosi Delivery Rhythm Run"),
 ("lab.mosirun.rule", R, "박자에 맞춰 눌러서 뛰어넘어요!", "Tap to the beat to jump over!"),
 ("lab.mosirun.how1", R, "박자에 맞춰 누르면 점프", "Tap to the beat to jump"),
 ("lab.mosirun.how2", R, "하늘에서는 누르는 동안 위로", "In the sky, hold to go up"),
 ("lab.mosirun.how3", R, "부딪히면 그 구간부터 다시", "If you crash, restart that part"),
 ("lab.mosirun.step1", R, "박자에 맞춰 눌러 점프", "Tap to the beat to jump"),
 ("lab.mosirun.item1", R, "모시 배달 토끼", "Mosi delivery rabbit"),
 ("lab.mosirun.item2", R, "뛰어넘을 것", "Things to jump over"),
 ("lab.mosirun.sec1", R, "모시 마을", "Mosi Village"),
 ("lab.mosirun.sec2", R, "신성리 갈대밭", "Sinseong-ri Reed Field"),
 ("lab.mosirun.sec3", R, "모시 천을 타고 훨훨", "Flying on mosi cloth"),
 ("lab.mosirun.hud1", R, "{n}구간 {name}", "Part {n}: {name}"),
 ("lab.mosirun.hud2", R, "딱 {n}번", "Perfect {n}"),
 ("lab.mosirun.hud3", R, "다시 {n}번", "Retries {n}"),
 ("lab.mosirun.win", R, "모시를 잘 배달했어요!", "You delivered the mosi!"),
 ("lab.mosirun.perfect", R, "딱 맞은 박자 {n}번.", "Perfect beats: {n}."),
 ("lab.mosirun.lose", R, "모시 배달을 {n}% 했어요.", "You delivered {n}% of the mosi."),
 ("lab.mosirun.great", R, "딱 좋아요!", "Perfect!"),
 ("lab.mosirun.good", R, "좋아요", "Good"),
 ("lab.mosirun.easy", R, "조금 쉬워졌어요!", "It got a little easier!"),
 ("lab.mosirun.save", R, "저장 지점!", "Checkpoint!"),
 ("lab.mosirun.retry", R, "다시 해 봐요!", "Try again!"),
 ("lab.mosirun.fly", R, "누르는 동안 위로, 떼면 아래로", "Hold to go up, let go to go down"),
 ("lab.mosirun.tap", R, "노란 점이 고리에 들어올 때 눌러요!", "Tap when the yellow dot enters the ring!"),
 ("seocheon.r2.howto2", M, "노란 점이 고리에 들어올 때 누르면 점프해요. 하늘에서는 누르는 동안 위로 올라가요. 부딪히면 그 구간부터 다시 해요.",
  "Tap when the yellow dot enters the ring to jump. In the sky, hold to rise. If you crash, you start that part again."),
 ("seocheon.r2.howto2.s1", M, "노란 점이 고리에 들어올 때 누르면 점프해요.", "Tap when the yellow dot enters the ring to jump."),
 ("seocheon.r2.howto2.s2", M, "하늘에서는 누르는 동안 위로 올라가요.", "In the sky, hold to rise."),
 ("seocheon.r2.howto2.s3", M, "부딪히면 그 구간부터 다시 해요.", "If you crash, you start that part again."),
]
norm = lambda s: re.sub(r"\s+", " ", s).strip()
t = open(IP, encoding="utf-8").read()
have_ko = set(norm(json.loads(m.group(1))) for m in re.finditer(r'"ko":("(?:[^"\\]|\\.)*")', t))
have_key = set(re.findall(r'^\s*"([^"]+)":\s*\{', t, re.M))
n = max(int(x) for x in re.findall(r'"n":(\d+)', t))
add = []
for key, f, ko, en in ROWS:
    if norm(ko) in have_ko or key in have_key: continue
    n += 1; have_ko.add(norm(ko))
    add.append('  %s: {"n":%d,"file":"%s","source":"12-26","ko":%s,"en":%s}' % (json.dumps(key), n, f, json.dumps(ko, ensure_ascii=False), json.dumps(en, ensure_ascii=False)))
if add:
    k = t.rstrip().rfind("};")
    t = t[:k].rstrip() + ",\n" + ",\n".join(add) + "\n};\n"
    open(IP, "w", encoding="utf-8", newline="\r\n").write(t)
print("영어 줄 더함", len(add), "/", len(ROWS))
