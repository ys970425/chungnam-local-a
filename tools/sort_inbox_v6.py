# v6: inbox 에서 쓰지 않기로 고른 그림을 inbox/미사용 으로 옮김(지우지 않음)
# 사용: python tools/sort_inbox_v6.py
import os, shutil, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "assets", "assets", "inbox")
DST = os.path.join(INBOX, "미사용")
os.makedirs(DST, exist_ok=True)

# (원래 이름, 왜 안 쓰는지)
UNUSED = [
    ("柳树下的像素集市路口-15.png", "천안 미니어처 후보 — 이정표 있는 17번(천안 전통시장 이정표 마을)을 씀"),
    ("가을 사과 과수원의 한옥 섬마을-22.png", "예산 미니어처 후보 — 투명 바탕인 23번을 씀"),
    ("사과 과수원과 한옥 정원 섬-21.png", "예산 미니어처 후보 — 체크무늬가 그림에 박혀 있음"),
    ("고풍스러운 빈 양피지 책상 풍경-2.png", "책상 배경 후보 — 서재 책상-1을 씀"),
    ("따뜻한 고서방 문방구 풍경-3.png", "책상 배경 후보 — 서재 책상-1을 씀"),
    ("나무 책상 위 충남 판타지 지도-9.png", "지어낸 지도 모양 — 실제 충남 모양(chungnam.svg)을 씀"),
    ("충청남도 픽셀 아트 모험 지도-12.png", "지어낸 지도 모양 — 실제 충남 모양을 씀"),
    ("따뜻한 픽셀 아트 풍경과 아이템 스프라이트 시트-2.png", "작은 크기로 모은 시트 — 같은 그림의 큰 낱장(토굴·목장·물건 시트)을 씀"),
    ("따스한 픽셀 초원 타일맵-8.png", "땅 질감 후보 — 정사각형인 봄날 초원 타일맵-10을 씀"),
    ("레트로 RPG 픽셀 아트 자산 갤러리-5.png", "지도 에셋 모음 — 안개는 RPG 지도 에셋 시트-7, 구름은 마을 자산 시트-6을 씀"),
    ("반짝이는 16비트 바다 물결 패턴-13.png", "바다 질감 후보 — 정사각형인 바다 물결-14를 씀"),
    ("아기자기한 픽셀 마을 자산 시트-11.png", "지도 에셋 모음 — 다른 시트와 겹침"),
    ("전통 정자와 시장이 있는 픽셀 마을섬-16.png", "천안 미니어처 후보 — 체크무늬가 그림에 박혀 있음"),
    ("한국 전통 온천마을 픽셀 디오라마-18.png", "아산 미니어처 후보 — 투명 바탕인 20번을 씀"),
    ("한옥 온천마을 픽셀 아일랜드-19.png", "아산 미니어처 후보 — 체크무늬가 그림에 박혀 있음"),
]
log = []
for name, why in UNUSED:
    s = os.path.join(INBOX, name)
    if os.path.exists(s):
        shutil.move(s, os.path.join(DST, name))
        log.append("옮김\t%s\t%s" % (name, why))
    elif os.path.exists(os.path.join(DST, name)):
        log.append("이미 옮김\t%s\t%s" % (name, why))
    else:
        log.append("없음\t%s" % name)
io.open(os.path.join(ROOT, "docs", "shots", "v6_unused_log.txt"), "w", encoding="utf-8").write("\n".join(log))
print(len(log), "items")
