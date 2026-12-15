# 옛 태극기 사진(국가유산포털 등 공식 사진)에서 태극 경계·괘 자리·기울기를 재서 js/mission/oldflags_data.js 로 씀.
# 사진은 재는 데만 쓰고 배포하지 않음. 쓰기: python tools/oldflag_measure.py
from PIL import Image, ImageDraw, ImageFilter
import math, json
D='helpy/_work/flags/'
# 깃면 상자, 태극 가운데·반지름(가로,세로), 실제 가로:세로(공식 치수 있으면 그 값)
F={
'denny':dict(box=(30,27,860,615),c=(439,320.5),r=(187,185.5),asp=262/182.5),
'kimgu':dict(box=(12,30,422,325),c=(196,190),r=(58,58),asp=62/44.3),
'bulwonbok':dict(box=(20,14,408,258),c=(216.5,138.5),r=(66.6,64),asp=None),
'uijeongwon':dict(box=(15,9,420,311),c=(216.8,161),r=(58.5,58.5),asp=189/142),
'waldorf':dict(box=(5,3,425,262),c=(221,135),r=(75.5,78),asp=None),
'namsangrak':dict(box=(20,14,400,320),c=(207.5,165.5),r=(70.5,70.5),asp=44/34),
'kwangbok':dict(box=(28,14,410,300),c=(219,156.5),r=(44,44),asp=None)}
def isred(n,p):
    r,g,b=p
    if n=='dongdeok': return r-g>28 and r-b>30 and r-g>0.21*r
    if n=='namsangrak': return r-b>30
    if n=='uijeongwon': return r-g>70
    return r-max(g,b)>45
def isbar(n,p):
    r,g,b=p; l=(r*3+g*6+b)/10
    if n=='denny': return b-r>50
    if n=='waldorf': return l<128
    if n=='dongdeok': return l<82
    if n=='uijeongwon': return l<70
    if n=='kwangbok': return l<48
    return l<95 and max(p)-min(p)<45
def comps(mask,W,H):
    seen=set(); out=[]
    for s in mask:
        if s in seen: continue
        st=[s]; seen.add(s); c=[]
        while st:
            x,y=st.pop(); c.append((x,y))
            for q in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if q in mask and q not in seen: seen.add(q); st.append(q)
        out.append(c)
    return sorted(out,key=len,reverse=True)
def trace(S):
    # 격자 테두리 걷기(오른손 법칙)
    sx,sy=min(S,key=lambda p:(p[1],p[0])); x,y=sx,sy; d=0; path=[]
    dirs=[(1,0),(0,1),(-1,0),(0,-1)]
    inn=lambda a,b:(a,b) in S
    while True:
        path.append((x,y))
        # 모서리 점 (x,y) 에서 앞왼쪽·앞오른쪽 칸
        fl=[(0,-1),(0,0),(-1,0),(-1,-1)][d]; fr=[(0,0),(-1,0),(-1,-1),(0,-1)][d]
        if inn(x+fl[0],y+fl[1]): d=(d-1)%4
        elif not inn(x+fr[0],y+fr[1]): d=(d+1)%4
        x+=dirs[d][0]; y+=dirs[d][1]
        if (x,y)==(sx,sy) or len(path)>20000: break
    return path
def rdp(p,e):
    if len(p)<3: return p
    (ax,ay),(bx,by)=p[0],p[-1]; L=math.hypot(bx-ax,by-ay) or 1e-9; m=0;k=0
    for i in range(1,len(p)-1):
        dd=abs((bx-ax)*(ay-p[i][1])-(ax-p[i][0])*(by-ay))/L if L>1e-6 else math.hypot(p[i][0]-ax,p[i][1]-ay)
        if dd>m: m=dd;k=i
    if m<=e: return [p[0],p[-1]]
    return rdp(p[:k+1],e)[:-1]+rdp(p[k:],e)
