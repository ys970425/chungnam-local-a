# 실제 시간으로 프레임 재기(헤드리스 Chrome 기록 글만 읽음, 서버·디버그 포트 없음)
# 쓰기: python tools/fps.py 폭 높이 초 "주소" ["주소"...]  → 주소 · FPS · 가장 느린 프레임 ms · 34ms 넘은 프레임 수
import sys,os,subprocess,urllib.parse,json,tempfile,shutil,threading
sys.stdout.reconfigure(encoding='utf-8',errors='replace')
R=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')).replace('\\','/')
W,H,S=sys.argv[1:4]; L=['file:///'+R+'/'+u for u in sys.argv[4:]]
url='file:///'+R+'/tools/fps.html?'+urllib.parse.urlencode(dict(w=W,h=H,sec=S,list=json.dumps(L)))
P=os.path.join(R,'tools','_tmp_fps'); shutil.rmtree(P,ignore_errors=True)
B=next(b for b in (r'C:\Program Files\Google\Chrome\Application\chrome.exe',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if os.path.exists(b))
p=subprocess.Popen([B,'--headless=new','--allow-file-access-from-files','--enable-logging=stderr','--v=0','--mute-audio','--window-size=%s,%s'%(W,H),'--user-data-dir='+P,url],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
t=threading.Timer(30+len(L)*(float(S)+12),p.kill); t.start()
for b in p.stderr:
    l=b.decode('utf-8','replace')
    if '"FPS|' in l: a=l.split('"')[1].split('|'); print('%-70s %5s fps  최대 %4sms  느린 프레임 %s  간격 중간 %sms·95%% %sms  게임 계산 중간 %sms·95%% %sms'%tuple(a[1:9]),flush=True)
    if 'FPSEND' in l: break
t.cancel(); p.kill(); p.wait(); shutil.rmtree(P,ignore_errors=True)
