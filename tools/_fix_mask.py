# slice_sheets.py 의 크로스페이드 마스크를 명시적으로 만들도록 고침(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "slice_sheets.py")
s = io.open(p, encoding="utf-8").read()
a = 'mask = Image.linear_gradient("L").rotate(90, expand=True).resize((w, H))   # 왼쪽 255 → 오른쪽 0'
b = 'mask = Image.new("L", (w, 1)); mask.putdata([int(255 * (1 - i / max(1, w - 1))) for i in range(w)]); mask = mask.resize((w, H))   # 왼쪽 255 → 오른쪽 0'
c = 'mask = Image.linear_gradient("L").transpose(Image.FLIP_TOP_BOTTOM).resize((W, h))  # 위 255 → 아래 0'
d = 'mask = Image.new("L", (1, h)); mask.putdata([int(255 * (1 - i / max(1, h - 1))) for i in range(h)]); mask = mask.resize((W, h))  # 위 255 → 아래 0'
assert s.count(a) == 1 and s.count(c) == 1
s = s.replace(a, b).replace(c, d)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok")
