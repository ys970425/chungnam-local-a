# 부여 GPT 그림 주문서 (6차 초안)

> 아래 그림이 오면 assets/inbox 에 넣고, 4지역 때처럼 잘라 manifest 에 등록한 뒤 regions_draft.js 의 회색 상자를 바꿉니다.
> **한 번에 10장 이하.** 이 지역은 아래 1묶음(5장)입니다.

## 모든 그림 공통 규칙(앞의 4지역과 같음)
- 따뜻한 레트로 픽셀 아트, 4지역 그림과 같은 색감·두께.
- **글자·숫자·간판 글씨 없음.** (말풍선, 현판 글씨도 그리지 않기)
- **사람은 그리지 않고, 사람 자리는 모두 토끼 주인공**(빨간 스카프, 갈색 조끼)으로.
- 시트: 칸을 고르게 나누고 **한 칸에 물건 하나**, 칸끼리 겹치지 않게, 배경은 단색(투명으로 지울 수 있게), 그림자 바닥 없음.
- 종교 시설·무덤·전쟁 장면은 그리지 않기.

## 1묶음
1. **gate_buyeo** — 부여 마을 입구 장면(가로 16:9). 궁남지 서동과 선화공주·궁남지·부소산성 분위기를 한 장에. 글자 없음.
2. **bg_buyeo_gungnamji_stage** — 1판 '서동요 리듬' 배경. 가로 장면 한 장(가게·무대 안).
3. **tex_forest_path** — 2판 '부소산성 숲길 미로' 배경. 바닥 무늬 한 장(정사각, 사방이 이어지게).
4. **bg_buyeo_gungnamji_night** — 3판 '궁남지 글자 모으기' 배경. 세로 그림 한 장(밤 장면).
5. **buyeo 물건 시트** — 한 칸에 하나: `drum_buk`, `drum_janggu`, `gong_jing`, `hands_clap`, `forest_hedge`, `pine_trunk`, `pinecone`, `busosan_gate`, `squirrel_1`, `squirrel_2`.

## 맵·카드용(2묶음, 필요할 때)
6. **mini_buyeo** — 지도 위 작은 섬 그림(다른 4지역 mini 와 같은 크기·각도).
7. **flag_buyeo** — 지도 깃발 핀(다른 4지역과 같은 모양, 색만 다르게).

## 그림을 받은 뒤 할 일(사람/다음 작업)
- tools/sort_inbox_v6.py 방식으로 이름 붙이기 → build_manifest_v6.py → regions_draft.js 의 grayNames 를 실제 그림 ID 로 바꾸고 draft 를 끄기(그때 active:true).
