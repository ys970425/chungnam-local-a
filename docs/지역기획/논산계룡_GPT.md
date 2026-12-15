# 논산계룡 GPT 그림 주문서 (6차 초안)

> 아래 그림이 오면 assets/inbox 에 넣고, 4지역 때처럼 잘라 manifest 에 등록한 뒤 regions_draft.js 의 회색 상자를 바꿉니다.
> **한 번에 10장 이하.** 이 지역은 아래 1묶음(5장)입니다.

## 모든 그림 공통 규칙(앞의 4지역과 같음)
- 따뜻한 레트로 픽셀 아트, 4지역 그림과 같은 색감·두께.
- **글자·숫자·간판 글씨 없음.** (말풍선, 현판 글씨도 그리지 않기)
- **사람은 그리지 않고, 사람 자리는 모두 토끼 주인공**(빨간 스카프, 갈색 조끼)으로.
- 시트: 칸을 고르게 나누고 **한 칸에 물건 하나**, 칸끼리 겹치지 않게, 배경은 단색(투명으로 지울 수 있게), 그림자 바닥 없음.
- 종교 시설·무덤·전쟁 장면은 그리지 않기.

## 1묶음
1. **gate_nonsan_gyeryong** — 논산계룡 마을 입구 장면(가로 16:9). 탑정호 출렁다리·사계고택과 김장생 분위기를 한 장에. 글자 없음.
2. **bg_nonsan_tapjeong_lake** — 1판 '탑정호 출렁다리 달리기' 배경. 가로 그림, 좌우가 이어지게(아래 22%는 땅 띠).
3. **bg_gyeryong_stone_steps** — 2판 '사계고택 돌계단 오르기' 배경. 세로 그림, 위아래가 이어지게.
4. **bg_gyeryong_sagye_house_night** — 3판 '사계고택 글자 모으기' 배경. 세로 그림 한 장(밤 장면).
5. **nonsan_gyeryong 물건 시트** — 한 칸에 하나: `bridge_gap`, `pebble`, `stone_step_1`, `stone_step_2`, `stone_step_3`.

## 맵·카드용(2묶음, 필요할 때)
6. **mini_nonsan_gyeryong** — 지도 위 작은 섬 그림(다른 4지역 mini 와 같은 크기·각도).
7. **flag_nonsan_gyeryong** — 지도 깃발 핀(다른 4지역과 같은 모양, 색만 다르게).

## 그림을 받은 뒤 할 일(사람/다음 작업)
- tools/sort_inbox_v6.py 방식으로 이름 붙이기 → build_manifest_v6.py → regions_draft.js 의 grayNames 를 실제 그림 ID 로 바꾸고 draft 를 끄기(그때 active:true).
