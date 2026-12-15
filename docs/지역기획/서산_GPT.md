# 서산 GPT 그림 주문서 (6차 초안)

> 아래 그림이 오면 assets/inbox 에 넣고, 4지역 때처럼 잘라 manifest 에 등록한 뒤 regions_draft.js 의 회색 상자를 바꿉니다.
> **한 번에 10장 이하.** 이 지역은 아래 1묶음(5장)입니다.

## 모든 그림 공통 규칙(앞의 4지역과 같음)
- 따뜻한 레트로 픽셀 아트, 4지역 그림과 같은 색감·두께.
- **글자·숫자·간판 글씨 없음.** (말풍선, 현판 글씨도 그리지 않기)
- **사람은 그리지 않고, 사람 자리는 모두 토끼 주인공**(빨간 스카프, 갈색 조끼)으로.
- 시트: 칸을 고르게 나누고 **한 칸에 물건 하나**, 칸끼리 겹치지 않게, 배경은 단색(투명으로 지울 수 있게), 그림자 바닥 없음.
- 종교 시설·무덤·전쟁 장면은 그리지 않기.

## 1묶음
1. **gate_seosan** — 서산 마을 입구 장면(가로 16:9). 해미읍성·서산 6쪽마늘·천수만 철새 분위기를 한 장에. 글자 없음.
2. **tex_fortress_ground** — 1판 '해미읍성 깃발 미로' 배경. 바닥 무늬 한 장(정사각, 사방이 이어지게).
3. **bg_seosan_storehouse** — 2판 '6쪽마늘 상자 쌓기' 배경. 세로 그림 한 장(가운데가 비어 블록 쌓는 자리).
4. **bg_seosan_bay_sky(겨울 바다 하늘·새 떼)** — 3판 '천수만 철새 하늘 오르기' 배경. 세로 그림, 위아래가 이어지게(타일).
5. **seosan 물건 시트** — 한 칸에 하나: `fortress_wall`, `fortress_post`, `flag_small`, `fortress_gate`, `goose_1`, `goose_2`, `garlic_box_1`, `garlic_box_2`, `garlic_box_3`, `garlic_box_4`, `cloud_step_big`, `cloud_step_small`, `bay_water_bottom`.

## 맵·카드용(2묶음, 필요할 때)
6. **mini_seosan** — 지도 위 작은 섬 그림(다른 4지역 mini 와 같은 크기·각도).
7. **flag_seosan** — 지도 깃발 핀(다른 4지역과 같은 모양, 색만 다르게).

## 그림을 받은 뒤 할 일(사람/다음 작업)
- tools/sort_inbox_v6.py 방식으로 이름 붙이기 → build_manifest_v6.py → regions_draft.js 의 grayNames 를 실제 그림 ID 로 바꾸고 draft 를 끄기(그때 active:true).
