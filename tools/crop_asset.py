# GPT 그림의 일부를 잘라 새 이름으로 저장(새로 그리지 않음, 자르기만) + 투명 테두리 다듬기
# 사용: python tools/crop_asset.py 원본.png x0 y0 x1 y1 새이름.png   (경로는 assets/img/v6 기준)
import os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V6 = os.path.join(ROOT, "assets", "img", "v6")
src, x0, y0, x1, y1, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
im = Image.open(os.path.join(V6, src)).convert("RGBA").crop((x0, y0, x1, y1))
bb = im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
if bb:
    im = im.crop((max(0, bb[0] - 1), max(0, bb[1] - 1), min(im.width, bb[2] + 1), min(im.height, bb[3] + 1)))
im.save(os.path.join(V6, out))
prev = Image.new("RGBA", (im.width * 4, im.height * 4), (255, 0, 255, 255))
prev.alpha_composite(im.resize((im.width * 4, im.height * 4), Image.NEAREST))
prev.convert("RGB").save(os.path.join(ROOT, "docs", "shots", "v6_crop_" + os.path.splitext(out)[0] + ".png"))
print("saved", out, im.size)
