# slice_sheets.py: 목장 배경 오른쪽 끝 나무도 빼고 자르기(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "slice_sheets.py")
s = io.open(p, encoding="utf-8").read()
a = '"v6_ranch_seam.png", 0.15, (540, 0, 1672, 941))'
assert s.count(a) == 1
s = s.replace(a, '"v6_ranch_seam.png", 0.15, (540, 0, 1420, 941))')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok")
