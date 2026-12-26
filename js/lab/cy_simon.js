/* 청양 2판 — 천장호 소리 기억 (12-23, Claude Code)
   사이먼(소리·빛 따라 하기) 방식: 천장호의 네 소리(물소리·새소리·다리 삐걱·바람)가 차례로 울리면 같은 차례로 누름. 단계마다 하나씩 늘어남.
   초급 3단계(3→5개, 단계마다 다시 듣기 1번) · 중급 4단계(3→6개, 조금 빠름, 다시 듣기 모두 1번) · 고급 5단계(4→8개, 빠름, 다시 듣기 없음)
   12-26 선생님 의견: 4·5단계(stage 3부터)는 들려줄 때 단추가 반짝이지 않고 소리만(소리를 꺼 두었으면 전처럼 반짝임). 아이가 누를 때는 반짝임
   틀리면 하트 −1 하고 같은 차례를 다시 들려줌. 하트 3개. 소리는 js/sound.js 의 water·bird·creak·wind */
(function () {
  "use strict";
  var V = window.V13;
  var PADS = [
    { id: "v13_cy_snd_water", name: "물소리", snd: "water", col: "#3E8FC8", hi: "#BFE6FF" },
    { id: "v13_cy_snd_bird", name: "새소리", snd: "bird", col: "#4E9E5A", hi: "#D2F7CB" },
    { id: "v13_cy_snd_bridge", name: "다리 삐걱", snd: "creak", col: "#A8723F", hi: "#FFE2B8" },
    { id: "v13_cy_snd_wind", name: "바람", snd: "wind", col: "#7F8CB0", hi: "#EEF1FF" }
  ];
  var card = {
    title: "천장호 소리 기억", extraGame: true, soft: "cheongyang", icon: "v13_cy_snd_water",
    rule: "들려준 소리를 같은 차례로 눌러요!",
    how: "천장호에서 들리는 네 소리(물소리·새소리·다리 삐걱·바람)가 차례로 울리고 단추가 반짝여요. 잘 듣고, 같은 차례로 단추를 눌러요. 단계마다 소리가 하나씩 늘어나요. 틀리면 하트가 하나 줄고 다시 들려줘요. 4단계부터는 단추가 반짝이지 않고 소리만 들려요.",
    fact: "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요.",
    steps: [["tap", "소리를 잘 듣기"], ["tap", "같은 차례로 누르기"], ["tap", "다시 듣기 단추"]],
    items: PADS.map(function (p) { return [p.id, p.name]; })
  };
  var IMGS = PADS.map(function (p) { return p.id; }).concat(["v13_cy_bg_lake", "v9_heart"]).join(" ");
  var LV = [
    { start: 3, stages: 3, gap: 0.82, replay: 1, per: true },
    { start: 3, stages: 4, gap: 0.64, replay: 1, per: false },
    { start: 4, stages: 5, gap: 0.5, replay: 0, per: false }
  ];

  LabKit.playfield("cy_simon", card, IMGS, function (lv, rng) {
    var L = window.LabKit, P = LV[lv], g = { t: 0 }, h = 660, z = 1,
      seq = [], stage = 0, pos = 0, hearts = 3, replays = P.replay, mode = "intro", mt = 1.5, showI = 0, lit = -1, litT = 0,
      hint = -1, hintT = 0, msg = "", msgT = 0, endT = 0, think = 0.6, cleared = 0, wrongs = 0, pads = [], rbtn = {};
    function add() { seq.push(Math.floor(rng() * 4)); }
    for (var i = 0; i < P.start; i++) add();
    function say(t) { msg = t; msgT = 1.8; }
    function quiet() { return stage >= 3 && !!(window.Snd && Snd.on && Snd.on()); }   // 소리가 켜져 있을 때만 소리만 들려줌
    function play(i, q) { if (!q) { lit = i; litT = Math.min(0.5, P.gap * 0.7); } L.sfx(PADS[i].snd); }
    function show(delay) { mode = "show"; mt = delay; showI = 0; pos = 0; }
    function layout() {
      var P2 = h > 950; z = P2 ? 1.45 : 1;
      var top = P2 ? 310 : 178, bot = h - (P2 ? 250 : 152), gw = P2 ? 400 : 330, gh = Math.min(P2 ? 380 : 220, (bot - top - 24) / 2);
      pads = PADS.map(function (p, k) { var r = Math.floor(k / 2), c = k % 2;
        return { x: 450 + (c ? 12 : -12 - gw), y: top + r * (gh + 24), w: gw, h: gh }; });
      rbtn = { x: 450 - 160 * z, y: h - (P2 ? 190 : 100), w: 320 * z, h: 64 * z };
    }
    function points() {
      return Math.max(0, Math.min(1000, Math.round(650 * cleared / P.stages + (cleared === P.stages ? 200 : 0) + hearts * 50 - wrongs * 10)));
    }
    function finish(win) {
      mode = "end"; endT = 0.01; g.win = win; L.sfx(win ? "win" : "lose");
      say(win ? "모든 소리를 기억했어요!" : "하트를 모두 썼어요");
    }
    g.step = function (dt, k) {
      g.t += dt; if (msgT > 0) msgT -= dt; if (litT > 0) { litT -= dt; if (litT <= 0) lit = -1; } if (hintT > 0) hintT -= dt;
      if (mode === "end") { endT += dt; if (endT > 1.6) { g.done = true; g.points = points(); g.result = (g.win ? "소리 " + seq.length + "개를 차례대로 기억했어요! " : cleared + "단계까지 기억했어요. ") + card.fact; } return; }
      if (mode === "intro") { mt -= dt; if (mt <= 0) show(0.2); return; }
      if (mode === "show") {
        mt -= dt;
        if (mt <= 0) {
          if (showI < seq.length) { play(seq[showI], quiet()); showI++; mt = P.gap; }
          else { mode = "input"; pos = 0; say("이제 같은 차례로 눌러요!"); }
        }
        return;
      }
      if (mode === "clear") { mt -= dt; if (mt <= 0) { add(); show(0.5); if (stage === 3 && quiet()) { say("이제 소리만 듣고 맞혀요!"); mt = 1.8; } } return; }
      if (mode !== "input" || !k.click) return;
      layout();
      var p = k.click;
      if (V.inside(p, rbtn) && replays > 0) { replays--; L.sfx("tap"); say("한 번 더 들려줄게요"); show(0.4); return; }
      var hit = -1; pads.forEach(function (b, j) { if (V.inside(p, b)) hit = j; });
      if (hit < 0) return;
      play(hit); litT = 0.25;
      if (hit === seq[pos]) {
        pos++;
        if (pos === seq.length) {
          cleared++; stage++;
          if (stage >= P.stages) { finish(true); return; }
          if (P.per) replays = P.replay;
          L.sfx("level"); say("잘했어요! 소리가 하나 늘어나요"); mode = "clear"; mt = 1.2;
        }
      } else {
        wrongs++; hearts--; L.sfx("miss"); hint = seq[pos]; hintT = 0.9;
        if (hearts <= 0) { finish(false); return; }
        say("앗, 차례가 달라요. 다시 들어 봐요"); show(1.3);
      }
    };
    g.bot = function (noise) {
      if (mode !== "input") return {};
      if ((think -= 1 / 60) > 0) return {};
      think = noise ? 0.35 + rng() * 0.5 : 0.3; layout();
      var want = seq[pos];
      if (noise && rng() < 0.04) want = (want + 1 + Math.floor(rng() * 3)) % 4;
      var b = pads[want]; return { click: { x: b.x + b.w / 2, y: b.y + b.h / 2 } };
    };
    g.draw = function (v) {
      h = v.h; layout();
      V.back(v, "v13_cy_bg_lake", "#2D5568", "천장호 출렁다리 배경");
      var c = v.c;
      pads.forEach(function (b, j) {
        var on = lit === j, pd = PADS[j], glow = (hintT > 0 && hint === j && Math.floor(hintT * 8) % 2);
        if (on || glow) V.panel(v, b.x - 10, b.y - 10, b.w + 20, b.h + 20, on ? "rgba(255,240,170,.75)" : "rgba(255,120,90,.6)", null, 0, 26);
        V.panel(v, b.x, b.y + 6, b.w, b.h, "rgba(20,12,6,.45)", null, 0, 22);
        V.panel(v, b.x, b.y + (on ? 4 : 0), b.w, b.h, on ? pd.hi : pd.col, "#2A1A0C", 4, 22);
        var s = Math.min(b.h * 0.5, b.w * 0.4), cy = b.y + (on ? 4 : 0) + b.h * 0.38;
        V.pic(v, pd.id, b.x + b.w / 2, cy, s, s, pd.name + " 그림");
        V.text(v, pd.name, b.x + b.w / 2, b.y + (on ? 4 : 0) + b.h - 24 * z, 26 * z, on ? "#3A2410" : "#FFFDF4");
      });
      // 차례 점
      var n = seq.length, dw = Math.min(46 * z, 700 / n), dy = pads.length ? pads[0].y - 32 * z : 140;
      for (var i = 0; i < n; i++) {
        var done = (mode === "input" && i < pos) || (mode === "show" && i < showI) || mode === "clear" || (mode === "end" && g.win);
        c.save(); c.beginPath(); c.arc(450 + (i - (n - 1) / 2) * dw, dy, dw * 0.32, 0, 7);
        c.fillStyle = done ? (mode === "show" ? "#FFE27A" : "#7CE08A") : "rgba(255,255,255,.35)"; c.fill();
        c.lineWidth = 2; c.strokeStyle = "rgba(30,18,8,.7)"; c.stroke(); c.restore();
      }
      var head = mode === "show" || mode === "intro" ? "잘 들어요…" : mode === "input" ? "같은 차례로 눌러요  " + pos + " / " + n : "";
      v.hud(Math.min(stage + 1, P.stages) + "단계 / " + P.stages + "    ·    소리 " + n + "개", 0);
      for (var hh = 0; hh < 3; hh++) V.text(v, hh < hearts ? "♥" : "♡", 820 - hh * 34 * z, 32 * z, 30 * z, hh < hearts ? "#FF6B6B" : "#C9B8A8");
      if (head) V.text(v, head, 450, dy - 38 * z, 28 * z, "#FFF3C4");
      if (msgT > 0 && msg) V.text(v, msg, 450, rbtn.y - 30 * z, 26 * z, "#FFE9A8");
      if (P.replay) V.button(v, rbtn, "다시 듣기 (" + replays + ")", { off: mode !== "input" || replays <= 0, size: 26 * z });
      else V.text(v, "고급은 다시 듣기가 없어요", 450, rbtn.y + rbtn.h / 2, 22 * z, "#E8DCC8", 700);
      if (mode === "intro") V.banner(v, "천장호 소리 기억", "잘 듣고 같은 차례로 눌러요", 1);
    };
    return g;
  });
})();
