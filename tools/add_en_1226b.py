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
 # ---- 12-26 마무리: 새 게임 설명 화면 작은 그림 이름(사용자가 준 영어)
 ("items.jinmyosu", M, "진묘수", "Jinmyosu (stone guardian)"),
 ("items.albam", M, "알밤", "Chestnut"),
 ("items.mosiglide", M, "모시 천 타기", "Glide on ramie cloth"),
 # ---- 천안 1판 snake 윗줄(영어 화면에 한글로 남던 것)
 ("snake.hud.deliv", "js/mission/templates/snake.js", "배달 {n}번", "Deliveries {n}"),
 ("snake.bump.wall", "js/mission/templates/snake.js", "-{n} 벽", "-{n} Wall"),
 ("snake.bump.pack", "js/mission/templates/snake.js", "-{n} 짐", "-{n} Bundle"),
 ("snake.bump.wall0", "js/mission/templates/snake.js", "벽", "Wall"),
 ("snake.bump.pack0", "js/mission/templates/snake.js", "짐", "Bundle"),
 ("snake.halt", "js/mission/templates/snake.js", "길이 막혔어요. 갈 쪽을 눌러요", "The path is blocked. Press where to go."),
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
# ---- 공주 1판 gateflag: order() 가 만드는 구령을 모두(js/lab/gateflag.js 23~31줄과 같은 짜임). 영어도 뜻이 하나가 되게 짧게
G = "js/lab/gateflag.js"
KO = {0: "청기", 1: "백기"}; EN = {0: "blue", 1: "white"}; CAP = lambda s: s[0].upper() + s[1:]
for f in (0, 1):
    o = 1 - f
    for upf in (False, True):
        act, actE = ("내려", "down") if upf else ("올려", "up")
        notv, notE = ("내리지", "lower") if upf else ("올리지", "raise")
        ROWS.append(("gate.%d%d.a" % (f, upf), G, "%s %s!" % (KO[f], act), "%s %s!" % (CAP(EN[f]), actE)))
        ROWS.append(("gate.%d%d.b" % (f, upf), G, "%s %s 마!" % (KO[f], notv), "Don't %s %s!" % (notE, EN[f])))
        ROWS.append(("gate.%d%d.c" % (f, upf), G, "%s 말고 %s %s!" % (KO[o], KO[f], act), "Not %s, %s %s!" % (EN[o], EN[f], actE)))
        for upo in (False, True):
            notO, notOE = ("내리지", "lower") if upo else ("올리지", "raise")
            doE = "lower" if upf else "raise"
            ROWS.append(("gate.%d%d%d.d" % (f, upf, upo), G, "%s %s 말고 %s %s!" % (KO[o], notO, KO[f], act), "Don't %s %s, %s %s!" % (notOE, EN[o], doE, EN[f])))
            ROWS.append(("gate.%d%d%d.e" % (f, upf, upo), G, "%s %s, %s %s 마!" % (KO[f], "내리고" if upf else "올리고", KO[o], notO), "%s %s, don't %s %s!" % (CAP(EN[f]), actE, notOE, EN[o])))
for a, aE in (("올려", "up"), ("내려", "down")):
    ROWS.append(("gate.both." + aE, G, "둘 다 %s!" % a, "Both %s!" % aE))
for b0, b0E in (("올리고", "up"), ("내리고", "down")):
    for b1, b1E in (("올려", "up"), ("내려", "down")):
        ROWS.append(("gate.bw.%s.%s" % (b0E, b1E), G, "청기 %s 백기 %s!" % (b0, b1), "Blue %s, white %s!" % (b0E, b1E)))
for i, (u0, u1) in enumerate(((0, 0), (0, 1), (1, 0), (1, 1))):
    ROWS.append(("gate.ans.%d" % i, G, "정답: 청기 %s 백기 %s" % ("↑" if u0 else "↓", "↑" if u1 else "↓"), "Answer: Blue %s  White %s" % ("↑" if u0 else "↓", "↑" if u1 else "↓")))
