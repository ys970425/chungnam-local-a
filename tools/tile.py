# 화면 사진을 한 장에 모아 보기: python tools/tile.py <나올 이름> <칸 폭> <한 줄 수> 이름...  (docs/shots/이름.png → tools/_peek/나올이름.png)
import sys
from PIL import Image
out,w,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[]
for n in sys.argv[4:]:
    im=Image.open('docs/shots/'+n+'.png').convert('RGB'); ims.append(im.resize((w,round(im.height*w/im.width)),Image.LANCZOS))
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
H=sum(max(i.height for i in r)+6 for r in rows); s=Image.new('RGB',(cols*(w+6),H),'#f0f'); y=0
for r in rows:
    for i,im in enumerate(r): s.paste(im,(i*(w+6),y))
    y+=max(i.height for i in r)+6
s.save('tools/_peek/'+out+'.png'); print(s.size)
