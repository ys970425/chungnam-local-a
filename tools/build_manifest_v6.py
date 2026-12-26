# v6 에셋 목록 만들기: assets/img/v6/*.png → assets/img/manifest.js
# - v6 그림 ID = 파일 이름(확장자 뺌). 예: U.img("apple") → assets/img/v6/apple.png
# - 예전(gpt/temp) ID는 아직 다 바꾸지 않은 화면이 쓰므로 "예전 그림" 묶음으로 남김
# 사용: python tools/build_manifest_v6.py
import os, io, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MF = os.path.join(ROOT, "assets", "img", "manifest.js")
V6 = os.path.join(ROOT, "assets", "img", "v6")

legacy = []
if os.path.exists(MF):
    for line in io.open(MF, encoding="utf-8"):
        m = re.match(r'\s*"([^"]+)":\s*"([^"]+)",?\s*(//.*)?$', line)
        if m and not m.group(2).startswith("assets/img/v6/") and not m.group(2).startswith("assets/img/v9/") and not m.group(2).startswith(("assets/img/v10/", "assets/img/v12/", "assets/img/v13/", "assets/img/v14/", "assets/img/v16/")):
            legacy.append((m.group(1), m.group(2), (m.group(3) or "").strip()))

v6 = sorted(f[:-4] for f in os.listdir(V6) if f.endswith(".png"))
# 9차: assets/img/v9/*.png → ID "v9_" + 파일 이름 (kit6.js K.v9(이름) 이 찾음)
V9 = os.path.join(ROOT, "assets", "img", "v9")
v9 = sorted(f[:-4] for f in os.listdir(V9) if f.endswith(".png")) if os.path.isdir(V9) else []
# 10차: assets/img/v10/*.png → ID "v10_" + 파일 이름 (kit6.js K.v10(이름))
V10 = os.path.join(ROOT, "assets", "img", "v10")
v10 = sorted(f[:-4] for f in os.listdir(V10) if f.endswith(".png")) if os.path.isdir(V10) else []
# 12차: assets/img/v12/*.png → ID "v12_" + 파일 이름 (tools/v12_cut.py)
V12 = os.path.join(ROOT, "assets", "img", "v12")
v12 = sorted(f[:-4] for f in os.listdir(V12) if f.endswith(".png")) if os.path.isdir(V12) else []
# 13차: assets/img/v13/*.png → ID "v13_" + 파일 이름 (tools/v13_cut.py)
V13 = os.path.join(ROOT, "assets", "img", "v13")
v13 = sorted(f[:-4] for f in os.listdir(V13) if f.endswith(".png")) if os.path.isdir(V13) else []
# 14차: assets/img/v14/*.png → ID "v14_" + 파일 이름 (12-26 사용자가 칸까지 맞춰 넣음)
V14 = os.path.join(ROOT, "assets", "img", "v14")
v14 = sorted(f[:-4] for f in os.listdir(V14) if f.endswith(".png")) if os.path.isdir(V14) else []
# 16차: assets/img/v16/*.png → ID "v16_" + 파일 이름 (12-26 사용자가 잘라 넣음)
V16 = os.path.join(ROOT, "assets", "img", "v16")
v16 = sorted(f[:-4] for f in os.listdir(V16) if f.endswith(".png")) if os.path.isdir(V16) else []
ids = set("v16_" + n for n in v16) | set("v14_" + n for n in v14) | set("v13_" + n for n in v13) | set("v12_" + n for n in v12) | set(v6) | set("v9_" + n for n in v9) | set("v10_" + n for n in v10)
out = [
    "/* =====================================================================",
    "   에셋 목록(자동 생성) — 직접 고치지 말고 python tools/build_manifest_v6.py 실행",
    "   그림은 반드시 이 ID 로만 불러 씁니다: U.img(\"apple\")",
    "   v6 묶음: assets/img/v6/ (inbox GPT 그림을 tools/slice_sheets.py 로 자르고 정리한 것)",
    "   예전 묶음: 4차까지 쓰던 assets/img/gpt·temp 그림(아직 바꾸지 않은 화면용)",
    "   ===================================================================== */",
    "window.ASSET_MANIFEST = {",
    "  /* ---------- v6 ---------- */",
]
for n in v6:
    out.append('  "%s": "assets/img/v6/%s.png",' % (n, n))
out.append("  /* ---------- v9 (tools/v9_cut.py) ---------- */")
for n in v9:
    out.append('  "v9_%s": "assets/img/v9/%s.png",' % (n, n))
out.append("  /* ---------- v10 (tools/v10_cut.py) ---------- */")
for n in v10:
    out.append('  "v10_%s": "assets/img/v10/%s.png",' % (n, n))
out.append("  /* ---------- v12 (tools/v12_cut.py) ---------- */")
for n in v12:
    out.append('  "v12_%s": "assets/img/v12/%s.png",' % (n, n))
out.append("  /* ---------- v13 (tools/v13_cut.py) ---------- */")
for n in v13:
    out.append('  "v13_%s": "assets/img/v13/%s.png",' % (n, n))
out.append("  /* ---------- v14 (assets/img/v14, 12-26) ---------- */")
for n in v14:
    out.append('  "v14_%s": "assets/img/v14/%s.png",' % (n, n))
out.append("  /* ---------- v16 (assets/img/v16, 12-26) ---------- */")
for n in v16:
    out.append('  "v16_%s": "assets/img/v16/%s.png",' % (n, n))
out.append("  /* ---------- 예전 그림 ---------- */")
for (k, p, c) in legacy:
    if k in ids:
        continue
    out.append('  "%s": "%s",%s' % (k, p, ("  " + c) if c else ""))
out[-1] = out[-1].replace('",', '"', 1) if out[-1].endswith('",') else out[-1]
out.append("};")
io.open(MF, "w", encoding="utf-8", newline="\n").write("\n".join(out) + "\n")
print("v6", len(v6), "v9", len(v9), "v10", len(v10), "v12", len(v12), "v13", len(v13), "v14", len(v14), "v16", len(v16), "legacy", len([l for l in legacy if l[0] not in ids]))
