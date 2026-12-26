/* 실험 4. 성벽 벽 점프 — 단추 하나. 저절로 걷고, 벽에 붙어 미끄러지고, 누르면 반대쪽 벽으로 뜀.
   12-23 [2-2]: 금화 무지개 36개(구간 6개). 금화를 많이 먹을수록 점수가 높음. 방해물은 고급만 조금 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var D = L.D.walljump, DUR = 90, STEP = 1 / 60, GR = 30, JVY = 13.5, WVX = 10.2, HW = 0.34, HH = 0.95;
  /* 12-23 [2-2] 금화 무지개 — 벽마다 작은 돌 받침(발판)이 있고, 벽에 붙으면 받침까지 미끄러져 내려와 섬.
     받침에서 누르면 언제나 같은 곡선 = 금화 5개가 놓인 무지개. 받침에 닿기 전에 서둘러 누르면 무지개보다 높이 날아 금화를 놓침
     (기다리면 늘 다시 맞춰지므로 한 번 실수가 쌓이지 않음). 점수 = 금화가 대부분(600) + 보석 + 꼭대기.
     무지개 24개, 6개 = 한 구간(다치면 그 구간 처음으로). 방해물: 초급·중급 없음, 고급만 밤송이 4개(무지개 위 = 서두를 때만 닿음) */
  var ARCS = 24, PER = 6, MARGIN = 1.1, XR = 8 - HW - 0.001;
  /* 12-25 [16] 구간(6무지개)마다 어려워짐 — Wall Kickers·Icy Tower 처럼. 첫 구간(약 10초)은 아무것도 없이 쉬움.
     off = 구간마다 왼쪽·오른쪽 벽이 안으로 들어온 칸 수(벽 사이가 좁아짐), hold = 받침에 서 있을 수 있는 초(지나면 무너짐, 0 = 안 무너짐),
     move = 위아래로 움직이는 받침이 있는 구간, rock = 떨어지는 돌 수, spike = 밤송이 가시 수, fast = 미끄러지는 빠르기 배수 */
  var LAY = {
    off: [[[0, 0], [0, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 0]], [[0, 0], [1, 0], [1, 1], [2, 1]]],
    hold: [[0, 2.2, 1.7, 1.4], [0, 1.7, 1.3, 1.0], [0, 1.4, 1.05, 0.85]],
    move: [[0, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1]],
    rock: [[0, 0, 1, 1], [0, 1, 1, 2], [0, 1, 2, 2]],
    spike: [[0, 0, 1, 1], [0, 1, 1, 2], [0, 1, 2, 2]],
    fast: [1, 1.2, 1.4, 1.6]
  };
  function walls(rowsOff, trans) {   // y줄 → 그 줄의 [왼쪽 벽 칸 수, 오른쪽 벽 칸 수]
    return function (y) { var k = 0; for (var i = 0; i < trans.length; i++) if (y >= trans[i]) k = i; return rowsOff[k]; };
  }
  function Map3(lv) {
    var offs = LAY.off[lv].map(function (o) { return o.slice(); }), trans = [0], offAt = walls(offs, trans);
    function B(x, y) { if (x < 0 || x > 8 || y <= 0) return true; var o = offAt(y); return x < 1 + o[0] || x > 7 - o[1]; }
    function box(x, y) { for (var i = Math.floor(x - HW); i <= Math.floor(x + HW); i++) for (var j = Math.floor(y + 0.001); j <= Math.floor(y + HH); j++) if (B(i, j)) return true; return false; }
    function wallCol(x, side) { return Math.floor(x + side * (HW + 0.1)); }
    function canCling(x, y, side) { return B(wallCol(x, side), Math.floor(y + HH * 0.6)) && !box(x, y); }
    // 받침에서 뛰는 길을 게임과 똑같은 걸음(STEP)·같은 부딪힘 규칙으로 미리 돌림. 못 붙으면 null
    function arc(x, y, side) {
      var vx = -side * WVX, vy = JVY, path = [];
      for (var n = 0; n < 400; n++) {
        vy = Math.max(-14, vy - GR * STEP); var x2 = x + vx * STEP, y2 = y + vy * STEP, sd = Math.sign(vx);
        if (box(x2, y)) {
          if (!B(Math.floor(x + sd * (HW + 0.2)), Math.floor(y + HH * 0.6))) return null;
          x = sd > 0 ? Math.floor(x + HW + 0.2) - HW - 0.001 : Math.floor(x - HW - 0.2) + 1 + HW + 0.001;
          return canCling(x, y, sd) ? { path: path, x: x, y: y, side: sd } : null;
        }
        x = x2; if (box(x, y2)) return null; y = y2; path.push({ x: x, y: y });
      }
      return null;
    }
    var cps = [], it = [], traps = [], ledges = [], x = XR, y = 1, side = 1, peak = 1, maxTop = 1, snap = null, tries = 0;
    for (var i = 0; i < ARCS; i++) {
      var sec = Math.floor(i / PER), j = i % PER;
      if (j === 0) {
        if (!snap || snap.i !== i) {
          if (sec > 0) trans[sec] = Math.ceil(maxTop + 1.2);   // 새 벽은 앞 구간 무지개 꼭대기보다 위에서 시작
          snap = { i: i, x: x, y: y, side: side, it: it.length, tr: traps.length, le: ledges.length, cp: cps.length, maxTop: maxTop }; tries = 0;
        }
        cps.push({ x: x, y: y, side: side });
      }
      var a = arc(x, y, side);
      if (!a) {   // 새 벽에 걸리면 벽 바뀌는 줄을 한 칸 올리고(열 번 넘게 안 되면 앞 구간 벽 그대로) 이 구간을 처음부터 다시
        var s0 = snap; tries++;
        if (tries > 10) { offs[sec] = offs[sec - 1].slice(); tries = 0; } else trans[sec] = (trans[sec] || 0) + 1;
        it.length = s0.it; traps.length = s0.tr; ledges.length = s0.le; cps.length = s0.cp; maxTop = s0.maxTop;
        x = s0.x; y = s0.y; side = s0.side; i = s0.i - 1; continue;
      }
      var hold = j === 0 ? 0 : LAY.hold[lv][sec], g = { x: x, y: y, side: side, hold: hold, sec: sec };
      ledges.push(g);
      var path = a.path, top = 0; path.forEach(function (q, k) { if (q.y > path[top].y) top = k; });
      maxTop = Math.max(maxTop, path[top].y + HH);
      if (i === ARCS - 1) peak = path[top].y;
      [0.15, 0.32, 0.5, 0.68, 0.85].forEach(function (f, k) {
        var jj = Math.round(f * (path.length - 1)), q = path[jj];
        if (i === ARCS - 1 && jj > top - 2) return;   // 마지막 무지개는 꼭대기(깃발)까지만
        it.push({ x: q.x, y: q.y + HH / 2, g: k === 2 && j === PER - 1 });
      });
      var land = a.y; side = a.side; x = a.x;
      // 다음 받침: 내려앉은 곳보다 조금 아래(벽이 바뀌는 줄 근처면 벽이 있는 데까지만)
      var ny = land - MARGIN, ok = function (yy) { for (var t = yy; t <= land; t += 0.05) if (!canCling(x, t, side)) return false; return true; };
      while (ny < land && !ok(ny)) ny += 0.05;
      ny = Math.min(ny, land);
      // 움직이는 받침(위아래 0.35칸): 구간 안쪽(3~5번째)만, 벽이 바뀌는 줄보다 위일 때만(뛰는 길이 새 벽 안에서만 움직임)
      if (LAY.move[lv][sec] && j >= 2 && j <= 4 && land - ny > MARGIN - 0.01 && g.y - 0.4 > trans[sec]) { g.amp = 0.35; g.w = 2.2 + 0.4 * j; g.ph = i * 1.7; }
      // 떨어지는 돌: 무지개 가운데 위에서(4·6번째 무지개)
      var nr = LAY.rock[lv][sec], mid = path[Math.round(path.length * 0.5)];
      if ((nr >= 1 && j === 3) || (nr >= 2 && j === 5)) traps.push({ k: "rock", x: mid.x, y: path[top].y + HH + 3.2, per: D.tile[lv], ph: i * 0.83 });
      // 밤송이 가시: 내려앉는 벽 바로 위(서둘러 뛰면 닿음) · 무지개 위
      var ns = LAY.spike[lv][sec];
      if (ns >= 1 && j === 2) traps.push({ k: "burr", x: x - side * 0.05, y: land + HH / 2 + 1.35 });
      if (ns >= 2 && j === 4) { var m = path.filter(function (q) { return Math.abs(q.x - path[0].x) >= 0.95; })[0]; if (m) traps.push({ k: "burr", x: m.x, y: m.y + HH / 2 + 1.0 }); }
      y = ny;
    }
    var H = Math.ceil(peak) + 6, rows = ["#########"], o = offAt(H - 1), last = ledges[ledges.length - 1];
    for (var r = 1; r < H; r++) { var s = ""; for (var c = 0; c < 9; c++) s += B(c, r) ? "#" : "."; rows.push(s); }
    var goal = { x: last.side > 0 ? 1 + o[0] + 0.8 : 8 - o[1] - 0.8, y: peak - 0.08 };   // 마지막 무지개를 타면 꼭대기
    return { rows: rows, cps: cps, items: it, traps: traps, ledges: ledges, goal: goal, H: H, trans: trans, offs: offs, coins: it.filter(function (q) { return !q.g; }).length, gems: it.filter(function (q) { return q.g; }).length };
  }
  function Sim(lv) {
    var M = Map3(lv), G = { M: M, lv: lv, n: 0, T: 0, cp: 0, coins: 0, gems: 0, hurt: 0, hurts: 0, top: 1, win: false, ev: [], got: {}, onL: -1, since: 0, broken: {}, p: { x: XR, y: 1, vx: 0, vy: 0, dir: -1, side: 1, st: "cling" } };   // 처음부터 오른쪽 벽에 붙어 있음
    var SL0 = D.slide[lv] * 1.6, WALK = 3;   // 받침까지 내려오는 빠르기(구간마다 LAY.fast 배)
    function B(x, y) { if (x < 0 || x > 8) return true; var r = M.rows[y]; return y < 0 || !!(r && r[x] === "#"); }
    function box(x, y) { for (var i = Math.floor(x - HW); i <= Math.floor(x + HW); i++) for (var j = Math.floor(y + 0.001); j <= Math.floor(y + HH); j++) if (B(i, j)) return true; return false; }
    function ledgeY(g, T) { return g.y + (g.amp ? g.amp * Math.sin(T * g.w + g.ph) : 0); }
    function live(i) { var b = G.broken[i]; return b === undefined || G.T - b > 3; }   // 무너진 받침은 3초 뒤 다시 생김
    G.ledgeY = ledgeY; G.live = live;
    G.sec = function () { return Math.min(LAY.fast.length - 1, G.cp); };
    G.trapAt = function (q, T) {
      if (q.k === "burr") return { x: q.x, y: q.y, r: 0.4 };
      if (q.k === "rock") { var tt = (T + q.ph) % q.per; return { x: q.x, y: q.y - Math.max(0, tt - 0.8) * 6, r: tt > 0.8 && tt < 2.0 ? 0.4 : 0, warn: tt <= 0.8, a: tt * 5 }; }   // 0.8초 흔들린 뒤 떨어짐(7칸)
      if (q.k === "stone") { var w = q.x1 - q.x0, v = D.stone[lv], u = (T * v) % (2 * w); return { x: q.x0 + (u < w ? u : 2 * w - u), y: q.y, r: 0.42, d: u < w ? 1 : -1, a: T * v / 0.45 }; }
      var t = T % D.tile[lv]; return { x: q.x, y: q.y - Math.max(0, t - 0.9) * 6.5, r: t > 0.9 && t < 2.3 ? 0.38 : 0, warn: t <= 0.9, a: t * 4 };
    };
    G.onLedge = function () { return G.p.st === "cling" && G.onL >= 0; };
    G.can = function () { return G.hurt <= 0 && G.p.st !== "air"; };
    function floorY(p) {   // 지금 미끄러져 내려가다 설 곳(같은 벽의 살아 있는 받침 가운데 가장 높은 것)
      var f = { y: M.cps[G.cp].y, i: -1 };
      M.ledges.forEach(function (g, i) { if (g.side !== p.side || Math.abs(g.x - p.x) > 0.05 || !live(i)) return; var yy = ledgeY(g, G.T); if (yy <= p.y + 1e-6 && yy >= f.y) f = { y: yy, i: i }; });
      return f;
    }
    G.jump = function () {
      var p = G.p; if (!G.can()) return false;
      if (p.st === "cling") { p.dir = -p.side; p.vx = p.dir * WVX; p.vy = JVY; G.ev.push("wall"); } else { p.vx = p.dir * WVX; p.vy = JVY; G.ev.push("jump"); }
      p.st = "air"; G.onL = -1; return true;
    };
    G.step = function () {
      var p = G.p, dt = STEP, SL = SL0 * LAY.fast[G.sec()]; G.n++; G.T = G.n * STEP; if (G.win) return;
      if (G.hurt > 0) { G.hurt -= dt; if (G.hurt <= 0) { var c = M.cps[G.cp]; p.y = c.y; p.vx = p.vy = 0; p.side = c.side; p.dir = -c.side; p.st = "cling"; p.x = c.x; G.onL = -1; G.broken = {}; } return; }
      if (p.st === "walk") {
        var nx = p.x + p.dir * WALK * dt; if (box(nx, p.y)) { p.side = p.dir; p.st = "cling"; G.ev.push("stick"); } else if ( !B(Math.floor(nx + p.dir * HW), Math.floor(p.y - 0.1))) p.dir = -p.dir; else p.x = nx;
      } else if (p.st === "cling") {
        if (G.onL >= 0) {   // 받침 위: 받침을 따라 움직이고, 오래 서 있으면 받침이 무너짐
          var g = M.ledges[G.onL];
          if (!live(G.onL)) G.onL = -1;
          else { p.y = ledgeY(g, G.T); if (g.hold && G.T - G.since > g.hold) { G.broken[G.onL] = G.T; G.onL = -1; G.ev.push("crack"); } }
        }
        if (G.onL < 0) { var f = floorY(p); p.y = Math.max(f.y, p.y - SL * dt); if (f.i >= 0 && p.y <= f.y + 1e-6) { G.onL = f.i; G.since = G.T; } }
        if (box(p.x, p.y)) { p.y = Math.floor(p.y) + 1; p.st = "walk"; p.dir = -p.side; G.onL = -1; }
        else if (!B(Math.floor(p.x + p.side * (HW + 0.1)), Math.floor(p.y + HH * 0.6))) { p.st = "air"; p.vx = 0; p.vy = 0; G.onL = -1; }
      } else {
        p.vy = Math.max(-14, p.vy - GR * dt); var x2 = p.x + p.vx * dt, y2 = p.y + p.vy * dt;
        if (p.vx && box(x2, p.y)) {
          var sd = Math.sign(p.vx); x2 = p.x; p.vx = 0;
          if (B(Math.floor(p.x + sd * (HW + 0.2)), Math.floor(p.y + HH * 0.6))) { p.side = sd; p.st = "cling"; p.vy = 0; p.x = sd > 0 ? Math.floor(p.x + HW + 0.2) - HW - 0.001 : Math.floor(p.x - HW - 0.2) + 1 + HW + 0.001; G.ev.push("stick"); check(); return; }
        }
        p.x = x2;
        if (box(p.x, y2)) { if (p.vy <= 0) { p.y = Math.floor(y2 + 0.001) + 1; if (box(p.x, p.y)) p.y = Math.ceil(p.y); p.st = "walk"; if (p.vx) p.dir = Math.sign(p.vx); p.vx = 0; p.vy = 0; G.ev.push("land"); } else p.vy = 0; } else p.y = y2;
      }
      check();
    };
    function check() {
      var p = G.p, cy = p.y + HH / 2;
      if (p.y > G.top) G.top = p.y;
      for (var i = M.cps.length - 1; i > G.cp; i--) if (p.y >= M.cps[i].y && p.st === "cling") { G.cp = i; G.ev.push("cp"); break; }
      M.items.forEach(function (q, i) { if (!G.got[i] && Math.abs(q.x - p.x) < 0.75 && Math.abs(q.y - cy) < 0.85) { G.got[i] = 1; if (q.g) G.gems++; else G.coins++; G.ev.push(q.g ? "gem" : "coin"); } });
      if (M.goal && p.y >= M.goal.y - 0.05) { G.win = true; G.ev.push("win"); return; }
      if (p.st === "air" && p.y < M.cps[G.cp].y - 2.5) { G.hurt = 0.9; G.hurts++; G.ev.push("fall"); return; }   // 구간 시작보다 아래로 떨어지면 그 구간 처음으로
      for (i = 0; i < M.traps.length; i++) { var a = G.trapAt(M.traps[i], G.T); if (a.r && Math.hypot(a.x - p.x, a.y - cy) < a.r + 0.13) { G.hurt = 0.9; G.hurts++; G.ev.push("hurt"); return; } }
    }
    G.save = function () { return { n: G.n, T: G.T, cp: G.cp, top: G.top, win: G.win, hurt: G.hurt, hurts: G.hurts, coins: G.coins, gems: G.gems, onL: G.onL, since: G.since, got: Object.assign({}, G.got), broken: Object.assign({}, G.broken), p: Object.assign({}, G.p) }; };
    G.load = function (q) { G.n = q.n; G.T = q.T; G.cp = q.cp; G.top = q.top; G.win = q.win; G.hurt = q.hurt; G.hurts = q.hurts; G.coins = q.coins; G.gems = q.gems; G.onL = q.onL; G.since = q.since; G.got = Object.assign({}, q.got); G.broken = Object.assign({}, q.broken); G.p = Object.assign({}, q.p); G.ev.length = 0; };
    G.safe = function () {   // 지금 뛰면 다치지 않고 벽에 붙는지 미리 돌려 봄(자동 놀이·확인용)
      var s = G.save(), ok = G.jump(); for (var k = 0; ok && k < 120; k++) { G.step(); if (G.hurt > 0) ok = false; else if (G.p.st !== "air") break; } G.load(s); return ok;
    };
    G.score = function () { return Math.min(1000, Math.round(600 * G.coins / M.coins + 25 * G.gems + (G.win ? 300 : 250 * Math.min(1, G.top / M.goal.y)))); };
    return G;
  }
  /* 길 찾기: 붙어 있을 때 0.1초마다 "뛰기/기다리기"를 골라 안 다치고 꼭대기까지. 찾은 길 = 뛸 때의 걸음 번호 */
  function solve(lv, all) {
    var G = Sim(lv), open = [{ s: G.save(), path: [] }], seen = {}, n = 0, union = {};
    while (open.length && n++ < (all ? 250000 : 60000)) {
      var bi = open.length - 1; if (all && n % 2) bi = (n * 7919) % open.length; else for (var i = Math.max(0, open.length - 400); i < open.length; i++) if (open[i].s.p.y - open[i].s.T * 0.25 > open[bi].s.p.y - open[bi].s.T * 0.25) bi = i;
      var c = open.splice(bi, 1)[0];
      for (var a = 0; a < 2; a++) {
        G.load(c.s); var path = c.path; if (a) { if (!G.can()) continue; G.jump(); path = path.concat(G.n); }
        var k = 0; do { G.step(); k++; } while (!G.win && G.hurt <= 0 && (G.p.st === "air" ? k < 400 : k < 6));
        Object.assign(union, G.got);
        if (G.win && all) { if (G.M.items.every(function (q, i) { return G.got[i]; })) break; continue; }
        if (G.win) { G.path = path; return { ok: true, sec: G.T, jumps: path.length, path: path, n: n }; }
        if (G.hurt > 0 || G.T > 100) continue;
        var key = [Math.round(G.p.y * 4), Math.round(G.p.x * 4), G.p.st, G.p.dir, Math.round(G.T * 5) % 100].join(); if (seen[key]) continue; seen[key] = 1;
        open.push({ s: G.save(), path: path });
      }
    }
    if (all) return { got: Object.keys(union).length, items: G.M.items.length, miss: G.M.items.filter(function (q, i) { return !union[i]; }).map(function (q) { return [q.x, q.y, q.g].join(); }) };
    return { ok: false, n: n, top: Math.max.apply(null, Object.keys(seen).map(function (k) { return +k.split(",")[0] / 4; })) };
  }
  /* 붙은 뒤 lo~hi 초 사이에 아무렇게나 누르는 사람 40명: 완주·높이·부딪힘·금화 */
  function crowd(lv, lo, hi, ledge) { var win = 0, up = 0, hurts = 0, coins = 0, n = 40; for (var i = 0; i < n; i++) { var B = Sim(lv), rn = L.rng(i + 1), w = lo; while (B.T < DUR && !B.win) { var on = !ledge || B.onLedge(); if (B.can() && on) { if ((w -= STEP) <= 0) { B.jump(); w = lo + rn() * (hi - lo); } } B.step(); B.ev.length = 0; } win += B.win ? 1 : 0; up += B.top / B.M.goal.y; hurts += B.hurts; coins += B.coins / B.M.coins; } return win + "/40 완주, 평균 " + Math.round(Math.min(100, up / 0.4)) + "% 높이, 부딪힘 " + (hurts / n).toFixed(1) + ", 금화 " + Math.round(coins / 0.4) + "%"; }
  /* 자동 놀이(시연·확인): 받침에 선 뒤 wait 초가 지나고, 미리 돌려 보아 안전할 때 뜀 */
  function botPlay(lv, wait) { var B = Sim(lv), w = wait; while (B.T < DUR && !B.win) { if (B.can() && B.onLedge()) { if ((w -= STEP) <= 0 && B.safe()) { B.jump(); w = wait; } } else w = wait; B.step(); B.ev.length = 0; } return { win: B.win, sec: +B.T.toFixed(1), hurts: B.hurts, coins: B.coins + "/" + B.M.coins, score: B.score() }; }
  L.checks.walljump = function () { return [0, 1, 2].map(function (lv) { var r = solve(lv), a = solve(lv, 1), m = Map3(lv); return { lv: lv, bot: botPlay(lv, 0.15), "느린 자동(0.5초 뒤)": botPlay(lv, 0.5), trans: m.trans.join(","), offs: m.offs.map(function (o) { return o.join("/"); }).join(" "), traps: m.traps.map(function (q) { return q.k; }).join(","), moving: m.ledges.filter(function (g) { return g.amp; }).length,"받침에 선 뒤 누르는 사람": crowd(lv, 0.05, 0.4, 1), "서둘러 누르는 사람(0~0.15초)": crowd(lv, 0.0, 0.15), "아무 때나 누르는 사람(0.1~0.7초)": crowd(lv, 0.1, 0.7), items: a.got + '/' + a.items, miss: a.miss, ok: r.ok, sec: r.sec && +r.sec.toFixed(1), jumps: r.jumps, n: r.n, top: r.top, rows: Map3(lv).H }; }); };

  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 1.2, aspectPhone: 1.35, flex: 1.1, flexPhone: 1.35 }), fx = K.fx6(), G = Sim(lv), M = (run.cur = G).M, acc = 0, over = false, cam = 0, T = 0, pool = null, left = DUR, bw = 0.15, botOn = L.bot(), dust = [];   // 자동(시연·확인): 받침에 선 뒤 0.15초에 누름
    var I = L.imgs("wj_block wj_block_moss wj_burr wj_coin wj_gem wj_goal wj_stone wj_tile wj_rabbit_cling wj_rabbit_fall wj_rabbit_hurt wj_rabbit_jump wj_rabbit_stand wj_rabbit_walk_1 wj_rabbit_walk_2 wj_rabbit_walk_3 fx_dust tex_wall tex_wall_moss tex_wall_rough tex_roof_wall wj_slab wj_crenel wj_ladder wj_hay fp_brazier road_flags fp_flag_yellow fp_flag_blue bird_magpie_1 bird_magpie_2 onggi_brown onggi_dark"), SKY = K.sprites(["bg_asan_steam"]);
    s.hudDefs([{ id: "c", icon: "v10_wj_coin", text: "0" }, { id: "g", icon: "v10_wj_gem", text: "0" }, { id: "h", icon: "v10_wj_goal", text: "0%" }]);
    function press() { if (!over && !K.paused && !document.hidden) pool = D.early[lv]; }
    function reset() { pool = null; }
    function pointer(e) {
      if (e.button !== 0 || (e.pointerType === "touch" && !e.isPrimary)) return;
      e.preventDefault();
      press();
    }
    function key(e) {
      if (["Escape", "p", "P", "ㅔ"].includes(e.key)) { reset(); return; }
      if (![" ", "ArrowUp", "Enter"].includes(e.key) || e.target.closest?.("button,input,select,textarea")) return;
      e.preventDefault();
      if (!e.repeat) press();
    }
    function pauseButton(e) { if (e.target.closest(".pause-btn, .pause-go")) reset(); }
    var jump = U.el("button", { type: "button", class: "btn kit-btn wide", text: "뛰기 ▲" });
    jump.addEventListener("click", function (e) { if (!e.detail) press(); });
    s.controls.appendChild(jump);
    s.canvas.style.touchAction = "none";
    var listeners = [[s.canvas, "pointerdown", pointer], [jump, "pointerdown", pointer],
      [document, "keydown", key], [document, "click", pauseButton], [window, "blur", reset],
      [document, "visibilitychange", reset]];
    listeners.forEach(function (x) { x[0].addEventListener(x[1], x[2], true); });
    api.cleanup(function () {
      reset();
      listeners.forEach(function (x) { x[0].removeEventListener(x[1], x[2], true); });
    });
    function ts() { return s.W / 9; }
    function sy(y) { return s.H - (y - cam) * ts(); }
    function tick(dt, quiet) {
      acc += dt; while (acc >= STEP) {
        acc -= STEP;
        if (botOn) { if (G.can() && G.onLedge()) { if ((bw -= STEP) <= 0 && G.safe()) { G.jump(); bw = 0.15; } } else bw = 0.15; }
        else if (pool !== null) { if (G.jump()) pool = null; else if ((pool -= STEP) <= 0) pool = null; }
        G.step();
        if (!quiet) G.ev.forEach(event); G.ev.length = 0;
      }
    }
    function event(e) {
      var x = G.p.x * ts(), y = sy(G.p.y + 0.6);
      if (e === "coin" || e === "gem") { fx.pop(x, y - 20, e === "gem" ? "보석 +25" : "+" + Math.round(600 / M.coins), e === "gem" ? "#A8F0B0" : "#FFE066"); fx.burst(x, y, 4, "gold"); K.sfx("coin"); }
      if (e === "jump" || e === "wall" || e === "land") dust.push({ x: G.p.x, y: G.p.y, t: 0 });
      if (e === "jump" || e === "wall") K.sfx("jump");
      if (e === "gem") K.sfx("level");
      if (e === "cp") { K.sfx("win"); fx.judge(s.W / 2, s.H * 0.35, "great", (G.cp + 1) + "번째 구간!"); api.say(news(G.cp), "cheer"); }
      if (e === "hurt" || e === "fall") { K.sfx("hit"); fx.shake(0.6); fx.judge(x, y - 30, "miss"); if (e === "fall") api.say("떨어졌어요! 이 구간 처음부터 다시", "point"); }
      if (e === "crack") { K.sfx("hit"); dust.push({ x: G.p.x, y: G.p.y, t: 0 }); api.say("받침이 무너졌어요! 받침에 서면 바로 뛰어요", "point"); }
      if (e === "win") { over = true; L.end(api, fx, s, G.score(), "꼭대기에 올랐어요! 금화 " + G.coins + "/" + M.coins + "개, 보석 " + G.gems + "개", "clear"); }
    }
    function news(k) {   // 새 구간에서 새로 나오는 것 알려 주기
      var a = ["여기서부터 다시 할 수 있어요!"], o0 = M.offs[k - 1] || [0, 0], o1 = M.offs[k] || o0;
      if (o1[0] + o1[1] > o0[0] + o0[1]) a.push("벽이 가까워져요"); else if (o1[0] + o1[1] < o0[0] + o0[1]) a.push("벽이 멀어져요");
      if (LAY.hold[lv][k] && !LAY.hold[lv][k - 1]) a.push("받침이 금방 무너져요"); else if (LAY.hold[lv][k]) a.push("더 빨라져요");
      if (LAY.move[lv][k] && !LAY.move[lv][k - 1]) a.push("움직이는 받침");
      if (LAY.rock[lv][k] && !LAY.rock[lv][k - 1]) a.push("떨어지는 돌 조심");
      if (LAY.spike[lv][k] && !LAY.spike[lv][k - 1]) a.push("밤송이 가시 조심");
      return a.join(" · ");
    }
    function update(dt) {
      T += dt; fx.update(dt); if (!over || G.win) tick(dt);
      var rows = s.H / ts(), want = L.clamp(G.p.y - rows * 0.38, 0, M.H - rows + 1.2); cam += (want - cam) * Math.min(1, dt * 6);
      dust.forEach(function (d) { d.t += dt; }); dust = dust.filter(function (d) { return d.t < 0.35; });
      s.hudSet("h", Math.round(Math.min(1, G.p.y / (M.goal.y)) * 100) + "%"); s.hudSet("c", G.coins + "/" + M.coins); s.hudSet("g", G.gems + "/" + M.gems);
    }
    /* 뒷벽 한 띠(세로 18칸, 되풀이): 성 안쪽 돌벽 + 하늘이 보이는 창 + 사다리·깃발·화로·항아리. 크기마다 한 번만 만듦 */
    var back = null, BH = 18;
    function backdrop() {
      var u = ts(), d = L.dpr(s.ctx), w = Math.round(s.W * d), h = Math.round(BH * u * d), sky = SKY.bg_asan_steam; if (back && back.width === w && back.height === h) return back;
      var need = ["tex_wall", "tex_wall_moss", "tex_wall_rough", "tex_roof_wall", "wj_slab", "wj_ladder", "road_flags", "fp_brazier"]; if (!sky || !sky.ok || !need.every(function (n) { var i = I(n); return i && i.ok; })) return null;
      back = document.createElement("canvas"); back.width = w; back.height = h; var b = back.getContext("2d"); b.scale(d, d); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = "high";
      var T2 = 1.5, R0 = ["tex_wall", "tex_wall_rough", "tex_wall", "tex_wall_moss", "tex_wall", "tex_wall", "tex_wall_rough", "tex_wall", "tex_wall", "tex_wall_moss", "tex_wall", "tex_wall_rough"];
      for (var r = 0; r < 12; r++) for (var c = 0; c < 6; c++) { var t = I(R0[r]); b.drawImage(t, 4, 4, t.width - 8, t.height - 8, c * T2 * u, r * T2 * u, T2 * u + 1, T2 * u + 1); }
      function win(x, y, ww, hh, k, lit) {   // 창: 하늘 그림 + 위 기와 + 아래 돌턱
        if (!lit) b.fillStyle = "#24160E"; if (!lit) b.fillRect((x - 0.12) * u, (y - 0.12) * u, (ww + 0.24) * u, (hh + 0.24) * u);
        if (lit) { var sw = sky.width * 0.42; b.drawImage(sky, sky.width * 0.1 + k * sky.width * 0.4, sky.height * (0.1 + k * 0.3), sw, sw * hh / ww, x * u, y * u, ww * u, hh * u); b.fillStyle = "rgba(34,20,44,.22)"; b.fillRect(x * u, y * u, ww * u, hh * u); return; }
        var rf = I("tex_roof_wall"); b.drawImage(rf, 4, 4, rf.width - 8, rf.height * 0.46, (x - 0.3) * u, (y - 0.75) * u, (ww + 0.6) * u, 0.85 * u);
        L.put(b, I("wj_slab"), (x + ww / 2) * u, (y + hh + 0.75) * u, (ww + 0.7) * u, 0.95 * u);
      }
      win(1.7, 1.6, 2.2, 3.2, 0); win(5.1, 10.4, 2.2, 3.2, 1);
      for (var k = 0; k < 4; k++) L.put(b, I("wj_ladder"), 6.2 * u, (8.4 - k * 1.5) * u, 1.15 * u, 1.6 * u, {});
      L.put(b, I("road_flags"), 3 * u, 9.4 * u, 2.6 * u, null, {}); L.put(b, I("wj_slab"), 2.4 * u, 14.4 * u, 2 * u, 0.9 * u); L.put(b, I("fp_brazier"), 2.4 * u, 13.8 * u, 0.95 * u, null);
      L.put(b, I("wj_slab"), 6.1 * u, 17.4 * u, 2 * u, 0.9 * u); L.put(b, I("onggi_brown"), 5.7 * u, 16.8 * u, 0.85 * u, null); L.put(b, I("onggi_dark"), 6.5 * u, 16.85 * u, 0.75 * u, null);
      b.fillStyle = "rgba(34,20,44,.56)"; b.fillRect(0, 0, s.W, BH * u);
      win(1.7, 1.6, 2.2, 3.2, 0, 1); win(5.1, 10.4, 2.2, 3.2, 1, 1);
      return back;
    }
    function draw() {
      var c = s.ctx, u = ts(), rows = s.H / u, x, y; c.save(); fx.applyShake(c); c.imageSmoothingEnabled = false;
      var bk = backdrop();
      if (bk) { var bh = BH * u, by = (cam * u * 0.55) % bh; for (y = by - bh; y < s.H; y += bh) if (y + bh > 0) c.drawImage(bk, 0, Math.round(y), s.W, bh); } else { c.fillStyle = "#3B2A3A"; c.fillRect(0, 0, s.W, s.H); }
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
      for (y = Math.max(0, Math.floor(cam)); y <= Math.min(M.H - 1, cam + rows); y++) for (x = 0; x < 9; x++) if (M.rows[y][x] === "#") L.put(c, I((y < M.H - 1 && M.rows[y + 1][x] !== "#") || (x * 7 + y * 13) % 9 === 0 ? "wj_block_moss" : "wj_block"), (x + 0.5) * u, sy(y) + 0.5, u + 1, u + 1);
      // 벽 안쪽 가장자리 그늘과 꼭대기 성가퀴: 길과 벽이 또렷이 나뉘어 보이게
      c.fillStyle = "rgba(20,10,20,.28)";
      for (y = Math.max(1, Math.floor(cam)); y <= Math.min(M.H - 1, cam + rows); y++) { var rw = M.rows[y], li = rw.indexOf("."), ri = rw.lastIndexOf("."); c.fillRect(li * u, sy(y + 1), u * 0.14, u + 1); c.fillRect((ri + 1 - 0.14) * u, sy(y + 1), u * 0.14, u + 1); }
      for (y = Math.max(1, Math.floor(cam)); y <= Math.min(M.H - 1, cam + rows); y++) for (x = 1; x < 8; x++) if (M.rows[y][x] === "#" && M.rows[y - 1][x] !== "#") c.fillRect(x * u, sy(y), u, u * 0.16);
      [0, 8].forEach(function (x) { L.put(c, I("wj_crenel"), (x + 0.5) * u, sy(M.H) + 2, u * 1.04, u * 0.8); });
      // 12-23 [2-2] 받침(토끼 그림은 몸 상자보다 0.72칸 아래에 그려지므로 받침도 그만큼 아래)
      // 12-25 [16]: 받침은 벽마다 자리가 다르고(g.x), 움직이는 받침은 위아래로, 무너질 때가 되면 흔들리고, 무너지면 3초 동안 없음
      M.ledges.forEach(function (g, i) {
        if (!G.live(i)) return; var yy = sy(G.ledgeY(g, G.T) - 0.78); if (yy < -u || yy > s.H + u) return;
        var mine = G.onL === i && g.hold, left = mine ? g.hold - (G.T - G.since) : 9, jx = left < 0.6 ? Math.sin(T * 50) * u * 0.05 : 0;
        L.put(c, I("wj_slab"), (g.x - g.side * 0.109) * u + jx, yy, u * 1.0, null, { alpha: left < 0.6 ? 0.55 + 0.45 * Math.abs(Math.sin(T * 12)) : 1 });
        if (g.amp) { c.fillStyle = "rgba(255,230,140,.85)"; c.fillRect((g.x - g.side * 0.109) * u - u * 0.3, yy + u * 0.2, u * 0.6, u * 0.06); }   // 움직이는 받침 표시(밑줄)
      });
      // 12-25: 새 금화(v13_wj_coin, 앞·비스듬·옆·반대 비스듬 4칸)가 있으면 칸을 돌려 그림(납작하게 누르지 않음)
      var C13 = (window.ASSET_MANIFEST || {}).v13_wj_coin && K.image("v13_wj_coin");
      M.items.forEach(function (q, i) { if (!G.got[i] && !q.g && C13 && C13.ok) { var fw = C13.width / 4, fr = Math.floor(((T * 3 + q.y) / (Math.PI / 2)) % 4 + 4) % 4, cw = u * 0.72, ch = cw * C13.height / fw, cy = sy(q.y - 0.36) + Math.sin(T * 3 + i) * u * 0.05; c.imageSmoothingEnabled = false; c.drawImage(C13, fr * fw + 1, 0, fw - 2, C13.height, q.x * u - cw / 2, cy - ch / 2, cw, ch); return; }
        if (!G.got[i]) { var k = q.g ? 1 : Math.abs(Math.cos(T * 3 + q.y)); L.put(c, I(q.g ? "wj_gem" : "wj_coin"), q.x * u, sy(q.y - 0.36) + Math.sin(T * 3 + i) * u * 0.05, u * 0.66 * Math.max(0.25, k), u * 0.68); } });
      if (M.goal) L.put(c, I("wj_goal"), M.goal.x * u, sy(M.goal.y - 0.2), u * 1.5);
      M.traps.forEach(function (q) { var a = G.trapAt(q, G.T), im = q.k === "burr" ? "wj_burr" : q.k === "stone" || q.k === "rock" ? "wj_stone" : "wj_tile", w = u * (q.k === "burr" ? 1.05 : 1.1); if ((q.k === "tile" || q.k === "rock") && !a.r && !a.warn) return; L.put(c, I(im), (a.x + (a.warn ? Math.sin(T * 40) * 0.05 : 0)) * u, sy(a.y - 0.42), w, null, { rot: q.k === "tile" ? (a.warn ? 0 : a.a) : 0, flip: q.k === "stone" && a.d > 0 }); });
      dust.forEach(function (d) { L.put(c, I("fx_dust"), d.x * u, sy(d.y) + u * 0.1, u * (0.6 + d.t), null, { alpha: 1 - d.t / 0.35 }); });
      var p = G.p, h = u * 1.5, w = h * 166 / 200, pose = G.hurt > 0 ? "wj_rabbit_hurt" : p.st === "cling" ? "wj_rabbit_cling" : p.st === "air" ? (p.vy > -2 ? "wj_rabbit_jump" : "wj_rabbit_fall") : G.win ? "wj_rabbit_stand" : "wj_rabbit_walk_" + (1 + Math.floor(T * 9) % 3);
      if (pose === "wj_rabbit_jump") pose = "wj_rabbit_walk_3";   // 점프 그림에는 벽 조각이 붙어 있어 공중에서는 달리는 그림을 씀
      var px = p.x * u, fl = p.st === "cling" ? p.side > 0 : p.st === "air" ? p.vx < 0 || (!p.vx && p.dir < 0) : p.dir < 0;
      if (p.st === "cling") px = (p.side < 0 ? Math.round(p.x - HW) : Math.round(p.x + HW)) * u - p.side * (w / 2 - w * 0.16);
      L.put(c, I(pose), px, sy(p.y) + h * 0.045, w, h, { flip: fl, rot: p.st === "air" && p.vy > -2 ? (fl ? 0.18 : -0.18) : 0 });
      fx.draw(c);
      if (T < 4) L.text(c, "돌 받침에 서면 눌러요! 금화 무지개를 따라가요", s.W / 2, s.H * 0.14, Math.max(15, s.W / 24));
      c.restore();
    }
    if (K.ff()) { var keep = botOn; botOn = true; tick(K.ff(), true); botOn = keep; cam = Math.max(0, G.p.y - 4); }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (l) { left = l; if (l === 15) api.say("15초 남았어요!", "point"); }, function () { if (over) return; over = true; L.end(api, fx, s, G.score(), "시간이 다 됐어요! 금화 " + G.coins + "개, " + Math.round(G.top / M.goal.y * 100) + "% 올라갔어요.", "good"); });
    api.say("돌 받침에 서면 눌러요. 금화 무지개를 따라 날아요!", "point");
  }
  run.Sim = Sim; run.solve = solve;   // 확인용
  (window.MissionTemplates = window.MissionTemplates || {}).lab_walljump = run;
})();
