"""가로로 이어 붙인 그림(시트)에서 한 칸만 잘라 새 파일로 저장 (2026-12-25, Claude Code)
쓰는 법: python tools\\crop_frame.py 원본.png 칸수 칸번호(0부터) 저장.png
그림을 새로 그리지 않음 — 자르기와 투명 여백 정리만."""
import sys
from PIL import Image

src, n, k, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
im = Image.open(src).convert("RGBA")
w = im.width // n
part = im.crop((k * w, 0, (k + 1) * w, im.height))
box = part.getbbox()
if box:
    part = part.crop(box)
part.save(out)
print("저장", out, part.size)
