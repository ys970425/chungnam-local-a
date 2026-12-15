# -*- coding: utf-8 -*-
"""
태극기 SVG 만들기 → assets/img/common/taegukgi.svg  (임시 그림 아님, 정식)

근거: 대한민국국기법 시행령 [별표 1] 국기의 깃면 구성 및 제작 방법
  1) 깃면 가로:세로 = 3:2, 바탕은 흰색
  2) 태극의 지름(D) = 깃면 세로의 1/2, 태극의 중심 = 깃면 두 대각선의 교차점
  3) 태극: 위쪽 빨간색, 아래쪽 파란색. 경계는 왼쪽 위~오른쪽 아래 대각선 위에서
     지름 D/2 인 반원 두 개로 된 S자(왼쪽 위 반원은 아래로, 오른쪽 아래 반원은 위로 볼록)
  4) 4괘: 건(☰) 왼쪽 위, 곤(☷) 오른쪽 아래, 감(☵) 오른쪽 위, 리(☲) 왼쪽 아래.
     각 괘는 자기 대각선 위에 놓이고 효(막대)는 대각선과 직각
  5) 괘의 길이 = D/2, 효의 너비 = D/12, 효와 효 사이 = D/24,
     끊긴 효의 가운데 틈 = D/24, 태극 둘레와 괘 사이 = D/4
  색(화면용 근삿값): 빨강 #CD2E3A, 파랑 #0047A0, 검정 #000000, 흰색 #FFFFFF

계산 단위: 세로 H = 600 → 가로 900, D = 300
실행: python tools/make_taegukgi.py
"""
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "assets", "img", "common", "taegukgi.svg"))
os.makedirs(os.path.dirname(OUT), exist_ok=True)

H = 600.0
W = H * 3 / 2            # 3:2
D = H / 2                # 태극 지름
R = D / 2
CX, CY = W / 2, H / 2    # 대각선 교차점

BAR_LEN = D / 2          # 괘 길이
BAR_W = D / 12           # 효 너비
GAP = D / 24             # 효 사이, 끊긴 틈
DIST = R + D / 4         # 중심 ~ 괘 안쪽 끝

RED, BLUE, BLACK, WHITE = "#CD2E3A", "#0047A0", "#000000", "#FFFFFF"

# 대각선 각도(왼쪽 위 → 오른쪽 아래). SVG 는 y 가 아래로 커짐
ANG = math.degrees(math.atan2(H, W))   # 33.69°


def f(v):
    return ("%.4f" % v).rstrip("0").rstrip(".")


def trigram(pattern, side):
    """pattern: 안쪽(태극 쪽)부터 바깥으로 효 3개, True=이어진 효 / False=끊긴 효
       side: -1 = 회전 좌표 x 음수 쪽, +1 = 양수 쪽"""
    rects = []
    for i, solid in enumerate(pattern):
        inner = DIST + i * (BAR_W + GAP)
        x = side * inner if side > 0 else -(inner + BAR_W)
        if solid:
            rects.append((x, -BAR_LEN / 2, BAR_W, BAR_LEN))
        else:
            half = (BAR_LEN - GAP) / 2
            rects.append((x, -BAR_LEN / 2, BAR_W, half))
            rects.append((x, GAP / 2, BAR_W, half))
    return "".join('<rect x="%s" y="%s" width="%s" height="%s"/>' % tuple(map(f, r)) for r in rects)


def main():
    # 태극: 회전 좌표에서 x축 = 왼쪽 위→오른쪽 아래 대각선, -y 쪽 = 깃면의 위쪽(오른쪽 위)
    red = ("M %s 0 A %s %s 0 0 1 %s 0 A %s %s 0 0 0 0 0 A %s %s 0 0 1 %s 0 Z"
           % (f(-R), f(R), f(R), f(R), f(R / 2), f(R / 2), f(R / 2), f(R / 2), f(-R)))

    geon = trigram([True, True, True], -1)      # 건 ☰ 왼쪽 위
    gon = trigram([False, False, False], +1)    # 곤 ☷ 오른쪽 아래
    gam = trigram([False, True, False], +1)     # 감 ☵ 오른쪽 위
    ri = trigram([True, False, True], -1)       # 리 ☲ 왼쪽 아래

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">
<!-- 태극기: 대한민국국기법 시행령 [별표 1] 비율. 생성: tools/make_taegukgi.py -->
<title>태극기</title>
<rect width="{f(W)}" height="{f(H)}" fill="{WHITE}"/>
<g transform="translate({f(CX)} {f(CY)}) rotate({f(ANG)})">
  <circle r="{f(R)}" fill="{BLUE}"/>
  <path d="{red}" fill="{RED}"/>
  <g fill="{BLACK}">{geon}{gon}</g>
