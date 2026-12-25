# -*- coding: utf-8 -*-
"""docs/영어검토_코덱스.md 의 고친 영어를 data/i18n_en.js 에 반영(2026-12-26).
같은 한국어(ko)와 '지금 영어'가 모두 맞는 줄만 바꿈 → 이미 바뀌었거나 표와 다르면 건너뛰고 알려 줌.
1~5행(지역 이름이 붙는 문장)은 tools/add_i18n16.py 가 format.* 으로 더함.
20~23행(모시째기 등 보기 괄호)은 반영하지 않음: js/i18n.js 는 한국어 글자로만 찾아서, 같은 '모시째기'를 쓰는
모시 게임 카드의 뜻풀이까지 같이 사라짐(검토 문서도 '보기 키에만 적용'이라고 적음)."""
import os, re, json, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
P = os.path.join(ROOT, "data", "i18n_en.js")
FIX = [
 ("cheonan.map.intro", "Cheonan Samgeori was where the roads to Seoul, Gyeongsang-do and Jeolla-do split. Cheonan is also where walnut cakes began!",
  "At Cheonan Samgeori, the roads once branched off to Seoul, Gyeongsang-do and Jeolla-do. Cheonan is also the birthplace of walnut cakes!"),
 ("gongju.map.intro", "Gongju is home to Gongsanseong, a royal fortress of Baekje. It is famous for chestnuts. Gomanaru has a story about a bear!",
  "Gongju is famous for chestnuts and is home to Gongsanseong, a royal fortress of Baekje. People in Gomanaru tell a story about a bear!"),
 ("cheongyang.map.topics.3.fact", "Cheongyang chili peppers grow well in the mountain valleys around Chilgapsan, where temperatures vary widely between day and night.",
  "Cheongyang chili peppers grow well in the mountain valleys around Chilgapsan Mountain, where temperatures vary widely between day and night."),
 ("cheonan.r1.howto", "Guide the rabbit merchant. Collect walnuts (Easy 2, Medium 3, Hard 4), then follow the ★ road to Seoul, Gyeongsang-do or Jeolla-do. Each delivery makes your trail longer and faster.",
  "Guide the rabbit merchant. Collect 2 walnuts on Easy, 3 on Medium or 4 on Hard. Deliver them to the end of the glowing ★ road to Seoul, Gyeongsang-do or Jeolla-do. Each delivery makes your line of goods longer and speeds you up."),
 ("asan.r3.howto", "Read the wind at the top (← Wind 2). Aim against it with ◀ ▶. Press Space or tap to release. You have 15 arrows. Every 5, the target moves farther away and the wind grows stronger.",
  "Check the wind at the top (← Wind 2). Use ◀ ▶ to aim against the wind. Press Space or tap to release. You have 15 arrows. After every 5 shots, the target moves farther away and the wind gets stronger."),
 ("yesan.r2.howto", "Use Turn and Climb to go up the brushstroke steps. Collect Se, Han and Do for a boost! If you fall, lose one heart and try again from that spot.",
  "Use Turn and Climb to go up the brushstroke steps. Collect Se, Han and Do for a boost! If you fall, you lose one heart and start again from the same spot."),
 ("seosan.r1.howto", "Walk the stone lanes, find 3 flags and leave through the gate. Answer a question if a well blocks your way. Touch a grumpy goose and you go back to the start.",
  "Follow the lanes lined with stone walls. Find 3 flags and leave through the gate. If a well blocks your way, answer its question correctly. Touch a grumpy goose and you go back to the start."),
 ("geumsan.r2.howto", "You are locked in a room at Geumsan’s ginseng and herb market. Find susam, baeksam and hongsam. Match their descriptions, solve the crate symbols and open the lock.",
  "You’re locked in a small room at Geumsan’s ginseng and herb market. Find susam, baeksam and hongsam. Match them to their descriptions, solve the puzzle using the symbols on the crates and unlock the door."),
 ("cheongyang.r3.howto", "Pick a scale. Tap weights below to put them on the right pan. Match the product on the left to balance it. Tap weights to return them. On Medium and Hard, share weights across several scales.",
  "Choose a scale. Tap weights on the tray to put them on the right pan. Their total weight must match the weight of the product on the left. Tap a weight on the pan to return it. On Medium and Hard, divide the weights among several scales."),
 ("taean.r1.howto", "The arrow shows the next wind. Move against it to dodge sand and whirlwinds.",
  "The arrow shows which way the wind will blow next. Move against the wind to dodge sand and whirlwinds."),
 ("cheonan.r1.quiz.q", "Which roads once split at Cheonan Samgeori?", "Where did the roads from Cheonan Samgeori lead?"),
 ("asan.r2.quizAlt.2.explain", "Oeam Village lies at the foot of Seolhwasan. A stream from the mountain flows through the village, creating beautiful gardens.",
  "Oeam Village lies at the foot of Seolhwasan Mountain. A stream from the mountain flows through the village, creating beautiful gardens."),
 ("hongseong.r2.quiz.q", "About what temperature do Gwangcheon’s caves stay all year?", "What is the usual temperature inside Gwangcheon’s caves throughout the year?"),
 ("seocheon.r2.quiz.q", "What is splitting ramie fibers one by one called?", "What do we call the step where we split ramie into thin fibers?"),
 ("cheongyang.r3.quiz.explain", "Cheongyang chili peppers thrive where day and night temperatures differ greatly, as in the valleys around Chilgapsan.",
  "Cheongyang chili peppers thrive where day and night temperatures differ greatly, as in the valleys around Chilgapsan Mountain."),
]
raw = open(P, encoding="utf-8", newline="").read()
lines = raw.split("\r\n")
idx = {}
for i, L in enumerate(lines):
    m = re.match(r'\s*"([^"]+)":\s*\{', L)
    if m: idx[m.group(1)] = i
def field(L, name):
    m = re.search(r'"%s":("(?:[^"\\]|\\.)*")' % name, L)
    return json.loads(m.group(1)) if m else None
done = 0
for key, old, new in FIX:
    if key not in idx: print("키 없음", key); continue
    ko = field(lines[idx[key]], "ko")
    hit = 0
    for i, L in enumerate(lines):   # 같은 한국어를 가진 줄은 모두(사전은 먼저 나온 줄을 씀)
        if field(L, "ko") == ko and field(L, "en") == old:
            lines[i] = L.replace('"en":' + json.dumps(old, ensure_ascii=False), '"en":' + json.dumps(new, ensure_ascii=False))
            hit += 1
    print(("바꿈 %d줄" % hit) if hit else "건너뜀(지금 영어가 표와 다름)", key)
    done += hit
open(P, "w", encoding="utf-8", newline="").write("\r\n".join(lines))
print("합계", done)
