"""배포 전 점검: python tools/deploy_check.py
비밀 글자 · 절대 경로 · 대소문자 · 한글/띄어쓰기 이름 · 없는 파일 · 용량. 올라갈 파일만 봄(.gitignore 와 같은 규칙)"""
import base64, json, os, re, sys, urllib.parse
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = ("assets/assets/inbox/", "docs/shots/", "helpy/", "tools/_peek/", "tools/_tmp_fps/", "backups/", ".git/", ".claude/")
F = []
for d, _, fs in os.walk(R):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), R).replace("\\", "/")
        if p.startswith(SKIP) or p.endswith((".zip", ".pyc", ".bak")): continue
        F.append((p, os.path.getsize(os.path.join(d, f))))
names = {p for p, _ in F}; low = {p.lower(): p for p in names}
TXT = (".js", ".html", ".css", ".py", ".md", ".sql", ".json", ".txt", ".svg", ".csv", ".yml", ".toml", ".ps1", ".bat", "")
def read(p): return open(os.path.join(R, p), encoding="utf-8", errors="replace").read()
print("올라갈 파일", len(F), "개,", round(sum(s for _, s in F) / 1e6, 1), "MB")

print("\n[1] 비밀·개인정보")
for p in sorted(names):
    if not p.lower().endswith(TXT[:-1]) : continue
    t = read(p)
    for m in re.finditer(r"eyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+", t):
        try: role = json.loads(base64.urlsafe_b64decode(m[1] + "=" * (-len(m[1]) % 4))).get("role")
        except Exception: role = "?"
        print("  토큰", p, "role =", role)
    for pat, n in ((r"sb_secret_\w+", "비밀 키"), (r"sb_publishable_\w+", "공개 키(publishable)"), (r"(gh[pous]_|github_pat_)\w{20,}", "깃허브 토큰"), (r"sk-[A-Za-z0-9-]{20,}", "API 키"), (r"AIza[\w-]{30,}", "구글 키"), (r"[\w.+-]+@[\w-]+\.(com|net|kr|org)\b", "메일"), (r"01[016789][- ]\d{3,4}[- ]\d{4}", "전화"), (r"C:[\\/]+Users[\\/]+[^\\/\s\"']+", "사용자 폴더"), (r"(?i)(password|passwd|비밀번호)\s*[:=]\s*[\"'][^\"']{4,}[\"']", "비밀번호 값"), (r"service_role", "service_role 낱말")):
        for m in list(re.finditer(pat, t))[:3]:
            v = m[0]; v = v if n in ("service_role 낱말", "사용자 폴더") else v[:4] + "…(" + str(len(v)) + "자)"
            print("  %s: %s:%d %s" % (n, p, t[:m.start()].count("\n") + 1, v))

print("\n[2] 화면 파일이 부르는 경로")
OPT = {"assets/audio/lab_loom.mp3": "베틀 음악 자리(SONG.on = false 라 안 부름)"}   # 일부러 비워 둔 자리
WEB = [p for p in names if p.endswith((".html", ".js", ".css")) and not p.startswith(("tools/", "docs/", "vendor/"))]   # vendor = 참고용 원본(어느 화면도 부르지 않음)
print("  vendor 를 부르는 화면:", [p for p in WEB if re.search(r"[\"'(]vendor/", read(p))] or "없음")
bad = ab = 0
for p in sorted(WEB):
    t = read(p); base = os.path.dirname(p); refs = []
    if p.startswith("data/i18n_"): t = re.sub(r"\"file\":\s*\"[^\"]*\"", "", t)   # 12-25 영어 사전의 출처 메모(부르는 경로 아님)
    if p.endswith(".html"): refs = re.findall(r"(?:src|href)=[\"']([^\"'#?]+)", t)
    if p.endswith(".css"): refs = [x.strip("\"'") for x in re.findall(r"url\(([^)]+)\)", t)]
    if p.endswith(".js"): refs = [x for x in re.findall(r"[\"']([\w./가-힣 -]+\.(?:png|jpg|jpeg|webp|gif|svg|json|woff2?|ttf|html|js|css|mp3))[\"']", t)]; base = "" if not p.startswith("tests/") else "tests"
    for r in refs:
        if re.match(r"(https?:|data:|mailto:|#|javascript:|//)", r) or not r.strip(): continue
        if r.startswith("/"): print("  절대 경로", p, r); ab += 1; continue
        q = os.path.normpath(os.path.join(base, urllib.parse.unquote(r.split("?")[0].split("#")[0]))).replace("\\", "/")
        if q in names or "/" not in r and p.endswith(".js"): continue
        if q in OPT: print("  비워 둔 자리", p, "→", q, OPT[q]); continue
        print("  %s %s → %s %s" % ("대소문자 다름" if q.lower() in low else "없음", p, r, low.get(q.lower(), ""))); bad += 1
print("  절대 경로", ab, "· 문제", bad)

print("\n[3] 한글·띄어쓰기 이름(화면이 쓰는 폴더)")
odd = [p for p in names if re.search(r"[^\x21-\x7e]", p)]
for p in sorted(odd):
    used = [w for w in WEB if os.path.basename(p) in read(w)]
    print("  ", p, "· 쓰는 곳:", used or "없음")

print("\n[4] 큰 파일 10개")
for p, s in sorted(F, key=lambda x: -x[1])[:10]: print("  %7.2f MB %s" % (s / 1e6, p))
by = {}
for p, s in F: k = p.split("/")[0] if "/" in p else "(맨 위)"; a = by.setdefault(k, [0, 0]); a[0] += 1; a[1] += s
print("\n[5] 폴더별"); [print("  %-10s %5d개 %8.1f MB" % (k, a[0], a[1] / 1e6)) for k, a in sorted(by.items(), key=lambda x: -x[1][1])]
