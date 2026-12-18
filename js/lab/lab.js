/* 실험 게임 고르기(lab.html). 관리자 또는 ?lab=1 일 때만 열림. 게임 하나 = 엔진의 한 판짜리 미션(lab: true) */
(function () {
  "use strict";
  var el = U.el, stage = document.getElementById("stage"), Q = location.search;
  var open = /[?&]lab=1(?:&|$)/.test(Q) || U.adminOn();
  var HOME = "lab.html?lab=1" + (/[?&]test=1/.test(Q) ? "&test=1" : "");
  function st(ctl, t) { return { ctl: [].concat(ctl), t: t }; }
  function it(img, t) { return { img: /^v\d+_/.test(img) ? img : "v10_" + img, t: t }; }
  var G = [
    { id: "kart", title: "인삼밭 카트 레이싱", icon: "kart_rabbit", soft: "yesan", rule: "황금 인삼을 먹고 장애물을 피해 결승선까지 가요!",
      steps: [st("lr", "왼쪽·오른쪽으로 몰기"), st("tap", "화면 왼쪽·오른쪽 누르기"), st("lr", "앞 카트를 비켜서 앞지르기")],
      items: [it("v12_kart_ginseng_gold", "3초 무적"), it("v12_kart_barrier", "피해요"), it("road_arch", "시간 추가")],
      how: "황금 인삼은 하늘에 떠 있어요. 그 밑으로 지나가면 3초 동안 빨라지고 부딪혀도 괜찮아요. 문을 지날 때마다 시간이 늘어요. 길 밖으로 나가면 느려지니, 굽은 길에서는 안쪽으로 미리 꺾어요." },
    { id:"dive", title:"오천항 키조개 잠수", soft:"asan", icon:"v12_mud_kijogae",
      rule:"바닥에서 키조개를 캐고 숨이 차기 전에 올라와요!",
      steps:[st("lr","방향키로 헤엄치기"),st("drag","화면을 눌러 이동하기"),st("tap","키조개에 닿고 물 위로!")],
      items:[it("v12_mud_kijogae","키조개"),{img:"jellyfish",t:"해파리 피하기"},it("v12_gf_net","그물 피하기")],
      how:"바닥에서 키조개에 잠깐 머물러요. 수면에 닿으면 바구니를 비우고 숨을 채워요. 숨이 다하면 들고 있던 키조개를 놓쳐요." },
    { id: "mudthrow", title: "진흙 던지기", icon: "v12_mud_tgt_crab", soft: "boryeong", rule: "방향을 잡고, 거리가 맞을 때 손을 떼요!",
      steps: [st("lr", "화살표로 방향 맞추기"), st("space", "꾹 눌렀다가 놓기"), st("drag", "화면에서 끌어도 돼요")],
      items: [it("v12_mud_tgt_crab", "꽃게"), it("v12_mud_tgt_kijogae", "키조개"), it("balloon_gold", "보너스")],
      how: "점선을 보고 과녁이 움직일 곳을 미리 노려요. 특산물 다섯 가지를 모두 모으면 보너스 점수가 있어요." },
    { id: "fort", title: "읍성 탐험", icon: "v12_fort_gate_5", soft: "hongseong", rule: "깃발 3개를 모으고 성문을 찾아요!",
      steps: [st("arrows", "걷기·돌아보기"), st("drag", "화면을 밀어 돌아보기"), st(["▲ ▼ ◀ ▶"], "단추로도 움직여요")],
      items: [it("fp_flag_red", "깃발 3개"), it("v12_fort_gate_1", "성문"), it("fp_chest", "무작위 효과"), it("fp_well", "문제를 맞혀요"), it("v12_fort_goose_chase_1", "거위 조심")],
      how: "깃발을 찾아 걸어요(고급은 지도에 깃발이 안 보여요). 우물이 길을 막으면 문제를 맞혀요. 심술궂은 거위는 가까이 가면 빨라져요. 거위에 닿으면 처음 자리로 돌아가요. 상자는 도움이 되거나 잠깐 움직이기 어려워질 수 있어요." },
    { id: "walljump", title: "성벽 벽 점프", icon: "wj_rabbit_cling", soft: "hongseong", rule: "벽에 붙으면 점프! 꼭대기 깃발까지 올라가요.",
      steps: [st("space", "뛰기(단추 하나)"), st("tap", "화면을 눌러도 뛰기"), st("space", "벽에 붙으면 반대쪽으로")],
      items: [it("wj_coin", "동전"), it("wj_gem", "보석"), it("wj_burr", "밤송이 조심"), it("wj_stone", "굴러오는 돌 조심")],
      how: "꼭대기까지 네 구간이에요. 중급은 첫 구간부터 함정이 나오고, 고급은 함정이 훨씬 많고 벽에서도 빨리 미끄러져요. 부딪히면 그 구간의 처음으로 돌아가요." },
    { id:"dune", title:"신두리 나무 탐방로 달리기", soft:"yesan", icon:"v12_rg_run_1",
      rule:"탐방로에서 모래바람을 피해요!",
      steps:[st("space","낮은 모래는 점프"),st("tap","높은 모래는 숙이기"),st("tap","화면 단추로도 해요")],
      items:[it("v12_rg_jump_up","↑ 뛰어넘기"),it("v12_rg_crouch","↓ 꾹 숙이기"),it("fx_dust","모래바람")],
      how:"나무 탐방로 위에서만 달려요. 높은 모래가 지나갈 때까지 ↓를 눌러요." },
    { id: "lily", title: "연잎 징검다리", icon: "v12_cr_lily_big", soft: "asan", rule: "물 위는 타고 건너고, 땅에서는 피해서 멀리멀리 가요!",
      steps: [st("arrows", "한 칸씩 뛰기"), st("tap", "누르면 앞으로 뛰기"), st("drag", "밀면 그쪽으로 뛰기")],
      items: [it("v12_cr_lily_big", "타고 가는 연잎"), it("v12_cr_log", "통나무·나룻배도 타요"), it("v12_cr_bike", "자전거·수레 조심"), it("cr_key", "열쇠 = 보너스")],
      how: "앞·왼쪽·오른쪽으로 한 칸씩 뛰어요. 연잎·통나무·나룻배를 타면 같이 흘러가니, 화면 밖으로 나가기 전에 뛰어요. 잔디는 쉬는 곳이에요. 물에 빠지거나 수레·자전거에 부딪히면 하트가 하나 줄어요." },
    { id: "garlicfarm", title: "마늘밭 동물 잡기", icon: "v12_gf_mole_out", soft: "seosan", rule: "마늘을 지키고, 동물을 밭 밖으로 데려가요!",
      steps: [st("arrows", "한 칸씩 움직이기"), st("space", "포획망 놓기"), st("tap", "가고 싶은 칸 누르기")],
      items: [it("v12_gf_item_roll", "망 길이"), it("v12_gf_item_boots", "이동 속도"), it("v12_gf_item_nets", "망 개수")],
      how: "덤불에 망을 펼쳐 아이템을 찾아요. 돌은 망을 막고, 망끼리 닿으면 함께 펼쳐져요. 고리가 사라지기 전에 동물에게 가요!" },
    { id: "birds", title: "천수만 철새 무리 날기", icon: "bird_magpie_1", soft: "seosan", rule: "날갯짓으로 높이를 맞춰 친구를 모아요!",
      steps: [st("tap", "화면을 톡 누르면 위로"), st("space", "스페이스도 날갯짓"), st("tap", "쉬면 아래로 · 장애물 피하기")],
      items: [it("sea_gull_2", "함께 날 친구"), it("px_cloud_2", "바람 구름"), it("v12_gar_weed", "높은 갈대")],
      how: "화면이나 스페이스를 눌러요. 구름과 갈대에 닿으면 맨 뒤 친구가 떠나요. 세 마리를 이어서 모으면 보호막이 생겨요." },
    { id:"chestnut", title:"알밤 털기", soft:"yesan", icon:"gi_basket",
      rule:"상상 속 나무를 흔들어 알밤만 받아요!",
      steps:[st("space","꾹 누르다 놓아 흔들기"),st("lr","바구니 움직이기"),st("drag","손으로 끌어도 돼요")],
      items:[{img:"cheonan_walnut",t:"알밤 +1"},it("wj_burr","밤송이 −1"),it("gi_basket","바구니")],
      how:"오래 누를수록 많이 떨어져요. 가시가 있는 밤송이는 피해요." },
    { id: "dig", title: "인삼 조심조심 캐기", icon: "item_ginseng", soft: "geumsan", rule: "인삼을 골라 한 번씩 천천히 흙을 걷어요!",
      steps: [st("tap", "밭에서 인삼 고르기"), st("space", "‘캐기’가 뜰 때마다 한 번"), st("tap", "너무 빠르면 잔뿌리가 끊어져요")],
      items: [it("road_ginseng_bed", "인삼밭"), it("item_ginseng", "인삼"), it("gi_basket", "다 캐면 바구니로")],
      how: "밭을 고른 뒤 흙이나 스페이스를 한 번씩 눌러요. 별이 있는 밭은 10점을 더 줘요. 서두르면 점수가 깎여요." },
    { id: "water", title: "논에 물길 내기", icon: "v12_irr_gate", soft: "asan", rule: "물길을 그려 모든 논에 물을 채워요!",
      steps: [st("drag", "손가락으로 물길 그리기"), st("space", "수문 열고 닫기(눌러도 돼요)"), st(["모두 지우기"], "다시 그리기")],
      items: [it("v12_irr_gate", "수문"), it("v12_irr_field_dry", "마른 논"), it("v12_irr_field_wet", "물이 찬 논")],
      how: "선을 그으면 물방울이 그 위를 굴러가요. 놓을 수 있는 물길은 초급 3개, 중급 2개, 고급 1개이고 길이도 정해져 있어요." },
    { id: "loom", title: "베틀 리듬", icon: "v12_cloth_5", soft: "cheonan", rule: "실뭉치가 고리에 닿을 때 눌러 모시를 짜요!",
      steps: [st(["D", "F", "J", "K"], "그 줄 누르기"), st("tap", "줄을 직접 누르기"), st("hold", "긴 실은 끝까지 누르기")],
      items: [it("yarn_red", "실뭉치"), it("ring_yellow", "맞추는 고리"), it("v12_cloth_5", "게이지가 찰수록 화려한 베")],
      how: "실뭉치가 아래 고리와 겹칠 때 눌러요. 긴 실은 꾹 누르고 있다가 끝에서 떼요. 잘 맞출수록 위의 게이지가 차고, 끝에 더 화려한 베가 나와요. 10·30·50번 이어서 맞추면 반짝이가 터져요. 하나도 안 놓치면 FULL COMBO!" }
  ];
  /* 게임 파일이 L.card 로 준 글이 있으면 그것을 씀 */
  G.forEach(function (x) { var o = (LabKit.cards || {})[x.id], k; if (!o) return; for (k in o) x[k] = k === "steps" ? o[k].map(function (a) { return st(a[0], a[1]); }) : k === "items" ? o[k].map(function (a) { return it(a[0], a[1]); }) : o[k]; });
  window.LAB_GAMES = G;
  if (open) document.body.classList.add("force-on");   // 건너뛰기 단추 보이기(점수를 저장하지 않으므로 늘 켬)
  var pick = (/[?&]g=(\w+)/.exec(Q) || [])[1], g = G.filter(function (x) { return x.id === pick; })[0];
  if (g && open) {
    MissionEngine.start({ id: "lab_" + g.id, name: g.title, color: "#B5652B" }, LabKit.mission = {
      lab: true, home: HOME, soft: g.soft, panoramaBg: "bg_" + g.soft, storyTitle: g.title, intro: g.rule,
      rounds: [{ template: "lab_" + g.id, title: g.title, howto: g.rule + " " + g.how, guide: { rule: g.rule, steps: g.steps, items: g.items }, config: {}, levels: { beginner: {}, normal: {}, hard: {} } }]
    });
    return;
  }
  /* 고르기 화면 */
  document.body.classList.add("v9", "v10", "lab-menu");
  document.documentElement.classList.add("v9-root");
  document.body.setAttribute("data-scr", "play");
  function abs(p) { return "url('" + new URL(p, location.href).href + "')"; }
  document.body.style.setProperty("--gate", abs(U.assetPath("bg_yesan")));
  document.body.style.setProperty("--gate-soft", abs("assets/img/v10/gate_soft_yesan.jpg"));
  stage.innerHTML = "";
  if (!open) {
    stage.appendChild(el("section", { class: "lab-home" }, [el("div", { class: "lab-head" }, [el("h1", { text: "아직 준비 중이에요" }), el("a", { class: "btn primary", href: "index.html", text: "지도로" })])]));
    return;
  }
  var lv = el("div", { class: "lab-levels", role: "group", "aria-label": "난이도" });
  function drawLv() {
    lv.innerHTML = "";
    Level.LIST.forEach(function (v) {
      lv.appendChild(el("button", { class: "btn" + (Level.get() === v ? " primary" : ""), type: "button", "aria-pressed": String(Level.get() === v), text: Level.NAME[v], onclick: function () { Level.set(v); drawLv(); } }));
    });
  }
  drawLv();
  stage.appendChild(el("section", { class: "lab-home" }, [
    el("div", { class: "lab-head" }, [el("h1", { text: "충남 실험 게임" }), lv, el("a", { class: "btn", href: "index.html", text: "지도로" })]),
    el("div", { class: "lab-grid" }, G.map(function (x) {
      return el("a", { class: "lab-card", href: HOME + "&g=" + x.id }, [U.img(/^v\d+_/.test(x.icon) ? x.icon : "v10_" + x.icon, "", "lab-icon"), el("strong", { text: x.title }), el("span", { text: x.rule })]);
    }))
  ]));
})();
