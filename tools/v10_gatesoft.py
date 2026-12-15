# 판 뒤 배경(지역 입구 그림)을 미리 흐리게 줄여 둠 → 판 화면에서 화면 전체 blur 필터를 매 프레임 다시 계산하지 않게(helpy 성능보고서 3-1)
from PIL import Image, ImageFilter, ImageEnhance
for r in ('cheonan','asan','yesan','hongseong'):
    im=Image.open('assets/img/v6/gate_%s.png'%r).convert('RGB'); im=im.resize((960,round(im.height*960/im.width)),Image.LANCZOS)
    im=ImageEnhance.Color(im.filter(ImageFilter.GaussianBlur(4))).enhance(1.08); im.save('assets/img/v10/gate_soft_%s.jpg'%r,quality=82); print(r,im.size)
