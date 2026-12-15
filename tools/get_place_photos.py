# -*- coding: utf-8 -*-
# 7차 [9]: 장소 카드 사진 내려받기 — 공공누리(kogl.or.kr) 상세 쪽에서 "제1유형:출처표시"를 확인한 사진만(아래 목록, 사람이 확인해 적음).
# 내려받아 그림 파일인지(PIL 로 열림) 확인하고, 카드에 맞게 긴 변 900px 로 줄여 assets/img/places/<이름>.jpg 로 저장.
# 내려받은 날짜·원래 크기를 tools/_peek/place_photos.tsv 에 남김(docs/사진출처.md 표를 만들 때 씀).
# 사용: python tools/get_place_photos.py
import os, io, sys, time, datetime, urllib.request, urllib.parse
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
DEST = os.path.join(ROOT, "assets", "img", "places")
os.makedirs(DEST, exist_ok=True)

# (저장 이름, 사진 주소, 상세 쪽 주소, 기관, 저작물 이름) — 상세 쪽에 "제1유형:출처표시"가 적힌 것만
K = "https://www.kogl.or.kr"
P = K + "/recommend/recommendDivView.do?oc=&division=img&recommendIdx="
A = K + "/upload_recommend/2023New/공공누리/thumnail/공공누리 썸네일 변환/13. 아산시/02. 콘텐츠/01. 문화관광/"
PHOTOS = [
    ("asan_hyeonchungsa", A + "아산시문화관광_0019_현충사_detail_thumnail.jpg", P + "58263", "아산시", "아산_현충사"),
    ("asan_oeam", K + "/upload_recommend/키워드 저작물/충청남도 아산시/이미지/외암민속마을(참판댁).JPG", P + "62830", "아산시", "아산 외암민속마을"),
    ("asan_gokgyo", A + "아산시문화관광_0086_아산 은행나무길_detail_thumnail.jpg", P + "58281", "아산시", "아산_곡교천_은행나무길"),
    ("hs_gwangcheon", K + "/upload_recommend/thumb_V/이미지/풍경/풍경/토굴 내부 새우젓이 저장된 모습1.jpg", P + "86625", "충남문화관광재단", "홍성 광천 토굴(사진)_토굴 내부 새우젓이 저장된 모습"),
    ("ys_chungui", K + "/upload_recommend/thumb_V/이미지/문화유산/문화유산/충의사1(촬영년도_2024년).jpg", P + "85893", "국가유산청", "예산 윤봉길 의사 유적(사진)_유적 건물"),
    ("ys_yedang", K + "/upload_recommend/thumb_V/키워드 저작물/충청남도/2020년 공모전/2020년충남관광홍보공모전_0030_예당호 출렁다리.jpg", P + "37273", "충청남도", "충남공모전_예당호 출렁다리"),
]

rows = []
today = datetime.date.today().isoformat()
for name, url, page, org, title in PHOTOS:
    parts = urllib.parse.urlsplit(url)
    safe = urllib.parse.urlunsplit((parts.scheme, parts.netloc, urllib.parse.quote(parts.path), parts.query, ""))
    out = os.path.join(DEST, name + ".jpg")
    if os.path.exists(out):   # 이미 받은 것은 다시 받지 않음(크기는 저장된 파일 기준)
        im = Image.open(out)
        rows.append("\t".join([name, org, title, page, url, "?", "%dx%d" % im.size, today]))
        print("SKIP", name)
        continue
    data = None
    for attempt in range(4):   # 공공누리 서버가 가끔 연결을 끊어서 몇 번 다시 시도
        try:
            data = urllib.request.urlopen(urllib.request.Request(safe, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
            break
        except Exception as e:
            print("RETRY", name, attempt + 1, type(e).__name__)
            time.sleep(6 * (attempt + 1))
    if data is None:
        print("FAIL", name)
        continue
    im = Image.open(io.BytesIO(data))
    im.load()
    w0, h0 = im.size
    im = im.convert("RGB")
    k = 900.0 / max(w0, h0)
    if k < 1:
        im = im.resize((int(w0 * k), int(h0 * k)), Image.LANCZOS)
    out = os.path.join(DEST, name + ".jpg")
    im.save(out, "JPEG", quality=85)
    rows.append("\t".join([name, org, title, page, url, "%dx%d" % (w0, h0), "%dx%d" % im.size, today]))
    print("OK", name, w0, h0, "->", im.size)
io.open(os.path.join(HERE, "_peek", "place_photos.tsv"), "w", encoding="utf-8").write("\n".join(rows) + "\n")
