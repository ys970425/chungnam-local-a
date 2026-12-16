"""inbox 새 그림을 한 장에 모아 보기: python tools/v12_sheet.py "2026-12-16 22:30" → tools/_peek/in/*.png(긴 변 1400) 와 크기 기록"""
import datetime, os, sys
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IN = os.path.join(R, "assets", "assets", "inbox"); OUT = os.path.join(R, "tools", "_peek", "in"); os.makedirs(OUT, exist_ok=True)
T = datetime.datetime.strptime(sys.argv[1], "%Y-%m-%d %H:%M").timestamp(); F = []
for d, _, fs in os.walk(IN):
    for f in fs:
        p = os.path.join(d, f)
        if f.lower().endswith(".png") and max(os.path.getmtime(p), os.path.getctime(p)) >= T: F.append((os.path.getmtime(p), p))
for i, (_, p) in enumerate(sorted(F)):
    im = Image.open(p); a = im.convert("RGBA"); h = a.getchannel("A").histogram(); n = a.width * a.height
    print(i, os.path.relpath(p, IN), im.mode, im.size, "투명 %.0f%% 불투명 %.0f%%" % (100 * h[0] / n, 100 * sum(h[250:]) / n), a.getpixel((0, 0)))
    b = Image.new("RGBA", a.size, (255, 0, 255, 255)); b.alpha_composite(a); b.thumbnail((1400, 1400)); b.convert("RGB").save(os.path.join(OUT, "%02d.png" % i))