</g>
<g transform="translate({f(CX)} {f(CY)}) rotate({f(-ANG)})" fill="{BLACK}">{gam}{ri}</g>
</svg>
'''
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(svg)

    # ---- 천안 3판(태극기 조각 맞추기)용: 괘 없는 깃면 + 괘 조각 ----
    d = os.path.dirname(OUT)
    head = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" width="{f(W)}" height="{f(H)}">'
    blank = (head + f'<rect width="{f(W)}" height="{f(H)}" fill="{WHITE}"/>'
             f'<g transform="translate({f(CX)} {f(CY)}) rotate({f(ANG)})"><circle r="{f(R)}" fill="{BLUE}"/><path d="{red}" fill="{RED}"/></g></svg>\n')
    with open(os.path.join(d, "taegukgi_blank.svg"), "w", encoding="utf-8") as fh:
        fh.write(blank)
    pieces = {
        "geon": (ANG, geon), "gon": (ANG, gon), "gam": (-ANG, gam), "ri": (-ANG, ri),
    }
    for name, (ang, body) in pieces.items():
        # 제자리 조각: 깃면 크기의 투명 그림에 괘 하나만(빈 깃면 위에 겹치면 정확히 맞음)
        with open(os.path.join(d, "gwae_%s.svg" % name), "w", encoding="utf-8") as fh:
            fh.write(head + f'<g transform="translate({f(CX)} {f(CY)}) rotate({f(ang)})" fill="{BLACK}">{body}</g></svg>\n')
    # 단추용 작은 그림: 효를 가로로 눕혀 그림(위가 태극 쪽)
    icon_pat = {"geon": [1, 1, 1], "gon": [0, 0, 0], "gam": [0, 1, 0], "ri": [1, 0, 1]}
    for name, pat in icon_pat.items():
        rects = []
        for i, solid in enumerate(pat):
            y = 10 + i * (BAR_W + GAP)
            if solid:
                rects.append('<rect x="10" y="%s" width="%s" height="%s"/>' % (f(y), f(BAR_LEN), f(BAR_W)))
            else:
                half = (BAR_LEN - GAP) / 2
                rects.append('<rect x="10" y="%s" width="%s" height="%s"/>' % (f(y), f(half), f(BAR_W)))
                rects.append('<rect x="%s" y="%s" width="%s" height="%s"/>' % (f(10 + half + GAP), f(y), f(half), f(BAR_W)))
        with open(os.path.join(d, "gwae_%s_icon.svg" % name), "w", encoding="utf-8") as fh:
            fh.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 120" width="170" height="120">'
                     '<g fill="%s">%s</g></svg>\n' % (BLACK, "".join(rects)))

    # 검산
    print("깃면", W, "x", H, "비율", W / H)
    print("태극 지름", D, "= 세로의", D / H)
    print("괘 길이", BAR_LEN, "= D x", BAR_LEN / D, "/ 효 너비", BAR_W, "= D/", D / BAR_W, "/ 틈", GAP, "= D/", D / GAP)
    print("태극~괘", D / 4, "= D/4 / 괘 전체 두께", 3 * BAR_W + 2 * GAP, "= D/", D / (3 * BAR_W + 2 * GAP))
    print("대각선 각도", ANG)
    print("괘 바깥 끝 ~ 중심", DIST + 3 * BAR_W + 2 * GAP, "/ 중심 ~ 모서리", math.hypot(W / 2, H / 2))


if __name__ == "__main__":
    main()
