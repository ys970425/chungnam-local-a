# 13차: 새로 여는 지역의 그림을 GPT 원본(inbox/지역그림)과 이미 쓰는 GPT 그림에서 자르고 줄여 만듦(새로 그리지 않음)
#  - gate_지역(입구 장면) · gate_soft(흐린 배경) · mini_지역(지도 미니어처) · px_mini · flag(예산 깃발의 색만 바꿈)
#  - 판에 쓰는 것: rg_run_*(토끼 옆 달리기를 소 그림과 같은 틀 309x276 에 얹음), bg_*_run(달리기 배경), bg_*_field(밭 모으기 바닥), rg_crate*(상자 블록)
# 사용: python tools/region_art.py → 그다음 python tools/build_manifest_v6.py
import os,re,colorsys
from collections import deque
from PIL import Image,ImageFilter,ImageEnhance
I='assets/assets/inbox/지역그림/'; V6='assets/img/v6/'; V9='assets/img/v9/'; V10='assets/img/v10/'; V12='assets/img/v12/'
def src(n): return Image.open(I+[f for f in os.listdir(I) if re.search(r'-%d\.png$'%n,f)][0]).convert('RGB')
W,H=1672,941
def cell(n,c,r):   # 5칸 x (장면,미니어처,장면,미니어처) 시트
    im=src(n); cw=im.width/5; ys={2:(3,220,225,437,447,663,668,884),11:(3,220,226,440,446,662,668,884)}[n]
    return im.crop((round(c*cw)+5,ys[r*2]+2,round((c+1)*cw)-5,ys[r*2+1]-3))
def big(im):   # 작은 장면 → 16:9 로 자르고 점이 또렷하게 키움
    h=round(im.width*H/W); im=im.crop((0,im.height-h-2,im.width,im.height-2)) if h<im.height else im
    k=4; return im.resize((im.width*k,im.height*k),Image.LANCZOS).resize((W,H),Image.LANCZOS)
GATE=dict(seosan=19,dangjin=3,boryeong=8,taean=22); SMALL=dict(geumsan=(2,4,2),buyeo=(11,2,2),gongju=(2,1,2),seocheon=(2,4,0))
MINI=dict(seosan=20,dangjin=16,taean=25); MSMALL=dict(boryeong=(2,3,1),geumsan=(2,4,3),buyeo=(2,2,3),gongju=(2,1,3),seocheon=(11,4,1))
HUE=dict(seosan=.33,geumsan=.25,boryeong=.58,dangjin=.07,taean=.12,buyeo=.9,gongju=.06,seocheon=.97)
gates={}
def cut(im):   # 흰·바둑판 바탕을 가장자리부터 지우고, 떨어진 부스러기도 지움
    if im.width>900: im=im.resize((900,round(im.height*900/im.width)),Image.LANCZOS)
    w,h=im.size; a=list(im.getdata()); mn=[min(p) for p in a]; df=[max(p)-min(p) for p in a]; al=bytearray(b'\xff'*(w*h)); q=deque()
    edge=[y*w+x for x in range(w) for y in (0,h-1)]+[y*w+x for y in range(h) for x in (0,w-1)]
    def near(i):
        x=i%w
        if x: yield i-1
        if x<w-1: yield i+1
        if i>=w: yield i-w
        if i<w*(h-1): yield i+w
    def bg(i): return mn[i]>222 and df[i]<16
    for i in edge:
        if al[i] and bg(i): al[i]=0; q.append(i)
    while q:
        for j in near(q.popleft()):
            if al[j] and bg(j): al[j]=0; q.append(j)
    for _ in range(2):
        for j in [i for i in range(w*h) if al[i] and mn[i]>170 and df[i]<45 and any(not al[j] for j in near(i))]: al[j]=0
    seen=bytearray(w*h); parts=[]
    for i in range(w*h):
        if al[i] and not seen[i]:
            seen[i]=1; q.append(i); c=[]
            while q:
                k=q.popleft(); c.append(k)
                for j in near(k):
                    if al[j] and not seen[j]: seen[j]=1; q.append(j)
            parts.append(c)
    top=max(map(len,parts))
    for c in parts:
        if len(c)<max(60,top/400):
            for k in c: al[k]=0
    r=im.convert('RGBA'); r.putalpha(Image.frombytes('L',(w,h),bytes(al))); return r.crop(r.split()[3].getbbox())
