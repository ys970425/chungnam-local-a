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
    { id: "mud", title: "진흙 축제 던지기", icon: "v12_mud_tgt_crab", soft: "hongseong", rule: "진흙을 맞혀서 특산물을 따자!",
      steps: [st("lr", "방향을 한 칸씩 고르기"), st("space", "꾹 눌러 힘 모으기"), st("tap", "손을 떼면 던지기")],
      items: [it("v12_mud_gim_bundle", "대천김"), it("v12_mud_tgt_crab", "꽃게"), it("v12_mud_tgt_kijogae", "키조개")],
      how: "← →로 방향을 골라요. 스페이스나 던지기 단추를 누르다가 힘이 과녁의 거리와 같을 때 놓아요." },
    { id: "fort", title: "읍성 탐험", icon: "v12_fort_gate_5", soft: "hongseong", rule: "깃발 3개를 모으고 성문을 찾아요!",
      steps: [st("arrows", "걷기·돌아보기"), st("drag", "화면을 밀어 돌아보기"), st(["▲ ▼ ◀ ▶"], "단추로도 움직여요")],
      items: [it("fp_flag_red", "깃발 3개"), it("v12_fort_gate_1", "성문"), it("fp_chest", "무작위 효과"), it("fp_well", "문제를 맞혀요"), it("v12_fort_goose_chase_1", "거위 조심")],
      how: "깃발을 찾아 걸어요(고급은 지도에 깃발이 안 보여요). 우물이 길을 막으면 문제를 맞혀요. 심술궂은 거위는 가까이 가면 빨라져요. 거위에 닿으면 처음 자리로 돌아가요. 상자는 도움이 되거나 잠깐 움직이기 어려워질 수 있어요." },
    { id: "walljump", title: "성벽 벽 점프", icon: "wj_rabbit_cling", soft: "hongseong", rule: "벽에 붙으면 점프! 꼭대기 깃발까지 올라가요.",
      steps: [st("space", "뛰기(단추 하나)"), st("tap", "화면을 눌러도 뛰기"), st("space", "벽에 붙으면 반대쪽으로")],
      items: [it("wj_coin", "동전"), it("wj_gem", "보석"), it("wj_burr", "밤송이 조심"), it("wj_stone", "굴러오는 돌 조심")],
      how: "꼭대기까지 네 구간이에요. 중급은 첫 구간부터 함정이 나오고, 고급은 함정이 훨씬 많고 벽에서도 빨리 미끄러져요. 부딪히면 그 구간의 처음으로 돌아가요." },
    { id: "lily", title: "연잎 징검다리", icon: "v12_cr_lily_big", soft: "asan", rule: "물 위는 타고 건너고, 땅에서는 피해서 멀리멀리 가요!",
      steps: [st("arrows", "한 칸씩 뛰기"), st("tap", "누르면 앞으로 뛰기"), st("drag", "밀면 그쪽으로 뛰기")],
      items: [it("v12_cr_lily_big", "타고 가는 연잎"), it("v12_cr_log", "통나무·나룻배도 타요"), it("v12_cr_bike", "자전거·수레 조심"), it("cr_key", "열쇠 = 보너스")],
      how: "앞·왼쪽·오른쪽으로 한 칸씩 뛰어요. 연잎·통나무·나룻배를 타면 같이 흘러가니, 화면 밖으로 나가기 전에 뛰어요. 잔디는 쉬는 곳이에요. 물에 빠지거나 수레·자전거에 부딪히면 하트가 하나 줄어요." },
    { id: "shop", title: "서산 6쪽마늘 키우기", icon: "v12_gar_basket", soft: "yesan", rule: "밭을 돌보다가, 다 자란 마늘을 제때 거둬요!",
      steps: [st("tap", "말풍선이 뜬 밭 누르기"), st("arrows", "방향키로 밭 고르기"), st("space", "고른 밭으로 달려가기")],
      items: [it("v12_irr_drop", "물 주기"), it("v12_gar_weed", "잡초 뽑기"), it("v12_gar_bug", "벌레 쫓기"), it("v12_gar_plot_ripe", "다 자라면 거두기")],
      how: "밭을 누르면 토끼가 달려가서 심고, 물 주고, 잡초를 뽑고, 벌레를 쫓아요. 세 곳까지 미리 눌러 둘 수 있어요. 밭마다 자라는 빠르기가 달라요. 다 자라면 노란 막대가 줄어들기 전에 거둬요. 늦으면 점수가 줄어요. 진짜 서산 6쪽마늘은 10월쯤 심어서 다음 해 6월에 거둬요." },
    { id: "water", title: "논에 물길 내기", icon: "v12_irr_gate", soft: "asan", rule: "물길을 그려 모든 논에 물을 채워요!",
      steps: [st("drag", "손가락으로 물길 그리기"), st("space", "수문 열고 닫기(눌러도 돼요)"), st(["모두 지우기"], "다시 그리기")],
      items: [it("v12_irr_gate", "수문"), it("v12_irr_field_dry", "마른 논"), it("v12_irr_field_wet", "물이 찬 논"), it("v12_irr_field_over", "넘치면 점수가 줄어요")],
      how: "선을 그으면 물방울이 그 위를 굴러가요. 선은 정해진 길이만큼만 그릴 수 있어요. 중급·고급에서는 다 찬 논에 물이 더 들어가면 넘쳐서 점수가 줄어요. 물방울이 흘러가는 동안도 생각해서 논이 차기 조금 전에 수문을 닫아요." },
    { id: "loom", title: "베틀 리듬", icon: "v12_cloth_5", soft: "cheonan", rule: "실뭉치가 고리에 닿을 때 눌러 모시를 짜요!",
      steps: [st(["D", "F", "J", "K"], "그 줄 누르기"), st("tap", "줄을 직접 누르기"), st("hold", "긴 실은 끝까지 누르기")],
      items: [it("yarn_red", "실뭉치"), it("ring_yellow", "맞추는 고리"), it("v12_cloth_5", "게이지가 찰수록 화려한 베")],
      how: "실뭉치가 아래 고리와 겹칠 때 눌러요. 긴 실은 꾹 누르고 있다가 끝에서 떼요. 잘 맞출수록 옆의 게이지가 차고, 끝에 더 화려한 베가 나와요. 10·30·50번 이어서 맞추면 반짝이가 터져요. 하나도 안 놓치면 FULL COMBO!" }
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
