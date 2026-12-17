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
    kart: { steps: [st("lr", "왼쪽·오른쪽으로 몰기"), st("tap", "화면 왼쪽·오른쪽 누르기"), st("lr", "앞 카트를 비켜서 앞지르기")] },
    mudthrow: { steps: [st("lr", "화살표로 방향 맞추기"), st("space", "꾹 눌렀다가 놓기"), st("drag", "화면에서 끌어도 돼요")], items: [it("v12_mud_tgt_crab", "꽃게"), it("v12_mud_tgt_kijogae", "키조개"), it("v10_balloon_gold", "보너스")] },
    fort: { steps: [st("arrows", "걷기·돌아보기"), st("drag", "화면을 밀어 돌아보기"), st(["▲ ▼ ◀ ▶"], "단추로도 움직여요")], items: [it("v10_fp_flag_red", "깃발 3개"), it("v12_fort_gate_1", "성문"), it("v10_fp_well", "문제를 맞혀요"), it("v12_fort_goose_chase_1", "거위 조심")] },
    walljump: { steps: [st("space", "뛰기(단추 하나)"), st("tap", "화면을 눌러도 뛰기"), st("space", "벽에 붙으면 반대쪽으로")], items: [it("v10_wj_coin", "동전"), it("v10_wj_gem", "보석"), it("v10_wj_burr", "밤송이 조심"), it("v10_wj_stone", "굴러오는 돌 조심")] },
    lily: { steps: [st("arrows", "한 칸씩 뛰기"), st("tap", "누르면 앞으로 뛰기"), st("drag", "밀면 그쪽으로 뛰기")], items: [it("v12_cr_lily_big", "타고 가는 연잎"), it("v12_cr_log", "통나무·나룻배도 타요"), it("v12_cr_bike", "자전거·수레 조심"), it("v10_cr_key", "열쇠 = 보너스")] },
    garlicfarm: { steps: [st("arrows", "한 칸씩 움직이기"), st("space", "포획망 놓기"), st("tap", "가고 싶은 칸 누르기")], items: [it("v12_gf_item_roll", "망 길이"), it("v12_gf_item_boots", "이동 속도"), it("v12_gf_item_nets", "망 개수")] },
    birds: { steps: [st("tap", "화면을 톡 누르면 위로"), st("space", "스페이스도 날갯짓"), st("tap", "쉬면 아래로 · 장애물 피하기")], items: [it("v10_sea_gull_2", "함께 날 친구"), it("v10_px_cloud_2", "바람 구름"), it("v12_gar_weed", "높은 갈대")] },
    dig: { steps: [st("tap", "밭에서 인삼 고르기"), st("space", "‘캐기’가 뜰 때마다 한 번"), st("tap", "너무 빠르면 잔뿌리가 끊어져요")], items: [it("v10_road_ginseng_bed", "인삼밭"), it("v10_item_ginseng", "인삼"), it("v10_gi_basket", "다 캐면 바구니로")] },
    loom: { steps: [st(["D", "F", "J", "K"], "그 줄 누르기"), st("tap", "줄을 직접 누르기"), st("hold", "긴 실은 끝까지 누르기")], items: [it("v10_yarn_red", "실뭉치"), it("v10_ring_yellow", "맞추는 고리"), it("v12_cloth_5", "게이지가 찰수록 고운 모시")] }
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
    end: "오늘 서산을 신나게 둘러봤어요.",
    rounds: [
      R("fort", { title: "해미읍성 탐험", rule: "깃발 3개를 모으고 성문을 찾아요!", howto: "돌담 골목을 걸어 깃발 3개를 찾은 다음 성문으로 나가요. 우물이 길을 막으면 문제를 맞혀요. 심술궂은 거위에 닿으면 처음 자리로 돌아가요.", imgs: ["v12_fort_gate_5", "v10_fp_flag_red", "v10_fp_well"],
        fact: "서산 6쪽마늘 축제는 여름이 시작되는 6월에 해미읍성에서 열려요.",
        q: ["서산 6쪽마늘 축제가 열리는 곳은 어디일까요?", "해미읍성", "천수만", "서산버드랜드", "팔봉산", "서산 6쪽마늘 축제는 해미읍성에서 열려요."] }),
      R("garlicfarm", { title: "마늘밭 동물 잡기", rule: "마늘을 지키고, 동물을 밭 밖으로 데려가요!", howto: "토끼를 한 칸씩 움직여 동물 가까이에 포획망을 놓아요. 망에 들어온 동물에게 다가가면 밭 밖으로 데려가요. 아이템을 주우면 망이 길어지거나 빨라져요.", imgs: ["v12_gf_tile_garlic", "v12_gf_mole_out", "v12_gar_garlic"],
        fact: "서산 6쪽마늘은 한 통에 6~8쪽이 고르게 들어 있어요.",
        q: ["서산 6쪽마늘 한 통에는 보통 몇 쪽이 들어 있을까요?", "6~8쪽", "2~3쪽", "10~12쪽", "15~20쪽", "서산 6쪽마늘은 한 통에 6~8쪽이 고르게 들어 있어요."] }),
      R("birds", { title: "천수만 철새 무리 날기", rule: "날갯짓으로 높이를 맞춰 친구를 모아요!", howto: "화면이나 스페이스를 톡톡 눌러 날갯짓해요. 친구와 높이를 맞추면 무리가 길어져요. 구름과 갈대에 닿으면 맨 뒤 친구가 떠나요. 세 마리를 이어서 모으면 보호막이 생겨요.", imgs: ["mini_seosan", "v10_sea_gull_2"],
        fact: "서산 천수만에는 많은 철새가 찾아와요. 서산버드랜드에서 철새를 배울 수 있어요.",
        q: ["천수만을 찾는 철새를 배울 수 있는 곳은 어디일까요?", "서산버드랜드", "해미읍성", "팔봉산", "삼길포항", "서산버드랜드에서 천수만의 철새를 배울 수 있어요."] })
    ],
    more: [
      card("해미읍성", "6쪽마늘 축제가 열리는 옛 성이에요.", "gate_seosan", "80% 40%", "https://www.seosan.go.kr/tour/contents.do?key=5972", "서산시 문화관광 · 서산9경"),
      card("서산6쪽마늘축제", "서산의 6쪽마늘을 만나는 축제예요.", "gate_seosan", "15% 70%", "https://www.seosan.go.kr/tour/contents.do?key=6099", "서산시 문화관광"),
      card("서산버드랜드", "천수만을 찾는 철새를 알아보는 곳이에요.", "mini_seosan", "50% 50%", "https://www.seosan.go.kr/tour/contents.do?key=964", "서산시 문화관광")
    ]
  });

  /* ---------- 금산 ---------- */
  add("geumsan", {
    story: "금산 인삼 장날",
    intro: "인삼밭 길을 카트로 달리고, 인삼을 조심조심 캐고, 장터에 인삼 상자를 쌓아 장날을 준비하자!",
    end: "오늘 금산 인삼 장날 준비를 모두 마쳤어요.",
    rounds: [
      R("kart", { title: "인삼밭 카트 레이싱", rule: "황금 인삼을 먹고 장애물을 피해 결승선까지 가요!", howto: "왼쪽·오른쪽으로 카트를 몰아요. 떠 있는 황금 인삼 밑으로 지나가면 3초 무적! 문을 지날 때마다 시간이 늘어요.", items: [it("v12_kart_ginseng_gold", "3초 무적"), it("v12_kart_barrier", "피해요"), it("v10_road_arch", "시간 추가")], imgs: ["v10_kart_rabbit", "v10_road_ginseng_bed"],
        fact: "금산은 1,500년 동안 인삼을 길러 온 고장이에요.",
        q: ["금산에서는 얼마나 오랫동안 인삼을 길러 왔을까요?", "1,500년", "50년", "100년", "300년", "금산은 1,500년 동안 인삼을 길러 왔어요."] }),
      R("dig", { title: "인삼 조심조심 캐기", rule: "인삼을 골라 한 번씩 천천히 흙을 걷어요!", howto: "밭을 고른 뒤 ‘캐기’가 뜰 때마다 흙이나 스페이스를 한 번씩 눌러요. 별이 있는 밭은 10점을 더 줘요. 서두르면 잔뿌리가 끊어져 점수가 깎여요.", imgs: ["v10_item_ginseng", "v10_road_ginseng_bed"],
        fact: "금산세계인삼축제는 해마다 9~10월에 열려요. 축제에 가면 인삼 캐기를 해 볼 수 있어요.",
        q: ["금산세계인삼축제는 주로 언제 열릴까요?", "9~10월", "1~2월", "4~5월", "12월", "금산세계인삼축제는 해마다 9~10월에 열려요."] }),
      R("stack", { title: "인삼 시장 상자 쌓기", rule: "인삼 상자로 한 줄을 가득 채워요!", howto: "인삼 상자 블록을 돌리고(↑) 옮겨(←→) 한 줄을 가득 채워요. 다음 블록을 보고, C로 보관할 수 있어요. 점점 빨라져요!", items: [it("v12_rg_crate_1", "인삼 상자 블록"), it("v12_rg_crate_3", "한 줄 채우면 +100")], imgs: ["gate_geumsan", "v10_road_crate"],
        skin: { bg_hongseong_cave: "gate_geumsan", v10_onggi_brown: "v12_rg_crate_1", v10_onggi_dark: "v12_rg_crate_2", v10_onggi_ochre: "v12_rg_crate_3", v10_onggi_gray: "v12_rg_crate_4", v10_onggi_brown_crack: "v12_rg_crate_1", v10_onggi_dark_crack: "v12_rg_crate_2", v10_onggi_ochre_crack: "v12_rg_crate_3", v10_onggi_gray_crack: "v12_rg_crate_4" },
        words: { "토굴이 꽉": "장터가 꽉", "토굴 안": "금산 장터", "14~15℃": "장날 준비 중", "항아리": "인삼 상자", "새우젓이 잘 익겠어요": "장날 준비 끝" },
        fact: "금산 인삼·약령시장에는 우리나라에서 나는 인삼의 70%가 모여 거래돼요.",
        q: ["우리나라에서 나는 인삼 가운데 얼마만큼이 금산 시장에 모일까요?", "70%", "10%", "30%", "50%", "전국 인삼 생산량의 70%가 금산에 모여 거래돼요."] })
    ],
    more: [
      card("금산인삼관", "인삼을 배우고 알아보는 곳이에요.", "gate_geumsan", "15% 55%", "https://www.geumsan.go.kr/tour/html/sub02/020502.html", "금산군 문화관광"),
      card("금산 인삼·약령시장", "인삼과 약초를 만나는 시장이에요.", "mini_geumsan", "50% 50%", "https://www.geumsan.go.kr/tour/html/sub02/020607.html", "금산군 문화관광"),
      card("금산세계인삼축제", "인삼 캐기를 해 볼 수 있는 축제예요.", "gate_geumsan", "75% 40%", "https://www.geumsan.go.kr/tour/html/sub03/030102.html", "금산군 문화관광")
    ]
  });

  /* ---------- 보령 ---------- */
  add("boryeong", {
    story: "보령 여름 바다 축제",
    intro: "축제장에서 진흙을 던지고, 오천항 바다를 지키고, 대천 해변을 신나게 달려 보자!",
    end: "오늘 보령 바다에서 신나게 놀았어요.",
    rounds: [
      R("mudthrow", { title: "진흙 던지기 한마당", rule: "방향을 잡고, 거리가 맞을 때 손을 떼요!", howto: "← →나 화면 끌기로 방향을 맞춰요. 스페이스나 던지기 단추를 꾹 눌렀다가, 점선 끝이 과녁에 닿을 때 놓아요. 특산물 다섯 가지를 모두 모으면 보너스!", imgs: ["v10_mud_festival_bg", "v12_mud_tgt_crab"],
        fact: "보령 대천해수욕장에서는 여름에 머드축제가 열려요.",
        q: ["보령 머드축제는 어느 계절에 열릴까요?", "여름", "봄", "가을", "겨울", "머드축제는 여름에 대천해수욕장에서 열려요."] }),
      R("seashoot", { title: "오천항 바다 지키기", rule: "쓰레기는 물로 치우고, 키조개와 꽃게는 배로 받아요!", howto: "배를 움직여요. 물은 저절로 나가요. 쓰레기는 물로 치우고, 해파리는 밀어내고, 키조개와 꽃게는 배로 받아 그물에 담아요!", items: [it("v12_mud_kijogae", "키조개 받기"), it("v12_mud_crab", "꽃게 받기"), it("can", "쓰레기 치우기"), it("jellyfish", "해파리 밀어내기")], imgs: ["v12_mud_kijogae", "boat"],
        skin: { daeha: "v12_mud_crab", saejogae: "v12_mud_kijogae" }, words: { "대하·새조개는": "키조개·꽃게는", "대하": "꽃게", "새조개": "키조개" },
        fact: "보령 오천항은 전국 키조개 생산량의 60%를 차지하는 큰 산지예요.",
        q: ["보령 오천항에서 많이 나는 조개는 무엇일까요?", "키조개", "바지락", "꼬막", "재첩", "오천항은 전국 키조개 생산량의 60%를 차지해요."] }),
      R("runner", { title: "대천 해변 달리기", rule: "뛰어넘고 숙이며 끝까지 달려요!", howto: "토끼가 저절로 달려요. 울타리·짚단·바위·웅덩이와 낮은 새는 뛰어넘고(길게 누르면 더 높이), 높은 새는 ↓로 숙여요. 황금 별은 3초 무적, 대천김은 점수!", items: [it("v10_gi_star", "별 = 3초 무적"), it("v12_mud_gim_bundle", "대천김 +30"), it("v10_bird_magpie_2", "새는 피하기")], imgs: ["v12_rg_run_1", "v12_mud_gim_bundle"],
        skin: { bg_hongseong_ranch: "v12_rg_bg_boryeong_run", v10_item_bell: "v10_gi_star", v10_item_feed: "v12_mud_gim_bundle" }, words: { "건초": "짚단", "여물": "대천김" },
        fact: "보령의 대천김은 서해의 맑은 바다에서 난 좋은 김을 골라 만들어요.",
        q: ["대천김은 어느 바다에서 난 김으로 만들까요?", "서해", "동해", "남해", "북극해", "대천김은 서해의 맑은 바다에서 난 김으로 만들어요."] })
    ],
    more: [
      card("보령머드축제", "대천해수욕장에서 여름에 열리는 축제예요.", "mini_boryeong", "50% 50%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=10", "보령시청 관광명소"),
      card("대천해수욕장", "보령을 대표하는 여름 바다예요.", "gate_boryeong", "60% 25%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=6", "보령시청 관광명소"),
      card("오천항", "키조개가 많이 나는 항구예요.", "gate_boryeong", "85% 20%", "https://www.brcn.go.kr/prog/attraction/tour/sub01_02/view.do?attractionCode=8", "보령시청 관광명소")
    ]
  });

  /* ---------- 당진 ---------- */
  add("dangjin", {
    story: "당진 해맞이 마을 잔치",
    intro: "바닷길을 카트로 달려, 면천읍성 골목을 지나, 왜목마을 하늘에서 떠오르는 해를 맞이하자!",
    end: "오늘 당진에서 멋진 해맞이를 했어요.",
    rounds: [
      R("kart", { title: "삽교호 바닷길 레이싱", rule: "황금 별을 먹고 장애물을 피해 결승선까지 가요!", howto: "왼쪽·오른쪽으로 카트를 몰아요. 떠 있는 황금 별 밑으로 지나가면 3초 무적! 문을 지날 때마다 시간이 늘어요.", items: [it("v10_gi_star", "3초 무적"), it("v12_kart_barrier", "피해요"), it("v10_road_arch", "시간 추가")], imgs: ["v10_kart_rabbit", "gate_dangjin"],
        skin: { v12_kart_ginseng_gold: "v10_gi_star", v10_road_ginseng_bed: "v10_road_stones" }, words: { "황금 인삼을": "황금 별을", "황금 인삼은": "황금 별은", "인삼!": "별!" },
        fact: "당진 삽교호 관광지는 호수와 바다를 한 번에 즐길 수 있는 곳이에요.",
        q: ["호수와 바다를 한 번에 즐길 수 있는 당진의 관광지는 어디일까요?", "삽교호", "예당호", "탑정호", "천장호", "당진 삽교호 관광지에서는 호수와 바다를 한 번에 즐겨요."] }),
      R("fort", { title: "면천읍성 탐험", rule: "깃발 3개를 모으고 성문을 찾아요!", howto: "돌담 골목을 걸어 깃발 3개를 찾은 다음 성문으로 나가요. 우물이 길을 막으면 문제를 맞혀요. 심술궂은 거위에 닿으면 처음 자리로 돌아가요.", imgs: ["v12_fort_gate_5", "v10_fp_flag_red", "v10_fp_well"],
        config: { quiz: [
          { q: "면천읍성 안의 천 년 넘은 나무는 모두 몇 그루일까요?", a: ["2그루", "10그루", "30그루", "50그루"], ex: "천 년 넘게 자란 은행나무가 두 그루 있어요." },
          { q: "당진 기지시에서 전해 오는 민속놀이는 무엇일까요?", a: ["줄다리기", "씨름", "널뛰기", "그네뛰기"], ex: "기지시줄다리기는 유네스코 인류무형유산이에요." },
          { q: "기지시줄다리기가 유네스코 인류무형유산이 된 해는 언제일까요?", a: ["2015년", "1915년", "1950년", "1982년"], ex: "2015년에 유네스코 인류무형유산이 되었어요." },
          { q: "면천읍성에서 옛 모습이 잘 남아 있는 문은 어느 쪽 문일까요?", a: ["남쪽 문", "동쪽 문", "서쪽 문", "북쪽 문"], ex: "면천읍성 남문은 옛 모습이 잘 남아 있어요." }
        ] },
        fact: "당진 면천읍성 안에는 천 년 넘는 세월을 견뎌 온 은행나무가 있어요.",
        q: ["면천읍성 안에서 천 년 넘게 자란 나무는 무엇일까요?", "은행나무", "벚나무", "감나무", "단풍나무", "면천읍성 안에는 천 년 넘은 은행나무가 있어요."] }),
      R("jump", { title: "왜목마을 해맞이 구름 오르기", rule: "구름을 밟고 올라 해를 맞이해요!", howto: "구름을 밟으면 저절로 튀어 올라요. 왼쪽·오른쪽으로 움직여 다음 구름을 밟아요. 10초 뒤부터 구름이 작아지고 움직여요.", items: [it("cloud_1", "구름 발판"), it("v10_wj_rabbit_jump", "밟으면 튀어 올라요"), it("ui_coin", "높이 오를수록 점수")], imgs: ["mini_dangjin", "cloud_1"],
        fact: "당진 왜목마을에서는 지는 해와 뜨는 해를 함께 즐기는 해넘이·해맞이 축제가 열려요.",
        q: ["당진 왜목마을 축제에서는 무엇을 볼까요?", "해가 지고 뜨는 모습", "벚꽃이 피는 모습", "단풍이 드는 모습", "눈꽃이 피는 모습", "왜목마을에서는 해넘이·해맞이 축제가 열려요."] })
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
    intro: "꽃지 모래밭에서 조개를 줍고, 두 바위가 선 바다를 지키고, 모래 언덕 옆길을 달려 보자!",
    end: "오늘 태안 바닷가를 깨끗하게 지키고 신나게 달렸어요.",
    rounds: [
      R("orchard", { title: "꽃지 모래밭 조개 줍기", rule: "모래밭에서 조개를 줍고, 꽃게는 피해요!", howto: "모래밭을 돌아다니며 조개를 주워요. 집게를 세운 꽃게는 피해요. 방향키나 화면을 눌러 움직여요.", items: [it("v12_mud_shells", "조개 +25"), it("v12_mud_kijogae", "큰 조개 +80"), it("v12_mud_crab", "꽃게 -40")], imgs: ["v12_mud_shells", "gate_taean"],
        skin: { bg_yesan_orchard: "v12_rg_bg_taean_field", apple: "v12_mud_shells", apple_gold: "v12_mud_kijogae", apple_bug: "v12_mud_crab", apple_basket: "v10_gi_basket" },
        words: { "벌레 사과가": "꽃게가", "벌레 사과는": "꽃게는", "벌레 사과": "꽃게", "잘 익은 사과를 따요": "예쁜 조개를 주워요", "황금 사과": "큰 조개", "사과": "조개" },
        fact: "태안 꽃지해수욕장에는 길이가 3km나 되는 넓은 모래밭이 있어요.",
        q: ["꽃지해수욕장의 모래밭은 길이가 얼마나 될까요?", "3km", "30m", "300m", "30km", "꽃지해수욕장의 모래밭은 3km나 이어져요."] }),
      R("seashoot", { title: "꽃지 바다 지키기", rule: "쓰레기는 물로 치우고, 조개와 꽃게는 배로 받아요!", howto: "배를 움직여요. 물은 저절로 나가요. 쓰레기는 물로 치우고, 해파리는 밀어내고, 조개와 꽃게는 배로 받아 그물에 담아요!", items: [it("v12_mud_shells", "조개 받기"), it("v12_mud_crab", "꽃게 받기"), it("can", "쓰레기 치우기"), it("jellyfish", "해파리 밀어내기")], imgs: ["gate_taean", "boat"],
        skin: { daeha: "v12_mud_crab", saejogae: "v12_mud_shells" }, words: { "대하·새조개는": "조개·꽃게는", "대하": "꽃게", "새조개": "조개" },
        fact: "꽃지 앞바다에는 할미바위와 할아비바위가 나란히 서 있어요. 두 바위 너머로 지는 해가 아름다워요.",
        q: ["꽃지 앞바다에 나란히 서 있는 두 바위는 무엇일까요?", "할미바위와 할아비바위", "촛대바위와 거북바위", "코끼리바위와 사자바위", "선녀바위와 장군바위", "꽃지 앞바다에는 할미바위와 할아비바위가 있어요."] }),
      R("runner", { title: "신두리 모래 언덕 옆길 달리기", rule: "뛰어넘고 숙이며 끝까지 달려요!", howto: "모래 언덕은 밟지 않고 옆길로 달려요. 울타리·짚단·바위·웅덩이와 낮은 새는 뛰어넘고(길게 누르면 더 높이), 높은 새는 ↓로 숙여요. 황금 별은 3초 무적, 조개는 점수!", items: [it("v10_gi_star", "별 = 3초 무적"), it("v12_mud_shells", "조개 +30"), it("v10_bird_magpie_2", "새는 피하기")], imgs: ["v12_rg_run_1", "mini_taean"],
        skin: { bg_hongseong_ranch: "v12_rg_bg_taean_run", v10_item_bell: "v10_gi_star", v10_item_feed: "v12_mud_shells" }, words: { "건초": "짚단", "여물": "조개" },
        fact: "태안 신두리 해안사구는 우리나라에서 손꼽히게 큰 바닷가 모래 언덕이에요.",
        q: ["신두리 해안사구는 무엇이 쌓여 생긴 언덕일까요?", "모래", "자갈", "진흙", "조개껍데기", "해안사구는 바닷가에 모래가 쌓여 생긴 언덕이에요."] })
    ],
    more: [
      card("꽃지해수욕장", "두 바위와 노을이 아름다운 바닷가예요.", "gate_taean", "60% 35%", "https://taean.go.kr/prog/tursmCn/tour/sub02_03/view.do?cntno=33&contentTypeCode=TC002", "태안군청 오감관광"),
      card("신두리 해안사구", "바닷가에 넓게 펼쳐진 모래 언덕이에요.", "mini_taean", "25% 35%", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=16%2C04310000%2C34&pageNo=1_1_1_0", "국가유산청 국가유산포털"),
      card("할미·할아비 바위", "두 바위 사이로 지는 해가 아름다워요.", "gate_taean", "55% 30%", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=15%2C00690000%2C34&pageNo=1_1_1_0", "국가유산청 국가유산포털")
    ]
  });

  /* ---------- 부여 ---------- */
  add("buyeo", {
    story: "부여 궁남지 노래 이야기",
    intro: "연잎을 밟고 궁남지를 건너, 백제 성벽에 오르고, 옛이야기 속 글자를 모아 보자!",
    end: "오늘 부여에서 백제의 옛이야기를 만났어요.",
    rounds: [
      R("lily", { title: "궁남지 연못 건너기", rule: "물 위는 타고 건너고, 땅에서는 피해서 멀리멀리 가요!", howto: "앞·왼쪽·오른쪽으로 한 칸씩 뛰어요. 연잎·통나무·나룻배를 타면 같이 흘러가니, 화면 밖으로 나가기 전에 뛰어요. 물에 빠지거나 수레·자전거에 부딪히면 하트가 하나 줄어요.", imgs: ["gate_buyeo", "v12_cr_lily_big"],
        fact: "부여 궁남지에서는 여름인 7월에 서동연꽃축제가 열려요.",
        q: ["여름에 부여 궁남지에서 열리는 축제는 무엇일까요?", "서동연꽃축제", "인삼축제", "머드축제", "고추축제", "7월에 궁남지에서 서동연꽃축제가 열려요."] }),
      R("walljump", { title: "백제 성벽 오르기", rule: "벽에 붙으면 점프! 꼭대기 깃발까지 올라가요.", howto: "단추 하나로 뛰어요. 벽에 붙으면 반대쪽으로 뛰어올라요. 부딪히면 그 구간의 처음으로 돌아가요.", imgs: ["v10_wj_rabbit_cling", "v10_wj_goal"],
        fact: "부여 백제문화단지는 17년 동안 만들었고, 백제 왕궁을 다시 세운 곳이에요.",
        q: ["부여 백제문화단지는 몇 년 동안 만들었을까요?", "17년", "1년", "5년", "100년", "1994년부터 2010년까지 17년 동안 만들었어요."] }),
      R("inkshoot", { title: "서동 이야기 글자 모으기", rule: "낱말에 들어가는 글자에만 먹물을 뿌려요!", howto: "뿌리기 단추(스페이스·화면 누르기)로 먹물을 뿌려 낱말에 들어가는 글자만 맞혀요. 먹물은 천천히 다시 차요. 붉은 먹물 방울은 피해요!", imgs: ["books", "mini_buyeo"],
        config: { words: ["궁남지", "서동", "선화공주"], meanings: { "궁남지": "서동 이야기가 전해지는 부여의 연못", "서동": "궁남지 이야기의 주인공", "선화공주": "서동과 함께 이야기에 나오는 공주" } },
        fact: "부여 궁남지에는 서동과 선화공주의 사랑 이야기가 전해져요.",
        q: ["궁남지에 전해지는 이야기의 주인공은 누구일까요?", "서동과 선화공주", "견우와 직녀", "콩쥐와 팥쥐", "흥부와 놀부", "궁남지에는 서동과 선화공주 이야기가 전해져요."] })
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
    intro: "공산성 성벽을 뛰어오르고, 떨어진 알밤을 줍고, 고마나루에 숨은 글자를 찾아보자!",
    end: "오늘 공주에서 곰 이야기까지 알아냈어요.",
    rounds: [
      R("walljump", { title: "공산성 성벽 오르기", rule: "벽에 붙으면 점프! 꼭대기 깃발까지 올라가요.", howto: "단추 하나로 뛰어요. 벽에 붙으면 반대쪽으로 뛰어올라요. 부딪히면 그 구간의 처음으로 돌아가요.", imgs: ["gate_gongju", "v10_wj_rabbit_cling"],
        fact: "공주 공산성은 백제 시대에 쌓은 왕성이에요. 성문은 동서남북 네 곳에 있어요.",
        q: ["공산성의 성문은 모두 몇 곳일까요?", "4곳", "1곳", "2곳", "7곳", "공산성에는 동서남북에 성문이 네 곳 있어요."] }),
      R("orchard", { title: "공주 알밤 줍기", rule: "떨어진 알밤을 줍고, 벌레는 피해요!", howto: "숲을 돌아다니며 땅에 떨어진 알밤을 주워요. 잎을 갉는 벌레는 피해요. 방향키나 화면을 눌러 움직여요.", items: [it("v10_wj_burr", "알밤 +25"), it("v10_wj_coin", "금화 +80"), it("v12_gar_bug", "벌레 -40")], imgs: ["v10_wj_burr", "v10_gi_basket"],
        skin: { bg_yesan_orchard: "v12_rg_bg_gongju_field", apple: "v10_wj_burr", apple_gold: "v10_wj_coin", apple_bug: "v12_gar_bug", apple_basket: "v10_gi_basket" },
        words: { "벌레 사과가": "벌레가", "벌레 사과는": "벌레는", "벌레 사과": "벌레", "잘 익은 사과를 따요": "떨어진 알밤을 주워요", "황금 사과": "금화", "사과": "알밤" },
        fact: "공주는 알밤으로 유명한 고장이에요.",
        q: ["공주에서 유명한 특산물은 무엇일까요?", "밤", "인삼", "딸기", "마늘", "공주는 알밤으로 유명해요."] }),
      R("inkshoot", { title: "고마나루 글자 모으기", rule: "낱말에 들어가는 글자에만 먹물을 뿌려요!", howto: "뿌리기 단추(스페이스·화면 누르기)로 먹물을 뿌려 낱말에 들어가는 글자만 맞혀요. 먹물은 천천히 다시 차요. 붉은 먹물 방울은 피해요!", imgs: ["books", "mini_gongju"],
        config: { words: ["고마나루", "공산성", "금강"], meanings: { "고마나루": "금강 가에 있던 옛 나루", "공산성": "백제의 임금이 살던 왕성", "금강": "공주를 지나 흐르는 강" } },
        fact: "고마나루는 금강 가에 있던 옛 강나루 이름이에요. 곰과 관련된 이야기가 전해져요.",
        q: ["고마나루에는 어떤 동물의 이야기가 전해질까요?", "곰", "호랑이", "사슴", "여우", "고마나루에는 곰과 관련된 이야기가 전해져요."] })
    ],
    more: [
      card("공산성", "백제 시대에 쌓은 왕성이에요.", "gate_gongju", "55% 40%", "https://www.gongju.go.kr/tour/sub01_01_02.do", "공주 문화관광"),
      card("고마나루", "곰 이야기가 전해지는 금강 가의 나루예요.", "gate_gongju", "15% 45%", "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1353400210000", "국가유산청 국가유산포털"),
      card("공주 밤", "공주를 대표하는 특산물이에요.", "mini_gongju", "50% 50%", "https://www.gongju.go.kr/farming/sub03_01_01.do", "공주시 농업기술센터")
    ]
  });

  /* ---------- 서천 ---------- */
  add("seocheon", {
    story: "서천 모시 마을 이야기",
    intro: "베틀 장단에 맞춰 모시를 짜고, 완성한 모시를 배달하고, 모시 낱말의 글자를 모아 보자!",
    end: "오늘 서천에서 고운 모시를 짰어요.",
    rounds: [
      R("loom", { title: "한산모시 베틀 리듬", rule: "실뭉치가 고리에 닿을 때 눌러 모시를 짜요!", howto: "실뭉치가 아래 고리와 겹칠 때 눌러요. 긴 실은 꾹 누르고 있다가 끝에서 떼요. 잘 맞출수록 끝에 더 고운 모시가 나와요.", imgs: ["v12_cloth_5", "v10_loom_shuttle"],
        fact: "서천 한산모시짜기는 2011년 유네스코 인류무형유산이 되었어요. 습기가 많은 여름이 모시를 짜기에 가장 좋아요.",
        q: ["모시를 짜기에 가장 좋은 계절은 언제일까요?", "여름", "봄", "가을", "겨울", "모시실은 마르면 잘 끊어져서, 습기가 많은 여름이 가장 좋아요."] }),
      R("runner", { title: "한산모시 배달 달리기", rule: "뛰어넘고 숙이며 끝까지 달려요!", howto: "토끼가 저절로 달려요. 울타리·짚단·바위·웅덩이와 낮은 새는 뛰어넘고(길게 누르면 더 높이), 높은 새는 ↓로 숙여요. 황금 별은 3초 무적, 모시는 점수!", items: [it("v10_gi_star", "별 = 3초 무적"), it("v12_cloth_3", "모시 +30"), it("v10_bird_magpie_2", "새는 피하기")], imgs: ["v12_rg_run_1", "v12_cloth_3"],
        skin: { bg_hongseong_ranch: "v12_rg_bg_seocheon_run", v10_item_bell: "v10_gi_star", v10_item_feed: "v12_cloth_3" }, words: { "건초": "짚단", "여물": "모시" },
        fact: "모시는 땀을 잘 흡수하고, 만지면 시원한 느낌이 나는 옷감이에요.",
        q: ["모시로 만든 옷은 어떤 점이 좋을까요?", "땀을 잘 흡수하고 시원하다", "두껍고 따뜻하다", "물에 젖지 않는다", "고무줄처럼 잘 늘어난다", "모시는 땀을 잘 흡수하고 시원해요."] }),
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
