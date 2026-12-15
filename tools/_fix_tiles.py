# slice_sheets.py: 이어 붙이는 배경에 '자르기 상자' 추가(목장 왼쪽 큰 나무, 붓길 아래 집 빼기), 시트 찌꺼기 기준 올림(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "slice_sheets.py")
s = io.open(p, encoding="utf-8").read()
rep = [
 ('def tile_bg(fname, name, axis, shot, frac=0.12):\n    im = Image.open(src(fname)).convert("RGB")\n',
  'def tile_bg(fname, name, axis, shot, frac=0.12, crop=None):\n    im = Image.open(src(fname)).convert("RGB")\n    if crop:\n        im = im.crop(crop)\n'),
 ('tile_bg(F["bg_hongseong_ranch"], "bg_hongseong_ranch", "x", "v6_ranch_seam.png")',
  'tile_bg(F["bg_hongseong_ranch"], "bg_hongseong_ranch", "x", "v6_ranch_seam.png", 0.15, (300, 0, 1672, 941))'),
 ('tile_bg(F["bg_yesan_brushpath"], "bg_yesan_brushpath", "y", "v6_brushpath_seam.png")',
  'tile_bg(F["bg_yesan_brushpath"], "bg_yesan_brushpath", "y", "v6_brushpath_seam.png", 0.2, (0, 0, 941, 1050))'),
 ('    cell = despeckle(cell)\n', '    cell = despeckle(cell, 0.015)\n'),
]
for a, b in rep:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok")
