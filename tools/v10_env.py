"""10차: 파이썬 모듈·그림 크기 확인 → tools/_peek/v10_env.txt"""
import os, importlib
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = []
for m in ("numpy", "scipy"):
    try:
        importlib.import_module(m); out.append(m + " OK")
    except Exception as e:
        out.append(m + " 없음")
names = [("v10", n) for n in ("sea_deep", "sea_shallow", "sea_foam", "sea_gull_1", "sea_gull_2", "sea_sailboat", "sea_fishboat",
         "sea_islet_pine", "sea_glitter", "sea_fish", "sea_islet_lamp", "hanji_cloud_s", "hanji_cloud_m", "hanji_cloud_l",
         "hanji_cloud_strip", "seal_red", "cord_red", "hanji_cloud_peel", "fx_sparkle_gold", "btn_wood_plain", "btn_wood", "btn_round")]
names += [("v6", n) for n in ("mini_cheonan", "mini_asan", "mini_yesan", "mini_hongseong", "flag_cheonan", "flag_asan", "flag_yesan",
          "flag_hongseong", "pin_lock", "tex_land", "tex_sea", "map_desk", "ui_ribbon", "ui_panel9", "cloud_1", "fog_1", "sparkle_s", "ui_sound_on")]
names += [("v9", "sea_tile")]
for d, n in names:
    p = os.path.join(ROOT, "assets", "img", d, n + ".png")
    if not os.path.exists(p):
        out.append("%s/%s 없음" % (d, n)); continue
    im = Image.open(p)
    out.append("%s/%s %dx%d %s" % (d, n, im.size[0], im.size[1], im.mode))
os.makedirs(os.path.join(ROOT, "tools", "_peek"), exist_ok=True)
open(os.path.join(ROOT, "tools", "_peek", "v10_env.txt"), "w", encoding="utf-8").write("\n".join(out))
print("\n".join(out))