ROWS += [
 ("gate.still", G, "둘 다 가만히!", "Both stay still!"),
 ("gate.ready", G, "준비!", "Ready!"),
 ("gate.streak", G, "{n}연속!", "{n} in a row!"),
 ("gate.fast", G, "빠르다!", "Fast!"),
 ("gate.nice", G, "좋아요!", "Nice!"),
 ("gate.btnL", G, "← 청기", "← Blue"),
 ("gate.btnR", G, "백기 →", "White →"),
 ("gate.tapdown", G, "눌러서 내리기", "Tap to lower"),
 ("gate.tapup", G, "눌러서 올리기", "Tap to raise"),
 ("gate.hud1", G, "구령 {n}", "Call {n}"),
 ("gate.hud2", G, "{n}연속", "Streak {n}"),
 ("gate.res1", G, "구령 {n}번을 맞혔어요.", "You got {n} calls right."),
 ("gate.res2", G, "가장 길게 {n}연속!", "Best streak: {n}!"),
 ("gate.fact", G, "공산성은 금강 가에 있는 백제 왕성이고 성벽이 2.6km 이어져요.", "Gongsanseong is a Baekje royal fortress by the Geumgang River, and its walls stretch 2.6 km."),
 ("gate.title", G, "공산성 수문장 깃발 놀이", "Gongsanseong Gatekeeper Flag Game"),
 ("gate.rule", G, "구령을 끝까지 듣고 알맞은 깃발만 움직여요!", "Listen to the whole call and move only the right flag!"),
 ("gate.how1", G, "← 청기 올리고 내리기", "← Raise or lower blue"),
 ("gate.how2", G, "→ 백기 올리고 내리기", "→ Raise or lower white"),
 ("gate.how3", G, "‘말고’와 ‘마!’를 조심하기", "Watch out for “not” and “don't”"),
 ("gate.step3", G, "‘말고’와 ‘마!’ 조심하기", "Watch out for “not” and “don't”"),
 ("gate.item1", G, "백제 수문장", "Baekje gatekeeper"),
 ("gate.item2", G, "병사", "Soldiers"),
 ("gate.item3", G, "백성", "Townspeople"),
 ("gongju.r1.howto2", M, "청기나 백기를 눌러 올리고 내려요. '말고'가 나오면 뒤에 나온 깃발만 움직이고, '마!'로 끝나면 가만히 있어요. 세 번 틀리면 끝나요.",
  "Tap blue or white to raise or lower it. After “not,” move only the flag that comes next. If the call ends with “don't,” stay still. Three mistakes and the game ends."),
 ("gongju.r1.howto2.s1", M, "청기나 백기를 눌러 올리고 내려요.", "Tap blue or white to raise or lower it."),
 ("gongju.r1.howto2.s2", M, "'말고'가 나오면 뒤에 나온 깃발만 움직이고, '마!'로 끝나면 가만히 있어요.", "After “not,” move only the flag that comes next. If the call ends with “don't,” stay still."),
 ("gongju.r1.howto2.s3", M, "세 번 틀리면 끝나요.", "Three mistakes and the game ends."),
 ("gongju.end2", M, "공산성 성문에서 구령대로 깃발을 들고, 군밤을 구워 손님에게 팔고, 나무 사이로 나룻배를 저어 고마나루에 닿았어요.",
  "You raised flags on command at the Gongsanseong gate, roasted and sold chestnuts, and rowed between the trees to Gomanaru."),
 # ---- 공주 2판 roast
 ("roast.title", "js/lab/roast.js", "군밤 장인", "Roasted Chestnut Master"),
 ("roast.rule", "js/lab/roast.js", "밤을 알맞게 굽고 주문대로 맛과 포장을 골라 줘요!", "Roast chestnuts just right, then pick the flavor and wrapping each order asks for!"),
 ("roast.how1", "js/lab/roast.js", "초록 칸에서 화로를 눌러 뒤집기·담기", "Tap the stove in the green zone to flip or take out"),
 ("roast.how2", "js/lab/roast.js", "손님 주문대로 맛과 포장 고르기", "Pick the flavor and wrapping the customer orders"),
 ("roast.how3", "js/lab/roast.js", "손님을 눌러 건네기", "Tap the customer to hand it over"),
 ("roast.step1", "js/lab/roast.js", "초록 칸에서 눌러 뒤집고 담기", "Tap in the green zone to flip and take out"),
 ("roast.step2", "js/lab/roast.js", "주문대로 맛과 포장 고르기", "Pick flavor and wrapping as ordered"),
 ("roast.item2", "js/lab/roast.js", "맛", "Flavor"),
 ("roast.item3", "js/lab/roast.js", "포장", "Wrapping"),
 ("roast.item4", "js/lab/roast.js", "손님", "Customers"),
 ("roast.f0", "js/lab/roast.js", "그냥", "Plain"),
 ("roast.f1", "js/lab/roast.js", "꿀", "Honey"),
 ("roast.f2", "js/lab/roast.js", "콩고물", "Bean"),
 ("roast.p0", "js/lab/roast.js", "봉지", "Bag"),
 ("roast.p1", "js/lab/roast.js", "선물 상자", "Gift box"),
 ("roast.res1", "js/lab/roast.js", "손님 {n}명에게 군밤을 팔았어요.", "You sold roasted chestnuts to {n} customers."),
 ("roast.res2", "js/lab/roast.js", "노릇노릇 {n}번!", "Golden brown {n} times!"),
 ("roast.group", "js/lab/roast.js", "단체 손님이 왔어요!", "A big group is here!"),
 ("roast.raw", "js/lab/roast.js", "아직 덜 익었어요", "Not cooked yet"),
 ("roast.gold", "js/lab/roast.js", "노릇노릇!", "Golden brown!"),
 ("roast.need", "js/lab/roast.js", "밤이 {n}개 더 필요해요", "You need {n} more chestnuts"),
 ("roast.wflav", "js/lab/roast.js", "맛이 달라요", "Wrong flavor"),
 ("roast.wpack", "js/lab/roast.js", "포장이 달라요", "Wrong wrapping"),
 ("roast.groupok", "js/lab/roast.js", "단체 손님 성공!", "Group order done!"),
 ("roast.thanks", "js/lab/roast.js", "고마워요!", "Thank you!"),
 ("roast.burnt", "js/lab/roast.js", "탔어요! 눌러서 치워요", "Burnt! Tap to clear it"),
 ("roast.left", "js/lab/roast.js", "손님이 떠났어요", "The customer left"),
 ("roast.cnt", "js/lab/roast.js", "×{n} 단체", "×{n} group"),
 ("roast.flip", "js/lab/roast.js", "뒤집기!", "Flip!"),
 ("roast.take", "js/lab/roast.js", "담기!", "Take out!"),
 ("roast.clear", "js/lab/roast.js", "치우기", "Clear"),
 ("roast.add", "js/lab/roast.js", "밤 올리기", "Add chestnut"),
 ("roast.stock", "js/lab/roast.js", "구운 밤 {n}개", "Roasted: {n}"),
 ("roast.hud1", "js/lab/roast.js", "손님 {n}", "Customers {n}"),
 ("roast.hud2", "js/lab/roast.js", "실수 {n}", "Mistakes {n}"),
 ("roast.hud3", "js/lab/roast.js", "{n}초", "{n}s"),
 ("gongju.r2.howto2", M, "막대가 노란 칸이나 초록 칸에 올 때 화로를 눌러 뒤집고, 한 번 더 눌러 담아요. 손님이 원하는 맛과 포장을 고른 뒤 손님을 눌러 건네요. 큰 밤은 천천히, 작은 밤은 빨리 익어요.",
  "When the bar reaches the yellow or green zone, tap the stove to flip, then tap again to take out. Pick the flavor and wrapping the customer wants, then tap the customer to hand it over. Big chestnuts cook slowly; small ones cook fast."),
 ("gongju.r2.howto2.s1", M, "막대가 노란 칸이나 초록 칸에 올 때 화로를 눌러 뒤집고, 한 번 더 눌러 담아요.", "When the bar reaches the yellow or green zone, tap the stove to flip, then tap again to take out."),
 ("gongju.r2.howto2.s2", M, "손님이 원하는 맛과 포장을 고른 뒤 손님을 눌러 건네요.", "Pick the flavor and wrapping the customer wants, then tap the customer to hand it over."),
 ("gongju.r2.howto2.s3", M, "큰 밤은 천천히, 작은 밤은 빨리 익어요.", "Big chestnuts cook slowly; small ones cook fast."),
 # ---- 12-26 선생님 의견: 청양 세 판 바뀐 글
 ("cy_scale.how3", "js/lab/cy_scale.js", "저울을 눌러 고르고, 아래 쟁반의 추를 눌러 오른쪽 접시에 올려요. 추의 합이 왼쪽 특산물의 무게와 같으면 수평이 돼요. 접시 위 추를 누르면 쟁반으로 돌아와요. 중급·고급은 저울이 여러 개라서 추를 잘 나눠야 하고, 필요 없는 추도 섞여 있어요.",
  "Choose a scale. Tap weights on the tray to put them on the right pan. Their total weight must match the weight of the product on the left. Tap a weight on the pan to return it. On Medium and Hard, divide the weights among several scales. Some weights are not needed."),
 ("cy_scale.how3.s4", "js/lab/cy_scale.js", "중급·고급은 저울이 여러 개라서 추를 잘 나눠야 하고, 필요 없는 추도 섞여 있어요.", "On Medium and Hard, divide the weights among several scales. Some weights are not needed."),
 ("cy_scale.tray3", "js/lab/cy_scale.js", "저울을 고르고 추를 눌러요 · 필요 없는 추도 섞여 있어요", "Pick a scale and tap weights · Some weights are not needed"),
 ("cy_scale.tray3.b", "js/lab/cy_scale.js", "필요 없는 추도 섞여 있어요", "Some weights are not needed"),
 ("cy_shadow.how2", "js/lab/cy_shadow.js", "아래 쟁반에서 특산물을 하나 누른 다음, 위 판에서 같은 모양의 그림자를 눌러 끼워요. 단계가 올라가면 개수가 늘어나요. 쟁반에는 그림자가 없는 다른 과일도 섞여 있어요. 고급은 그림자가 천천히 돌아요.",
  "Tap a product on the tray below, then tap the shadow with the same shape above to fit it in. Each stage has more items. The tray also has other fruits that have no shadow. On Hard, the shadows turn slowly."),
 ("cy_shadow.how2.s3", "js/lab/cy_shadow.js", "쟁반에는 그림자가 없는 다른 과일도 섞여 있어요.", "The tray also has other fruits that have no shadow."),
 ("cy_shadow.d0", "js/lab/cy_shadow.js", "딸기", "Strawberry"),
 ("cy_shadow.d1", "js/lab/cy_shadow.js", "사과", "Apple"),
 ("cy_shadow.d2", "js/lab/cy_shadow.js", "감", "Persimmon"),
 ("cy_shadow.d3", "js/lab/cy_shadow.js", "고구마", "Sweet potato"),
 ("cy_shadow.d4", "js/lab/cy_shadow.js", "대추", "Jujube"),
 ("cy_shadow.n0", "js/lab/cy_shadow.js", "딸기는 청양 특산물이 아니에요", "Strawberries are not a Cheongyang specialty"),
 ("cy_shadow.n1", "js/lab/cy_shadow.js", "사과는 청양 특산물이 아니에요", "Apples are not a Cheongyang specialty"),
 ("cy_shadow.n2", "js/lab/cy_shadow.js", "감은 청양 특산물이 아니에요", "Persimmons are not a Cheongyang specialty"),
 ("cy_shadow.n3", "js/lab/cy_shadow.js", "고구마는 청양 특산물이 아니에요", "Sweet potatoes are not a Cheongyang specialty"),
 ("cy_shadow.n4", "js/lab/cy_shadow.js", "대추는 청양 특산물이 아니에요", "Jujubes are not a Cheongyang specialty"),
 ("cy_simon.how2", "js/lab/cy_simon.js", "천장호에서 들리는 네 소리(물소리·새소리·다리 삐걱·바람)가 차례로 울리고 단추가 반짝여요. 잘 듣고, 같은 차례로 단추를 눌러요. 단계마다 소리가 하나씩 늘어나요. 틀리면 하트가 하나 줄고 다시 들려줘요. 4단계부터는 단추가 반짝이지 않고 소리만 들려요.",
  "Four sounds from Cheonjangho Lake (water, birds, a creaking bridge, wind) play in order and the buttons light up. Listen carefully and tap the buttons in the same order. Each stage adds one more sound. If you make a mistake, you lose a heart and hear it again. From stage 4, the buttons don't light up; you only hear the sounds."),
 ("cy_simon.howto3", M, "천장호에서 들리는 네 소리(물소리·새소리·다리 삐걱·바람)가 차례로 울리고 단추가 반짝여요. 잘 듣고 같은 차례로 눌러요. 단계마다 소리가 하나씩 늘어나요. 틀리면 하트가 하나 줄고 다시 들려줘요. 4단계부터는 단추가 반짝이지 않고 소리만 들려요.",
  "Four sounds from Cheonjangho Lake (water, birds, a creaking bridge, wind) play in order and the buttons light up. Listen carefully and tap in the same order. Each stage adds one more sound. If you make a mistake, you lose a heart and hear it again. From stage 4, the buttons don't light up; you only hear the sounds."),
 ("cy_simon.how2.s5", "js/lab/cy_simon.js", "4단계부터는 단추가 반짝이지 않고 소리만 들려요.", "From stage 4, the buttons don't light up; you only hear the sounds."),
 ("cy_simon.quiet", "js/lab/cy_simon.js", "이제 소리만 듣고 맞혀요!", "Now listen to the sounds only!"),
 # ---- 12-26 v16: 청양 그림자 새 과일 · 태안 3판 사진 이름
 ("cy_shadow.d5", "js/lab/cy_shadow.js", "단감", "Sweet persimmon"),
 ("cy_shadow.d6", "js/lab/cy_shadow.js", "포도", "Grapes"),
 ("cy_shadow.d7", "js/lab/cy_shadow.js", "귤", "Tangerine"),
 ("cy_shadow.d8", "js/lab/cy_shadow.js", "배", "Pear"),
 ("cy_shadow.d9", "js/lab/cy_shadow.js", "복숭아", "Peach"),
 ("cy_shadow.n5", "js/lab/cy_shadow.js", "단감은 청양 특산물이 아니에요", "Sweet persimmons are not a Cheongyang specialty"),
 ("cy_shadow.n6", "js/lab/cy_shadow.js", "포도는 청양 특산물이 아니에요", "Grapes are not a Cheongyang specialty"),
 ("cy_shadow.n7", "js/lab/cy_shadow.js", "귤은 청양 특산물이 아니에요", "Tangerines are not a Cheongyang specialty"),
 ("cy_shadow.n8", "js/lab/cy_shadow.js", "배는 청양 특산물이 아니에요", "Pears are not a Cheongyang specialty"),
 ("cy_shadow.n9", "js/lab/cy_shadow.js", "복숭아는 청양 특산물이 아니에요", "Peaches are not a Cheongyang specialty"),
 ("hidden.scene1b", "js/lab/hidden.js", "꽃지 한낮", "Kkotji at midday"),
 ("hidden.scene2b", "js/lab/hidden.js", "꽃지 노을", "Kkotji at sunset"),
 ("hidden.scene3b", "js/lab/hidden.js", "꽃지 달밤", "Kkotji on a moonlit night"),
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
