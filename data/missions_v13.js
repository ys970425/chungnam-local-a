/* =========================================================
   13차에 새로 연 8곳: 서산 · 금산 · 보령 · 당진 · 태안 · 부여 · 공주 · 서천
   - 모양은 data/missions.js 와 같음. 판 설명(guide)·난이도(levels)가 같은 틀끼리 되풀이되어 아래 LAB·OLD 표에서 채움
   - 판마다 쓸 수 있는 것: skin = { 틀이 쓰는 그림 ID: 이 지역 그림 ID }, words = { 틀에 적힌 낱말: 이 지역 낱말 } (engine.js 가 그 판에서만 바꿔 끼움)
   - 사실·퀴즈의 출처(세부 페이지)는 docs/보고서.md v13 "새 지역 사실·퀴즈 출처"
   - 사실·퀴즈는 헬피 검증(helpy/5차/검증_*.md) 맨 위 "바로 써도 되는 사실"에 있는 것만 씀
   ========================================================= */
(function () {
  "use strict";
  var M = window.MISSIONS = window.MISSIONS || {};
  function st(c, t) { return { ctl: [].concat(c), t: t }; }
  function it(i, t) { return { img: i, t: t }; }
  var RUN = {}; ["run_1", "run_2", "run_3", "run_4", "crouch", "jump_up", "jump_fall", "land", "duck_1", "duck_2", "hurt", "cheer"].forEach(function (n) { RUN["v10_cow_" + n] = "v12_rg_" + n; });
  function mix() { return Object.assign.apply(Object, [{}].concat([].slice.call(arguments))); }
  function lv(b, n, h) { return { beginner: mix({ start: 0, cap: 0.5, easyMul: 1.5 }, b), normal: mix({ start: 0, cap: 1, easyMul: 1 }, n), hard: mix({ start: 0.3, cap: 1.15, easyMul: 0.5 }, h) }; }
  var T40 = [{ durationSec: 46 }, { durationSec: 40 }, { durationSec: 36 }];
  /* 실험실에서 온 게임(난이도 값은 js/lab/labkit.js 의 L.D) */
  var LAB = {
    dive: { steps: [st("arrows", "방향키로 헤엄치기"), st("drag", "화면을 눌러 이동하기"), st("tap", "조개를 담고 수면으로!")] },
    dune: { steps: [st("space", "낮은 모래는 점프"), st("tap", "높은 모래는 숙이기"), st("tap", "화면 단추로도 해요")] },
    chestnut: { steps: [st("space", "꾹 누르다 놓아 흔들기"), st("lr", "바구니 움직이기"), st("drag", "손으로 끌어도 돼요")] },
    kart: { steps: [st("lr", "왼쪽·오른쪽으로 몰기"), st("tap", "화면 왼쪽·오른쪽 누르기"), st("lr", "앞 카트를 비켜서 앞지르기")] },
    mudthrow: { steps: [st("lr", "화살표로 방향 맞추기"), st("space", "꾹 눌렀다가 놓기"), st("drag", "화면에서 끌어도 돼요")], items: [it("v12_mud_tgt_crab", "꽃게"), it("v12_mud_tgt_kijogae", "키조개"), it("v10_balloon_gold", "보너스")] },
    fort: { steps: [st("arrows", "걷기·돌아보기"), st("drag", "화면을 밀어 돌아보기"), st(["▲ ▼ ◀ ▶"], "단추로도 움직여요")], items: [it("v10_fp_flag_red", "깃발 3개"), it("v12_fort_gate_1", "성문"), it("v10_fp_well", "문제를 맞혀요"), it("v12_fort_goose_chase_1", "거위 조심")] },
    walljump: { steps: [st("space", "뛰기(단추 하나)"), st("tap", "화면을 눌러도 뛰기"), st("space", "벽에 붙으면 반대쪽으로")], items: [it("v10_wj_coin", "동전"), it("v10_wj_gem", "보석"), it("v10_wj_burr", "밤송이 조심"), it("v10_wj_stone", "굴러오는 돌 조심")] },
    petals: { steps: [st("arrows", "네 방향 이동"), st("drag", "상자 안에서 끌기"), st("tap", "빈 곳으로 피하기")], items: [it("v10_cr_lotus", "꽃잎 피하기"), it("v12_irr_drop", "물결 피하기"), it("v9_heart", "남은 기회")] },
    lily: { steps: [st("arrows", "한 칸씩 뛰기"), st("tap", "누르면 앞으로 뛰기"), st("drag", "밀면 그쪽으로 뛰기")], items: [it("v12_cr_lily_big", "타고 가는 연잎"), it("v12_cr_log", "통나무·나룻배도 타요"), it("v12_cr_bike", "자전거·수레 조심"), it("v10_cr_key", "열쇠 = 보너스")] },
    garlicfarm: { steps: [st("arrows", "한 칸씩 움직이기"), st("space", "포획망 놓기"), st("tap", "가고 싶은 칸 누르기")], items: [it("v12_gf_item_roll", "망 길이"), it("v12_gf_item_boots", "이동 속도"), it("v12_gf_item_nets", "망 개수")] },
    birds: { steps: [st("tap", "화면을 톡 누르면 위로"), st("space", "스페이스도 날갯짓"), st("tap", "쉬면 아래로 · 장애물 피하기")], items: [it("v10_sea_gull_2", "함께 날 친구"), it("v10_px_cloud_2", "바람 구름"), it("v12_gar_weed", "높은 갈대")] },
    loom: { steps: [st(["D", "F", "J", "K"], "그 줄 누르기"), st("tap", "줄을 직접 누르기"), st("hold", "긴 실은 끝까지 누르기")], items: [it("v10_yarn_red", "실뭉치"), it("v10_ring_yellow", "맞추는 고리"), it("v12_cloth_5", "게이지가 찰수록 고운 모시")] },
    /* 2026-12-19 코덱스 PR #18~#25 게임(설명 단계·그림은 각 게임 카드와 같음) */
    escape: { steps: [st("tap", "상자 조사"), st("tap", "설명 짝 맞추기"), st("tap", "번호 누르기")], items: [it("v12_rg_ginseng", "인삼"), it("v10_fp_chest", "문양"), it("v10_cr_key", "자물쇠")] },
    sokoban: { steps: [st("arrows", "한 칸씩 이동"), st("tap", "화살표 눌러 밀기"), st("Z", "한 수 되돌리기")], items: [it("v12_rg_crate_1", "인삼 상자"), it("v12_gf_tile_rock", "막힌 곳"), it("v12_gf_rabbit_down", "배달원")] },
    ricesort: { steps: [st("lr", "좌우로 피하기"), st("tap", "빈칸 눌러 이동"), st("lr", "별 포대만 받기")], items: [it("v10_wj_stone", "돌 피하기"), it("v10_obs_hay", "볏짚 피하기"), it("v12_gar_sack", "황금 포대")] },
    harvest: { steps: [st("tap", "날씨 주사위"), st("tap", "논에 물 주기"), st("tap", "골고루 키우기")], items: [it("v10_gi_star", "맑음"), it("v10_road_cloud", "흐림"), it("v12_irr_drop", "비")] },
    sandwind: { steps: [st("arrows", "네 방향으로 버티기"), st("drag", "가고 싶은 쪽으로 끌기"), st("lr", "바람 반대로 이동")], items: [it("v10_fx_dust", "모래 덩어리"), it("v10_obs_fence", "울타리 안쪽"), it("v10_hand_wind", "바람 주의")] },
    hidden: { steps: [st("tap", "목록 확인"), st("tap", "확대경 켜기"), st("tap", "숨은 물건 선택")], items: [it("v10_sea_gull_1", "갈매기"), it("v12_mud_shells", "조개껍데기"), it("v10_sea_sailboat", "돛단배")] },
    mosi: { steps: [st("drag", "카드 끌기"), st("arrows", "자리 고르기"), st("Enter", "선택과 놓기")], items: [it("v10_ramie_1", "모시"), it("v10_loom_shuttle", "베틀"), it("v12_cloth_5", "한 필")] },
    picnic: { steps: [st("tap", "바람 방향 보기"), st("tap", "가림막 놓기"), st("tap", "무게추 올리기")], items: [it("v10_obs_fence", "가림막"), it("v10_cr_stone", "무게추"), it("plastic_bag", "포장지")] }
  };
  /* 먼저 열린 4곳의 틀 */
  var OLD = {
    jump: { steps: [st("lr", "좌우로 움직이기"), st("tap", "화면 왼쪽·오른쪽 누르기"), st("lr", "화면 양옆은 이어져 있어요")], levels: lv.apply(null, T40), config: { durationSec: 40, rim: { split: 0, top: 0.2, half: 0.4 } },
      skin: { steam_big: "cloud_1", steam_small: "cloud_2", hotspring: "cloud_4" }, words: { "김 구름": "구름" } },
    orchard: { steps: [st("arrows", "토끼 걷기"), st("tap", "누른 곳으로 걷기"), st("arrows", "닿으면 줍기")], levels: lv.apply(null, T40), config: { durationSec: 40, easySec: 10, rampSec: 40 } },
    seashoot: { steps: [st("arrows", "배 움직이기"), st("tap", "누른 쪽으로 배 옮기기"), st("arrows", "물은 저절로 나가요")], levels: lv.apply(null, T40), config: { durationSec: 40 } },
    stack: { steps: [st("lr", "옮기기"), st("↑", "돌리기"), st("↓", "빨리 내리기")], levels: lv({ durationSec: 61 }, { durationSec: 53 }, { durationSec: 48 }), config: { durationSec: 53 } },
    runner: { steps: [st("space", "뛰기(길게 = 높이)"), st("down", "숙이기(높은 새)"), st("tap", "화면 눌러 뛰기")], config: { durationSec: 40, speedMax: 1.5, cluster: 2 }, skin: RUN,
      levels: lv({ durationSec: 40, speedMax: 1.3, cluster: 1, birdP: 0.3 }, { durationSec: 40, speedMax: 1.5, cluster: 2, birdP: 0.4 }, { durationSec: 40, speedMax: 1.8, cluster: 3, birdP: 0.5 }) },
    inkshoot: { steps: [st("lr", "토끼 옮기기"), st("space", "먹물 뿌리기"), st("tap", "누른 쪽에 뿌리기")], items: [it("ui_square", "글자판"), it("ink_drop", "먹물 방울은 피하기"), it("books", "낱말 완성")], config: { durationSec: 40 },
      levels: lv({ durationSec: 46, inkMax: 8, inkRefill: 0.9, dropRate: 0.05 }, { durationSec: 40, inkMax: 6, inkRefill: 1.3, dropRate: 0.4 }, { durationSec: 36, inkMax: 5, inkRefill: 1.8, dropRate: 1 }) }
  };
  /* 한 판 만들기. q = [문제, 정답, 오답, 오답, 오답, 풀이] */
  function R(kind, o) {
    var lab = !!LAB[kind], b = LAB[kind] || OLD[kind];
    return { title: o.title, howto: o.howto, template: (lab ? "lab_" : "") + kind, guide: { rule: o.rule, steps: b.steps, items: o.items || b.items }, factImgs: o.imgs,
      config: mix(b.config, o.config), levels: b.levels || { beginner: {}, normal: {}, hard: {} }, skin: mix(b.skin, o.skin), words: mix(b.words, o.words), fact: o.fact,
      quiz: { q: o.q[0], choices: o.q.slice(1, 5), answer: 0, explain: o.q[5] } };
  }
  function card(t, x, g, pos, url, src) { return { title: t, text: x, img: g, pos: pos, url: url, src: src }; }
  function add(id, o) {
    M[id] = { storyTitle: o.story, intro: o.intro, panoramaBg: "gate_" + id, rounds: o.rounds,
      ending: { story: o.end + " " + o.rounds.map(function (r) { return r.fact; }).join(" "), more: o.more } };
  }

  /* ---------- 서산 ---------- */
  add("seosan", {
    story: "서산 읍성 마을 나들이",
    intro: "해미읍성 골목을 탐험하고, 동물 친구들에게서 마늘밭을 지키고, 철새 무리와 함께 날아 보자!",
    end: "마늘밭을 지키고 철새 무리를 모았어요.",
    rounds: [
      R("fort", { title: "해미읍성 탐험", rule: "깃발 3개를 모으고 성문을 찾아요!", howto: "돌담 골목을 걸어 깃발 3개를 찾은 다음 성문으로 나가요. 우물이 길을 막으면 문제를 맞혀요. 심술궂은 거위에 닿으면 처음 자리로 돌아가요.", imgs: ["v12_fort_gate_5", "v10_fp_flag_red", "v10_fp_well"],
        fact: "서산 6쪽마늘 축제는 여름이 시작되는 6월에 해미읍성에서 열려요.",
        q: ["서산 6쪽마늘 축제가 열리는 곳은 어디일까요?", "해미읍성", "천수만", "서산버드랜드", "팔봉산", "서산 6쪽마늘 축제는 해미읍성에서 열려요."] }),
      R("garlicfarm", { title: "마늘밭 동물 잡기", rule: "마늘을 지키고, 동물을 밭 밖으로 데려가요!", howto: "덤불에 망을 펼쳐 아이템을 찾아요. 돌은 망을 막고, 망끼리 닿으면 함께 펼쳐져요. 고리가 사라지기 전에 동물에게 가요!", imgs: ["v12_gf_tile_garlic", "v12_gf_mole_out", "v12_gar_garlic"],
        fact: "서산에서는 6쪽마늘 축제가 열려요.",
        q: ["서산의 축제에 나오는 작물 중 이번 판에서 지킨 것은 무엇일까요?", "6쪽마늘", "양파", "고추", "배추", "서산에서는 6쪽마늘 축제가 열려요."] }),
      R("birds", { title: "천수만 철새 무리 날기", rule: "날갯짓으로 높이를 맞춰 친구를 모아요!", howto: "화면이나 스페이스를 톡톡 눌러 날갯짓해요. 친구와 높이를 맞추면 무리가 길어져요. 구름과 갈대에 닿으면 맨 뒤 친구가 떠나요. 세 마리를 이어서 모으면 보호막이 생겨요.", imgs: ["mini_seosan", "v10_sea_gull_2"],
        fact: "겨울이 되면 서산 천수만에 철새가 많이 찾아와요.",
        q: ["서산 천수만에 철새가 많이 찾아오는 계절은 언제일까요?", "겨울", "봄", "여름", "가을", "겨울이 되면 서산 천수만에 철새가 많이 찾아와요."] })
    ],
    more: [
      card("해미읍성", "6쪽마늘 축제가 열리는 옛 성이에요.", "gate_seosan", "80% 40%", "https://www.seosan.go.kr/tour/contents.do?key=5972", "서산시 문화관광 · 서산9경"),
      card("서산6쪽마늘축제", "서산의 6쪽마늘을 만나는 축제예요.", "gate_seosan", "15% 70%", "https://www.seosan.go.kr/tour/contents.do?key=6099", "서산시 문화관광"),
      card("서산버드랜드", "천수만을 찾는 철새를 알아보는 곳이에요.", "mini_seosan", "50% 50%", "https://www.seosan.go.kr/tour/contents.do?key=964", "서산시 문화관광")
    ]
  });

  /* ---------- 보령 ---------- */
  add("boryeong", {
    story: "보령 여름 바다 축제",
    intro: "축제장에서 진흙을 던지고, 오천항에서 키조개를 캐고, 대천 해변을 신나게 달려 보자!",
    end: "진흙을 던져 특산물을 모으고 바닷속 키조개도 캤어요.",
    rounds: [
      R("mudthrow", { title: "진흙 던지기 한마당", rule: "방향을 잡고, 거리가 맞을 때 손을 떼요!", howto: "← →나 화면 끌기로 방향을 맞춰요. 스페이스나 던지기 단추를 꾹 눌렀다가, 점선 끝이 과녁에 닿을 때 놓아요. 특산물 다섯 가지를 모두 모으면 보너스!", imgs: ["v10_mud_festival_bg", "v12_mud_tgt_crab"],
        fact: "보령 대천해수욕장에서는 여름에 머드축제가 열려요.",
        q: ["보령 머드축제는 어느 계절에 열릴까요?", "여름", "봄", "가을", "겨울", "머드축제는 여름에 대천해수욕장에서 열려요."] }),
      R("dive", { title: "오천항 키조개 잠수", rule: "바닥에서 키조개를 캐고 숨이 다하기 전에 올라와요!", howto: "방향키나 손가락으로 움직여요. 해파리와 그물을 피해 바닥에 잠깐 머물러요. 키조개를 두 개까지 담고 수면에 올라오면 숨도 다시 차요.", items: [it("v12_mud_kijogae", "키조개"), it("jellyfish", "해파리 피하기"), it("v12_gf_net", "그물 피하기")], imgs: ["v12_mud_kijogae", "boat"],
        fact: "보령 오천항은 키조개로 알려져 있어요.",
        q: ["보령 오천항을 대표하는 조개는 무엇일까요?", "키조개", "바지락", "꼬막", "재첩", "보령 오천항은 키조개로 알려져 있어요."] }),
      R("runner", { title: "대천 해변 달리기", rule: "뛰어넘고 숙이며 끝까지 달려요!", howto: "토끼가 저절로 달려요. 울타리·짚단·바위·웅덩이와 낮은 새는 뛰어넘고(길게 누르면 더 높이), 높은 새는 ↓로 숙여요. 황금 별은 3초 무적, 대천김은 점수!", items: [it("v10_gi_star", "별 = 3초 무적"), it("v12_mud_gim_bundle", "대천김 +30"), it("v10_bird_magpie_2", "새는 피하기")], imgs: ["v12_rg_run_1", "v12_mud_gim_bundle"],
        skin: { bg_hongseong_ranch: "v12_rg_bg_boryeong_run", v10_item_bell: "v10_gi_star", v10_item_feed: "v12_mud_gim_bundle" }, words: { "건초": "짚단", "여물": "대천김" },
        fact: "보령의 대천김은 서해의 맑은 바다에서 난 좋은 김을 골라 만들어요.",
        q: ["대천김은 어느 바다에서 난 김으로 만들까요?", "서해", "동해", "남해", "북극해", "대천김은 서해의 맑은 바다에서 난 김으로 만들어요."] })
    ],
    more: [
      card("보령머드축제", "대천해수욕장에서 여름에 열리는 축제예요.", "mini_boryeong", "50% 50%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=10", "보령시청 관광명소"),
      card("대천해수욕장", "보령을 대표하는 여름 바다예요.", "gate_boryeong", "60% 25%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=6", "보령시청 관광명소"),
      card("오천항", "보령 오천항은 키조개로 알려져 있어요.", "gate_boryeong", "85% 20%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_02/view.do?attractionCode=8", "보령시청 관광명소")
    ]
  });

  /* ---------- 금산 (2026-12-19 다시 엶: 카트 + 코덱스 escape·sokoban) ---------- */
  add("geumsan", {
    story: "금산 인삼 장날",
    intro: "인삼밭 길을 카트로 달리고, 인삼 시장 창고의 비밀을 풀고, 장터에 인삼 상자를 배달하자!",
    end: "오늘 금산 인삼 장날을 준비했어요.",
    rounds: [
      R("kart", { title: "인삼밭 카트 레이싱", rule: "황금 인삼을 먹고 장애물을 피해 결승선까지 가요!", howto: "왼쪽·오른쪽으로 카트를 몰아요. 떠 있는 황금 인삼 밑으로 지나가면 3초 무적! 문을 지날 때마다 시간이 늘어요.", items: [it("v12_kart_ginseng_gold", "3초 무적"), it("v12_kart_barrier", "피해요"), it("v10_road_arch", "시간 추가")], imgs: ["v10_kart_rabbit", "v10_road_ginseng_bed"],
        fact: "금산은 1,500년 동안 인삼을 길러 온 고장이에요.",
        q: ["금산에서는 얼마나 오랫동안 인삼을 길러 왔을까요?", "1,500년", "50년", "100년", "300년", "금산은 1,500년 동안 인삼을 길러 왔어요."] }),
      R("escape", { title: "인삼 상인의 비밀 창고", rule: "수삼·백삼·홍삼을 찾아 창고 자물쇠를 열어요!", howto: "금산 인삼·약초 시장의 작은 방에 갇혔어요. 수삼, 백삼, 홍삼을 찾아 설명 카드를 맞추고, 상자 문양과 자물쇠를 풀어 문을 열어요.", imgs: ["v12_rg_ginseng", "gate_geumsan"],
        fact: "수삼은 말리지 않은 인삼, 백삼은 익히지 않고 말린 인삼, 홍삼은 쪄서 말린 인삼이에요.",
        q: ["홍삼은 인삼을 어떻게 만든 것일까요?", "쪄서 말린 것", "말리지 않은 것", "익히지 않고 말린 것", "얼린 것", "홍삼은 인삼을 쪄서 말린 것이에요."] }),
      R("sokoban", { title: "인삼 장터 배송왕", rule: "인삼 상자를 주문 칸까지 밀어요!", howto: "상자는 한 번에 하나씩 밀어요. Z로 한 수 되돌려요. 중급부터는 번호와 색을 맞춰요.", imgs: ["v12_rg_crate_1", "mini_geumsan"],
        fact: "금산에는 인삼·약초가 거래되는 시장이 있어요.",
        q: ["금산 인삼 시장에서 주로 사고파는 것은 무엇일까요?", "인삼과 약초", "사과와 배", "김과 미역", "꽃게와 새우", "금산인삼전통시장에서는 인삼과 약초를 사고팔아요."] })
    ],
    more: [
      card("금산인삼관", "인삼을 배우고 알아보는 곳이에요.", "gate_geumsan", "15% 55%", "https://www.geumsan.go.kr/tour/html/sub02/020502.html", "금산군 문화관광"),
      card("금산 인삼·약령시장", "인삼과 약초를 만나는 시장이에요.", "mini_geumsan", "50% 50%", "https://www.geumsan.go.kr/tour/html/sub02/020607.html", "금산군 문화관광"),
      card("인삼의 종류", "수삼·백삼·홍삼은 만드는 방법이 달라요.", "gate_geumsan", "75% 40%", "https://www.geumsan.go.kr/tour/html/sub05/05030101.html", "금산군 문화관광")
    ]
  });

  /* ---------- 당진 ---------- */
  add("dangjin", {
    story: "당진 해맞이 마을 잔치",
    intro: "쌀 선별소에서 황금 포대를 받고, 면천읍성 골목을 지나, 합덕 들판에 풍년을 불러오자!",
    end: "오늘 당진 들판에 풍년이 들었어요.",
    rounds: [
      R("ricesort", { title: "해나루 쌀 선별소", rule: "돌과 볏짚을 피해 60초 버텨요!", howto: "좌우로만 움직여 돌과 볏짚, 왕겨를 피해요. 별이 붙은 황금 포대만 보너스예요.", imgs: ["v12_gar_sack", "gate_dangjin"],
        fact: "해나루쌀은 당진의 대표 농산물이에요.",
        q: ["당진의 대표 농산물은 무엇일까요?", "해나루쌀", "한산모시", "6쪽마늘", "금산인삼", "해나루쌀은 당진의 대표 농산물이에요."] }),
      R("fort", { title: "면천읍성 탐험", rule: "깃발 3개를 모으고 성문을 찾아요!", howto: "돌담 골목을 걸어 깃발 3개를 찾은 다음 성문으로 나가요. 우물이 길을 막으면 문제를 맞혀요. 심술궂은 거위에 닿으면 처음 자리로 돌아가요.", imgs: ["v12_fort_gate_5", "v10_fp_flag_red", "v10_fp_well"],
        config: { quiz: [
          { q: "면천읍성 안의 천 년 넘은 나무는 모두 몇 그루일까요?", a: ["2그루", "10그루", "30그루", "50그루"], ex: "천 년 넘게 자란 은행나무가 두 그루 있어요." },
          { q: "당진 기지시에서 전해 오는 민속놀이는 무엇일까요?", a: ["줄다리기", "씨름", "널뛰기", "그네뛰기"], ex: "기지시줄다리기는 유네스코 인류무형유산이에요." },
          { q: "기지시줄다리기가 유네스코 인류무형유산이 된 해는 언제일까요?", a: ["2015년", "1915년", "1950년", "1982년"], ex: "2015년에 유네스코 인류무형유산이 되었어요." },
          { q: "면천읍성에서 옛 모습이 잘 남아 있는 문은 어느 쪽 문일까요?", a: ["남쪽 문", "동쪽 문", "서쪽 문", "북쪽 문"], ex: "면천읍성 남문은 옛 모습이 잘 남아 있어요." }
        ] },
        fact: "당진 면천읍성 안에는 천 년 넘는 세월을 견뎌 온 은행나무가 있어요.",
        q: ["면천읍성 안에서 천 년 넘게 자란 나무는 무엇일까요?", "은행나무", "벚나무", "감나무", "단풍나무", "면천읍성 안에는 천 년 넘은 은행나무가 있어요."] }),
      R("harvest", { title: "합덕제 풍년 주사위", rule: "주사위를 굴려 모든 논을 황금빛으로!", howto: "날씨에 따라 받은 물을 논마다 한 턴에 한 번씩 나눠 주세요. 네 번 물을 받으면 황금 논이 돼요.", imgs: ["v12_irr_drop", "gate_dangjin"],
        fact: "합덕제는 조선 3대 저수지 중 하나이고, 세계 관개시설물 유산에 올랐어요.",
        q: ["당진 합덕제는 무엇을 모아 두던 곳일까요?", "물", "소금", "쌀", "돌", "합덕제는 조선 3대 저수지 중 하나예요. 저수지는 물을 모아 두는 곳이에요."] })
    ],
    more: [
      card("왜목마을", "해넘이·해맞이 축제가 열리는 바닷가 마을이에요.", "mini_dangjin", "20% 40%", "https://www.dangjin.go.kr/prog/tursmCn/tour/sub04_01_15/view.do?cntno=130", "당진시 문화관광"),
      card("면천읍성", "천 년 넘은 은행나무가 있는 옛 성이에요.", "gate_dangjin", "70% 25%", "https://www.dangjin.go.kr/tour/sub03_01_06.do", "당진시 문화관광"),
      card("기지시줄다리기", "유네스코 인류무형유산이 된 줄다리기예요.", "gate_dangjin", "40% 75%", "https://www.dangjin.go.kr/prog/tursmCn/tour/sub04_01_02/view.do?cntno=97", "당진시 문화관광")
    ]
  });

  /* ---------- 태안 ---------- */
  add("taean", {
    story: "태안 바닷가 탐험",
    intro: "신두리 모래바람을 버티고, 꽃지 바다를 지키고, 꽃지 사진첩에서 숨은 물건을 찾아보자!",
    end: "오늘 태안 바닷가를 지키고 사진첩도 채웠어요.",
    rounds: [
      R("sandwind", { title: "신두리 모래바람 대소동", rule: "바람을 거슬러 탐방로를 지나가요!", howto: "화살표는 다음 바람이에요. 밀리는 반대쪽으로 움직이며 모래와 회오리를 피해요.", imgs: ["v10_fx_dust", "mini_taean"],
        fact: "신두리 해안사구는 바람에 날린 모래가 쌓여 만들어진 모래언덕이에요.",
        q: ["신두리 해안사구는 무엇이 쌓여 만들어졌을까요?", "바람에 날린 모래", "화산재", "조개껍데기", "눈", "바람에 날린 모래가 쌓여 신두리 해안사구가 되었어요."] }),
      R("seashoot", { title: "꽃지 바다 지키기", rule: "쓰레기는 물로 치우고, 조개와 꽃게는 배로 받아요!", howto: "배를 움직여요. 물은 저절로 나가요. 쓰레기는 물로 치우고, 해파리는 밀어내고, 조개와 꽃게는 배로 받아 그물에 담아요!", items: [it("v12_mud_shells", "조개 받기"), it("v12_mud_crab", "꽃게 받기"), it("can", "쓰레기 치우기"), it("jellyfish", "해파리 밀어내기")], imgs: ["gate_taean", "boat"],
        skin: { daeha: "v12_mud_crab", saejogae: "v12_mud_shells" }, words: { "대하·새조개는": "조개·꽃게는", "대하": "꽃게", "새조개": "조개" },
        fact: "태안문화제에서는 천일염을 재현하는 체험을 해요. 천일염은 바닷물을 햇볕에 말려 만드는 소금이에요.",
        q: ["천일염은 무엇을 햇볕에 말려 만드는 소금일까요?", "바닷물", "강물", "빗물", "우물물", "천일염은 바닷물을 햇볕에 말려 만드는 소금이에요."] }),
      R("hidden", { title: "꽃지의 비밀 사진첩", rule: "사진 속 숨은 물건을 찾아요!", howto: "목록의 물건을 사진에서 눌러요. 확대경을 켜고 보고 싶은 곳을 누르면 두 배로 보여요. 틀리면 3초 동안 확대경을 못 써요.", imgs: ["v10_sea_sailboat", "gate_taean"],
        fact: "태안 꽃지에는 할미바위와 할아비바위가 있어요.",
        q: ["꽃지 앞바다에 나란히 서 있는 두 바위는 무엇일까요?", "할미바위와 할아비바위", "촛대바위와 거북바위", "코끼리바위와 사자바위", "선녀바위와 장군바위", "꽃지 앞바다에는 할미바위와 할아비바위가 있어요."] })
    ],
    more: [
      card("꽃지해수욕장", "두 바위와 노을이 아름다운 바닷가예요.", "gate_taean", "60% 35%", "https://taean.go.kr/prog/tursmCn/tour/sub02_03/view.do?cntno=33&contentTypeCode=TC002", "태안군청 오감관광"),
      card("신두리 해안사구", "바람에 날린 모래가 쌓인 모래언덕이에요.", "mini_taean", "25% 35%", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=16%2C04310000%2C34&pageNo=1_1_1_0", "국가유산청 국가유산포털"),
      card("할미·할아비 바위", "두 바위 사이로 지는 해가 아름다워요.", "gate_taean", "55% 30%", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=15%2C00690000%2C34&pageNo=1_1_1_0", "국가유산청 국가유산포털")
    ]
  });

  /* ---------- 부여 ---------- */
  add("buyeo", {
    story: "부여 궁남지 노래 이야기",
    intro: "연잎을 밟고 궁남지를 건너, 백제 성벽에 오르고, 꽃잎과 물결을 피해 보자!",
    end: "오늘 부여에서 백제의 옛이야기를 만났어요.",
    rounds: [
      R("lily", { title: "궁남지 연못 건너기", rule: "물 위는 타고 건너고, 땅에서는 피해서 멀리멀리 가요!", howto: "앞·왼쪽·오른쪽으로 한 칸씩 뛰어요. 연잎·통나무·나룻배를 타면 같이 흘러가니, 화면 밖으로 나가기 전에 뛰어요. 물에 빠지거나 수레·자전거에 부딪히면 하트가 하나 줄어요.", imgs: ["gate_buyeo", "v12_cr_lily_big"],
        fact: "부여 궁남지에서는 여름인 7월에 서동연꽃축제가 열려요.",
        q: ["여름에 부여 궁남지에서 열리는 축제는 무엇일까요?", "서동연꽃축제", "인삼축제", "머드축제", "고추축제", "7월에 궁남지에서 서동연꽃축제가 열려요."] }),
      R("walljump", { title: "백제 성벽 오르기", rule: "벽에 붙으면 점프! 꼭대기 깃발까지 올라가요.", howto: "단추 하나로 뛰어요. 벽에 붙으면 반대쪽으로 뛰어올라요. 부딪히면 그 구간의 처음으로 돌아가요.", imgs: ["v10_wj_rabbit_cling", "v10_wj_goal"],
        fact: "부여 백제문화단지는 17년 동안 만들었고, 백제 왕궁을 다시 세운 곳이에요.",
        q: ["부여 백제문화단지는 몇 년 동안 만들었을까요?", "17년", "1년", "5년", "100년", "1994년부터 2010년까지 17년 동안 만들었어요."] }),
      R("petals", { title: "궁남지 꽃잎의 춤", rule: "꽃잎과 물결을 피해 6단계를 버텨요!", howto: "상자 안에서 방향키나 손가락으로 움직여요. 반짝이는 예고선을 보고 틈으로 빠져나가요.", imgs: ["v10_cr_lotus", "gate_buyeo"],
        fact: "부여 궁남지에는 서동과 선화공주 이야기가 전해져요.",
        q: ["궁남지에 전해지는 이야기의 주인공은 누구일까요?","서동과 선화공주","견우와 직녀","콩쥐와 팥쥐","흥부와 놀부","부여 궁남지에는 서동과 선화공주 이야기가 전해져요."] })
    ],
    more: [
      card("궁남지", "서동 이야기가 전해지는 연못이에요.", "gate_buyeo", "80% 45%", "https://www.buyeo.go.kr/html/tour/info/info_010103.html", "부여문화관광 · 부여10경"),
      card("부여서동연꽃축제", "여름에 궁남지에서 열리는 축제예요.", "mini_buyeo", "60% 30%", "https://korean.visitkorea.or.kr/detail/rem_detail.do?cotid=27f3c810-b34f-4237-a62f-22f040c6e874", "한국관광공사 대한민국 구석구석"),
      card("백제문화단지", "백제 왕궁을 다시 세운 곳이에요.", "gate_buyeo", "45% 30%", "https://www.buyeo.go.kr/html/tour/info/info_01020106.html", "부여문화관광")
    ]
  });

  /* ---------- 공주 ---------- */
  add("gongju", {
    story: "공주 고마나루 알밤 이야기",
    intro: "공산성 성벽을 뛰어오르고, 바구니에 알밤을 받고, 고마나루 소나무 숲에서 피크닉을 지켜 보자!",
    end: "알밤을 받고 고마나루 피크닉도 지켰어요.",
    rounds: [
      R("walljump", { title: "공산성 성벽 오르기", rule: "벽에 붙으면 점프! 꼭대기 깃발까지 올라가요.", howto: "단추 하나로 뛰어요. 벽에 붙으면 반대쪽으로 뛰어올라요. 부딪히면 그 구간의 처음으로 돌아가요.", imgs: ["gate_gongju", "v10_wj_rabbit_cling"],
        fact: "공산성은 금강 가에 있는 백제 왕성이고, 성벽이 2.6km 이어져요.",
        q: ["공산성 성벽은 얼마나 길게 이어져 있을까요?", "2.6km", "26m", "260m", "26km", "공산성 성벽은 2.6km 이어져요."] }),
      R("chestnut", { title: "공주 알밤 털기", rule: "상상 속 나무를 흔들어 알밤만 받아요!", howto: "스페이스나 나무 흔들기 단추를 오래 눌렀다 놓으면 더 많이 떨어져요. 방향키나 손가락으로 바구니를 옮겨요. 실제로는 땅에 떨어진 알밤만 주워요.", items: [it("cheonan_walnut", "알밤 +1"), it("v10_wj_burr", "밤송이 −1"), it("v10_gi_basket", "바구니")], imgs: ["v10_gi_basket", "gate_gongju"],
        fact: "공주는 밤(알밤)으로 알려져 있어요.",
        q: ["공주에서 유명한 특산물은 무엇일까요?", "밤", "인삼", "딸기", "마늘", "공주는 밤(알밤)으로 알려져 있어요."] }),
      R("picnic", { title: "고마나루 피크닉 지킴이", rule: "돌풍 전에 포장지를 지켜요!", howto: "바람 화살표를 보고 ＋에 가림막을 놓거나 포장지에 무게추를 올려요. 초록 체크가 뜨면 안전해요.", imgs: ["v10_obs_fence", "gate_gongju"],
        fact: "고마나루는 금강가에 소나무 숲이 있는 옛 강나루예요.",
        q: ["고마나루는 어느 강 가에 있을까요?", "금강", "한강", "낙동강", "섬진강", "고마나루는 금강가에 있는 옛 강나루예요."] })
    ],
    more: [
      card("공산성", "백제 시대에 쌓은 왕성이에요.", "gate_gongju", "55% 40%", "https://www.gongju.go.kr/tour/sub01_01_02.do", "공주 문화관광"),
      card("고마나루", "금강가에 소나무 숲이 있는 옛 강나루예요.", "gate_gongju", "15% 45%", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1353400210000", "국가유산청 국가유산포털"),
      card("공주 밤", "공주를 대표하는 특산물이에요.", "mini_gongju", "50% 50%", "https://www.gongju.go.kr/farming/sub03_01_01.do", "공주시 농업기술센터")
    ]
  });

  /* ---------- 서천 ---------- */
  add("seocheon", {
    story: "서천 모시 마을 이야기",
    intro: "베틀 장단에 맞춰 모시를 짜고, 모시 한 필이 되는 차례를 맞추고, 모시 낱말의 글자를 모아 보자!",
    end: "오늘 서천에서 고운 모시를 짰어요.",
    rounds: [
      R("loom", { title: "한산모시 베틀 리듬", rule: "실뭉치가 고리에 닿을 때 눌러 모시를 짜요!", howto: "실뭉치가 아래 고리와 겹칠 때 눌러요. 긴 실은 꾹 누르고 있다가 끝에서 떼요. 잘 맞출수록 끝에 더 고운 모시가 나와요.", imgs: ["v12_cloth_5", "v10_loom_shuttle"],
        fact: "서천 한산모시짜기는 2011년 유네스코 인류무형유산이 되었어요. 습기가 많은 여름이 모시를 짜기에 가장 좋아요.",
        q: ["모시를 짜기에 가장 좋은 계절은 언제일까요?", "여름", "봄", "가을", "겨울", "모시실은 마르면 잘 끊어져서, 습기가 많은 여름이 가장 좋아요."] }),
      R("mosi", { title: "모시 한 필의 여행", rule: "카드를 옮겨 모시 한 필을 완성해요!", howto: "한산모시를 만드는 차례대로 카드를 놓아요. 카드 아래에는 바로 앞 단계가 적혀 있어요. 끌거나 방향키와 Enter로 옮겨요.", imgs: ["v10_ramie_1", "v12_cloth_5"],
        fact: "한산모시는 모시째기, 모시삼기, 모시날기, 모시매기를 거쳐 베틀로 짜요.",
        q: ["모시 올을 하나하나 쪼개는 일을 무엇이라고 할까요?", "모시째기", "모시삼기", "모시날기", "모시매기", "모시 올을 하나하나 쪼개는 일을 모시째기라고 해요."] }),
      R("inkshoot", { title: "모시 낱말 글자 모으기", rule: "낱말에 들어가는 글자에만 먹물을 뿌려요!", howto: "뿌리기 단추(스페이스·화면 누르기)로 먹물을 뿌려 낱말에 들어가는 글자만 맞혀요. 먹물은 천천히 다시 차요. 붉은 먹물 방울은 피해요!", imgs: ["books", "v12_cloth_5"],
        config: { words: ["한산모시", "세모시", "베틀"], meanings: { "한산모시": "서천에서 전해 오는 고운 옷감", "세모시": "아주 가늘고 고운 모시", "베틀": "실로 옷감을 짜는 틀" } },
        fact: "아주 가늘고 고운 모시를 세모시라고 해요. 한 필이 밥그릇에 다 들어갈 만큼 고와요.",
        q: ["아주 가늘고 고운 모시를 무엇이라고 할까요?", "세모시", "비단", "무명", "삼베", "아주 가늘고 고운 모시를 세모시라고 해요."] })
    ],
    more: [
      card("한산모시짜기", "유네스코 인류무형유산이 된 우리 기술이에요.", "v12_cloth_5", "50% 50%", "https://www.khs.go.kr/cop/bbs/selectBoardArticle.do?nttId=86126&bbsId=BBSMSTR_1008", "국가유산청 월간 국가유산사랑"),
      card("세모시", "아주 가늘고 고운 모시예요.", "mini_seocheon", "65% 55%", "https://korean.visitkorea.or.kr/detail/rem_detail.do?cotid=0b61b22f-25ae-4119-aa92-beaccd5019ed", "한국관광공사 대한민국 구석구석"),
      card("서천9경", "서천의 이름난 곳을 모아 보여 줘요.", "gate_seocheon", "15% 60%", "https://www.seocheon.go.kr/tour/sub01_04_01_03.do", "서천군 문화관광")
    ]
  });
})();
