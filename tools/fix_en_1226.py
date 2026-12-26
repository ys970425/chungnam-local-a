# -*- coding: utf-8 -*-
"""12-26 밤: 사용자가 공식 누리집과 맞춰 고쳐 준 홍성·예산 퀴즈의 영어 카탈로그(data/i18n_en.js)를 키별로 고치고,
뺀 문제(예산 황새권역마을 쌀)의 줄을 지움. 여러 번 돌려도 같음. 사용: python tools/fix_en_1226.py"""
import os, re, json, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, "data", "i18n_en.js")
SET = {
    "hongseong.r2.quizAlt16.1.choices.1": ("온도와 습도를 일정하게 지키려고", "To keep the temperature and humidity steady"),
    "hongseong.r2.quizAlt16.1.explain": ("토굴은 온도와 습도가 일정해서 새우젓이 맛있게 익어요.", "The caves stay at a steady temperature and humidity, so the salted shrimp ripens well."),
    "yesan.r3.quizAlt16.1.q": ("덕산온천은 언제부터 알려졌을까요?", "Since when has Deoksan Hot Springs been known?"),
    "yesan.r3.quizAlt16.1.choices.1": ("50~60년 전", "50–60 years ago"),
    "yesan.r3.quizAlt16.1.choices.2": ("500~600년 전", "500–600 years ago"),
    "yesan.r3.quizAlt16.1.choices.3": ("5,000~6,000년 전", "5,000–6,000 years ago"),
    "yesan.r3.quizAlt16.1.choices.4": ("5~6년 전", "5–6 years ago"),
    "yesan.r3.quizAlt16.1.explain": ("덕산온천은 500~600년 전부터 알려졌어요.", "Deoksan Hot Springs has been known for 500–600 years."),
    "yesan.r3.quizAlt16.2.choices.1": ("약 29도", "About 29°C"),
    "yesan.r3.quizAlt16.2.choices.2": ("약 69도", "About 69°C"),
    "yesan.r3.quizAlt16.2.choices.3": ("약 89도", "About 89°C"),
    "yesan.r3.quizAlt16.2.choices.4": ("약 49도", "About 49°C"),
    "yesan.r3.quizAlt16.2.explain": ("덕산온천의 물은 뜨거울 때 약 49도예요.", "At its hottest, the water of Deoksan Hot Springs is about 49°C."),
}
DROP = re.compile(r'^\s*"yesan\.r1\.quizAlt16\.3\.[^"]*":')
t = open(P, encoding="utf-8").read()
lines = t.split("\n")
out, changed, dropped = [], 0, 0
for ln in lines:
    if DROP.match(ln):
        dropped += 1
        continue
    m = re.match(r'^(\s*)"([^"]+)": \{(.*)\}(,?)(\r?)$', ln)
    if m and m.group(2) in SET:
        ko, en = SET[m.group(2)]
        body = m.group(3)
        body = re.sub(r'"ko":"(?:[^"\\]|\\.)*"', lambda _: '"ko":' + json.dumps(ko, ensure_ascii=False), body)
        body = re.sub(r'"en":"(?:[^"\\]|\\.)*"', lambda _: '"en":' + json.dumps(en, ensure_ascii=False), body)
        new = '%s"%s": {%s}%s%s' % (m.group(1), m.group(2), body, m.group(4), m.group(5))
        if new != ln: changed += 1
        ln = new
    out.append(ln)
t = "\n".join(out)
t = re.sub(r",(\r?\n)\};", r"\1};", t)   # 마지막 줄을 지웠을 때 남는 쉼표
open(P, "w", encoding="utf-8", newline="").write(t)
print("바꿈", changed, "· 지움", dropped)
