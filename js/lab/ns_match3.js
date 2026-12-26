/* 논산계룡 2판 — 논산 5품 맞추기 (12-23, Claude Code)
   세 개 맞추기(애니팡 방식): 이웃한 두 칸을 차례로 눌러 자리를 바꾸고, 같은 특산물 3개 이상이 한 줄이 되면 사라짐. 4개 이상이면 그 줄 전체가 사라짐.
   단계마다 주문서(예: 딸기 8개)를 채우면 다음 단계. 한 판 = 3단계.
   초급: 4가지, 횟수 제한 없음 · 중급: 5가지, 단계마다 20번 · 고급: 5가지, 단계마다 18번, 주문이 많음
   특산물 = 논산 5품(논산딸기·강경젓갈·상월고구마·양촌곶감·연산대추, 헬피 7차 소재 7) */
(function () {
  "use strict";
  var V = window.V13;
  var KINDS = [
    { id: "v13_ns_strawberry", name: "논산딸기", short: "딸기", col: "#D9424A", bg: "#FFD3DC" },
    { id: "v13_ns_jeotgal", name: "강경젓갈", short: "젓갈", col: "#3F78A8", bg: "#CDE5FF" },
    { id: "v13_ns_sweetpotato", name: "상월고구마", short: "고구마", col: "#8A4F9C", bg: "#E5D5FF" },
    { id: "v13_ns_gotgam", name: "양촌곶감", short: "곶감", col: "#DD8526", bg: "#FFEFB8" },
    { id: "v13_ns_jujube", name: "연산대추", short: "대추", col: "#4F8A32", bg: "#CFF2C8" }
  ];
  var card = {
    title: "논산 5품 맞추기", extraGame: true, soft: "nonsan_gyeryong", icon: "v13_ns_strawberry",
    rule: "이웃한 두 칸을 바꿔 같은 특산물 3개를 한 줄로!",
    how: "특산물 하나를 누르고, 바로 옆(위·아래·왼쪽·오른쪽) 칸을 누르면 자리가 바뀌어요. 같은 특산물이 3개 이상 한 줄이 되면 사라지고 주문서가 채워져요. 4개 이상을 맞추면 그 줄이 모두 사라져요. 주문서를 다 채우면 다음 단계!",
    fact: "논산 5품은 논산딸기, 강경젓갈, 상월고구마, 양촌곶감, 연산대추예요.",
    steps: [["tap", "특산물 하나 누르기"], ["tap", "옆 칸 눌러 바꾸기"], ["tap", "주문서 채우기"]],
    items: KINDS.slice(0, 3).map(function (k) { return [k.id, k.name]; })
  };
  var IMGS = KINDS.map(function (k) { return k.id; }).concat(["v13_ns_bg_market"]).join(" ");
  var LV = [
    { kinds: 4, moves: 0, goals: [{ 0: 8 }, { 1: 8, 2: 8 }, { 0: 6, 1: 6, 3: 6 }] },
    { kinds: 5, moves: 20, goals: [{ 0: 10 }, { 2: 10, 3: 10 }, { 0: 8, 1: 8, 4: 8 }] },
    { kinds: 5, moves: 18, goals: [{ 0: 12, 1: 12 }, { 2: 12, 3: 12 }, { 0: 8, 1: 8, 2: 8, 4: 8 }] }
  ];
  var N = 7;

  LabKit.playfield("ns_match3", card, IMGS, function (lv, rng) {
    var L = window.LabKit, P = LV[lv], g = { t: 0 }, h = 660, z = 1, grid = [], stage = -1, goal = {}, got = {}, moves = 0, used = 0, cleared = 0,
      phase = "idle", pt = 0, sel = null, combo = 0, best = 0, banner = 0, clearT = 0, msg = "", msgT = 0, endT = 0, think = 0.5, Bx = 0, By = 0, cs = 70, botNext = null, bad = null;
    function rk() { return Math.floor(rng() * P.kinds); }
    function at(r, c) { return r >= 0 && r < N && c >= 0 && c < N ? grid[r][c] : null; }
    function kindAt(r, c) { var t = at(r, c); return t ? t.k : -9; }
    function fill() {
      grid = [];
      for (var r = 0; r < N; r++) { grid.push([]); for (var c = 0; c < N; c++) {
        var k; do { k = rk(); } while ((c >= 2 && grid[r][c - 1].k === k && grid[r][c - 2].k === k) || (r >= 2 && grid[r - 1][c].k === k && grid[r - 2][c].k === k));
        grid[r].push({ k: k, dy: -N - 1 + r * 0.3, ox: 0, oy: 0, pop: 0 });
      } }
      if (!findMove()) fill();
    }
    function runs() {   // [{cells:[[r,c]...], dir:"h"|"v"}]
      var out = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N;) { var k = grid[r][c].k, e = c; while (e + 1 < N && grid[r][e + 1].k === k) e++;
        if (k >= 0 && e - c >= 2) { var a = []; for (var i = c; i <= e; i++) a.push([r, i]); out.push({ cells: a, dir: "h" }); } c = e + 1; }
      for (var c2 = 0; c2 < N; c2++) for (var r2 = 0; r2 < N;) { var k2 = grid[r2][c2].k, e2 = r2; while (e2 + 1 < N && grid[e2 + 1][c2].k === k2) e2++;
        if (k2 >= 0 && e2 - r2 >= 2) { var b = []; for (var j = r2; j <= e2; j++) b.push([j, c2]); out.push({ cells: b, dir: "v" }); } r2 = e2 + 1; }
      return out;
    }
    function swapK(a, b) { var t = grid[a[0]][a[1]].k; grid[a[0]][a[1]].k = grid[b[0]][b[1]].k; grid[b[0]][b[1]].k = t; }
    function score(a, b) {   // 이 맞바꿈으로 생기는 주문 칸 수(없으면 -1)
      swapK(a, b); var rs = runs(), s = -1;
      rs.forEach(function (x) { var k = grid[x.cells[0][0]][x.cells[0][1]].k; s = Math.max(s, 0) + x.cells.length * (goal[k] > (got[k] || 0) ? 3 : 1); });
      swapK(a, b); return s;
    }
    function findMove() {
      var bestM = null, bs = -1;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) [[0, 1], [1, 0]].forEach(function (d) {
        var b = [r + d[0], c + d[1]]; if (!at(b[0], b[1])) return;
        var s = score([r, c], b); if (s > bs) { bs = s; bestM = [[r, c], b]; }
      });
      return bs >= 0 ? bestM : null;
    }
    function startStage() {
      goal = P.goals[stage]; got = {}; used = 0; moves = P.moves; sel = null;
      banner = 1.6; msgT = 0; phase = "idle"; L.sfx("level");
    }
    function next() {
      stage++; if (stage >= P.goals.length) { finish(true); return; }
      if (stage === 0) fill(); startStage();
    }
    function goalsDone() { return Object.keys(goal).every(function (k) { return (got[k] || 0) >= goal[k]; }); }
    function say(t) { msg = t; msgT = 1.5; }
    function finish(win) { endT = 0.01; g.win = win; L.sfx(win ? "win" : "lose"); }
    function points() {
      var part = 0; Object.keys(goal).forEach(function (k) { part += Math.min(1, (got[k] || 0) / goal[k]); }); part /= Math.max(1, Object.keys(goal).length);
      return Math.max(0, Math.min(1000, Math.round(600 * (cleared + (g.win ? 0 : part)) / 3 + (g.win ? 250 : 0) + Math.min(150, best * 30))));
    }
    function layout() {
      var P2 = h > 950; z = P2 ? 1.45 : 1;
      if (P2) { var s = Math.min(820, h - 480); cs = s / N; Bx = 450 - s / 2; By = 150; }
      else { var s2 = Math.min(h - 96, 540); cs = s2 / N; Bx = 900 - 24 - s2; By = 80; }
    }
    function cellAt(p) { var c = Math.floor((p.x - Bx) / cs), r = Math.floor((p.y - By) / cs); return at(r, c) ? [r, c] : null; }
    function tryCheck() {
      var rs = runs();
      if (!rs.length) {
        combo = 0; phase = "idle";
        if (goalsDone()) { cleared++; clearT = 1.4; L.sfx("win"); say(stage < 2 ? "주문 완료! 다음 주문서로" : "주문을 모두 채웠어요!"); return; }
        if (P.moves && used >= moves) { say("바꿀 횟수를 다 썼어요"); finish(false); return; }
        if (!findMove()) { say("바꿀 곳이 없어 새로 섞어요"); fill(); }
        return;
      }
      combo++; best = Math.max(best, combo);
      var kill = {};
      rs.forEach(function (x) {
        x.cells.forEach(function (q) { kill[q[0] * N + q[1]] = 1; });
        if (x.cells.length >= 4) { var q0 = x.cells[0]; for (var i = 0; i < N; i++) kill[x.dir === "h" ? q0[0] * N + i : i * N + q0[1]] = 1; L.sfx("level"); }
      });
      Object.keys(kill).forEach(function (key) { var t = grid[Math.floor(key / N)][key % N]; got[t.k] = (got[t.k] || 0) + 1; t.pop = 1; });
      L.sfx(combo >= 2 ? "coin" : "pop"); if (combo >= 2) say(combo + "연속!");
      phase = "pop"; pt = 0.22;
    }
    function collapse() {
      for (var c = 0; c < N; c++) {
        var w = N - 1;
        for (var r = N - 1; r >= 0; r--) { var t = grid[r][c]; if (t.pop) continue; if (r !== w) { t.dy += r - w; grid[w][c] = t; } w--; }
        for (var r2 = w; r2 >= 0; r2--) grid[r2][c] = { k: rk(), dy: -(w + 1) - 0.2, ox: 0, oy: 0, pop: 0 };
      }
      phase = "fall";
    }
    g.step = function (dt, k) {
      g.t += dt; if (banner > 0) banner -= dt; if (msgT > 0) msgT -= dt;
      var moving = false;
      grid.forEach(function (row) { row.forEach(function (t) {
        if (t.dy < 0) { t.dy = Math.min(0, t.dy + dt * 11); moving = true; }
        if (t.ox || t.oy) { t.ox *= Math.max(0, 1 - dt * 14); t.oy *= Math.max(0, 1 - dt * 14); if (Math.abs(t.ox) + Math.abs(t.oy) < 0.02) t.ox = t.oy = 0; else moving = true; }
      }); });
      if (endT) { endT += dt; if (endT > 1.6) { g.done = true; g.points = points(); g.result = (g.win ? "논산 5품 주문서를 모두 채웠어요! " : cleared + "단계까지 채웠어요. ") + card.fact; } return; }
      if (clearT > 0) { clearT -= dt; if (clearT <= 0) next(); return; }
      if (phase === "pop") { pt -= dt; if (pt <= 0) collapse(); return; }
      if (phase === "fall") { if (!moving) tryCheck(); return; }
      if (phase === "back") { pt -= dt; if (pt <= 0) { swapK(bad[0], bad[1]); var A = grid[bad[0][0]][bad[0][1]], Bt = grid[bad[1][0]][bad[1][1]];
        A.ox = bad[1][1] - bad[0][1]; A.oy = bad[1][0] - bad[0][0]; Bt.ox = -A.ox; Bt.oy = -A.oy; phase = "idle"; } return; }
      if (phase === "swap") { if (!moving) tryCheck(); return; }
      if (banner > 0.6 || !k.click) return;
      layout();
      var q = cellAt(k.click); if (!q) return;
      if (!sel) { sel = q; L.sfx("tap"); return; }
      if (sel[0] === q[0] && sel[1] === q[1]) { sel = null; return; }
      if (Math.abs(sel[0] - q[0]) + Math.abs(sel[1] - q[1]) !== 1) { sel = q; L.sfx("tap"); return; }
      var a = sel; sel = null;
      swapK(a, q);
      var A2 = grid[a[0]][a[1]], B2 = grid[q[0]][q[1]];
      A2.ox = q[1] - a[1]; A2.oy = q[0] - a[0]; B2.ox = -A2.ox; B2.oy = -A2.oy;
      if (runs().length) { used++; phase = "swap"; }
      else { L.sfx("miss"); say("3개가 한 줄이 되지 않아요"); bad = [a, q]; phase = "back"; pt = 0.2; }
    };
    g.bot = function (noise) {
      if (endT || clearT > 0 || banner > 0.6 || phase !== "idle" || (think -= 1 / 60) > 0) return {};
      think = noise ? 0.4 + rng() * 0.6 : 0.3; layout();
      function pt2(q) { return { click: { x: Bx + (q[1] + 0.5) * cs, y: By + (q[0] + 0.5) * cs } }; }
      if (botNext) { var b = botNext; botNext = null; return pt2(b); }
      var m = findMove(); if (!m) return {};
      if (noise && rng() < 0.1) { var r = Math.floor(rng() * (N - 1)), c = Math.floor(rng() * N); m = [[r, c], [r + 1, c]]; }
      if (sel && (sel[0] !== m[0][0] || sel[1] !== m[0][1])) { sel = null; }
      botNext = m[1]; return pt2(m[0]);
    };
    g.draw = function (v) {
      h = v.h; layout();
      V.back(v, "v13_ns_bg_market", "#5A2F2A", "논산 시장 배경");
      var c = v.c, s = cs * N;
      V.panel(v, Bx - 10, By - 10, s + 20, s + 20, "rgba(40,20,14,.78)", "#2A140C", 3, 16);
      for (var r = 0; r < N; r++) for (var cc = 0; cc < N; cc++) {
        if ((r + cc) % 2) V.panel(v, Bx + cc * cs, By + r * cs, cs, cs, "rgba(255,255,255,.06)", null, 0, 4);
      }
      c.save(); c.beginPath(); c.rect(Bx - 4, By - 4, s + 8, s + 8); c.clip();
      grid.forEach(function (row, r) { row.forEach(function (t, cc) {
        if (t.k < 0) return;
        var K = KINDS[t.k], x = Bx + (cc + 0.5 + t.ox) * cs, y = By + (r + 0.5 + t.dy + t.oy) * cs,
          sc = t.pop ? Math.max(0.05, pt / 0.22) : 1, w = cs * 0.86 * sc, isSel = sel && sel[0] === r && sel[1] === cc;
        if (isSel) V.panel(v, x - cs / 2 + 1, y - cs / 2 + 1, cs - 2, cs - 2, "rgba(255,236,120,.85)", null, 0, 10);
        // 12-25 밤 [15]: 칸마다 밝은 바탕 + 흰 테두리, 특산물마다 바탕색을 달리(딸기 분홍 · 대추 연두처럼 빨간 것끼리도 구별)
        var bw = cs * 0.94 * sc;
        V.panel(v, x - bw / 2, y - bw / 2, bw, bw, isSel ? "#FFF3A6" : K.bg, "#FFFFFF", Math.max(2, 3 * sc), bw * 0.2);
        if (V.has(K.id)) v.pic(K.id, x, y, w * 0.92, w * 0.92);
        else { V.panel(v, x - w / 2, y - w / 2, w, w, K.col, "rgba(255,255,255,.75)", 2, w * 0.22); V.text(v, K.short, x, y, Math.min(w * 0.3, 24 * z), "#FFFDF4"); }
      }); });
      c.restore();
      // 주문서
      var P2 = h > 950, keys = Object.keys(goal), ox = P2 ? 40 : 24, oy = P2 ? By + s + 24 : 80, ow = P2 ? 820 : Bx - 48, oh = P2 ? h - oy - 36 : h - 104;
      V.panel(v, ox, oy, ow, oh, "rgba(255,246,226,.94)", "#7A4A22", 3, 16);
      V.label(v, "주문서 " + Math.min(stage + 1, 3) + " / 3", ox + ow / 2, oy + 30 * z, 26 * z, "#A0461C");
      keys.forEach(function (kk, i) {
        var K = KINDS[kk], n = Math.min(goal[kk], got[kk] || 0), done = n >= goal[kk], ix, iy, ic, tx, ty;
        if (P2) { ic = Math.min(96, ow / keys.length * 0.5); ix = ox + ow * (i + 0.5) / keys.length; iy = oy + oh * 0.44; tx = ix; ty = iy + ic / 2 + 26; }
        else { var rowH = Math.min(90, (oh - 130) / keys.length); ic = Math.min(rowH * 0.7, 64); ix = ox + ow * 0.26; iy = oy + 70 + (i + 0.5) * rowH; tx = ox + ow * 0.64; ty = iy; }
        V.panel(v, ix - ic * 0.6, iy - ic * 0.6, ic * 1.2, ic * 1.2, K.bg, "#FFFFFF", 3, ic * 0.24);   // 판 칸과 같은 바탕색
        if (V.has(K.id)) v.pic(K.id, ix, iy, ic, ic);
        else { V.panel(v, ix - ic / 2, iy - ic / 2, ic, ic, K.col, null, 0, ic * 0.22); V.text(v, K.short, ix, iy, Math.min(ic * 0.3, 24), "#FFFDF4"); }
        V.label(v, done ? "✔ 완료" : n + " / " + goal[kk], tx, ty, P2 ? 34 : 28, done ? "#2E8B45" : "#5A3412");
      });
      var info = P.moves ? "남은 바꾸기 " + Math.max(0, moves - used) + "번" : "바꾸기 횟수 제한 없음";
      V.label(v, info, ox + ow / 2, oy + oh - 24 * z, 22 * z, P.moves && moves - used <= 3 ? "#D0402F" : "#6B4A2A", 800);
      v.hud("논산 5품 맞추기    ·    " + Math.min(stage + 1, 3) + "단계 / 3", 0);
      if (msgT > 0 && msg) V.text(v, msg, P2 ? 450 : Bx + s / 2, P2 ? By - 26 * z : By + s / 2, 30 * z, "#FFF3B0");
      if (banner > 0 && stage < 3) {
        var gtxt = keys.map(function (kk) { return KINDS[kk].short + " " + goal[kk] + "개"; }).join(" · ");
        V.banner(v, (stage + 1) + "번째 주문", gtxt, banner);
      }
    };
    next();
    return g;
  });
  const start = MissionTemplates.lab_ns_match3;
  MissionTemplates.lab_ns_match3 = function (api, cfg) {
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
