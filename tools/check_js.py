# -*- coding: utf-8 -*-
"""
모든 JS 파일에 node --check 를 돌려 문법 오류를 찾습니다. (실행하지 않고 문법만 봄)
결과: docs/shots/v6_check_js.txt
쓰는 법: python tools/check_js.py
"""
import os, subprocess, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "shots", "v6_check_js.txt")
files = sorted(set(glob.glob(os.path.join(ROOT, "js", "**", "*.js"), recursive=True)
                   + glob.glob(os.path.join(ROOT, "data", "*.js"))
                   + glob.glob(os.path.join(ROOT, "assets", "img", "*.js"))))
lines, bad = [], 0
for f in files:
    r = subprocess.run(["node", "--check", f], capture_output=True, text=True, encoding="utf-8", errors="replace")
    rel = os.path.relpath(f, ROOT)
    if r.returncode == 0:
        lines.append("OK   " + rel)
    else:
        bad += 1
        lines.append("FAIL " + rel + "\n" + (r.stderr or "").strip()[:600])
lines.append("\n파일 %d개, 실패 %d개" % (len(files), bad))
with open(OUT, "w", encoding="utf-8") as fo:
    fo.write("\n".join(lines) + "\n")
print("checked", len(files), "fail", bad)
