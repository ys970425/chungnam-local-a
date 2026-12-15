# 고른 그림 몇 장을 나란히 붙여 미리보기(투명 = 자홍색)
# 사용: python tools/pick_sheet.py 출력.png 높이 파일1 파일2 ...
import sys
from PIL import Image
out, H = sys.argv[1], int(sys.argv[2])
ims = []
for p in sys.argv[3:]:
    im = Image.open(p).convert("RGBA")
    w = max(1, int(im.width * H / im.height))
    bg = Image.new("RGBA", im.size, (255, 0, 255, 255))
    bg.alpha_composite(im)
    ims.append(bg.convert("RGB").resize((w, H), Image.NEAREST))
sheet = Image.new("RGB", (sum(i.width for i in ims) + 8 * len(ims), H), (60, 60, 60))
x = 0
for i in ims:
    sheet.paste(i, (x, 0)); x += i.width + 8
sheet.save(out)
print("saved", out, sheet.size)
