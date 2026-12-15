# 데니 태극기 사진: 국립중앙박물관 소장품 페이지(공공누리 제1유형 표시)에서 그림 주소를 찾아 받음
import urllib.request,re,sys,io
from PIL import Image
U='https://www.museum.go.kr/site/main/relic/treasure/view?relicId=4481'
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read()
h=get(U).decode('utf-8','replace')
open('tools/_peek/denny.html','w',encoding='utf-8').write(h)
for m in sorted(set(re.findall(r'(?:src|href|data-[a-z]+)="([^"]*(?:relic_image|files/data|\.jpg)[^"]*)"',h)))[:20]: print(m)
for m in re.findall(r'.{60}(?:공공누리|1유형).{120}',h)[:4]: print('..',m)
if len(sys.argv)>1:
    u=sys.argv[1]; b=get(u); im=Image.open(io.BytesIO(b)).convert('RGB'); print(im.size); im.save('tools/_peek/denny_src.png')
