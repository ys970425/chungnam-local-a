/* 통계청 경계 자료를 그대로 쓰고 바다, 절벽, 지표, 조작 영역을 분리한다. */
(function () {
  "use strict";
  var SVGNS = "http://www.w3.org/2000/svg";
  var MAP = window.CHUNGNAM_MAP;
  var REGIONS = window.REGIONS || [];
  var MISSIONS = window.MISSIONS || {};
  var el = U.el;
  var board = document.getElementById("map-board");
  if (!MAP || !board) return;

  var vb = MAP.viewBox.split(" ").map(Number);
  var W = vb[2], H = vb[3];
  board.style.aspectRatio = W + " / " + H;

  function P(id) { return U.assetPath(id) || ""; }

  function svgEl(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function pct(x, total) { return (x / total * 100) + "%"; }

  /* 미리보기(8단계): ?preview=1 이거나 관리자 켬(이 기기 a_force_next=1)이면 잠긴 고장 중 초안(data/regions_draft.js)이 있는 곳의 문을 열 수 있음 */
  var preview = /[?&#]preview=1(?:[&#]|$)/.test(location.search + location.hash) || U.adminOn();

  document.body.classList.add("v10home");
  var list = document.getElementById("open-btns");
  // towns.webp의 칸 번호(4열), 지역 색, 고장 선택 단추의 상징, 지도 좌표 보정
  var towns = {
    asan: [0, "#7bdbba", "asan_hotspring", -10, -10],
    boryeong: [1, "#ffb781", "v12_mud_kijogae", -6, -6],
    buyeo: [2, "#8bd99e", "v10_cr_lotus", 8, -4],
    cheonan: [3, "#f9bf86", "walnut", 11, -8],
    dangjin: [4, "#ffda6c", "v10_sea_sailboat", 6, -12],
    geumsan: [5, "#abda69", "v10_item_ginseng", -2, -8],
    gongju: [6, "#b5a2ed", "v10_wj_burr", 10, -10],
    hongseong: [7, "#8ad8e9", "v10_cow_run_1", -28, -2],
    seocheon: [8, "#ffce64", "v12_cloth_5", -4, 0],
    seosan: [9, "#a6da68", "v12_gar_garlic", 14, -4],
    taean: [10, "#f4a3a0", "v12_mud_shells", -16, 6],
    yesan: [11, "#fda5b2", "v9_icon_apple", 9, -8],
    // 12-23 청양·논산계룡: towns.webp 에 칸이 없음(-1) → 6번째 값의 작은 그림(v13 GPT 주문 중, 오기 전엔 이름 자리표시)
    cheongyang: [-1, "#f39a7f", "v13_cy_pepper", 0, -6, "v13_cy_mini"],
    nonsan_gyeryong: [-1, "#f7a9c4", "v13_ns_strawberry", 0, -6, "v13_ns_mini"]
  };
  var svg = svgEl("svg", { viewBox: MAP.viewBox, class: "map-svg", "aria-hidden": "true", focusable: "false" });
  var defs = svgEl("defs");
  svg.appendChild(defs);
  var grass = svgEl("pattern", {id:"grass", width:260, height:260, patternUnits:"userSpaceOnUse"});
  grass.appendChild(svgEl("image", {href:P("tex_land"), width:260, height:260}));
  defs.appendChild(grass);
  var light = svgEl("linearGradient", {id:"sun", x1:"28%", y1:"0%", x2:"66%", y2:"100%"});
  light.appendChild(svgEl("stop", {offset:0, "stop-color":"#ffffcc", "stop-opacity":0.42}));
  light.appendChild(svgEl("stop", {offset:0.5, "stop-color":"#fff", "stop-opacity":0}));
  light.appendChild(svgEl("stop", {offset:1, "stop-color":"#28504b", "stop-opacity":0.17}));
  defs.appendChild(light);
  var coast = svgEl("g", {class:"coast"});
  var land = svgEl("g", {class:"land"});
  var targets = svgEl("g", {class:"targets"});
  svg.appendChild(coast);
  svg.appendChild(land);
  svg.appendChild(targets);
  board.appendChild(svg);
  var layer = el("div", {class:"map-layer"});
  board.appendChild(layer);

  // 아래쪽으로 쌓은 해안 단면. 공통 경계는 같은 높이에서 칠해 내부 틈을 막는다.
  var outline = Object.keys(MAP.regions).map(function (id) {return MAP.regions[id].d;}).join(" ");
  defs.appendChild(svgEl("path", {id:"province", d:outline}));
  [[17,68,"#60f5e9",0.32],[17,42,"#87fff0",0.6],[19,19,"#e1fff6",0.94],
   [20,7,"#3a767a",1],[17,6,"#986642",1],[11,7,"#c58c53",1],
   [6,6,"#f2c577",1],[2,6,"#597752",1]].forEach(function (s) {
    coast.appendChild(svgEl("use", {href:"#province", y:s[0], "stroke-width":s[1],
      stroke:s[2], fill:s[2], opacity:s[3], "stroke-linejoin":"round"}));
  });

  var items = {}, selected = null;
  function hot(id, on) {
    if (!items[id] || (!on && selected !== id)) return;
    if (on && selected && selected !== id) hot(selected, false);
    var it = items[id];
    selected = on ? id : null;
    if (on) land.appendChild(it.top);
    [it.top, it.btn, it.card].forEach(function (node) {
      if (node) node.classList.toggle("is-hot", on);
    });
  }
  function bind(node, id) {
    node.addEventListener("pointerenter", function () { hot(id, true); });
    node.addEventListener("pointerleave", function () { hot(id, false); });
    node.addEventListener("pointercancel", function () { hot(id, false); });
    node.addEventListener("focus", function () { hot(id, true); });
    node.addEventListener("blur", function () { hot(id, false); });
    node.addEventListener("click", function () {
      var r = items[id].region;
      if (r.active || (preview && MISSIONS[id] && MISSIONS[id].draft)) openGate(id);
      else toast(r.name + " 지역은 준비 중이에요. 곧 열려요!");
    });
  }

  REGIONS.forEach(function (r) {
    var id = r.id, geo = MAP.regions[id];
    if (!geo) return;
    var a = towns[id], x = geo.labelX + (a ? a[3] : 0), y = geo.labelY + (a ? a[4] : 0);
    var color = r.active && a ? a[1] : "#adc4c9";
    var ref = "#area-" + id;
    defs.appendChild(svgEl("path", {id:"area-" + id, d:geo.d}));
    var top = svgEl("g", {class:"district", "data-region":id});
    top.appendChild(svgEl("use", {href:ref, fill:color, class:"cty"}));
    top.appendChild(svgEl("use", {href:ref, fill:"url(#grass)", opacity:r.active ? 0.18 : 0.05}));
    top.appendChild(svgEl("use", {href:ref, fill:"url(#sun)", class:"rim"}));
    land.appendChild(top);
    // 실제 입력 영역은 고정해 경계에서 지도가 들썩이지 않게 한다.
    var hit = svgEl("use", {href:ref, "data-region":id, fill:"transparent"});
    targets.appendChild(hit);
    var btn = el("button", {type:"button", class:r.active ? "town" : "lock",
      "data-region":id, style:"left:" + pct(x,W) + ";top:" + pct(y,H),
      "aria-label":r.name + (r.active ? " 탐험하기" : " 준비 중")});
    var card = null;
    if (r.active) {
      var mini = a && a[0] >= 0 ? el("span", {class:"town-mini", style:"background-position:" +
        (a[0] % 4 * 100 / 3) + "% " + (Math.floor(a[0] / 4) * 50) + "%"}) : U.img((a && a[5]) || "mini_" + id,"","town-mini");
      btn.appendChild(mini);
      btn.appendChild(el("span", {class:"town-name",text:r.name}));
      card = el("button", {type:"button", class:"open-btn", "data-region":id, style:"--accent:"+color},
        [U.img(a ? a[2] : "mini_"+id,"","ob-mini"),el("strong",{text:r.name})]);
      list.appendChild(card);
      bind(card,id);
    } else {
      btn.appendChild(U.img("pin_lock","","lock-pin"));
      btn.appendChild(el("span", {class:"lock-name",text:r.name+"\n준비 중"}));
    }
    items[id] = {region:r, btn:btn, top:top, card:card};
    layer.appendChild(btn);
    bind(hit,id);
    bind(btn,id);
  });

  function scenery(id,x,y,size) {
    var img = U.img("v10_sea_" + id, "", "scenery");
    img.style.cssText = "left:"+x+"%;top:"+y+"%;width:"+size+"%";
    board.appendChild(img);
  }
  scenery("islet_lamp",92,12,8);
  scenery("sailboat",87,40,9);
  scenery("islet_pine",12,86,10);
  scenery("fishboat",9,61,8);
  [[7,42],[90,27],[77,55],[22,76],[55,91]].forEach(function (p) {
    scenery("glitter",p[0],p[1],4);
  });

  // 이동과 날갯짓을 분리해 창 크기가 변해도 비행이 이어진다.
  var sky = el("div", {class:"flight", "aria-hidden":"true"});
  [1,2].forEach(function (i) {
    var gull = el("div", {class:"gull gl"+i}, [
      U.img("v10_sea_gull_1","","wing up"), U.img("v10_sea_gull_2","","wing down")
    ]);
    sky.appendChild(gull);
  });
  board.appendChild(sky);

  /* ---------- 알림 ---------- */
  var toastEl = document.getElementById("toast");
  var toastT = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ---------- 소리(배경 음악 파일이 있을 때만) ---------- */
  var BGM_FILES = [];   // 12차: 음악을 넣으면 길을 적음(assets/bgm/home.mp3 처럼). 비어 있으면 파일을 찾지 않음
  var soundBtn = document.getElementById("sound-btn");
  var soundOn = U.load("a_sound", true) !== false;
  var audio = null, bgmIdx = 0, bgmDead = !BGM_FILES.length, started = false;
  function soundIcon() {
    soundBtn.innerHTML = "";
    var sn = soundOn ? "ui_sound_on" : "ui_sound_off";
    var si = U.img(sn, soundOn ? "소리 켜짐" : "소리 꺼짐");
    soundBtn.appendChild(si);
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.setAttribute("aria-label", soundOn ? "배경 음악 끄기" : "배경 음악 켜기");
  }
  function tryBgm() {
    if (bgmDead || !window.Audio) return;
    if (!audio) {
      audio = new Audio();
      audio.loop = true;
      audio.volume = 0.5;
      audio.addEventListener("error", function () {
        bgmIdx++;
        if (bgmIdx >= BGM_FILES.length) { bgmDead = true; audio = null; return; }  // 파일 없음: 조용히 넘어감
        audio.src = BGM_FILES[bgmIdx];
        if (soundOn) { var p2 = audio.play(); if (p2 && p2.catch) p2.catch(function () {}); }
      });
      audio.src = BGM_FILES[bgmIdx];
    }
    var p = audio.play();
    if (p && p.catch) p.catch(function () { /* 파일 없음·재생 막힘: 조용히 */ });
  }
  function stopBgm() { if (audio) audio.pause(); }
  soundIcon();
  soundBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    soundOn = !soundOn;
    if (window.Snd) Snd.set(soundOn); else U.save("a_sound", soundOn);
    soundIcon();
    started = true;
    if (soundOn) tryBgm(); else stopBgm();
  });
  /* 12-22 밤 [1-5]: 첫 화면 배경음(js/sound.js 가 합성). 첫 손가락 뒤에 소리가 남 */
  if (window.Snd) Snd.bgm("home");
  document.addEventListener("pointerdown", function () {
    if (started) return;
    started = true;
    if (soundOn) tryBgm();
  }, { once: true });

  /* ---------- 고장 문 → 토끼 안내 → 별명 → 출발 ---------- */
  var gate = document.getElementById("gate");
  var gateBg = document.getElementById("gate-bg");
  var gateTitle = document.getElementById("gate-title");
  var talk = document.getElementById("gate-talk");
  var nickStep = document.getElementById("nick-step");
  var nickInput = document.getElementById("nick-input");
  var nickMsg = document.getElementById("nick-msg");
  var levelStep = document.getElementById("level-step");
  var levelBtns = Array.prototype.slice.call(document.querySelectorAll(".level-btn"));
  var nextBtn = document.getElementById("gate-next");
  var backBtn = document.getElementById("gate-back");
  var cur = null, lines = [], step = 0, lastFocus = null;

  function setTalk(text, pose) {
    talk.innerHTML = "";
    talk.appendChild(U.img(pose || "hero_13", "안내 토끼", "talk-hero"));
    talk.appendChild(el("p", { class: "talk-bubble", text: text }));
  }

  function openGate(id, toNick) {
    var r = REGIONS.filter(function (x) { return x.id === id; })[0];
    if (!r || (!r.active && !(preview && MISSIONS[id] && MISSIONS[id].draft))) return;
    var m = MISSIONS[id] || {};
    cur = r;
    lastFocus = document.activeElement;
    // 12-25: 새 입구 그림이 있으면 그것(v13_entry_*, 청양·논산계룡은 v13_cy/ns_entry), 없으면 예전 gate_*
    var gp = P("v13_entry_" + id) || P({ cheongyang: "v13_cy_entry", nonsan_gyeryong: "v13_ns_entry" }[id] || "gate_" + id) || P("gate_" + id);
    gateBg.style.backgroundImage = gp ? "url(\"" + gp + "\")" : "";
    gateBg.classList.toggle("gray-need", !gp);
    gateBg.textContent = gp ? "" : "그림 필요: gate_" + id;
    gateTitle.textContent = r.name + (m.storyTitle ? " · " + m.storyTitle : "");
    lines = [
      { t: "여기는 " + r.name + "! 문이 열렸어요. 같이 들어가 볼까요?", pose: "hero_13" },
      { t: m.intro || r.intro || "", pose: "hero_14" }
    ].filter(function (x) { return x.t; });
    step = 0;
    gate.hidden = false;
    document.body.classList.add("gate-open");
    levelStep.hidden = true;
    if (toNick) { step = lines.length; showNick(); }
    else { nickStep.hidden = true; setTalk(lines[0].t, lines[0].pose); nextBtn.textContent = "다음 ▶"; nextBtn.focus(); }
  }

  function showNick() {
    setTalk("탐험가 별명을 정해 줘요! 비워 두면 내가 지어 줄게요.", "hero_11");
    nickStep.hidden = false;
    nickInput.value = Nick.saved();
    nickMsg.textContent = "";
    nickMsg.classList.remove("bad");
    levelStep.hidden = true;
    nextBtn.textContent = "다음 ▶";
    nickInput.focus();
  }

  /* 8차: 별명 다음 — 난이도 고르기 */
  function pickLevel(v) {
    levelBtns.forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-level") === v ? "true" : "false"); });
  }
  function curLevel() {
    var on = levelBtns.filter(function (b) { return b.getAttribute("aria-checked") === "true"; })[0];
    return on ? on.getAttribute("data-level") : "normal";
  }
  function showLevel(name) {
    setTalk("반가워요, " + name + "! 난이도를 골라요. 처음이면 초급이 좋아요.", "hero_13");
    nickStep.hidden = true;
    levelStep.hidden = false;
    pickLevel(Level.get());
    nextBtn.textContent = "출발! ▶";
    var on = levelBtns.filter(function (b) { return b.getAttribute("aria-checked") === "true"; })[0];
    if (on) on.focus();
  }
  levelBtns.forEach(function (b) {
    b.addEventListener("click", function () { pickLevel(b.getAttribute("data-level")); });
  });

  function closeGate() {
    gate.hidden = true;
    document.body.classList.remove("gate-open");
    cur = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function nickDone() {
    var res = Nick.set(nickInput.value);
    if (!res.ok) {
      nickMsg.textContent = res.reason;
      nickMsg.classList.add("bad");
      nickInput.focus();
      return;
    }
    nickInput.value = res.nickname;
    nickMsg.classList.remove("bad");
    nickMsg.textContent = "";
    showLevel(res.nickname);
  }

  function startGame() {
    var lv = Level.set(curLevel());
    var keep = ["level=" + lv];
    if (/[?&#]test=1(?:[&#]|$)/.test(location.search + location.hash)) keep.push("test=1");
    if (/[?&#]demo=1(?:[&#]|$)/.test(location.search + location.hash)) keep.push("demo=1");
    if (preview) keep.push("preview=1");
    var url = "game.html?region=" + encodeURIComponent(cur.id) + (keep.length ? "&" + keep.join("&") : "");
    setTimeout(function () { location.href = url; }, 350);
  }

  nextBtn.addEventListener("click", function () {
    if (!cur) return;
    if (step < lines.length - 1) { step++; setTalk(lines[step].t, lines[step].pose); return; }
    if (!levelStep.hidden) { startGame(); return; }
    if (nickStep.hidden) { step = lines.length; showNick(); return; }
    nickDone();
  });
  backBtn.addEventListener("click", closeGate);
  nickInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); nickDone(); } });
  nickInput.addEventListener("input", function () {
    var v = nickInput.value.trim();
    if (!v) { nickMsg.textContent = ""; return; }
    var c = Nick.check(v);
    nickMsg.textContent = c.ok ? "좋은 별명이에요!" : c.reason;
    nickMsg.classList.toggle("bad", !c.ok);
  });
  document.getElementById("nick-auto").addEventListener("click", function () {
    nickInput.value = Nick.make();
    nickMsg.textContent = "자동 별명을 지었어요. 마음에 안 들면 한 번 더 눌러요.";
    nickMsg.classList.remove("bad");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !gate.hidden) closeGate(); });

  /* 확인용 주소 */
  var gm = /#(gate|nick|level)=([a-z_]+)/.exec(location.hash);
  if (gm) openGate(gm[2], gm[1] !== "gate");
  if (gm && gm[1] === "level") nickDone();
  var hm = /#hot=([a-z_]+)/.exec(location.hash);
  if (hm) hot(hm[1], true);


  window.HomeMap = { open: openGate, close: closeGate, hot: hot, toast: toast, preview: preview };

  var src = document.getElementById("map-source");
  if (src && window.MAP_SOURCE) src.textContent = window.MAP_SOURCE;
})();
