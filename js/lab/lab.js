/* 실험 게임 고르기(lab.html). 관리자 또는 ?lab=1 일 때만 열림. 게임 하나 = 엔진의 한 판짜리 미션(lab: true) */
(function () {
  "use strict";
  var el = U.el, stage = document.getElementById("stage"), Q = location.search;
  var open = /[?&]lab=1(?:&|$)/.test(Q) || U.adminOn();
  var HOME = "lab.html?lab=1" + (/[?&]test=1/.test(Q) ? "&test=1" : "");
  function st(ctl, t) { return { ctl: [].concat(ctl), t: t }; }
  function it(img, t) { return { img: /^v\d+_/.test(img) ? img : "v10_" + img, t: t }; }
  var G = [
    { id: "kart", title: "인삼밭 카트 레이싱", icon: "kart_rabbit", soft: "yesan", rule: "길을 따라 달려 시간 안에 결승선까지 가요!",
      steps: [st("lr", "왼쪽·오른쪽으로 몰기"), st("tap", "화면 왼쪽·오른쪽 누르기"), st("lr", "앞 카트를 비켜서 앞지르기")],
      items: [it("item_ginseng", "인삼 = 2초 부스터"), it("road_crate", "부딪히면 느려져요"), it("road_arch", "지나면 시간이 늘어요")],
      how: "카트는 저절로 앞으로 달려요. 길 밖으로 나가면 느려져요. 굽은 길에서는 안쪽으로 미리 꺾어요. 앞에 달리는 너구리와 다람쥐 카트 5대를 앞질러 보세요. 굽은 길 바깥쪽에는 깃발이 서 있어요." },
    { id: "mud", title: "진흙 축제 던지기", icon: "mud_ball", soft: "hongseong", rule: "겨누고 길게 눌러 진흙 공을 과녁에 던져요!",
      steps: [st("lr", "겨누는 곳 옮기기"), st("hold", "누를수록 멀리"), st("tap", "손을 떼면 던지기")],
      items: [it("tgt_drum", "통 과녁"), it("tgt_scarecrow", "허수아비 과녁"), it("balloon_gold", "금색 풍선 = 큰 점수")],
      how: "마우스나 손가락으로 겨누고, 누르고 있으면 힘이 차올라요. 과녁 밑에 3m·6m·9m 가 적혀 있으니, 힘 막대가 그 거리에 올 때 놓아요. 먼 과녁일수록 점수가 커요. 스페이스를 눌러도 돼요." },
    { id: "fort", title: "읍성 탐험", icon: "fp_flag_red", soft: "hongseong", rule: "읍성 안에서 깃발 3개를 찾아 성문으로 나가요!",
      steps: [st("arrows", "걷기·돌아보기"), st("drag", "화면을 밀어 돌아보기"), st(["▲ ▼ ◀ ▶"], "단추로도 움직여요")],
      items: [it("fp_flag_red", "깃발 3개"), it("tex_gate", "깃발을 다 모으면 열리는 문"), it("fp_goose_1", "거위에 닿으면 처음 자리로")],
      how: "오른쪽 위 작은 지도에는 지나온 길이 그려져요. 거위는 천천히 왔다 갔다 해요. 거위가 있으면 다른 길로 돌아가요." },
    { id: "walljump", title: "성벽 벽 점프", icon: "wj_rabbit_cling", soft: "hongseong", rule: "벽에서 벽으로 뛰어 꼭대기 깃발까지 올라가요!",
      steps: [st("space", "뛰기(단추 하나)"), st("tap", "화면을 눌러도 뛰기"), st("space", "벽에 붙으면 반대쪽으로")],
      items: [it("wj_coin", "동전"), it("wj_gem", "보석"), it("wj_burr", "밤송이 조심"), it("wj_stone", "굴러오는 돌 조심")],
      how: "토끼는 저절로 걸어요. 벽에 붙으면 천천히 미끄러지고, 그때 누르면 반대쪽으로 뛰어요. 다치면 그 구간 처음 자리로 돌아가요." },
    { id: "lily", title: "연잎 징검다리", icon: "v12_cr_lily_big", soft: "asan", rule: "물 위는 타고 건너고, 땅에서는 피해서 멀리멀리 가요!",
      steps: [st("arrows", "한 칸씩 뛰기"), st("tap", "누르면 앞으로 뛰기"), st("drag", "밀면 그쪽으로 뛰기")],
      items: [it("v12_cr_lily_big", "타고 가는 연잎"), it("v12_cr_log", "통나무·나룻배도 타요"), it("v12_cr_bike", "자전거·수레 조심"), it("cr_key", "열쇠 = 보너스")],
      how: "앞·왼쪽·오른쪽으로 한 칸씩 뛰어요. 연잎·통나무·나룻배를 타면 같이 흘러가니, 화면 밖으로 나가기 전에 뛰어요. 잔디는 쉬는 곳이에요. 물에 빠지거나 수레·자전거에 부딪히면 하트가 하나 줄어요." },
    { id: "shop", title: "서산 6쪽마늘 키우기", icon: "gi_basket_full", soft: "yesan", rule: "밭을 돌보다가, 다 자란 마늘을 제때 거둬요!",
      steps: [st("tap", "말풍선이 뜬 밭 누르기"), st("arrows", "방향키로 밭 고르기"), st("space", "고른 밭으로 달려가기")],
      items: [it("irr_drop", "물 주기"), it("v12_alt_weed", "잡초 뽑기"), it("v12_alt_bug", "벌레 쫓기"), it("gi_basket_full", "다 자라면 거두기")],
      how: "밭을 누르면 토끼가 달려가서 심고, 물 주고, 잡초를 뽑고, 벌레를 쫓아요. 세 곳까지 미리 눌러 둘 수 있어요. 밭마다 자라는 빠르기가 달라요. 다 자라면 노란 막대가 줄어들기 전에 거둬요. 늦으면 점수가 줄어요. 진짜 서산 6쪽마늘은 10월쯤 심어서 다음 해 6월에 거둬요." },
    { id: "water", title: "논에 물길 내기", icon: "irr_drop", soft: "asan", rule: "물길을 그려 모든 논에 물을 채워요!",
      steps: [st("drag", "손가락으로 물길 그리기"), st("space", "수문 열고 닫기(눌러도 돼요)"), st(["모두 지우기"], "다시 그리기")],
      items: [it("irr_drop", "물방울"), it("irr_field_dry", "마른 논"), it("irr_field_wet", "물이 찬 논"), it("irr_rock", "바위는 못 지나가요")],
      how: "선을 그으면 물방울이 그 위를 굴러가요. 선은 정해진 길이만큼만 그릴 수 있어요. 중급·고급에서는 다 찬 논에 물이 더 들어가면 넘쳐서 점수가 줄어요. 물방울이 흘러가는 동안도 생각해서 논이 차기 조금 전에 수문을 닫아요." },
    { id: "loom", title: "베틀 리듬", icon: "ramie_roll", soft: "cheonan", rule: "실뭉치가 고리에 닿을 때 눌러 모시를 짜요!",
      steps: [st(["D", "F", "J", "K"], "그 줄 누르기"), st("tap", "줄을 직접 누르기"), st("hold", "긴 실은 끝까지 누르기")],
      items: [it("yarn_red", "실뭉치"), it("ring_yellow", "맞추는 고리"), it("ramie_roll", "게이지가 찰수록 화려한 베")],
      how: "실뭉치가 아래 고리와 겹칠 때 눌러요. 긴 실은 꾹 누르고 있다가 끝에서 떼요. 잘 맞출수록 옆의 게이지가 차고, 끝에 더 화려한 베가 나와요. 10·30·50번 이어서 맞추면 반짝이가 터져요. 하나도 안 놓치면 FULL COMBO!" }
  ];
  window.LAB_GAMES = G;
  if (open) document.body.classList.add("force-on");   // 건너뛰기 단추 보이기(점수를 저장하지 않으므로 늘 켬)
  var pick = (/[?&]g=(\w+)/.exec(Q) || [])[1], g = G.filter(function (x) { return x.id === pick; })[0];
  if (g && open) {
    MissionEngine.start({ id: "lab_" + g.id, name: g.title, color: "#B5652B" }, {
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
