/* =========================================================
   13차에 새로 연 8곳: 서산 · 금산 · 보령 · 당진 · 태안 · 부여 · 공주 · 서천
   - 모양은 data/missions.js 와 같음. 판 설명(guide)·난이도(levels)가 같은 틀끼리 되풀이되어 아래 LAB·OLD 표에서 채움
   - 판마다 쓸 수 있는 것: skin = { 틀이 쓰는 그림 ID: 이 지역 그림 ID }, words = { 틀에 적힌 낱말: 이 지역 낱말 } (engine.js 가 그 판에서만 바꿔 끼움)
   - 사실·퀴즈의 출처(세부 페이지)는 docs/보고서.md v13 "새 지역 사실·퀴즈 출처"
   - 사실·퀴즈는 헬피 검증(helpy/5차/검증_*.md 맨 위 "바로 써도 되는 사실", helpy/8차/사실확인_2차게임.md)에 있는 것만 씀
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
    kart: { steps: [st("lr", "왼쪽·오른쪽으로 몰기"), st("tap", "화면 왼쪽·오른쪽 누르기"), st("lr", "앞 카트를 비켜서 앞지르기")] },
    mudthrow: { steps: [st("lr", "화살표로 방향 맞추기"), st("space", "꾹 눌렀다가 놓기"), st("drag", "화면에서 끌어도 돼요")], items: [it("v12_mud_tgt_crab", "꽃게"), it("v12_mud_tgt_kijogae", "키조개"), it("v10_balloon_gold", "보너스")] },
    fort: { steps: [st("arrows", "걷기·돌아보기"), st("drag", "화면을 밀어 돌아보기"), st(["▲ ▼ ◀ ▶"], "단추로도 움직여요")], items: [it("v10_fp_flag_red", "깃발 3개"), it("v12_fort_gate_1", "성문"), it("v10_fp_well", "문제를 맞혀요"), it("v12_fort_goose_chase_1", "거위 조심")] },
    walljump: { steps: [st("space", "받침에 서면 뛰기"), st("tap", "화면을 눌러도 뛰기"), st("space", "금화 무지개를 따라 날기")], items: [it("v10_wj_coin", "금화 많이 모으기"), it("v10_wj_gem", "보석 +25"), it("v10_wj_burr", "밤송이 가시 피하기"), it("v10_wj_stone", "떨어지는 돌 피하기")] },
    petals: { steps: [st("arrows", "네 방향 이동"), st("drag", "상자 안에서 끌기"), st("tap", "빈 곳으로 피하기")], items: [it("v10_cr_lotus", "꽃잎 피하기"), it("v12_irr_drop", "물결 피하기"), it("v9_heart", "남은 기회")] },
    lily: { steps: [st("arrows", "한 칸씩 뛰기"), st("tap", "누르면 앞으로 뛰기"), st("drag", "밀면 그쪽으로 뛰기")], items: [it("v12_cr_lily_big", "타고 가는 연잎"), it("v12_cr_log", "통나무·나룻배도 타요"), it("v12_cr_bike", "자전거·수레 조심"), it("v10_cr_key", "열쇠 = 보너스")] },
    garlicfarm: { steps: [st("arrows", "한 칸씩 움직이기"), st("space", "포획망 놓기"), st("tap", "가고 싶은 칸 누르기")], items: [it("v12_gf_item_roll", "망 길이"), it("v12_gf_item_boots", "이동 속도"), it("v12_gf_item_nets", "망 개수")] },
    birds: { steps: [st("tap", "화면을 톡 누르면 위로"), st("space", "스페이스도 날갯짓"), st("tap", "쉬면 아래로 · 장애물 피하기")], items: [it("v10_sea_gull_2", "함께 날 친구"), it("v10_px_cloud_2", "바람 구름"), it("v12_gar_weed", "높은 갈대")] },
    loom: { steps: [st(["D", "F", "J", "K"], "그 줄 누르기"), st("tap", "줄을 직접 누르기"), st("hold", "긴 실은 끝까지 누르기")], items: [it("v10_yarn_red", "실뭉치"), it("v10_ring_yellow", "맞추는 고리"), it("v12_cloth_5", "게이지가 찰수록 고운 모시")] },
    /* 2026-12-19 코덱스 PR #18~#25 게임(설명 단계·그림은 각 게임 카드와 같음) */
    sokoban: { steps: [st("arrows", "한 칸씩 이동"), st("tap", "번호·색 같은 칸에 밀기"), st("tap", "막히면 처음부터")], items: [it("v12_rg_crate_1", "인삼 상자"), it("v12_gf_tile_rock", "막힌 곳"), it("v12_gf_rabbit_down", "배달원")] },
    ricesort: { steps: [st("lr", "좌우로 피하기"), st("tap", "빈칸 눌러 이동"), st("lr", "별 포대만 받기")], items: [it("v10_wj_stone", "돌 피하기"), it("v10_obs_hay", "볏짚 피하기"), it("v12_gar_sack", "황금 포대")] },
    harvest: { steps: [st("tap", "날씨 주사위"), st("tap", "논에 물 주기"), st("tap", "골고루 키우기")], items: [it("v10_gi_star", "맑음"), it("v10_road_cloud", "흐림"), it("v12_irr_drop", "비")] },
    sandwind: { steps: [st("arrows", "네 방향으로 버티기"), st("drag", "가고 싶은 쪽으로 끌기"), st("lr", "바람 반대로 이동")], items: [it("v10_fx_dust", "모래 덩어리"), it("v10_obs_fence", "울타리 안쪽"), it("v10_hand_wind", "바람 주의")] },
    hidden: { steps: [st("tap", "목록 확인"), st("tap", "확대경 켜기"), st("tap", "숨은 물건 선택")], items: [it("v10_sea_gull_1", "갈매기"), it("v12_mud_shells", "조개껍데기"), it("v10_sea_sailboat", "돛단배")] },
    mosi: { steps: [st("drag", "카드 끌기"), st("arrows", "자리 고르기"), st("Enter", "선택과 놓기")], items: [it("v10_ramie_1", "모시"), it("v10_loom_shuttle", "베틀"), it("v12_cloth_5", "한 필")] },
    /* 2026-12-22 코덱스 PR #26~#30 게임 */
    fishing: { steps: [st("tap", "쏙 잠기면 누르기"), st("hold", "누르면 팽팽하게"), st("space", "떼면 느슨하게")], items: [it("v10_sea_fish", "관찰 도감"), it("v10_balloon_red", "빨간 찌"), it("v10_cr_splash", "깊은 입질")] },
    tilt: { steps: [st("arrows", "판 기울이기"), st("drag", "가운데에서 끌기"), st("tap", "떼면 감속")], items: [it("v10_wj_gem", "소금 결정"), it("v10_obs_puddle", "물 조심"), it("asan_bucket", "목표 통")] },
    memory: { steps: [st("tap", "첫 카드 열기"), st("tap", "다음 카드 열기"), st("tap", "모든 짝 찾기")], items: [it("v12_mud_crab", "꽃게"), it("v12_mud_shells", "조개껍데기"), it("v12_mud_kijogae", "키조개")] },
    birdwatch: { steps: [st("hold", "꾹 눌러 걷기"), st("space", "살필 때 손 떼기"), st("tap", "관찰창에서 찰칵")], items: [it("v13_watch_mother", "어미 고니(오른쪽 = 뒤돌아봄)"), it("v13_watch_cover", "풀숲"), it("v13_watch_rabbit", "관찰단")] },
    /* 2026-12-23 청양·논산계룡 새 게임(Claude Code, js/lab/cy_*.js · ns_*.js). 그림 v13_cy_*·v13_ns_* 가 오기 전에는 이름만 적힌 자리표시 */
    cy_shadow: { steps: [st("tap", "특산물 고르기"), st("tap", "같은 그림자 누르기"), st("tap", "모두 끼우면 다음 단계")], items: [it("v13_cy_pepper", "청양고추"), it("v13_cy_gugija", "구기자"), it("v13_cy_chestnut_nut", "밤")] },
    cy_simon: { steps: [st("tap", "소리를 잘 듣기"), st("tap", "같은 차례로 누르기"), st("tap", "다시 듣기 단추")], items: [it("v13_cy_snd_water", "물소리"), it("v13_cy_snd_bird", "새소리"), it("v13_cy_snd_bridge", "다리 삐걱"), it("v13_cy_snd_wind", "바람")] },
    cy_scale: { steps: [st("tap", "저울 고르기"), st("tap", "추 올리기·내리기"), st("tap", "모두 수평이면 다음 단계")], items: [it("v13_cy_scale", "나무 저울"), it("v13_cy_pepper", "청양고추"), it("v13_cy_gugija", "구기자")] },
    ns_pipes: { steps: [st("tap", "길 조각 누르기"), st("tap", "누를 때마다 한 번씩 돌기"), st("tap", "출발점부터 전망대까지")], items: [it("v13_ns_path_straight", "곧은 길"), it("v13_ns_path_curve", "굽은 길"), it("v13_ns_tower", "전망대")] },
    ns_match3: { steps: [st("tap", "특산물 하나 누르기"), st("tap", "옆 칸 눌러 바꾸기"), st("tap", "주문서 채우기")], items: [it("v13_ns_strawberry", "논산딸기"), it("v13_ns_jeotgal", "강경젓갈"), it("v13_ns_sweetpotato", "상월고구마")] },
    ns_lights: { steps: [st("tap", "칸 누르기"), st("tap", "이웃 칸도 같이 바뀌어요"), st("tap", "모든 덮개 열기")], items: [it("v13_ns_house_open", "열린 칸(딸기)"), it("v13_ns_house_closed", "닫힌 칸"), it("v13_ns_strawberry", "논산딸기")] },
    /* 2026-12-25 코덱스 PR #40·#46~#48 게임(설명 단계는 각 게임 카드와 같음) */
    towerdef: { steps: [st("tap", "아래 도구 고르기"), st("tap", "빈 자리에 놓기 · 다시 눌러 강화"), st("tap", "출발 누르기")], items: [it("v13_td_towers", "허수아비·울타리·물뿌리개"), it("v13_td_animals", "돌려보낼 동물"), it("v13_td_map", "인삼밭 길")] },
    gateflag: { steps: [st("lr", "← 청기 · → 백기 바꾸기"), st("tap", "아래 단추 눌러 바꾸기"), st("tap", "‘말고’ 뒤를 잘 듣기")], items: [it("v13_gate_bg", "공산성 성문"), it("v10_fp_flag_red", "구령대로 깃발")] },
    roast: { steps: [st("tap", "빈 칸 눌러 칼집"), st("tap", "한 번 더 눌러 굽기"), st("tap", "초록일 때 뒤집고 담기")], items: [it("v13_chestnut_nut", "칼집 → 굽기 → 뒤집기"), it("v13_chestnut_stove", "화로"), it("v13_chestnut_bag", "봉지에 담기")] },
    ferry: { steps: [st("lr", "← 왼 노 · → 오른 노"), st("tap", "번갈아 저어 속도 내기"), st("tap", "나루 앞에서 손 떼기")], items: [it("v13_ferry_boat", "나룻배"), it("v13_ferry_branch", "나뭇가지 피하기"), it("v13_ferry_wake", "물살")] }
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
    // 12-25: 입구 8곳은 새 그림(v13_entry_*), 나머지는 예전 gate_*
    var entry13 = ["seosan", "geumsan", "boryeong", "dangjin", "taean", "buyeo", "seocheon", "gongju"].indexOf(id) >= 0;
    M[id] = { storyTitle: o.story, intro: o.intro, panoramaBg: (entry13 ? "v13_entry_" : "gate_") + id, rounds: o.rounds,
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
      R("garlicfarm", { title: "마늘밭 동물 잡기", rule: "마늘을 지키고, 동물을 밭 밖으로 데려가요!", howto: "그물은 처음에 1칸만 펼쳐져요. 밭 여기저기에 나타나는 도구(그물 길이+1 · 그물 수+1 · 신발)를 주워 키워요. 짚단에 그물을 펼쳐도 도구가 나와요. 돌은 그물을 막고, 그물끼리 닿으면 함께 펼쳐져요. 고리가 사라지기 전에 동물에게 가요!", imgs: ["v12_gf_tile_garlic", "v12_gf_mole_out", "v12_gar_garlic"],
        fact: "서산에서는 6쪽마늘 축제가 열려요.",
        q: ["서산의 축제에 나오는 작물 중 이번 판에서 지킨 것은 무엇일까요?", "6쪽마늘", "양파", "고추", "배추", "서산에서는 6쪽마늘 축제가 열려요."] }),
      R("birds", { title: "천수만 철새 무리 날기", rule: "날갯짓으로 높이를 맞춰 친구를 모아요!", howto: "화면이나 스페이스를 톡톡 눌러 날갯짓해요. 친구와 높이를 맞추면 무리가 길어져요. 돌풍·눈구름·갈매기 떼·풍선 다발에 닿으면 맨 뒤 친구가 떠나요. 갈매기 떼는 위아래로 출렁이고 풍선은 아래에서 떠올라요. 뒤로 갈수록 피할 것이 많아져요. 세 마리를 이어서 모으면 순풍이 불어요.", imgs: ["mini_seosan", "v10_sea_gull_2"],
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
    intro: "축제장에서 진흙을 던지고, 오천항에서 키조개를 캐고, 무창포 갯벌에서 짝을 찾아보자!",
    end: "진흙을 던지고, 바닷속 키조개를 캐고, 갯벌 친구들의 짝도 찾았어요.",
    rounds: [
      R("mudthrow", { title: "진흙 던지기 한마당", rule: "방향을 잡고, 거리가 맞을 때 손을 떼요!", howto: "← →나 화면 끌기로 방향을 맞춰요. 스페이스나 던지기 단추를 꾹 눌렀다가, 점선 끝이 과녁에 닿을 때 놓아요. 특산물 다섯 가지를 모두 모으면 보너스!", imgs: ["v10_mud_festival_bg", "v12_mud_tgt_crab"],
        fact: "보령 대천해수욕장에서는 여름에 머드축제가 열려요.",
        q: ["보령 머드축제는 어느 계절에 열릴까요?", "여름", "봄", "가을", "겨울", "머드축제는 여름에 대천해수욕장에서 열려요."] }),
      R("dive", { title: "오천항 키조개 잠수", rule: "바닥에서 키조개를 캐고 숨이 다하기 전에 올라와요!", howto: "방향키나 손가락으로 움직여요. 해파리와 그물을 피해 바닥에 잠깐 머물러요. 키조개를 두 개까지 담고 수면에 올라오면 숨도 다시 차요. 물고기 떼에 부딪히면 잠깐 느려져요. 목표 개수를 다 모으면 바로 끝나고 남은 시간만큼 점수를 더 받아요.", items: [it("v12_mud_kijogae", "키조개"), it("jellyfish", "해파리 피하기"), it("v12_gf_net", "그물 피하기")], imgs: ["v12_mud_kijogae", "boat"],
        fact: "보령 오천항은 키조개로 알려져 있어요.",
        q: ["보령 오천항을 대표하는 조개는 무엇일까요?", "키조개", "바지락", "꼬막", "재첩", "보령 오천항은 키조개로 알려져 있어요."] }),
      R("memory", { title: "무창포 갯벌 기억왕", rule: "짝을 기억해 바닷물이 들어오기 전에 찾아요!", howto: "카드를 두 장씩 눌러요. 고급은 그림과 같은 모양의 그림자를 찾아요.", imgs: ["v12_mud_crab", "gate_boryeong"],
        fact: "보령 무창포에서는 썰물 때 바닷길이 드러나요.",
        q: ["보령 무창포에서 바닷길이 드러나는 때는 언제일까요?", "바닷물이 빠질 때", "바닷물이 들어올 때", "비가 많이 올 때", "눈이 많이 올 때", "무창포에서는 바닷물이 빠지는 썰물 때 바닷길이 드러나요."] })
    ],
    more: [
      card("보령머드축제", "대천해수욕장에서 여름에 열리는 축제예요.", "mini_boryeong", "50% 50%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=10", "보령시청 관광명소"),
      card("무창포 바닷길", "썰물 때 바닷길이 드러나는 곳이에요.", "gate_boryeong", "60% 25%", "https://korean.visitkorea.or.kr/detail/rem_detail.do?cotid=beaf8832-8035-4979-ab9e-3ab5c8a2f88e", "한국관광공사 대한민국 구석구석"),
      card("오천항", "보령 오천항은 키조개로 알려져 있어요.", "gate_boryeong", "85% 20%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_02/view.do?attractionCode=8", "보령시청 관광명소")
    ]
  });

  /* ---------- 금산 (2026-12-19 다시 엶: 카트 + 코덱스 escape·sokoban) ---------- */
  add("geumsan", {
    story: "금산 인삼 장날",
    intro: "인삼밭 길을 카트로 달리고, 동물들로부터 인삼밭을 지키고, 장터에 인삼 상자를 배달하자!",
    end: "오늘 금산 인삼 장날을 준비했어요.",
    rounds: [
      R("kart", { title: "인삼밭 카트 레이싱", rule: "황금 인삼을 먹고 장애물을 피해 결승선까지 가요!", howto: "왼쪽·오른쪽으로 카트를 몰아요. 떠 있는 황금 인삼 밑으로 지나가면 3초 무적! 문을 지날 때마다 시간이 늘어요.", items: [it("v12_kart_ginseng_gold", "3초 무적"), it("v12_kart_barrier", "피해요"), it("v10_road_arch", "시간 추가")], imgs: ["v13_geumsan_ginseng|v10_item_ginseng"],
        fact: "금산은 1,500년 동안 인삼을 길러 온 고장이에요.",
        q: ["금산에서는 얼마나 오랫동안 인삼을 길러 왔을까요?", "1,500년", "50년", "100년", "300년", "금산은 1,500년 동안 인삼을 길러 왔어요."] }),
      R("towerdef", { title: "인삼밭 지킴이", rule: "길가에 도구를 놓아 동물들이 돌아가게 해요!", howto: "아래에서 허수아비·울타리·물뿌리개를 고르고 땅의 빈 자리(동그라미)에 놓아요. 놓은 곳을 다시 누르면 강화돼요. 준비가 되면 출발을 눌러요. 동물은 다치지 않고 놀라서 돌아가요.", imgs: ["v13_td_map", "v13_td_towers"],
        fact: "수삼은 말리지 않은 인삼, 백삼은 익히지 않고 말린 인삼, 홍삼은 쪄서 말린 인삼이에요.",
        q: ["홍삼은 인삼을 어떻게 만든 것일까요?", "쪄서 말린 것", "말리지 않은 것", "익히지 않고 말린 것", "얼린 것", "홍삼은 인삼을 쪄서 말린 것이에요."] }),
      R("sokoban", { title: "인삼 장터 배송왕", rule: "인삼 상자를 주문 칸까지 밀어요!", howto: "상자는 한 번에 하나씩 밀어요. 번호와 색이 같은 주문 칸에 넣어요. 막히면 ‘처음부터’를 눌러요. 5판을 다 배달하면 바로 끝나요.", imgs: ["v12_rg_crate_1", "mini_geumsan"],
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
    intro: "쌀 선별소에서 황금 포대를 받고, 왜목마을 바다에서 물고기를 관찰하고, 합덕 들판에 풍년을 불러오자!",
    end: "오늘 당진 들판에 풍년이 들었어요.",
    rounds: [
      R("ricesort", { title: "해나루 쌀 선별소", rule: "돌과 볏짚을 피해 60초 버텨요!", howto: "좌우로만 움직여 돌과 볏짚, 왕겨를 피해요. 별이 붙은 황금 포대만 보너스예요.", imgs: ["v13_dangjin_rice", "gate_dangjin"],
        fact: "해나루쌀은 당진의 대표 농산물이에요.",
        q: ["당진의 대표 농산물은 무엇일까요?", "해나루쌀", "한산모시", "6쪽마늘", "금산인삼", "해나루쌀은 당진의 대표 농산물이에요."] }),
      R("fishing", { title: "왜목마을 낚시왕", rule: "찌가 쏙 잠길 때 누르고 줄을 초록 칸에 맞춰요!", howto: "살짝 흔들리면 기다려요. 깊이 잠기면 누르고, 줄이 팽팽하면 손을 떼요. 관찰한 물고기는 놓아줘요.", imgs: ["v10_sea_fish", "mini_dangjin"],
        fact: "당진 왜목마을에서는 해돋이와 해넘이를 볼 수 있고 갯바위 낚시도 할 수 있어요.",
        q: ["당진 왜목마을 바닷가에서 모두 볼 수 있는 것은 무엇일까요?", "해돋이와 해넘이", "폭포와 계곡", "사막과 낙타", "빙하와 펭귄", "왜목마을에서는 해돋이와 해넘이를 모두 볼 수 있어요."] }),
      R("harvest", { title: "합덕제 풍년 주사위", rule: "주사위를 굴려 모든 논을 황금빛으로!", howto: "날씨에 따라 받은 물을 논마다 한 턴에 한 번씩 나눠 주세요. 네 번 물을 받으면 황금 논이 돼요.", imgs: ["v13_dangjin_hapdeokje", "v12_irr_drop"],
        fact: "합덕제는 조선 3대 저수지 중 하나이고, 세계 관개시설물 유산에 올랐어요.",
        q: ["당진 합덕제는 무엇을 모아 두던 곳일까요?", "물", "소금", "쌀", "돌", "합덕제는 조선 3대 저수지 중 하나예요. 저수지는 물을 모아 두는 곳이에요."] })
    ],
    more: [
      card("왜목마을", "해돋이와 해넘이를 볼 수 있고 갯바위 낚시도 하는 바닷가 마을이에요.", "mini_dangjin", "20% 40%", "https://www.dangjin.go.kr/prog/tursmCn/tour/sub02_01/view.do?cntno=81", "당진시 문화관광"),
      card("합덕제", "조선 3대 저수지 중 하나예요.", "gate_dangjin", "70% 25%", "https://www.dangjin.go.kr/prog/tursmCn/tour/sub02_01/view.do?cntno=126", "당진시 문화관광"),
      card("기지시줄다리기", "유네스코 인류무형유산이 된 줄다리기예요.", "gate_dangjin", "40% 75%", "https://www.dangjin.go.kr/prog/tursmCn/tour/sub04_01_02/view.do?cntno=97", "당진시 문화관광")
    ]
  });

  /* ---------- 태안 ---------- */
  add("taean", {
    story: "태안 바닷가 탐험",
    intro: "신두리 모래바람을 버티고, 소금 결정을 통에 굴려 담고, 꽃지 사진첩에서 숨은 물건을 찾아보자!",
    end: "오늘 태안 바닷가에서 소금 결정을 모으고 사진첩도 채웠어요.",
    rounds: [
      R("sandwind", { title: "신두리 모래바람 대소동", rule: "바람을 거슬러 탐방로를 지나가요!", howto: "화살표는 다음 바람이에요. 밀리는 반대쪽으로 움직이며 모래와 회오리를 피해요.", imgs: ["v10_fx_dust", "mini_taean"],
        fact: "신두리 해안사구는 바람에 날린 모래가 쌓여 만들어진 모래언덕이에요.",
        q: ["신두리 해안사구는 무엇이 쌓여 만들어졌을까요?", "바람에 날린 모래", "화산재", "조개껍데기", "눈", "바람에 날린 모래가 쌓여 신두리 해안사구가 되었어요."] }),
      R("tilt", { title: "소금 결정 데굴데굴", rule: "판을 기울여 소금 결정을 통에 넣어요!", howto: "방향키나 판 가운데에서 끌기로 기울여요. 손을 떼면 천천히 멈춰요. 물웅덩이를 피하고 통에 넣어요. 4단계부터는 번호 통을 1번부터 차례로 채우고, 통 하나에 기울이기 횟수가 정해져 있어요. 하늘빛 미끄럼 칸에서는 벽에 닿을 때까지 멈추지 않아요.", imgs: ["v13_taean_salt|v13_entry_taean", "gate_taean"],
        fact: "천일염은 바닷물을 햇볕에 말려 만드는 소금이에요.",
        q: ["천일염은 무엇을 햇볕에 말려 만드는 소금일까요?", "바닷물", "강물", "빗물", "우물물", "천일염은 바닷물을 햇볕에 말려 만드는 소금이에요."] }),
      R("hidden", { title: "꽃지의 비밀 사진첩", rule: "사진 속 숨은 물건을 찾아요!", howto: "목록의 물건을 사진에서 눌러요. 확대경을 켜고 보고 싶은 곳을 누르면 두 배로 보여요. 틀리면 3초 동안 확대경을 못 써요.", imgs: ["v13_taean_rocks|v10_sea_islet_pine", "gate_taean"],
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
      R("walljump", { title: "백제 성벽 오르기", rule: "돌 받침에 서면 눌러 금화 무지개를 타요!", howto: "토끼가 벽의 돌 받침까지 내려와 서면 눌러요. 그러면 금화가 줄지어 놓인 무지개 길로 날아가요. 서둘러 누르면 너무 높이 날아 금화를 놓쳐요. 금화를 많이 모을수록 점수가 높아요. 위로 갈수록 빨라져요: 받침이 금방 무너지고, 벽 사이가 좁아지고, 움직이는 받침·떨어지는 돌·밤송이 가시가 나와요. 떨어지면 그 구간 처음부터 다시 해요.", imgs: ["v13_buyeo_palace|v10_wj_goal"],
        fact: "부여 백제문화단지는 17년 동안 만들었고, 백제 왕궁을 다시 세운 곳이에요.",
        q: ["부여 백제문화단지는 몇 년 동안 만들었을까요?", "17년", "1년", "5년", "100년", "1994년부터 2010년까지 17년 동안 만들었어요."] }),
      R("petals", { title: "궁남지 꽃잎의 춤", rule: "꽃잎과 물결을 피해 6단계를 버텨요!", howto: "상자 안에서 방향키나 손가락으로 움직여요. 단계가 바뀌기 전에 반짝이는 선이 다음 길을 알려 줘요. 보고 틈으로 빠져나가요.", imgs: ["v10_cr_lotus", "gate_buyeo"],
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
    story: "공주 공산성과 고마나루 이야기",
    intro: "공산성 성문에서 수문장 깃발 놀이를 하고, 겨울 장터에서 군밤을 굽고, 고마나루에서 나룻배를 저어 보자!",
    end: "공산성 성문을 지키고, 군밤을 굽고, 고마나루까지 나룻배를 저었어요.",
    rounds: [
      R("gateflag", { title: "공산성 수문장 깃발 놀이", rule: "구령대로 깃발을 바꿔요. ‘말고’ 뒤를 잘 들어요!", howto: "구령을 듣고 청기·백기를 올리거나 내려요. ‘말고’가 나오면 뒤에 나온 말대로 해요. 그대로라면 기다려요.", imgs: ["v13_gate_bg", "gate_gongju"],
        fact: "공산성은 금강 가에 있는 백제 왕성이고 성벽이 2.6km 이어져요. 공산성 금서루에서는 옛 수문병 교대식을 재현해요.",
        q: ["공산성 성벽은 얼마나 길게 이어져 있을까요?", "2.6km", "26m", "260m", "26km", "공산성 성벽은 2.6km 이어져요."] }),
      R("roast", { title: "군밤 장인", rule: "화로마다 노릇한 순간을 맞춰 주문을 채워요!", howto: "빈 칸을 눌러 밤에 칼집을 내고, 한 번 더 눌러 구워요. 막대가 초록일 때 뒤집고, 다 익으면 봉지에 담아요. 너무 오래 두면 타요.", imgs: ["v13_chestnut_bg", "v13_chestnut_nut"],
        fact: "공주에서는 겨울에 군밤축제가 열려요.",
        q: ["공주에서 겨울에 열리는 축제는 무엇일까요?", "군밤축제", "머드축제", "연꽃축제", "고추축제", "공주에서는 겨울에 군밤축제가 열려요."] }),
      R("ferry", { title: "고마나루 나룻배 사공", rule: "번갈아 저어 속도를 내고 나루 앞에서 멈춰요!", howto: "왼 노와 오른 노를 번갈아 저으면 앞으로 나가요. 한쪽을 더 저으면 방향이 바뀌어요. 나뭇가지를 피하고, 나루 앞에서 손을 떼고 멈춰요.", imgs: ["v13_ferry_bg", "v13_ferry_boat"],
        fact: "고마나루는 금강가에 소나무 숲이 있는 옛 강나루예요.",
        q: ["고마나루는 어느 강 가에 있을까요?", "금강", "한강", "낙동강", "섬진강", "고마나루는 금강가에 있는 옛 강나루예요."] })
    ],
    more: [
      card("공산성 수문병 교대식", "공산성 금서루에서는 옛 수문병 교대식을 재현해요.", "v13_gate_bg", "50% 40%", "https://www.gongju.go.kr/prog/tursmCn/tour/sub02_03/view.do?cntno=14", "공주 문화관광"),
      card("겨울공주 군밤축제", "공주에서는 겨울에 군밤축제가 열려요.", "v13_chestnut_bg", "50% 50%", "https://www.gongju.go.kr/prog/tursmCn/tour/sub02_03/view.do?cntno=198", "공주 문화관광"),
      card("고마나루", "금강가에 소나무 숲이 있는 옛 강나루예요.", "v13_ferry_bg", "50% 50%", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1353400210000", "국가유산청 국가유산포털")
    ]
  });

  /* ---------- 청양 (12-23) ----------
     사실·퀴즈 = 헬피 7차 소재_청양(확인) · 9차 게임기획_청양(퀴즈·엔딩). 출처는 docs/보고서.md "청양·논산계룡" */
  add("cheongyang", {
    story: "청양 고추 장터 이야기",
    intro: "장터에서 특산물 그림자를 맞추고, 천장호의 소리를 기억하고, 무게 저울을 수평으로 맞춰 보자!",
    end: "청양 장터에서 고추와 구기자, 밤을 만났어요.",
    rounds: [
      R("cy_shadow", { title: "청양 특산물 그림자 맞추기", rule: "특산물을 누르고, 같은 모양 그림자를 눌러요!", howto: "아래 쟁반에서 특산물을 하나 누른 다음, 위 판에서 같은 모양의 그림자를 눌러 끼워요. 단계가 올라가면 개수가 늘어나요. 고급은 그림자가 천천히 돌아요.", imgs: ["v13_cy_gugija", "v13_cy_pepper"],
        fact: "청양은 전국에서 구기자를 가장 많이 생산하는 곳이에요.",
        q: ["청양이 전국에서 가장 많이 생산하는 것은 무엇일까요?", "구기자", "인삼", "딸기", "감귤", "청양은 전국에서 구기자를 가장 많이 생산하는 곳이에요."] }),
      R("cy_simon", { title: "천장호 소리 기억", rule: "들려준 소리를 같은 차례로 눌러요!", howto: "천장호에서 들리는 네 소리(물소리·새소리·다리 삐걱·바람)가 차례로 울리고 단추가 반짝여요. 잘 듣고 같은 차례로 눌러요. 단계마다 소리가 하나씩 늘어나요. 틀리면 하트가 하나 줄고 다시 들려줘요.", imgs: ["v13_cy_fact_bridge|v13_cy_bg_lake", "v13_cy_entry"],
        fact: "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요. 2017년 당시 우리나라에서 가장 긴 출렁다리였어요.",
        q: ["천장호 출렁다리에 전해지는 이야기에 나오는 동물은 무엇일까요?", "황룡과 호랑이", "토끼와 거북", "사자와 코끼리", "개와 고양이", "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요."] }),
      R("cy_scale", { title: "청양 장터 무게 저울", rule: "특산물 무게만큼 추를 올려 저울을 수평으로!", howto: "저울을 눌러 고르고, 아래 쟁반의 추를 눌러 오른쪽 접시에 올려요. 추의 합이 왼쪽 특산물의 무게와 같으면 수평이 돼요. 접시 위 추를 누르면 쟁반으로 돌아와요. 중급·고급은 저울이 여러 개라서 추를 잘 나눠야 해요.", imgs: ["v13_cy_pepper", "v13_cy_fact_chilgapsan"],
        fact: "청양고추는 칠갑산 주변 산간계곡과 일교차(낮과 밤의 온도 차이)가 큰 기후에서 잘 자라요.",
        q: ["청양고추가 잘 자라는 조건은 무엇일까요?", "낮과 밤의 온도 차이가 큰 날씨", "사막", "눈 덮인 산", "바닷물", "청양고추는 칠갑산 주변 산간계곡처럼 낮과 밤의 온도 차이(일교차)가 큰 곳에서 잘 자라요."] })
    ],
    more: [
      card("천장호 출렁다리", "황룡과 호랑이 이야기가 전해지는 다리예요.", "v13_cy_fact_bridge|v13_cy_bg_lake", "50% 50%", "https://www.cheongyang.go.kr/tour/sub01_01_03.do", "청양군 문화관광"),
      card("청양 특산품", "청양고추·구기자·밤 등 15가지 특산품이 있어요.", "v13_cy_pepper", "50% 50%", "https://www.cheongyang.go.kr/tour/sub05_07.do", "청양군 문화관광"),
      card("칠갑산", "높이 561m의 도립공원이에요.", "v13_cy_fact_chilgapsan", "50% 50%", "https://www.cheongyang.go.kr/tour/sub01_01.do", "청양군 문화관광")
    ]
  });
  M.cheongyang.panoramaBg = "v13_cy_entry";

  /* ---------- 논산계룡 (12-23) ----------
     사실·퀴즈 = 헬피 7차 소재_논산계룡(확인만, 사계고택 2개는 "못 찾음"이라 뺌) · 9차 게임기획_논산계룡(퀴즈·엔딩).
     9차 기획의 2판 숨바꼭질(서천 철새 관찰단과 겹침)·3판 따라 그리기(천안 태극기와 겹침)는 세 개 맞추기·햇빛 열기로 바꿈(docs/보고서.md) */
  add("nonsan_gyeryong", {
    story: "논산 탑정호 딸기 이야기",
    intro: "탑정호 산책길을 잇고, 논산 5품을 맞추고, 딸기 하우스에 햇빛을 들여 보자!",
    end: "탑정호 산책길을 이어 걸으며 호수와 다리를 만났어요.",
    rounds: [
      R("ns_pipes", { title: "탑정호 산책길 잇기", rule: "길 조각을 돌려 출발점에서 전망대까지 이어요!", howto: "길 조각을 누를 때마다 오른쪽으로 한 번씩 돌아가요. 왼쪽 출발점에서 오른쪽 전망대까지 길이 끊기지 않게 이어요. 이어진 길은 초록으로 빛나요. 돌 칸은 돌릴 수 없어요.", imgs: ["v13_ns_fact_bridge", "v13_ns_fact_deck"],
        fact: "논산 탑정호에는 호수 위를 걷는 긴 출렁다리와 물가를 따라 걷는 데크 산책로가 있어요.",
        q: ["논산 탑정호에 있는 것은 무엇일까요?", "출렁다리", "돌다리", "징검다리", "외나무다리", "논산 탑정호에는 호수 위를 걷는 긴 출렁다리가 있어요."] }),
      R("ns_match3", { title: "논산 5품 맞추기", rule: "이웃한 두 칸을 바꿔 같은 특산물 3개를 한 줄로!", howto: "특산물 하나를 누르고 바로 옆 칸을 누르면 자리가 바뀌어요. 같은 특산물이 3개 이상 한 줄이 되면 사라지고 주문서가 채워져요. 4개 이상을 맞추면 그 줄이 모두 사라져요. 주문서를 다 채우면 다음 단계!", imgs: ["v13_ns_strawberry", "v13_ns_gotgam"],
        fact: "논산 5품은 논산딸기, 강경젓갈, 상월고구마, 양촌곶감, 연산대추예요.",
        q: ["논산의 다섯 가지 특산품 가운데 하나는 무엇일까요?", "양촌곶감", "대천김", "서산마늘", "청양고추", "논산 5품은 논산딸기, 강경젓갈, 상월고구마, 양촌곶감, 연산대추예요."] }),
      R("ns_lights", { title: "논산딸기 하우스 햇빛 열기", rule: "덮개를 모두 열어 딸기가 햇빛을 받게 해요!", howto: "하우스 칸을 누르면 그 칸과 위·아래·왼쪽·오른쪽 칸의 덮개가 함께 열리거나 닫혀요. 모든 칸의 덮개를 열면 단계 성공! 적게 누를수록 점수가 높아요. 막히면 힌트 단추를 눌러 봐요.", imgs: ["v13_ns_strawberry", "v13_ns_house_open"],
        fact: "논산은 전국에서 딸기를 가장 많이 기르는 곳이에요. 논산딸기는 당도가 높고 단단해요.",
        q: ["논산은 딸기를 얼마나 많이 기를까요?", "전국에서 가장 많이", "전국에서 두 번째", "아주 조금", "외국에서만", "논산은 전국 최대 딸기 주산지예요."] })
    ],
    more: [
      card("탑정호 출렁다리", "호수 위를 걸어서 건너는 긴 다리예요.", "v13_ns_fact_bridge", "50% 50%", "https://www.nonsan.go.kr/tour/html/sub02/020203.html", "논산시 문화관광"),
      card("탑정호 수변데크", "물가를 따라 걷는 데크 산책로예요.", "v13_ns_fact_deck", "50% 50%", "https://www.nonsan.go.kr/tour/html/sub02/020411.html", "논산시 문화관광"),
      card("논산 5품", "논산딸기·강경젓갈·상월고구마·양촌곶감·연산대추", "v13_ns_strawberry", "50% 50%", "https://mhc.nonsan.go.kr/tour/html/sub01/0101.html", "논산시 문화관광")
    ]
  });
  M.nonsan_gyeryong.panoramaBg = "v13_ns_entry";

  /* ---------- 서천 ---------- */
  add("seocheon", {
    story: "서천 모시 마을 이야기",
    intro: "베틀 장단에 맞춰 모시를 짜고, 모시 한 필이 되는 차례를 맞추고, 금강하구에서 철새를 조용히 관찰해 보자!",
    end: "오늘 서천에서 고운 모시를 짜고 철새도 만났어요.",
    rounds: [
      R("loom", { title: "한산모시 베틀 리듬", rule: "실뭉치가 고리에 닿을 때 눌러 모시를 짜요!", howto: "실뭉치가 아래 고리와 겹칠 때 눌러요. 긴 실은 꾹 누르고 있다가 끝에서 떼요. 잘 맞출수록 끝에 더 고운 모시가 나와요.", imgs: ["v12_cloth_5", "v10_loom_shuttle"],
        fact: "서천 한산모시짜기는 2011년 유네스코 인류무형유산이 되었어요. 습기가 많은 여름이 모시를 짜기에 가장 좋아요.",
        q: ["모시를 짜기에 가장 좋은 계절은 언제일까요?", "여름", "봄", "가을", "겨울", "모시실은 마르면 잘 끊어져서, 습기가 많은 여름이 가장 좋아요."] }),
      R("mosi", { title: "모시 한 필의 여행", rule: "카드를 옮겨 모시 한 필을 완성해요!", howto: "한산모시를 만드는 차례대로 카드를 놓아요. 카드 아래에는 바로 앞 단계가 적혀 있어요. 끌거나 방향키와 Enter로 옮겨요.", imgs: ["v10_ramie_1", "v12_cloth_5"],
        fact: "한산모시는 모시째기, 모시삼기, 모시날기, 모시매기를 거쳐 베틀로 짜요.",
        q: ["모시 올을 하나하나 쪼개는 일을 무엇이라고 할까요?", "모시째기", "모시삼기", "모시날기", "모시매기", "모시 올을 하나하나 쪼개는 일을 모시째기라고 해요."] }),
      R("birdwatch", { title: "쉿! 철새 관찰단", rule: "고개를 돌리면 멈춰요. 관찰창에서 사진을 남겨요!", howto: "왼쪽을 꾹 누르면(→) 탐방로를 걸어요. 어미 고니가 고개를 들면 오른쪽을 꾹 눌러(Space) 풀숲에 숨어요. 뒤돌아볼 때 들키면 기회가 줄어요. 관찰창에 도착하면 눌러서 사진을 찍어요.", imgs: ["v13_watch_mother", "gate_seocheon"],
        fact: "서천 금강하구에는 겨울 철새가 많이 찾아와요.",
        q: ["서천 금강하구에 철새가 많이 찾아오는 계절은 언제일까요?", "겨울", "봄", "여름", "가을", "서천 금강하구에는 겨울 철새가 많이 찾아와요."] })
    ],
    more: [
      card("한산모시짜기", "유네스코 인류무형유산이 된 우리 기술이에요.", "v12_cloth_5", "50% 50%", "https://www.khs.go.kr/cop/bbs/selectBoardArticle.do?nttId=86126&bbsId=BBSMSTR_1008", "국가유산청 월간 국가유산사랑"),
      card("서천군 조류생태전시관", "금강하구의 겨울 철새를 볼 수 있는 곳이에요.", "mini_seocheon", "65% 55%", "https://korean.visitkorea.or.kr/detail/ms_detail.do?cotid=088aff6a-6f15-487d-ac21-1184ad50e6bb", "한국관광공사 대한민국 구석구석"),
      card("서천9경", "서천의 이름난 곳을 모아 보여 줘요.", "gate_seocheon", "15% 60%", "https://www.seocheon.go.kr/tour/sub01_04_01_03.do", "서천군 문화관광")
    ]
  });
})();
