"""보고서 v10 묶음 끝(v9 제목 바로 앞)에 글 파일을 끼워 넣음 / 인계서 '지금 상태' 바꾸기
python tools/report_add.py report 글파일   |   python tools/report_add.py state 글파일"""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t = open(sys.argv[2], encoding="utf-8").read().strip() + "\n\n"
if sys.argv[1] == "report":
    p = os.path.join(R, "docs", "보고서.md"); s = open(p, encoding="utf-8").read()
    i = s.index("# v9 (9차 작업"); s = s[:i] + t + s[i:]
else:
    p = os.path.join(R, "docs", "인계서.md"); s = open(p, encoding="utf-8").read()
    a = s.index("## 7. 지금 상태"); b = s.index("## 8. 알고 있는"); s = s[:a] + "## 7. 지금 상태 (v10)\n" + t + s[b:]
open(p, "w", encoding="utf-8", newline="").write(s); print("OK")
