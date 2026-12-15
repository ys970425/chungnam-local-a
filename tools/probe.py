# -*- coding: utf-8 -*-
"""10차: 화면 안에서 JS 를 돌려 값을 재고(선택) 그 순간을 찍음. 서버·디버그 포트 없이 iframe + --dump-dom / --screenshot
쓰는 법: python tools/probe.py 너비 높이 "상대주소" tools/_probe/무엇.js [찍을이름]
  JS 파일 = async 함수 몸통. win(=페이지 window), doc, sleep(ms), log(...) 를 쓸 수 있고 return 값이 JSON 으로 나옴
  콘솔 오류(window.onerror, console.error, 못 읽은 파일)도 함께 적음. 환경변수 BUDGET(ms, 기본 12000)
"""
import sys as _s
_s.stdout.reconfigure(encoding="utf-8", errors="replace")
import html, json, os, re, subprocess, sys, tempfile, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
W, H, rel, jsf = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
shot = sys.argv[5] if len(sys.argv) > 5 else None
browser = next(b for b in (r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") if os.path.exists(b))
if "test=1" not in rel:
    page, _, frag = rel.partition("#"); page += ("&" if "?" in page else "?") + "test=1"; rel = page + ("#" + frag if frag else "")
code = open(jsf, encoding="utf-8").read() if os.path.exists(jsf) else jsf
wrap = """<!DOCTYPE html><meta charset=utf-8><style>html,body{margin:0;overflow:hidden}iframe{border:0;display:block}#r{position:absolute;top:%dpx}</style>
<iframe id=f width=%d height=%d src="%s"></iframe><pre id=r>WAIT</pre><script>
var f=document.getElementById('f'),errs=[],logs=[];
function sleep(m){return new Promise(function(r){setTimeout(r,m)})}
function log(){logs.push([].slice.call(arguments).join(' '))}
var hk=setInterval(function(){try{var w=f.contentWindow;if(w&&w.location.href!='about:blank'&&!w.__hk){w.__hk=1;
 w.addEventListener('error',function(e){errs.push(e.message||('못 읽음 '+((e.target&&(e.target.src||e.target.href))||'')))},true);
 var ce=w.console.error;w.console.error=function(){errs.push([].slice.call(arguments).join(' '));ce.apply(w.console,arguments)};
 w.addEventListener('unhandledrejection',function(e){errs.push('거절 '+e.reason)})}}catch(e){}},1);
f.onload=async function(){if(window.__ran)return;window.__ran=1;var win=f.contentWindow,doc=f.contentDocument,out;
 try{out=await (async function(){%s
 })()}catch(e){out='예외: '+(e&&e.stack||e)}
 document.getElementById('r').textContent='RES'+JSON.stringify({out:out,logs:logs,errs:errs})+'END';document.title='done'};
</script>""" % (H + 10, W, H, "../../" + rel.replace('"', "&quot;"), code)
os.makedirs(os.path.join(HERE, "_peek"), exist_ok=True)
wp = os.path.join(HERE, "_peek", "_probe_%d.html" % os.getpid())
open(wp, "w", encoding="utf-8").write(wrap)
base = [browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--allow-file-access-from-files",
        "--autoplay-policy=no-user-gesture-required", "--virtual-time-budget=" + os.environ.get("BUDGET", "12000"), "--window-size=%d,%d" % (max(W, 520), H + 200)]
url = "file:///" + wp.replace("\\", "/")
try:
    r = subprocess.run(base + ["--dump-dom", url], capture_output=True, timeout=300)
    m = re.search(r"RES(\{.*\})END", r.stdout.decode("utf-8", "replace"), re.S)
    if m:
        d = json.loads(html.unescape(m.group(1)))
        for l in d["logs"]: print(l)
        print(d["out"] if isinstance(d["out"], str) else json.dumps(d["out"], ensure_ascii=False, indent=None))
        print("콘솔 오류", len(d["errs"]), d["errs"][:8])
    else:
        print("결과 없음(시간이 모자람? BUDGET 늘리기)")
    if shot:
        from PIL import Image
        o = os.path.join(ROOT, "docs", "shots", shot + ".png")
        subprocess.run(base + ["--screenshot=" + o, url], capture_output=True, timeout=300)
        im = Image.open(o); im.crop((0, 0, W, H)).save(o); print("찍음", shot)
finally:
    os.remove(wp)
