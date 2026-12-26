/* 청양 3판 — 청양 장터 무게 저울 (12-23, Claude Code)
   왼쪽 접시의 특산물 무게만큼 오른쪽 접시에 추를 올려 저울을 수평으로 맞춤. 추 쟁반은 모든 저울이 같이 씀(나눠 담기 머리 쓰기).
   초급: 저울 1개, 추 1·5·10, 시간 제한 없음, 남는 추가 있음 · 중급: 저울 2개, 추 2·3·4·5·7·8·10, 90초, 필요 없는 추 2~3개 섞임 · 고급: 저울 3개, 같은 추, 60초, 필요 없는 추 3개(12-26 선생님 의견)
   한 판 = 3단계. 저울을 눌러 고르고, 쟁반의 추를 누르면 고른 저울에 올라감. 접시 위 추를 누르면 쟁반으로 돌아옴 */
(function () {
  "use strict";
  var V = window.V13;
  var GOODS = [{ id: "v13_cy_pepper", name: "청양고추" }, { id: "v13_cy_gugija", name: "구기자" }, { id: "v13_cy_chestnut_nut", name: "밤" }];
  var card = {
    title: "청양 장터 무게 저울", extraGame: true, soft: "cheongyang", icon: "v13_cy_scale",
    rule: "특산물 무게만큼 추를 올려 저울을 수평으로!",
    how: "저울을 눌러 고르고, 아래 쟁반의 추를 눌러 오른쪽 접시에 올려요. 추의 합이 왼쪽 특산물의 무게와 같으면 수평이 돼요. 접시 위 추를 누르면 쟁반으로 돌아와요. 중급·고급은 저울이 여러 개라서 추를 잘 나눠야 하고, 필요 없는 추도 섞여 있어요.",
    fact: "청양고추는 칠갑산 주변 산간계곡과 일교차가 큰 기후에서 잘 자라요.",
    steps: [["tap", "저울 고르기"], ["tap", "추 올리기·내리기"], ["tap", "모두 수평이면 다음 단계"]],
    items: [["v13_cy_scale", "나무 저울"], ["v13_cy_pepper", "청양고추"], ["v13_cy_gugija", "구기자"]]
  };
  var IMGS = GOODS.map(function (o) { return o.id; }).concat(["v13_cy_scale", "v13_cy_bg_market"]).join(" ");
  var LV = [
    { scales: 1, set: [1, 5, 10], time: 0 },
    { scales: 2, set: [2, 3, 4, 5, 7, 8, 10], time: 90, pool: [4, 5, 6], extra: [2, 3] },
    { scales: 3, set: [2, 3, 4, 5, 7, 8, 10], time: 60, pool: [6, 7, 7], extra: [3, 3] }
  ];

  LabKit.playfield("cy_scale", card, IMGS, function (lv, rng) {
    var L = window.LabKit, P = LV[lv], g = { t: 0 }, h = 660, z = 1, stage = -1, scales = [], tray = [], selS = 0, moves = 0, cleared = 0,
      banner = 0, clearT = 0, msg = "", msgT = 0, endT = 0, think = 0.5, uid = 0, plan = [];
    function pick(a) { return a[Math.floor(rng() * a.length)]; }
    function chip(w) { return { w: w, id: uid++, on: -1 }; }
    function makeStage() {
      var goods = V.shuffle(GOODS.slice(), rng), ws = [], targets = [];
      plan = [];
      if (P.scales === 1) {
        var t = 6 + Math.floor(rng() * 12), r = t, use = [];      // 6~17, 10·5·1 로 만들 수 있음(1은 4개까지)
        [10, 5, 1].forEach(function (w) { while (r >= w && !(w === 10 && r - 10 < 0)) { use.push(w); r -= w; } });
        ws = use.slice(); targets = [t];
        [1, 5, 10, 1].forEach(function (w) { ws.push(w); });       // 남는 추
        use.forEach(function (w) { plan.push({ w: w, s: 0 }); });
      } else {
        var n = P.pool[stage], tries = 0;
        do {
          ws = []; targets = []; plan = [];
          for (var i = 0; i < n; i++) ws.push(pick(P.set));
          var who = ws.map(function (w, i) { return i < 2 * P.scales ? i % P.scales : Math.floor(rng() * P.scales); });
          for (var s = 0; s < P.scales; s++) targets.push(0);
          ws.forEach(function (w, i) { targets[who[i]] += w; plan.push({ w: w, s: who[i] }); });
          tries++;
        } while (tries < 40 && targets.some(function (t, i) { return targets.indexOf(t) !== i; }));
        // 12-26: 필요 없는 추를 쟁반에만 더 섞음(plan·정답 무게는 그대로)
        var ex = P.extra[0] + Math.floor(rng() * (P.extra[1] - P.extra[0] + 1));
        for (var e = 0; e < ex; e++) ws.push(pick(P.set));
      }
      scales = targets.map(function (t, i) { return { goal: t, g: goods[i % goods.length], tilt: -0.3 }; });
      tray = V.shuffle(ws.map(chip), rng);
      tray.sort(function (a, b) { return a.w - b.w; });
      selS = 0;
    }
    function next() {
      stage++; if (stage >= 3) { finish(true); return; }
      makeStage(); banner = 1.4; msgT = 0; L.sfx("level");
    }
    function sum(i) { return tray.reduce(function (a, c) { return a + (c.on === i ? c.w : 0); }, 0); }
    function balanced(i) { return sum(i) === scales[i].goal; }
    function say(t) { msg = t; msgT = 1.6; }
    function finish(win) { endT = 0.01; g.win = win; L.sfx(win ? "win" : "lose"); }
    function points() {
      var tb = P.time ? Math.max(0, 1 - g.t / P.time) : 1;
      return Math.max(0, Math.min(1000, Math.round(650 * cleared / 3 + (g.win ? 150 + 200 * tb : 0) - Math.max(0, moves - 30) * 4)));
    }
    var B = {};   // 배치(그리기와 누르기 같이 씀)
    function layout() {
      var P2 = h > 950; z = P2 ? 1.45 : 1;
      var n = scales.length, top = P2 ? 130 : 92, bot = h * (P2 ? 0.64 : 0.64), cols = P2 ? Math.min(n, 2) : n, rows = Math.ceil(n / cols),
        sw = 860 / cols, bh = Math.min((bot - top - (rows - 1) * 14) / rows, Math.min(sw - 16, P2 ? 600 : 440) * 1.15);
      B.sc = scales.map(function (s, i) {
        var r = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - r * cols), cx = 450 + (col - (inRow - 1) / 2) * sw,
          w = Math.min(sw - 16, P2 ? 600 : 440), y = top + r * (bh + 14), pan = Math.max(40, Math.min(w * 0.4, 170 * z, (bh * 0.76 - w * 0.17 - 76 * z) / 0.88));
        return { cx: cx, box: { x: cx - w / 2, y: y, w: w, h: bh }, w: w, pan: pan, beamY: y + bh * 0.24 };
      });
      // 12-26: 휴대폰(세로로 긴 판)에서 추가 7개 넘으면 두 줄로 → 추가 작아지지 않게
      var free = tray.filter(function (c) { return c.on < 0; }), two = P2 && free.length > 6, per = two ? Math.ceil(free.length / 2) : free.length,
        cs = Math.min(110 * z, 820 / Math.max(two ? 4 : 6, per)), ty = bot + (h - bot) * 0.56;
      free.forEach(function (c, i) { var r = two ? Math.floor(i / per) : 0, k = i - r * per, inRow = two ? (r ? free.length - per : per) : free.length, y = ty + (two ? (r - 0.5) * cs : 0);
        c.b = { x: 450 + (k - (inRow - 1) / 2) * cs - cs * 0.43, y: y - cs * 0.43, w: cs * 0.86, h: cs * 0.86 }; });
      B.trayY = Math.min(bot, top + rows * (bh + 14) + 6);
      scales.forEach(function (s, i) {
        var on = tray.filter(function (c) { return c.on === i; }), L2 = B.sc[i], px = L2.cx + L2.w * 0.27, a = s.tilt,
          py = L2.beamY + Math.sin(a) * L2.w * 0.27 + L2.w * 0.09 + L2.pan * 0.46, cw = Math.min(54 * z, (L2.pan - 8) / Math.min(3, Math.max(1, on.length)));
        on.forEach(function (c, k) { var col = k % 3, row = Math.floor(k / 3), inRow = Math.min(3, on.length - row * 3);
          c.b = { x: px + (col - (inRow - 1) / 2) * cw - cw * 0.45, y: py + L2.pan * 0.22 - row * cw * 0.92 - cw * 0.45, w: cw * 0.9, h: cw * 0.9 }; });
      });
    }
    g.step = function (dt, k) {
      g.t += dt; if (banner > 0) banner -= dt; if (msgT > 0) msgT -= dt;
      scales.forEach(function (s, i) { var d = sum(i) - s.goal, want = Math.max(-0.3, Math.min(0.3, d / Math.max(4, s.goal) * 0.9)); s.tilt += (want - s.tilt) * Math.min(1, dt * 6); });
      if (endT) { endT += dt; if (endT > 1.6) { g.done = true; g.points = points(); g.result = (g.win ? "저울을 모두 수평으로 맞췄어요! " : cleared + "단계까지 맞췄어요. ") + card.fact; } return; }
      if (clearT > 0) { clearT -= dt; if (clearT <= 0) next(); return; }
      if (P.time && g.t >= P.time) { say("시간이 다 됐어요!"); finish(false); return; }
      if (banner > 0.6 || !k.click) return;
      layout();
      var p = k.click, hit = tray.filter(function (c) { return c.b && V.inside(p, c.b, 4); })[0];
      if (hit) {
        moves++;
        if (hit.on >= 0) { hit.on = -1; L.sfx("tick"); }
        else { hit.on = selS; L.sfx("tap"); if (balanced(selS)) { L.sfx("coin"); say("수평이 됐어요!"); var nx = scales.map(function (s, i) { return i; }).filter(function (i) { return !balanced(i); })[0]; if (nx !== undefined) selS = nx; } }
        if (scales.every(function (s, i) { return balanced(i); })) { cleared++; clearT = 1.1; L.sfx("level"); say(stage < 2 ? "모두 수평! 다음 단계로 가요" : "모두 수평!"); }
        return;
      }
      B.sc.forEach(function (b, i) { if (V.inside(p, b.box)) { selS = i; L.sfx("tick"); } });
    };
    g.bot = function (noise) {
      if (endT || clearT > 0 || banner > 0.6 || (think -= 1 / 60) > 0) return {};
      think = noise ? 0.45 + rng() * 0.6 : 0.3; layout();
      function at(c) { return { click: { x: c.b.x + c.b.w / 2, y: c.b.y + c.b.h / 2 } }; }
      // 계획과 다른 곳에 있는 추를 내림
      var used = {}, wrong = null;
      plan.forEach(function (q) { var c = tray.filter(function (c) { return !used[c.id] && c.w === q.w && c.on === q.s; })[0]; if (c) { used[c.id] = 1; q.c = c; } else q.c = null; });
      tray.forEach(function (c) { if (c.on >= 0 && !used[c.id]) wrong = c; });
      if (wrong) return at(wrong);
      var need = plan.filter(function (q) { return !q.c; })[0];
      if (!need) return {};
      if (selS !== need.s) { var b = B.sc[need.s].box; return { click: { x: b.x + b.w / 2, y: b.y + 30 } }; }
      var free = tray.filter(function (c) { return c.on < 0; }), c = free.filter(function (c) { return c.w === need.w; })[0];
      if (noise && rng() < 0.1 && free.length) c = free[Math.floor(rng() * free.length)];
      return c ? at(c) : {};
    };
    g.draw = function (v) {
      h = v.h; layout();
      V.back(v, "v13_cy_bg_market", "#5C3E22", "청양 장터 천막 배경");
      var c = v.c;
      scales.forEach(function (s, i) {
        var b = B.sc[i], ok = balanced(i), sel = i === selS && !ok, S = sum(i), a = s.tilt;
        V.panel(v, b.box.x, b.box.y, b.box.w, b.box.h, sel ? "rgba(255,236,170,.92)" : ok ? "rgba(210,246,200,.92)" : "rgba(246,232,204,.88)", sel ? "#E09A1E" : ok ? "#3E9A4E" : "#8A5A2A", sel ? 5 : 3, 18);
        // 저울 그림(기울기만큼 돎)
        c.save(); c.translate(b.cx, b.beamY); c.rotate(a);
        V.pic(v, "v13_cy_scale", 0, 0, b.w * 0.86, b.w * 0.2, "나무 저울");
        c.restore();
        var lx = b.cx - b.w * 0.27, rx = b.cx + b.w * 0.27, ly = b.beamY - Math.sin(a) * b.w * 0.27 + b.w * 0.09 + b.pan * 0.46, ry = b.beamY + Math.sin(a) * b.w * 0.27 + b.w * 0.09 + b.pan * 0.46;
        V.panel(v, lx - b.pan / 2, ly - b.pan * 0.42, b.pan, b.pan * 0.84, "rgba(255,250,236,.9)", "#7A5230", 2, 12);
        V.pic(v, s.g.id, lx, ly - b.pan * 0.06, b.pan * 0.62, b.pan * 0.5, s.g.name);
        V.text(v, s.goal + "", lx, ly + b.pan * 0.3, 30 * z, "#FFE27A");
        V.panel(v, rx - b.pan / 2, ry - b.pan * 0.42, b.pan, b.pan * 0.84, "rgba(255,250,236,.6)", "#7A5230", 2, 12);
        V.text(v, s.g.name + " " + s.goal, b.cx, b.box.y + b.box.h - 56 * z, 22 * z, "#4A2C12", 800, null, b.box.w * 0.94);
        V.text(v, ok ? "수평!" : S < s.goal ? "추 " + S + " · " + (s.goal - S) + " 더" : "추 " + S + " · 너무 무거워요", b.cx, b.box.y + b.box.h - 22 * z, 24 * z, ok ? "#9CF3A6" : S > s.goal ? "#FF9C8A" : "#FFF3C4", null, null, b.box.w * 0.94);
      });
      // 쟁반
      v.box(0, B.trayY, 900, h - B.trayY, "rgba(52,30,12,.84)");
      V.text(v, scales.length > 1 ? "저울을 고르고 추를 눌러요 · 필요 없는 추도 섞여 있어요" : "추를 눌러 저울에 올려요 · 남는 추도 있어요", 450, B.trayY + 24 * z, 21 * z, "#FFE9B0", 700);
      tray.forEach(function (ch) {
        if (!ch.b) return; var bb = ch.b;
        V.panel(v, bb.x, bb.y + 3, bb.w, bb.h, "rgba(20,10,4,.5)", null, 0, bb.w * 0.3);
        V.panel(v, bb.x, bb.y, bb.w, bb.h, ch.w >= 10 ? "#C98A2E" : ch.w >= 5 ? "#D9A441" : ch.w >= 3 ? "#E3B95C" : "#EBC978", "#5A3412", 3, bb.w * 0.3);
        V.text(v, ch.w + "", bb.x + bb.w / 2, bb.y + bb.h / 2, bb.h * 0.48, "#FFFDF4");
      });
      v.hud(Math.min(stage + 1, 3) + "단계 / 3    ·    저울 " + scales.length + "개" + (P.time ? "    ·    " + Math.max(0, Math.ceil(P.time - g.t)) + "초" : ""), 0);
      if (msgT > 0 && msg) V.text(v, msg, 450, B.trayY + 62 * z, 26 * z, "#FFF3B0");
      if (banner > 0) V.banner(v, (stage + 1) + "단계", "특산물 무게만큼 추를 올려요", banner);
    };
    next();
    return g;
  });
})();
