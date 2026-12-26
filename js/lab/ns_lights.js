/* 논산계룡 3판 — 논산딸기 하우스 햇빛 열기 (12-23, Claude Code)
   라이츠 아웃(불 끄기) 퍼즐: 칸을 누르면 그 칸과 위·아래·왼쪽·오른쪽 칸의 덮개가 함께 열리고 닫힘. 모든 덮개를 열어 딸기가 햇빛을 받게 함.
   초급 3×3(힌트 3번) · 중급 4×4(힌트 1번) · 고급 5×5(힌트 없음, 단계마다 60초). 한 판 = 3단계, 단계마다 섞인 칸이 늘어남.
   퍼즐은 다 열린 판에서 몇 칸을 눌러 섞어 만들어 늘 풀 수 있음 */
(function () {
  "use strict";
  var V = window.V13;
  var card = {
    title: "논산딸기 하우스 햇빛 열기", extraGame: true, soft: "nonsan_gyeryong", icon: "v13_ns_house_open",
    rule: "덮개를 모두 열어 딸기가 햇빛을 받게 해요!",
    how: "하우스 칸을 누르면 그 칸과 위·아래·왼쪽·오른쪽 칸의 덮개가 함께 열리거나 닫혀요. 모든 칸의 덮개를 열면 단계 성공! 적게 누를수록 점수가 높아요. 막히면 힌트 단추를 눌러 봐요.",
    fact: "논산은 전국에서 딸기를 가장 많이 기르는 곳이에요. 논산딸기는 당도가 높고 단단해요.",
    steps: [["tap", "칸 누르기"], ["tap", "이웃 칸도 같이 바뀌어요"], ["tap", "모든 덮개 열기"]],
    items: [["v13_ns_house_open", "열린 칸(딸기)"], ["v13_ns_house_closed", "닫힌 칸"], ["v13_ns_strawberry", "논산딸기"]]
  };
  var IMGS = ["v13_ns_house_open", "v13_ns_house_closed", "v13_ns_strawberry", "v13_ns_bg_farm"].join(" ");
  var LV = [
    { n: 3, mix: [2, 3, 4], hints: 3, time: 0 },
    { n: 4, mix: [3, 5, 6], hints: 1, time: 0 },
    { n: 5, mix: [5, 7, 9], hints: 0, time: 60 }
  ];

  LabKit.playfield("ns_lights", card, IMGS, function (lv, rng) {
    var L = window.LabKit, P = LV[lv], n = P.n, g = { t: 0 }, h = 660, z = 1, stage = -1, on = [], need = [], anim = [], taps = 0, over = 0, cleared = 0,
      hints = 0, hintI = -1, hintT = 0, banner = 0, clearT = 0, msg = "", msgT = 0, endT = 0, stT = 0, think = 0.5, Gx = 0, Gy = 0, cs = 120, hb = {};
    function press(i, real) {
      var r = Math.floor(i / n), c = i % n;
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1]; if (rr < 0 || rr >= n || cc < 0 || cc >= n) return;
        var j = rr * n + cc; on[j] = !on[j]; if (real) anim[j] = 1;
      });
      need[i] = !need[i];
    }
    function makeStage() {
      on = []; need = []; anim = [];
      for (var i = 0; i < n * n; i++) { on.push(true); need.push(false); anim.push(0); }
      var cells = V.shuffle(Array.apply(null, { length: n * n }).map(function (x, i) { return i; }), rng).slice(0, P.mix[stage]);
      cells.forEach(function (i) { press(i, false); });
      if (on.every(Boolean)) makeStage();
    }
    function next() {
      stage++; if (stage >= 3) { finish(true); return; }
      makeStage(); hints = P.hints; hintI = -1; stT = 0; banner = 1.4; msgT = 0; L.sfx("level");
    }
    function optimal() { return need.filter(Boolean).length; }
    function say(t) { msg = t; msgT = 1.6; }
    function finish(win) { endT = 0.01; g.win = win; L.sfx(win ? "win" : "lose"); }
    function points() { return Math.max(0, Math.min(1000, Math.round(650 * cleared / 3 + (g.win ? 350 : 0) - over * 8))); }
    function layout() {
      var P2 = h > 950; z = P2 ? 1.45 : 1;
      // 12-25 [25]: 칸을 조금 크게(힌트 단추가 없는 단계는 더 크게), 위 안내 글과 판 테두리 사이를 띄움
      Gy = P2 ? 240 : 134;
      var size = P2 ? Math.min(820, h - Gy - (P.hints ? 200 : 90)) : Math.min(560, h - Gy - (P.hints ? 92 : 34));
      cs = size / n; Gx = 450 - size / 2;
      hb = { x: 450 - 150 * z, y: Gy + size + (P2 ? 70 : 20), w: 300 * z, h: 58 * z };
    }
    g.step = function (dt, k) {
      g.t += dt; stT += dt; if (banner > 0) banner -= dt; if (msgT > 0) msgT -= dt; if (hintT > 0) hintT -= dt;
      anim.forEach(function (a, i) { if (a > 0) anim[i] = Math.max(0, a - dt * 4); });
      if (endT) { endT += dt; if (endT > 1.6) { g.done = true; g.points = points(); g.result = (g.win ? "딸기 하우스 덮개를 모두 열었어요! " : cleared + "단계까지 열었어요. ") + card.fact; } return; }
      if (clearT > 0) { clearT -= dt; if (clearT <= 0) next(); return; }
      if (P.time && stT >= P.time + 1.4) { say("시간이 다 됐어요!"); finish(false); return; }
      if (banner > 0.6 || !k.click) return;
      layout();
      var p = k.click;
      if (P.hints && V.inside(p, hb)) {
        if (hints <= 0) { L.sfx("tick"); say("힌트를 다 썼어요"); return; }
        var list = need.map(function (b, i) { return b ? i : -1; }).filter(function (i) { return i >= 0; });
        hintI = list[Math.floor(rng() * list.length)]; hintT = 2.2; hints--; L.sfx("tap"); say("반짝이는 칸을 눌러 봐요");
        return;
      }
      var c = Math.floor((p.x - Gx) / cs), r = Math.floor((p.y - Gy) / cs);
      if (r < 0 || r >= n || c < 0 || c >= n) return;
      var i = r * n + c, wasNeeded = need[i];
      press(i, true); taps++; if (!wasNeeded) over++;
      if (i === hintI) hintT = 0;
      L.sfx(on[i] ? "pop" : "tick");
      if (on.every(Boolean)) { cleared++; clearT = 1.3; L.sfx("coin"); say(stage < 2 ? "덮개를 모두 열었어요! 다음 하우스로" : "딸기가 햇빛을 듬뿍 받아요!"); }
    };
    g.bot = function (noise) {
      if (endT || clearT > 0 || banner > 0.6 || (think -= 1 / 60) > 0) return {};
      think = noise ? 0.5 + rng() * 0.7 : 0.3; layout();
      var i = need.indexOf(true);
      if (noise && rng() < 0.08) i = Math.floor(rng() * n * n);
      if (i < 0) return {};
      return { click: { x: Gx + (i % n + 0.5) * cs, y: Gy + (Math.floor(i / n) + 0.5) * cs } };
    };
    g.draw = function (v) {
      h = v.h; layout();
      V.back(v, "v13_ns_bg_farm", "#3D5A2E", "딸기 비닐하우스 배경");
      var size = cs * n, open = on.filter(Boolean).length;
      V.panel(v, Gx - 12, Gy - 12, size + 24, size + 24, "rgba(40,30,14,.72)", "#2A1A0C", 3, 16);
      on.forEach(function (o, i) {
        var r = Math.floor(i / n), c = i % n, x = Gx + c * cs + 3, y = Gy + r * cs + 3, w = cs - 6, a = anim[i], sq = 1 - 0.12 * Math.sin(a * Math.PI);
        var glow = hintT > 0 && hintI === i && Math.floor(hintT * 6) % 2 === 0;
        if (glow) V.panel(v, x - 6, y - 6, w + 12, w + 12, "rgba(255,236,120,.9)", null, 0, 16);
        var cx = x + w / 2, cy = y + w / 2, ww = w * sq;
        var id = o ? "v13_ns_house_open" : "v13_ns_house_closed";
        // 12-25 [25]: 열린 칸 = 밝은 노란 바탕 + 흰 테두리 + 빛, 닫힌 칸 = 어둡게
        if (V.has(id)) {
          if (o) { v.c.save(); v.c.shadowColor = "rgba(255,230,90,.95)"; v.c.shadowBlur = 18 * z; V.panel(v, cx - ww / 2, cy - ww / 2, ww, ww, "#FFE86A", "#FFFFFF", 5 * z, 12); v.c.restore(); }
          v.pic(id, cx, cy, ww * (o ? 0.9 : 1), ww * (o ? 0.9 : 1));
          if (!o) V.panel(v, cx - ww / 2, cy - ww / 2, ww, ww, "rgba(10,20,30,.5)", "#1C2A1A", 3, 12);
        }
        else {
          V.panel(v, cx - ww / 2, cy - ww / 2, ww, ww, o ? "#F6E3B4" : "#5F7F55", o ? "#C9852E" : "#2F4A2A", 3, 14);
          if (o) V.pic(v, "v13_ns_strawberry", cx, cy - ww * 0.06, ww * 0.58, ww * 0.52, "딸기");
          V.label(v, o ? "열림" : "닫힘", cx, cy + ww * 0.36, Math.min(24 * z, ww * 0.16), o ? "#8A4A12" : "#E8F2DC");
        }
      });
      v.hud(Math.min(stage + 1, 3) + "단계 / 3    ·    열린 칸 " + open + " / " + n * n + (P.time ? "    ·    " + Math.max(0, Math.ceil(P.time + 1.4 - stT)) + "초" : ""), 0);
      if (P.hints) V.button(v, hb, "힌트 (" + hints + ")", { off: hints <= 0, size: 26 * z });
      var tip = msgT > 0 && msg ? msg : "누르면 이웃 칸도 같이 바뀌어요  ·  누른 수 " + taps;
      V.text(v, tip, 450, Gy - 40 * z, 24 * z, msgT > 0 ? "#FFF3B0" : "#F3E6CC");
      if (banner > 0 && stage < 3) V.banner(v, (stage + 1) + "번째 하우스", "모든 덮개를 열어요", banner);
    };
    next();
    return g;
  });
  const start = MissionTemplates.lab_ns_lights;
  MissionTemplates.lab_ns_lights = function (api, cfg) {
    start(api, cfg);
    const canvas = api.area.querySelector(".kit-canvas");
    function ignoreSecondary(event) {
      if (event.pointerType === "touch" && !event.isPrimary) event.stopImmediatePropagation();
    }
    function reset() { canvas.onpointercancel(); }
    function pauseKey(event) {
      if (["Escape", "p", "P", "ㅔ"].includes(event.key)) reset();
    }
    function pauseButton(event) {
      if (event.target.closest(".pause-btn, .pause-go")) reset();
    }
    const listeners = [
      [canvas, "pointerdown", ignoreSecondary],
      [canvas, "pointermove", ignoreSecondary],
      [canvas, "pointercancel", ignoreSecondary],
      [document, "keydown", pauseKey],
      [document, "click", pauseButton],
      [window, "blur", reset],
      [document, "visibilitychange", reset]
    ];
    listeners.forEach(([node, type, handler]) => node.addEventListener(type, handler, true));
    api.cleanup(() => listeners.forEach(([node, type, handler]) => node.removeEventListener(type, handler, true)));
  };
})();
