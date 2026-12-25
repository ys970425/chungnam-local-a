# -*- coding: utf-8 -*-
"""
헤드리스 Chrome(없으면 Edge)으로 file:// 화면을 찍어 docs/shots 에 저장

사용: python tools/shots.py 이름 폭 높이 "상대주소" [이름 폭 높이 "상대주소" ...]
예:   python tools/shots.py map_360 360 800 "index.html"
      python tools/shots.py map_card 1280 800 "index.html#show=yesan"

- 서버를 띄우지 않고 파일을 바로 엽니다.
- 헤드리스 Chrome 은 창 폭이 500px 보다 좁아지지 않으므로,
  tools/frame.html 의 정확한 크기 iframe 안에 페이지를 열고 찍은 뒤 Pillow 로 잘라 냅니다.
"""
import os
import subprocess
import sys
import urllib.parse

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.path.join(ROOT, "docs", "shots")
os.makedirs(OUT, exist_ok=True)

BROWSERS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]
browser = next((b for b in BROWSERS if os.path.exists(b)), None)
if not browser:
    print("브라우저 없음")
    sys.exit(1)

args = sys.argv[1:]
if len(args) % 4 != 0 or not args:
    print(__doc__)
    sys.exit(1)

frame = "file:///" + os.path.join(HERE, "frame.html").replace("\\", "/")

for i in range(0, len(args), 4):
    name, w, h, rel = args[i:i + 4]
    w, h = int(w), int(h)
    # 스크린샷은 언제나 확인(test) 모드: 실제 Supabase로 점수·후기를 보내지 않게 함
    if "test=1" not in rel:
        page, _, frag = rel.partition("#")
        page += ("&" if "?" in page else "?") + "test=1"
        rel = page + ("#" + frag if frag else "")
    src = rel if rel.startswith("http") else "../" + rel   # 12-25 배포 주소도 찍음
    url = frame + "?w=%d&h=%d&src=%s" % (w, h, urllib.parse.quote(src, safe=""))
    out = os.path.join(OUT, name + ".png")
    win_w, win_h = max(w, 520), h + 200   # 창은 넉넉하게, 나중에 잘라 냄
    if rel.startswith("http") and w >= 520:   # 12-25: file:// 틀 안의 배포 주소는 그림이 안 불러와짐 → 넓은 화면은 주소를 바로 열고 창 크기를 정확히
        url, win_w, win_h = rel, w, h
    cmd = [browser, "--headless=new", "--disable-gpu", "--hide-scrollbars",
           "--force-device-scale-factor=1", "--allow-file-access-from-files",
           "--virtual-time-budget=" + os.environ.get("SHOT_BUDGET", "5000"),   # 기다릴 시간(ms)
           "--window-size=%d,%d" % (win_w, win_h), "--screenshot=" + out, url]
    subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if os.path.exists(out):
        im = Image.open(out)
        im.crop((0, 0, min(w, im.width), min(h, im.height))).save(out)
        print("OK", name, w, h, rel)
    else:
        print("FAIL", name, rel)