for r in HUE:
    g=(src(3).crop((420,60,1672,765)) if r=='dangjin' else src(GATE[r])).resize((W,H),Image.LANCZOS) if r in GATE else big(cell(*SMALL[r])); gates[r]=g
    g.quantize(200,dither=0).save(V6+'gate_%s.png'%r,optimize=True)
    s=g.resize((960,540),Image.LANCZOS); ImageEnhance.Color(s.filter(ImageFilter.GaussianBlur(4))).enhance(1.08).save(V10+'gate_soft_%s.jpg'%r,quality=82)
    m=cut(src(MINI[r]) if r in MINI else cell(*MSMALL[r])); p=m.resize((108,round(m.height*108/m.width)),Image.BOX); a=p.split()[3].point(lambda v:255 if v>120 else 0)
    p=p.convert('RGB').quantize(48,dither=0).convert('RGBA'); p.putalpha(a); p.save(V10+'px_mini_%s.png'%r)
    if m.width<450: m=m.resize((m.width*3,m.height*3),Image.NEAREST)
    m.save(V6+'mini_%s.png'%r,optimize=True)
    for d,n in((V6,'flag_'),(V10,'px_flag_')):
        f=Image.open(d+n+'yesan.png').convert('RGBA'); x=f.load()
        for j in range(f.height):
            for i in range(f.width):
                R,G,B,A=x[i,j]; h,sat,v=colorsys.rgb_to_hsv(R/255,G/255,B/255)
                if A and sat>.45 and (h<.05 or h>.93): q=colorsys.hsv_to_rgb(HUE[r],sat*(.75 if r in('taean','gongju') else .9),min(1,v*1.02)); x[i,j]=(*[round(c*255) for c in q],A)
        f.save(d+n+r+'.png')
    print(r,g.size,m.size,p.size)
