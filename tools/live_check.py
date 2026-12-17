"""배포 주소 확인(읽기만, 저장 없음): python tools/live_check.py [주소 | local] [files|shots|rank ...=전부]
files = 화면 파일이 모두 200 인지, 이 폴더의 것과 크기가 같은지 / shots = ?test=1 로 화면을 열어 콘솔 글과 사진 / rank = 순위표 읽기(GET)만"""
import os, re, subprocess, sys, tempfile, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
A = sys.argv[1:]; LOCAL = "local" in A; BASE = next((a for a in A if a.startswith("http")), "https://ys970425.github.io/chungnam-local-a/")
BASE = "file:///" + urllib.parse.quote(R.replace("\\", "/"), safe="/:") + "/" if LOCAL else BASE.rstrip("/") + "/"
DO = [a for a in A if a in ("files", "shots", "rank")] or ["files", "shots", "rank"]; bad = 0
UA = {"User-Agent": "Mozilla/5.0 site-check", "Accept-Encoding": "identity"}


def get(p):
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(BASE + urllib.parse.quote(p), headers=UA), timeout=40) as r: return r.status, r.read()
        except urllib.error.HTTPError as e: return e.code, b""
        except Exception as e: err = str(e)
    return err, b""


if not LOCAL:
    c, _ = get("index.html")
    if c != 200: print("아직 안 열림:", BASE, c); sys.exit(2)
if "files" in DO:
    L = [f for f in os.listdir(".") if f.endswith(".html")]
    for top in ("css", "js", "data", "assets", "vendor"):
        for d, _, fs in os.walk(top):
            L += [p for p in (os.path.join(d, f).replace("\\", "/") for f in fs) if not p.startswith(("assets/assets/inbox/", "assets/map/raw/", "assets/img/gpt/원본/")) and not p.endswith((".pyc", ".bak", ".zip"))]
    def one(p):
        c, b = get(p); m = open(p, "rb").read()
        if c != 200: return "%s %s" % (c, p)
        if b != m and b.replace(b"\r\n", b"\n") != m.replace(b"\r\n", b"\n"): return "내용 다름 " + p
    with ThreadPoolExecutor(8) as ex: X = [r for r in ex.map(one, L) if r]
    bad += len(X); print("[파일] %d개 확인, 문제 %d" % (len(L), len(X))); [print("  ", x) for x in X[:40]]
if "shots" in DO:
    S = [("home", "index.html")] + [(r + "_start", "game.html?region=%s#m=intro" % r) for r in ("cheonan", "asan", "yesan", "hongseong")]
    S += [("yesan_round", "game.html?region=yesan#m=round1&ff=8"), ("hongseong_round", "game.html?region=hongseong#m=round3&ff=8"), ("quiz", "game.html?region=asan#m=quiz1&pick=0"), ("end", "game.html?region=yesan#m=end"), ("lab", "lab.html?lab=1")] + [("lab_" + g, "lab.html?lab=1&g=%s#m=round1&ff=12&bot=1" % g) for g in "kart mudthrow fort walljump lily garlicfarm water loom birds dig".split()] + [("cheonan_round", "game.html?region=cheonan#m=round1&ff=8")] + [("%s_r%d" % (r, n), "game.html?region=%s#m=round%d&ff=8&bot=1" % (r, n)) for r in "seosan geumsan boryeong dangjin taean buyeo gongju seocheon".split() for n in (1, 2, 3)]
    ch = next(b for b in (r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") if os.path.exists(b)); T = []
    for n, u in S:
        pg, _, fr = u.partition("#"); u = pg + ("&" if "?" in pg else "?") + "test=1" + ("#" + fr if fr else ""); o = os.path.abspath("docs/shots/live_%s.png" % n)
        if os.path.exists(o): os.remove(o)
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            r = subprocess.run([ch, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--user-data-dir=" + tmp, "--enable-logging=stderr", "--allow-file-access-from-files", "--virtual-time-budget=9000", "--window-size=1280,887", "--screenshot=" + o, BASE + u], capture_output=True, timeout=180)
        C = [re.sub(r"^.*?CONSOLE[^\]]*\] ?", "", l)[:220] for l in r.stderr.decode("utf-8", "replace").splitlines() if "CONSOLE" in l]
        ok = os.path.exists(o); bad += (not ok) + len(C); print("[화면]", n, "찍음" if ok else "실패", "콘솔 글 %d" % len(C), C[:4])
        if ok: T.append(Image.open(o).convert("RGB").resize((640, 444)))
    s = Image.new("RGB", (4 * 646, 450 * ((len(T) + 3) // 4)), (255, 0, 255))
    for i, t in enumerate(T): s.paste(t, (i % 4 * 646, i // 4 * 450))
    s.save("tools/_peek/live.png")
if "rank" in DO:
    t = open("js/config.js", encoding="utf-8").read(); U = re.search(r"https://[\w.-]+supabase\.co", t)[0]; K = re.search(r"eyJ[\w.-]+", t)[0]
    for g in ("yesan", "cheonan", "asan", "hongseong"):
        q = urllib.request.Request(U + "/rest/v1/a_scores?select=nickname,score&region=eq.%s&order=score.desc&limit=5" % g, headers={"apikey": K, "Authorization": "Bearer " + K, "Origin": "https://ys970425.github.io"})
        try:
            with urllib.request.urlopen(q, timeout=20) as r: n = r.read().count(b'"score"'); print("[순위표]", g, r.status, "%d줄" % n, "다른 주소 허용:", r.headers.get("Access-Control-Allow-Origin"))
        except Exception as e: bad += 1; print("[순위표]", g, "실패", e)
print("문제", bad)
