# 그림 한 부분을 잘라 확대 미리보기로 저장(살펴보기용)
# 사용: python tools/crop_preview.py 원본경로 x0 y0 x1 y1 출력경로 [배율]
import sys
from PIL import Image
src, x0, y0, x1, y1, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
k = int(sys.argv[7]) if len(sys.argv) > 7 else 2
im = Image.open(src).convert("RGBA").crop((x0, y0, x1, y1))
bg = Image.new("RGBA", im.size, (255, 0, 255, 255))
bg.alpha_composite(im)
bg = bg.convert("RGB").resize((im.width * k, im.height * k), Image.NEAREST)
bg.save(out)
print("saved", out, bg.size)