# ---- 판에 쓰는 것 ----
def run(name,f,sq=1.0):   # 토끼(243x271) → 309x276, 발바닥을 274 에
    im=Image.open(V9+'hero_side_%s.png'%f).convert('RGBA'); im=im.crop(im.split()[3].getbbox()); k=1.04; im=im.resize((round(im.width*k*(1+(1-sq)*.4)),round(im.height*k*sq)),Image.NEAREST)
    o=Image.new('RGBA',(309,276),(0,0,0,0)); o.alpha_composite(im,((309-im.width)//2,max(0,274-im.height))); o.save(V12+'rg_%s.png'%name)
for n,f,s in(('run_1','run_1',1),('run_2','run_1',1),('run_3','run_2',1),('run_4','run_2',1),('crouch','land',1),('jump_up','rise',1),('jump_fall','fall',1),('land','land',1),('duck_1','land',.78),('duck_2','prep',.78),('hurt','hurt',1),('cheer','cheer_1',1)): run(n,f,s)
def runbg(r,im,box,ground):   # 달리기 틀이 잘라 쓰는 자리(먼 곳 118,40,482x560 · 땅 130,606,440x110)에 맞춤
    o=Image.new('RGB',(748,941)); a=im.crop(box).resize((482,560),Image.LANCZOS); o.paste(a,(118,40)); o.paste(a.crop((0,0,118,560)).transpose(0),(0,40)); o.paste(im.crop(ground).resize((748,341),Image.LANCZOS),(0,600)); o.quantize(160,dither=0).save(V12+'rg_bg_%s_run.png'%r,optimize=True)
runbg('boryeong',gates['boryeong'],(560,20,800,299),(500,560,1240,790))
t=cell(2,2,0); runbg('taean',t,(92,2,252,188),(60,176,290,207))
t=cell(2,4,0); runbg('seocheon',t,(95,2,255,172),(60,172,290,207))
# 보통 인삼: 황금 인삼 그림에서 반짝이를 빼고 흙빛으로(색만 바꿈)
g=Image.open(V10+'item_ginseng.png').convert('RGBA'); x=g.load(); w0,h0=g.size; seen=set(); best=[]
for s0 in [(i,j) for j in range(h0) for i in range(w0)]:
    if s0 in seen or x[s0][3]<40: continue
    q=deque([s0]); seen.add(s0); c=[]
    while q:
        i,j=q.popleft(); c.append((i,j))
        for n in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
            if 0<=n[0]<w0 and 0<=n[1]<h0 and n not in seen and x[n][3]>=40: seen.add(n); q.append(n)
    if len(c)>len(best): best=c
o=Image.new('RGBA',g.size,(0,0,0,0)); ox=o.load()
for p in best:
    R,G,B,A=x[p]; h,sa,v=colorsys.rgb_to_hsv(R/255,G/255,B/255)
    if .06<h<.17: R,G,B=[round(c*255) for c in colorsys.hsv_to_rgb(.095,sa*.52,min(1,v*1.02))]
    ox[p]=(R,G,B,A)
o.crop(o.getbbox()).save(V12+'rg_ginseng.png')
# 밭 모으기 바닥(위에서 본 모습): 이미 쓰는 바닥 무늬를 깔고 물건을 둘레에 놓음
def tile(n,s=128,d=V10): im=Image.open(d+n+'.png').convert('RGBA'); b=im.split()[3].getbbox(); m=3; return im.crop((b[0]+m,b[1]+m,b[2]-m,b[3]-m)).resize((s,s),Image.LANCZOS).convert('RGB')
def lay(t,box,o):
    for y in range(box[1],box[3],t.height):
        for x in range(box[0],box[2],t.width): o.paste(t.crop((0,0,min(t.width,box[2]-x),min(t.height,box[3]-y))),(x,y))
def put(o,f,x,y,w,d=V10):
    im=Image.open(d+f+'.png').convert('RGBA'); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); o.paste(im,(x-w//2,y-im.height),im)
o=Image.new('RGB',(W,H)); lay(tile('cr_grass'),(0,0,W,H),o); lay(tile('cr_dirt',128,V12),(0,200,W,840),o)
for y,x0 in((215,90),(410,90),(640,90),(905,90)):
    for x in range(x0,W+100,212): 
        if y in(410,640) and 200<x<1480: continue
        put(o,'road_ginseng_bed',x,y,196)
o.quantize(200,dither=0).save(V12+'rg_bg_geumsan_field.png',optimize=True)
o=Image.new('RGB',(W,H)); lay(tile('cr_grass'),(0,0,W,H),o); lay(tile('cr_dirt',128,V12),(0,420,W,548),o)
for x,y,w in((110,250,230),(380,215,210),(640,250,230),(1010,220,220),(1290,255,230),(1560,225,220),(90,900,240),(1580,900,240),(380,925,220),(1300,925,220)): put(o,'oeam_ginkgo',x,y,w,V9)
o.quantize(200,dither=0).save(V12+'rg_bg_gongju_field.png',optimize=True)
g=gates['taean'].crop((330,610,1330,930)).resize((W,535),Image.LANCZOS); g=ImageEnhance.Brightness(ImageEnhance.Color(g).enhance(.72)).enhance(1.22); o=Image.new('RGB',(W,H)); o.paste(g,(0,406)); o.paste(g.transpose(1),(0,-129)); w=tile('cr_water',128,V12); lay(w,(0,0,W,40),o)
f=Image.open(V10+'px_sea_foam.png').convert('RGBA'); fw=f.resize((f.width*3,f.height*3),Image.NEAREST)
for x in range(0,W,fw.width): o.paste(fw,(x,24-fw.height//2),fw)
for x,y in((120,230),(1540,240),(130,900),(1560,890)): put(o,'road_rock',x,y,130)
o.quantize(200,dither=0).save(V12+'rg_bg_taean_field.png',optimize=True)
# 상자 블록: 나무 상자의 앞면만 정사각으로 + 색만 다르게
c=Image.open(V10+'road_crate.png').convert('RGB'); print('crate',c.size); k=c.width/288; f=c.crop((round(14*k),round(80*k),round(204*k),round(238*k))).resize((96,96),Image.LANCZOS)
for i,(b,s) in enumerate(((1,1),(.78,1.05),(1.12,1.25),(.95,.55))): ImageEnhance.Color(ImageEnhance.Brightness(f).enhance(b)).enhance(s).save(V12+'rg_crate_%d.png'%(i+1))
