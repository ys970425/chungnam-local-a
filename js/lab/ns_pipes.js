/* 논산계룡 1판 — 탑정호 산책길 잇기 (12-23, Claude Code)
   파이프 잇기 퍼즐: 길 조각을 눌러 90도씩 돌려 왼쪽 출발점에서 오른쪽 전망대까지 산책길을 이음. 이어진 조각은 초록으로 빛남.
   초급 4×4(길 조각 6개 안팎) · 중급 5×5(10개 안팎, 막힌 칸 1개) · 고급 6×6(14개 안팎, 막힌 칸 2개, 단계마다 60초). 한 판 = 3단계
   길 조각 그림(v13_ns_path_*)이 오기 전에는 칸 위에 이어지는 방향을 굵은 선으로만 보여 줌(조작용 표시) */
(function () {
  "use strict";
  var V = window.V13;
  var N_ = 1, E_ = 2, S_ = 4, W_ = 8, DIRS = [[N_, -1, 0, S_], [E_, 0, 1, W_], [S_, 1, 0, N_], [W_, 0, -1, E_]];
  var card = {
    title: "탑정호 산책길 잇기", extraGame: true, soft: "nonsan_gyeryong", icon: "v13_ns_path_curve",
    rule: "길 조각을 돌려 출발점에서 전망대까지 이어요!",
    how: "길 조각을 누를 때마다 오른쪽으로 한 번씩 돌아가요. 왼쪽 출발점에서 오른쪽 전망대까지 길이 끊기지 않게 이어요. 이어진 길은 초록으로 빛나요. 돌 칸은 돌릴 수 없어요.",
    fact: "논산 탑정호에는 호수 위를 걷는 긴 출렁다리와 물가를 따라 걷는 데크 산책로가 있어요.",
    steps: [["tap", "길 조각 누르기"], ["tap", "누를 때마다 한 번씩 돌기"], ["tap", "출발점부터 전망대까지 잇기"]],
    items: [["v13_ns_path_straight", "곧은 길"], ["v13_ns_path_curve", "굽은 길"], ["v13_ns_tower", "전망대"]]
  };
  var TYPES = { 5: "straight", 10: "straight", 3: "curve", 6: "curve", 12: "curve", 9: "curve", 7: "t", 14: "t", 13: "t", 11: "t", 15: "cross" };
  var BASE = { straight: 5, curve: 3, t: 7, cross: 15 };   // 그림 기본 방향(돌리지 않은 모양)
  var IMGS = ["v13_ns_path_straight", "v13_ns_path_curve", "v13_ns_path_t", "v13_ns_path_cross", "v13_ns_rock", "v13_ns_start", "v13_ns_tower", "v13_ns_bg_lake"].join(" ");
  var LV = [
    { n: 4, len: [[5, 6], [6, 7], [6, 8]], rocks: 0, time: 0 },
    { n: 5, len: [[7, 9], [8, 10], [9, 11]], rocks: 1, time: 0 },
    { n: 6, len: [[10, 12], [12, 14], [13, 16]], rocks: 2, time: 60 }
  ];
  function rot(m) { return ((m << 1) | (m >> 3)) & 15; }

  LabKit.playfield("ns_pipes", card, IMGS, function (lv, rng) {
    var L = window.LabKit, P = LV[lv], n = P.n, g = { t: 0 }, h = 660, z = 1, stage = -1, grid = [], path = [], r0 = 0, r1 = 0, lit = {}, taps = 0, cleared = 0,
      banner = 0, clearT = 0, msg = "", msgT = 0, endT = 0, stT = 0, think = 0.5, Gx = 0, Gy = 0, cs = 80;
    function key(r, c) { return r * n + c; }
    function walk(lo, hi) {
      var start = Math.floor(rng() * n), seen = {}, out = null, budget = 30000;
      function go(r, c, list) {
        if (out || budget-- <= 0) return;
        if (c === n - 1 && list.length >= lo && list.length <= hi) { out = list.slice(); return; }
        if (list.length >= hi) return;
        V.shuffle(DIRS.slice(), rng).forEach(function (d) {
          var rr = r + d[1], cc = c + d[2];
          if (out || rr < 0 || rr >= n || cc < 0 || cc >= n || seen[key(rr, cc)]) return;
          seen[key(rr, cc)] = 1; list.push([rr, cc]); go(rr, cc, list); list.pop(); seen[key(rr, cc)] = 0;
        });
      }
      seen[key(start, 0)] = 1; go(start, 0, [[start, 0]]);
      return out;
    }
    function makeStage() {
      var range = P.len[stage], p = null, tries = 0;
      while (!p && tries++ < 30) p = walk(range[0], range[1] + Math.floor(tries / 6));
      path = p; r0 = p[0][0]; r1 = p[p.length - 1][0];
      grid = []; for (var i = 0; i < n * n; i++) grid.push({ m: 0, sol: -1, rock: false, ang: 0 });
      p.forEach(function (q, i) {
        var m = 0, a = i ? p[i - 1] : [q[0], -1], b = i < p.length - 1 ? p[i + 1] : [q[0], n];
        [a, b].forEach(function (o) { DIRS.forEach(function (d) { if (o[0] === q[0] + d[1] && o[1] === q[1] + d[2]) m |= d[0]; }); });
        var t = grid[key(q[0], q[1])]; t.m = m; t.sol = m;
      });
      var free = []; grid.forEach(function (t, i) { if (t.sol < 0) free.push(i); });
      V.shuffle(free, rng);
      for (var k = 0; k < P.rocks && free.length; k++) grid[free.pop()].rock = true;
      var deco = [5, 3, 3, 7, 5, 3];
      free.forEach(function (i) { grid[i].m = deco[Math.floor(rng() * deco.length)]; });
      grid.forEach(function (t) { if (t.rock) return; var s = Math.floor(rng() * 4); for (var j = 0; j < s; j++) t.m = rot(t.m); t.ang = 0; });
      if (solved()) { var f = grid[key(p[0][0], p[0][1])]; f.m = rot(f.m); }
      flow();
    }
    function next() {
      stage++; if (stage >= 3) { finish(true); return; }
      makeStage(); banner = 1.4; msgT = 0; stT = 0; L.sfx("level");
    }
    function flow() {
      lit = {}; var st = grid[key(r0, 0)];
      if (st.rock || !(st.m & W_)) return false;
      var q = [[r0, 0]]; lit[key(r0, 0)] = 1;
      while (q.length) {
        var c = q.shift(), t = grid[key(c[0], c[1])];
        DIRS.forEach(function (d) {
          if (!(t.m & d[0])) return;
          var rr = c[0] + d[1], cc = c[1] + d[2];
          if (rr < 0 || rr >= n || cc < 0 || cc >= n) return;
          var u = grid[key(rr, cc)];
          if (u.rock || lit[key(rr, cc)] || !(u.m & d[3])) return;
          lit[key(rr, cc)] = 1; q.push([rr, cc]);
        });
      }
      return !!lit[key(r1, n - 1)] && !!(grid[key(r1, n - 1)].m & E_);
    }
    function solved() { return flow(); }
    function say(t) { msg = t; msgT = 1.6; }
    function finish(win) { endT = 0.01; g.win = win; L.sfx(win ? "win" : "lose"); }
    function points() {
      var need = 0; return Math.max(0, Math.min(1000, Math.round(650 * cleared / 3 + (g.win ? 350 : 0) - Math.max(0, taps - 60) * 3 + need)));
    }
    function layout() {
      var P2 = h > 950; z = P2 ? 1.45 : 1;
      var avail = P2 ? Math.min(800, h - 380) : Math.min(700, h - 190), size = Math.min(avail, P2 ? 720 : 560);
      cs = size / n; Gx = 450 - size / 2; Gy = P2 ? 210 : 110;
    }
    g.step = function (dt, k) {
      g.t += dt; stT += dt; if (banner > 0) banner -= dt; if (msgT > 0) msgT -= dt;
      grid.forEach(function (t) { if (t.ang > 0) t.ang = Math.max(0, t.ang - dt * 9); });
      if (endT) { endT += dt; if (endT > 1.6) { g.done = true; g.points = points(); g.result = (g.win ? "탑정호 산책길을 모두 이었어요! " : cleared + "단계까지 이었어요. ") + card.fact; } return; }
      if (clearT > 0) { clearT -= dt; if (clearT <= 0) next(); return; }
      if (P.time && stT >= P.time + 1.4) { say("시간이 다 됐어요!"); finish(false); return; }
      if (banner > 0.6 || !k.click) return;
      layout();
      var c = Math.floor((k.click.x - Gx) / cs), r = Math.floor((k.click.y - Gy) / cs);
      if (r < 0 || r >= n || c < 0 || c >= n) return;
      var t = grid[key(r, c)];
      if (t.rock) { L.sfx("tick"); say("돌 칸은 돌릴 수 없어요"); return; }
      t.m = rot(t.m); t.ang = Math.PI / 2; taps++; L.sfx("tap");
      if (flow()) { cleared++; clearT = 1.3; L.sfx("coin"); say(stage < 2 ? "길이 이어졌어요! 다음 길로 가요" : "전망대까지 이어졌어요!"); }
    };
    g.bot = function (noise) {
      if (endT || clearT > 0 || banner > 0.6 || (think -= 1 / 60) > 0) return {};
      think = noise ? 0.4 + rng() * 0.6 : 0.28; layout();
      var bad = path.filter(function (q) { var t = grid[key(q[0], q[1])]; return t.m !== t.sol; })[0];
      if (noise && rng() < 0.08) bad = [Math.floor(rng() * n), Math.floor(rng() * n)];
      if (!bad) return {};
      return { click: { x: Gx + (bad[1] + 0.5) * cs, y: Gy + (bad[0] + 0.5) * cs } };
    };
    function road(v, x, y, m, on) {
      var c = v.c, w = cs * 0.3;
      c.save(); c.lineCap = "butt";
      c.fillStyle = "#5A3A1C"; c.beginPath(); c.arc(x, y, w / 2 + 3, 0, 7); c.fill();
      [[N_, 0, -1], [E_, 1, 0], [S_, 0, 1], [W_, -1, 0]].forEach(function (d) {
        if (!(m & d[0])) return;
        c.strokeStyle = "#5A3A1C"; c.lineWidth = w + 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + d[1] * (cs / 2 - 2), y + d[2] * (cs / 2 - 2)); c.stroke();
      });
      [[N_, 0, -1], [E_, 1, 0], [S_, 0, 1], [W_, -1, 0]].forEach(function (d) {
        if (!(m & d[0])) return;
        c.strokeStyle = on ? "#9BE38A" : "#E9D2A4"; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + d[1] * (cs / 2 - 2), y + d[2] * (cs / 2 - 2)); c.stroke();
      });
      c.fillStyle = on ? "#9BE38A" : "#E9D2A4"; c.beginPath(); c.arc(x, y, w / 2, 0, 7); c.fill();
      c.restore();
    }
    g.draw = function (v) {
      h = v.h; layout();
      V.back(v, "v13_ns_bg_lake", "#2F5F6A", "탑정호 호수 배경");
      var c = v.c, size = cs * n;
      V.panel(v, Gx - 10, Gy - 10, size + 20, size + 20, "rgba(40,26,12,.7)", "#2A1A0C", 3, 14);
      grid.forEach(function (t, i) {
        var r = Math.floor(i / n), col = i % n, x = Gx + col * cs, y = Gy + r * cs, on = !!lit[i];
        V.panel(v, x + 2, y + 2, cs - 4, cs - 4, t.rock ? "#6D6A62" : on ? "#3F7E4A" : "#5E8A55", "rgba(20,10,4,.6)", 2, 8);
        if (t.rock) { V.pic(v, "v13_ns_rock", x + cs / 2, y + cs / 2, cs * 0.8, cs * 0.8, "돌"); return; }
        var type = TYPES[t.m], cx = x + cs / 2, cy = y + cs / 2;
        if (type && V.has("v13_ns_path_" + type)) {
          var b = BASE[type], k = 0, m = b; while (m !== t.m && k < 4) { m = rot(m); k++; }
          c.save(); c.translate(cx, cy); c.rotate(k * Math.PI / 2 - t.ang); v.pic("v13_ns_path_" + type, 0, 0, cs - 4, cs - 4); c.restore();
          if (on) V.panel(v, x + 4, y + 4, cs - 8, cs - 8, "rgba(150,255,150,.18)", null, 0, 8);
        } else {
          c.save(); c.translate(cx, cy); c.rotate(-t.ang); road(v, 0, 0, t.m, on); c.restore();
        }
      });
      // 출발점·전망대
      var sy = Gy + (r0 + 0.5) * cs, gy = Gy + (r1 + 0.5) * cs, mk = Math.min(cs * 0.9, Gx - 16, 120 * z);
      V.pic(v, "v13_ns_start", Gx - mk / 2 - 12, sy, mk, mk, "출발");
      V.pic(v, "v13_ns_tower", Gx + size + mk / 2 + 12, gy, mk, mk, "전망대");
      v.hud(Math.min(stage + 1, 3) + "단계 / 3    ·    " + n + "×" + n + (P.rocks ? "    ·    돌 " + P.rocks + "칸" : "") + (P.time ? "    ·    " + Math.max(0, Math.ceil(P.time + 1.4 - stT)) + "초" : ""), 0);
      var tip = clearT > 0 ? "" : "조각을 누르면 오른쪽으로 돌아요";
      if (msgT > 0 && msg) tip = msg;
      V.text(v, tip, 450, Gy + size + (P2text() ? 60 : 34) * z, 26 * z, msgT > 0 ? "#FFF3B0" : "#F3E6CC");
      if (banner > 0) V.banner(v, (stage + 1) + "단계", "출발점에서 전망대까지 길을 이어요", banner);
    };
    function P2text() { return h > 950; }
    next();
    return g;
  });
})();
