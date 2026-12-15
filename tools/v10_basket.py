# 사과 바구니 손잡이 안에 남은 바둑판 무늬(투명 표시가 그림으로 구워진 것)를 투명하게 → v10/apple_basket.png (원본은 그대로)
from PIL import Image
im=Image.open('assets/img/v6/apple_basket.png').convert('RGBA'); W,H=im.size; p=im.load()
def light(x,y):
    r,g,b,a=p[x,y]; return a>0 and min(r,g,b)>205 and max(r,g,b)-min(r,g,b)<16
seed=[(x,y) for y in range(int(H*.16),int(H*.36)) for x in range(int(W*.3),int(W*.72)) if light(x,y)]
seen=set(seed); st=list(seed)
while st:
    x,y=st.pop()
    for q in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
        if 0<=q[0]<W and 0<=q[1]<H*.5 and q not in seen and light(*q): seen.add(q); st.append(q)
for x,y in seen: p[x,y]=(0,0,0,0)
im.save('assets/img/v10/apple_basket.png'); print(len(seen))
v=Image.new('RGB',(W*2,H),'#C24'); v.paste(im,(0,0),im); o=Image.open('assets/img/v6/apple_basket.png').convert('RGBA'); v.paste(o,(W,0),o); v.save('tools/_peek/v.png')