out={}; sheet=Image.new('RGB',(1640,1500),'white')
for idx,(n,f) in enumerate(F.items()):
    im=Image.open(D+n+'.jpg').convert('RGB'); bx=f['box']; cx,cy=f['c']; rx,ry=f['r']
    # 태극: 원 안을 200칸으로 다시 떠서 빨강 칸
    N=160; R=N/2; t=im.filter(ImageFilter.GaussianBlur(0.8 if im.width<500 else 2))
    S=set()
    for j in range(N):
        for i in range(N):
            u=(i+.5-R)/R; v=(j+.5-R)/R
            rr=math.hypot(u,v)
            if rr>1: continue
            k=0.95/rr if rr>0.95 else 1   # 가장자리 번짐 줄이기
            p=t.getpixel((min(im.width-1,int(cx+u*k*rx)),min(im.height-1,int(cy+v*k*ry))))
            if isred(n,p): S.add((i,j))
    S=set(comps(S,N,N)[0])
    # 구멍 메우기
    bg=set((i,j) for i in range(-1,N+1) for j in range(-1,N+1))-S
    S|=set((i,j) for c in comps(bg,N,N)[1:] if len(c)<500 for (i,j) in c)
    p=[((x-R)/R,(y-R)/R) for x,y in trace(S)]
    w=4; m=len(p); q=[(sum(p[(i+k)%m][0] for k in range(-w,w+1))/(2*w+1),sum(p[(i+k)%m][1] for k in range(-w,w+1))/(2*w+1)) for i in range(m)]
    q=rdp(q+[q[0]],0.012)[:-1]
    q=[(a*1.05/math.hypot(a,b),b*1.05/math.hypot(a,b)) if math.hypot(a,b)>0.955 else (a,b) for a,b in q]
    # 괘: 사분면마다 막대 칸을 모아 넓이가 가장 작은 기울어진 상자
    g=[]
    for qx,qy in ((0,0),(1,0),(0,1),(1,1)):
        M=set()
        for y in range(bx[1]+4,bx[3]-4):
            for x in range(bx[0]+4,bx[2]-4):
                if (x>cx)!=bool(qx) or (y>cy)!=bool(qy): continue
                if math.hypot((x-cx)/rx,(y-cy)/ry)<1.16: continue
                if isbar(n,im.getpixel((x,y))): M.add((x,y))
        cs=comps(M,0,0); big=len(cs[0]); pts=[q2 for c in cs[:6] if len(c)>big*0.22 for q2 in c]
        best=None
        for a in range(-89,91):
            r=math.radians(a); U=[x*math.cos(r)+y*math.sin(r) for x,y in pts]; V=[-x*math.sin(r)+y*math.cos(r) for x,y in pts]
            U.sort();V.sort(); e=max(1,len(U)//200); u0,u1,v0,v1=U[e],U[-e],V[e],V[-e]
            A=(u1-u0)*(v1-v0)
            if best is None or A<best[0]: best=(A,a,u0,u1,v0,v1)
        A,a,u0,u1,v0,v1=best; r=math.radians(a); um=(u0+u1)/2;vm=(v0+v1)/2
        X=um*math.cos(r)-vm*math.sin(r)+.5; Y=um*math.sin(r)+vm*math.cos(r)+.5
        # 막대 방향을 세로(v)로 맞춤: 막대는 태극을 향한 쪽과 직각 → 각도는 태극 쪽 방향에 가까운 것
        to=math.degrees(math.atan2(Y-cy,X-cx)); best2=min([0,90,180,270],key=lambda k2:abs((a+k2-to+180)%360-180))
        w3,h3=(u1-u0,v1-v0) if best2 in(0,180) else (v1-v0,u1-u0); a=(a+best2+180)%360-180
        g.append([X,Y,a,w3,h3])
    W=bx[2]-bx[0];H=bx[3]-bx[1]; asp=f['asp'] or W/H
    out[n]=dict(asp=round(asp,3),c=[round((cx-bx[0])/W,4),round((cy-bx[1])/H,4)],d=round((rx+ry)/H,4),red=[[round(a,3),round(b,3)] for a,b in q],
      g=[[round((x-bx[0])/W,4),round((y-bx[1])/H,4),a,round(w2/H,4),round(h2/H,4)] for x,y,a,w2,h2 in g])
    print(n,out[n]['asp'],out[n]['c'],out[n]['d'],len(q),out[n]['g'])
    ov=im.copy(); dr=ImageDraw.Draw(ov)
    dr.polygon([(cx+a*rx,cy+b*ry) for a,b in q],outline=(0,255,0)); dr.rectangle(bx,outline=(255,0,255))
    for x,y,a,w2,h2 in g:
        r=math.radians(a); pp=[(x+u*math.cos(r)-v*math.sin(r),y+u*math.sin(r)+v*math.cos(r)) for u,v in ((-w2/2,-h2/2),(w2/2,-h2/2),(w2/2,h2/2),(-w2/2,h2/2))]
        dr.polygon(pp,outline=(0,255,0))
    k=400/ov.width; ov=ov.resize((400,int(ov.height*k))) ; ov=ov if n!='x' else ov
    k=2; big=Image.open(D+n+'.jpg')
    sheet.paste(ov.resize((540,int(ov.height*540/400))),((idx%3)*545,(idx//3)*440))
sheet.save('tools/_peek/oldflag_over.png')
json.dump(out,open('tools/_peek/oldflag.json','w'))
