# -*- coding: utf-8 -*-
"""실제 저장 확인(사용자가 시킬 때만!): 지역 한 곳을 시작부터 엔딩까지 하고 점수가 a_scores 에 들어가는지 봄
python tools/real_save.py 지역 [지역 …]        연습: 저장 요청을 막고 무엇을 보낼지만 보임
python tools/real_save.py go 지역 [지역 …]     진짜: 별명 "확인용"으로 지역마다 기록 1개를 넣고, 다시 읽어서 확인
후기는 보내지 않음. 건너뛰기(저장 안 됨)는 쓰지 않고, 판마다 자판을 눌러 시간이 다 될 때까지 함."""
import html, json, os, re, subprocess, sys, tempfile, urllib.request
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
A = sys.argv[1:]; GO = "go" in A; L = [a for a in A if a != "go"]
CH = next(b for b in (r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") if os.path.exists(b))
PRE = """<base href="../../"><script>
window.A_FORCE_LIVE=true; localStorage.setItem("a_nickname",JSON.stringify("확인용"));
window.__log=[];window.__post=[];window.addEventListener("error",function(e){__log.push("오류 "+e.message)});
var GO=%s,rf=window.fetch;window.fetch=function(u,o){u=String(u);var m=(o&&o.method)||"GET";
 if(m!=="GET"){var score=/\\/a_scores$/.test(u);var it={u:u.replace(/^.*\\/v1\\//,""),body:o.body,status:0};__post.push(it);
  if(!score)return Promise.reject(new Error("막음"));
  if(!GO){it.status="연습(보내지 않음)";return Promise.resolve(new Response(null,{status:201}))}
  return rf(u,o).then(function(r){it.status=r.status;return r})}
 return GO?rf(u,o):Promise.resolve(new Response("[]",{status:200}))};
</script>"""
POST = """<pre id=__r>WAIT</pre><script>(async function(){
function sleep(m){return new Promise(function(r){setTimeout(r,m)})}
function key(k,c){["keydown","keyup"].forEach(function(t){document.dispatchEvent(new KeyboardEvent(t,{key:k,code:c,bubbles:true}))})}
var K=["ArrowLeft","ArrowUp","ArrowRight","ArrowUp"],path=[],last="",n=0;
await sleep(1500);window.requestAnimationFrame=function(){return 0};
for(var t=0;t<900&&!document.querySelector(".panel.result");t++){
 var p=document.querySelector(".panel.play"),name=((document.querySelector("#stage .panel")||{}).innerText||"").replace(/\\s+/g," ").slice(0,34);
 var tag=p?"판":name;if(tag!==last){last=tag;path.push(t+"초 "+name)}
 if(p){for(var i=0;i<60;i++){try{if(!MissionKit.paused&&MissionKit._fn)MissionKit._fn(1/60)}catch(e){__log.push("판 오류 "+e);break}
   if(i%%30===0){key(" ","Space");key(K[n++%%4],K[n%%4])}}}
 else{var c=document.querySelector(".quiz-card .choice[data-right]:not(:disabled)");if(c&&!c.dataset.hit){c.dataset.hit=1;c.click()}
   else{var b=document.querySelector("#stage .btn.primary.big:not([hidden])");if(b)b.click()}}
 await sleep(1000)}
await sleep(9000);
document.getElementById("__r").textContent="RES"+JSON.stringify({end:!!document.querySelector(".panel.result"),mode:Store.mode,post:__post,log:__log,path:path,nick:Nick.get()})+"END"})()</script>"""
t = open("js/config.js", encoding="utf-8").read(); U = re.search(r"https://[\w.-]+supabase\.co", t)[0]; KEY = re.search(r"eyJ[\w.-]+", t)[0]
def rows(g):
    q = urllib.request.Request(U + "/rest/v1/a_scores?select=nickname,score,level,created_at&region=eq.%s&nickname=eq.%s&order=created_at.desc" % (g, "%ED%99%95%EC%9D%B8%EC%9A%A9"), headers={"apikey": KEY, "Authorization": "Bearer " + KEY})
    with urllib.request.urlopen(q, timeout=20) as r: return json.loads(r.read())
src = open("game.html", encoding="utf-8").read()
for g in L:
    if GO and rows(g): print(g, "이미 확인용 기록이 있어 건너뜀", rows(g)); continue
    wp = os.path.join("tools", "_peek", "_real_%s.html" % g)
    open(wp, "w", encoding="utf-8").write(src.replace("<head>", "<head>" + PRE % ("true" if GO else "false"), 1).replace("</body>", POST.replace("%%", "%") + "</body>"))
    url = "file:///" + os.path.abspath(wp).replace("\\", "/") + "?region=" + g
    try:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            r = subprocess.run([CH, "--headless=new", "--disable-gpu", "--mute-audio", "--user-data-dir=" + tmp, "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required", "--virtual-time-budget=950000", "--window-size=1280,900", "--dump-dom", url], capture_output=True, timeout=500)
        m = re.search(r"RES(\{.*\})END", r.stdout.decode("utf-8", "replace"), re.S)
        d = json.loads(html.unescape(m.group(1))) if m else {"결과 없음": 1}
    finally: os.remove(wp)
    print("==", g, "엔딩" if d.get("end") else "엔딩 못 감", "별명", d.get("nick"), "보낸 것", json.dumps(d.get("post"), ensure_ascii=False), "오류", d.get("log"))
    print("  ", " / ".join(d.get("path", [])))
    if GO: print("   서버에 있는 확인용 기록:", rows(g))
