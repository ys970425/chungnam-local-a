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
  var ARCS = 24, PER = 6, MARGIN = 1.1, XL = 1 + HW + 0.001, XR = 8 - HW - 0.001;
  function Map3(lv) {
    var cps = [], it = [], traps = [], ledges = [], BURR = lv === 2 ? [4, 10, 15, 21] : [];
    var x = XR, y = 1, side = 1, land = 1, peak = 1;
    for (var i = 0; i < ARCS; i++) {
      if (i % PER === 0) cps.push({ x: x, y: y, side: side });
      ledges.push({ y: y, side: side });
      // 받침에서 뛰는 길을 게임과 똑같은 걸음(STEP)으로 미리 돌림
      var vx = -side * WVX, vy = JVY, path = [];
      while (true) {
        vy = Math.max(-14, vy - GR * STEP); var nx = x + vx * STEP; y += vy * STEP;
        if (nx <= XL || nx >= XR) { x = nx <= XL ? XL : XR; break; }
        x = nx; path.push({ x: x, y: y });
      }
      land = y; side = -side;
      var top = 0; path.forEach(function (q, j) { if (q.y > path[top].y) top = j; });
      if (i === ARCS - 1) peak = path[top].y;
      [0.15, 0.32, 0.5, 0.68, 0.85].forEach(function (f, k) {
        var j = Math.round(f * (path.length - 1)), q = path[j];
        if (i === ARCS - 1 && j > top - 2) return;   // 마지막 무지개는 꼭대기(깃발)까지만
        it.push({ x: q.x, y: q.y + HH / 2, g: k === 2 && i % PER === PER - 1 });
      });
      // 고급 밤송이: 뛰는 벽에서 한 칸쯤 나온 곳, 무지개 시작보다 1칸 위 → 받침에 닿기 전에 서둘러 뛸 때만 닿음(앞뒤 무지개와는 1칸 넘게 떨어짐)
      if (BURR.indexOf(i) >= 0) { var m = path.filter(function (q) { return Math.abs(q.x - path[0].x) >= 0.95; })[0]; traps.push({ k: "burr", x: m.x, y: m.y + HH / 2 + 1.0 }); }
      y = land - MARGIN;   // 다음 받침: 내려앉은 곳보다 조금 아래
    }
    var goal = { x: 4.5, y: peak - 0.08 }, H = Math.ceil(goal.y) + 6, rows = ["#########"];   // 마지막 무지개를 타면 꼭대기
    for (var r = 1; r < H; r++) rows.push("#.......#");
    return { rows: rows, cps: cps, items: it, traps: traps, ledges: ledges, goal: goal, H: H, coins: it.filter(function (q) { return !q.g; }).length, gems: it.filter(function (q) { return q.g; }).length };
  }
  function Sim(lv) {
    var M = Map3(lv), G = { M: M, lv: lv, n: 0, T: 0, cp: 0, coins: 0, gems: 0, hurt: 0, hurts: 0, top: 1, win: false, ev: [], got: {}, p: { x: XR, y: 1, vx: 0, vy: 0, dir: -1, side: 1, st: "cling" } };   // 처음부터 오른쪽 벽에 붙어 있음
    var SL = D.slide[lv] * 1.6, WALK = 3;   // 받침까지 내려오는 빠르기(초급 0.7초 · 고급 0.4초쯤 기다림)
    function B(x, y) { if (x < 0 || x > 8) return true; var r = M.rows[y]; return y < 0 || !!(r && r[x] === "#"); }
    function box(x, y) { for (var i = Math.floor(x - HW); i <= Math.floor(x + HW); i++) for (var j = Math.floor(y + 0.001); j <= Math.floor(y + HH); j++) if (B(i, j)) return true; return false; }
    G.trapAt = function (q, T) {
      if (q.k === "burr") return { x: q.x, y: q.y, r: 0.4 };
      if (q.k === "stone") { var w = q.x1 - q.x0, v = D.stone[lv], u = (T * v) % (2 * w); return { x: q.x0 + (u < w ? u : 2 * w - u), y: q.y, r: 0.42, d: u < w ? 1 : -1, a: T * v / 0.45 }; }
      var t = T % D.tile[lv]; return { x: q.x, y: q.y - Math.max(0, t - 0.9) * 6.5, r: t > 0.9 && t < 2.3 ? 0.38 : 0, warn: t <= 0.9, a: t * 4 };
    };
    G.onLedge = function () { var p = G.p; return p.st === "cling" && M.ledges.some(function (g) { return g.side === p.side && Math.abs(g.y - p.y) < 0.02; }); };
    G.can = function () { return G.hurt <= 0 && G.p.st !== "air"; };
    function floorY(p) { var f = M.cps[G.cp].y; M.ledges.forEach(function (g) { if (g.side === p.side && g.y <= p.y + 1e-6 && g.y > f) f = g.y; }); return f; }
    G.jump = function () {
      var p = G.p; if (!G.can()) return false;
      if (p.st === "cling") { p.dir = -p.side; p.vx = p.dir * WVX; p.vy = JVY; G.ev.push("wall"); } else { p.vx = p.dir * WVX; p.vy = JVY; G.ev.push("jump"); }
      p.st = "air"; return true;
    };
    G.step = function () {
      var p = G.p, dt = STEP; G.n++; G.T = G.n * STEP; if (G.win) return;
      if (G.hurt > 0) { G.hurt -= dt; if (G.hurt <= 0) { var c = M.cps[G.cp]; p.y = c.y; p.vx = p.vy = 0; p.side = c.side; p.dir = -c.side; p.st = "cling"; p.x = c.x; } return; }
      if (p.st === "walk") {
        var nx = p.x + p.dir * WALK * dt; if (box(nx, p.y)) { p.side = p.dir; p.st = "cling"; G.ev.push("stick"); } else if ( !B(Math.floor(nx + p.dir * HW), Math.floor(p.y - 0.1))) p.dir = -p.dir; else p.x = nx;
      } else if (p.st === "cling") {
        p.y = Math.max(floorY(p), p.y - SL * dt); if (box(p.x, p.y)) { p.y = Math.floor(p.y) + 1; p.st = "walk"; p.dir = -p.side; }
        else if (!B(Math.floor(p.x + p.side * (HW + 0.1)), Math.floor(p.y + HH * 0.6))) { p.st = "air"; p.vx = 0; p.vy = 0; }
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
      for (i = 0; i < M.traps.length; i++) { var a = G.trapAt(M.traps[i], G.T); if (a.r && Math.hypot(a.x - p.x, a.y - cy) < a.r + 0.13) { G.hurt = 0.9; G.hurts++; G.ev.push("hurt"); return; } }
    }
    G.save = function () { return { n: G.n, T: G.T, cp: G.cp, top: G.top, win: G.win, hurt: G.hurt, hurts: G.hurts, p: Object.assign({}, G.p) }; };
    G.load = function (q) { G.n = q.n; G.T = q.T; G.cp = q.cp; G.top = q.top; G.win = q.win; G.hurt = q.hurt; G.hurts = q.hurts; G.p = Object.assign({}, q.p); G.ev.length = 0; };
    G.score = function () { return Math.min(1000, Math.round(600 * G.coins / M.coins + 25 * G.gems + (G.win ? 300 : 250 * Math.min(1, G.top / M.goal.y)))); };
    return G;
  }
  /* 길 찾기: 붙어 있을 때 0.1초마다 "뛰기/기다리기"를 골라 안 다치고 꼭대기까지. 찾은 길 = 뛸 때의 걸음 번호 */
  function solve(lv, all) {
    var G = Sim(lv), open = [{ s: G.save(), path: [] }], seen = {}, n = 0;
    while (open.length && n++ < (all ? 250000 : 60000)) {
      var bi = open.length - 1; if (all && n % 2) bi = (n * 7919) % open.length; else for (var i = Math.max(0, open.length - 400); i < open.length; i++) if (open[i].s.p.y - open[i].s.T * 0.25 > open[bi].s.p.y - open[bi].s.T * 0.25) bi = i;
      var c = open.splice(bi, 1)[0];
      for (var a = 0; a < 2; a++) {
        G.load(c.s); var path = c.path; if (a) { if (!G.can()) continue; G.jump(); path = path.concat(G.n); }
        var k = 0; do { G.step(); k++; } while (!G.win && G.hurt <= 0 && (G.p.st === "air" ? k < 400 : k < 6));
        if (G.win && all) { if (G.M.items.every(function (q, i) { return G.got[i]; })) break; continue; }
        if (G.win) { G.path = path; return { ok: true, sec: G.T, jumps: path.length, path: path, n: n }; }
        if (G.hurt > 0 || G.T > 100) continue;
        var key = [Math.round(G.p.y * 4), Math.round(G.p.x * 4), G.p.st, G.p.dir, Math.round(G.T * 5) % 100].join(); if (seen[key]) continue; seen[key] = 1;
        open.push({ s: G.save(), path: path });
      }
    }
    if (all) return { got: Object.keys(G.got).length, items: G.M.items.length, miss: G.M.items.filter(function (q, i) { return !G.got[i]; }).map(function (q) { return [q.x, q.y, q.g].join(); }) };
    return { ok: false, n: n, top: Math.max.apply(null, Object.keys(seen).map(function (k) { return +k.split(",")[0] / 4; })) };
  }
  /* 붙은 뒤 lo~hi 초 사이에 아무렇게나 누르는 사람 40명: 완주·높이·부딪힘·금화 */
  function crowd(lv, lo, hi, ledge) { var win = 0, up = 0, hurts = 0, coins = 0, n = 40; for (var i = 0; i < n; i++) { var B = Sim(lv), rn = L.rng(i + 1), w = lo; while (B.T < DUR && !B.win) { var on = !ledge || B.M.ledges.some(function (g) { return g.side === B.p.side && Math.abs(g.y - B.p.y) < 0.02; }); if (B.can() && on) { if ((w -= STEP) <= 0) { B.jump(); w = lo + rn() * (hi - lo); } } B.step(); B.ev.length = 0; } win += B.win ? 1 : 0; up += B.top / B.M.goal.y; hurts += B.hurts; coins += B.coins / B.M.coins; } return win + "/40 완주, 평균 " + Math.round(Math.min(100, up / 0.4)) + "% 높이, 부딪힘 " + (hurts / n).toFixed(1) + ", 금화 " + Math.round(coins / 0.4) + "%"; }
  L.checks.walljump = function () { return [0, 1, 2].map(function (lv) { var r = solve(lv), a = solve(lv, 1); return { lv: lv, "받침에 선 뒤 누르는 사람": crowd(lv, 0.05, 0.4, 1), "서둘러 누르는 사람(0~0.15초)": crowd(lv, 0.0, 0.15), "아무 때나 누르는 사람(0.1~0.7초)": crowd(lv, 0.1, 0.7), items: a.got + '/' + a.items, miss: a.miss, ok: r.ok, sec: r.sec && +r.sec.toFixed(1), jumps: r.jumps, n: r.n, top: r.top, rows: Map3(lv).H }; }); };

  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 1.2, aspectPhone: 1.35, flex: 1.1, flexPhone: 1.35 }), fx = K.fx6(), G = Sim(lv), M = (run.cur = G).M, acc = 0, over = false, cam = 0, T = 0, pool = null, left = DUR, bw = 0.15, botOn = L.bot(), dust = [];   // 자동(시연·확인): 받침에 선 뒤 0.15초에 누름
    var I = L.imgs("wj_block wj_block_moss wj_burr wj_coin wj_gem wj_goal wj_stone wj_tile wj_rabbit_cling wj_rabbit_fall wj_rabbit_hurt wj_rabbit_jump wj_rabbit_stand wj_rabbit_walk_1 wj_rabbit_walk_2 wj_rabbit_walk_3 fx_dust tex_wall tex_wall_moss tex_wall_rough tex_roof_wall wj_slab wj_crenel wj_ladder wj_hay fp_brazier road_flags fp_flag_yellow fp_flag_blue bird_magpie_1 bird_magpie_2 onggi_brown onggi_dark"), SKY = K.sprites(["bg_asan_steam"]);
    s.hudDefs([{ id: "c", icon: "v10_wj_coin", text: "0" }, { id: "g", icon: "v10_wj_gem", text: "0" }, { id: "h", icon: "v10_wj_goal", text: "0%" }]);
    function press() { if (!over) pool = D.early[lv]; }
    api.cleanup(K.keys({ " ": press, ArrowUp: press, Enter: press }));
    K.holdButtons(s.controls, [{ id: "j", label: "뛰기 ▲", cls: "wide" }], function (id, on) { if (on) press(); });
    s.canvas.style.touchAction = "none"; s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); press(); });
    function ts() { return s.W / 9; }
    function sy(y) { return s.H - (y - cam) * ts(); }
    function tick(dt, quiet) {
      acc += dt; while (acc >= STEP) {
        acc -= STEP;
        if (botOn) { if (G.can() && G.onLedge()) { if ((bw -= STEP) <= 0) { G.jump(); bw = 0.15; } } else bw = 0.15; }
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
      if (e === "cp") { K.sfx("win"); fx.judge(s.W / 2, s.H * 0.35, "great", (G.cp + 1) + "번째 구간!"); api.say("여기서부터 다시 할 수 있어요!", "cheer"); }
      if (e === "hurt") { K.sfx("hit"); fx.shake(0.6); fx.judge(x, y - 30, "miss"); }
      if (e === "win") { over = true; L.end(api, fx, s, G.score(), "꼭대기에 올랐어요! 금화 " + G.coins + "/" + M.coins + "개, 보석 " + G.gems + "개", "clear"); }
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
      c.fillStyle = "rgba(20,10,20,.28)"; c.fillRect(u, 0, u * 0.14, s.H); c.fillRect(s.W - u * 1.14, 0, u * 0.14, s.H);
      for (y = Math.max(1, Math.floor(cam)); y <= Math.min(M.H - 1, cam + rows); y++) for (x = 1; x < 8; x++) if (M.rows[y][x] === "#" && M.rows[y - 1][x] !== "#") c.fillRect(x * u, sy(y), u, u * 0.16);
      [0, 8].forEach(function (x) { L.put(c, I("wj_crenel"), (x + 0.5) * u, sy(M.H) + 2, u * 1.04, u * 0.8); });
      // 12-23 [2-2] 받침(토끼 그림은 몸 상자보다 0.72칸 아래에 그려지므로 받침도 그만큼 아래)
      M.ledges.forEach(function (g) { var yy = sy(g.y - 0.78); if (yy < -u || yy > s.H + u) return; L.put(c, I("wj_slab"), (g.side > 0 ? 8 - 0.45 : 1 + 0.45) * u, yy, u * 1.0, null); });
      // 12-25: 새 금화(v13_wj_coin, 앞·비스듬·옆·반대 비스듬 4칸)가 있으면 칸을 돌려 그림(납작하게 누르지 않음)
      var C13 = (window.ASSET_MANIFEST || {}).v13_wj_coin && K.image("v13_wj_coin");
      M.items.forEach(function (q, i) { if (!G.got[i] && !q.g && C13 && C13.ok) { var fw = C13.width / 4, fr = Math.floor(((T * 3 + q.y) / (Math.PI / 2)) % 4 + 4) % 4, cw = u * 0.72, ch = cw * C13.height / fw, cy = sy(q.y - 0.36) + Math.sin(T * 3 + i) * u * 0.05; c.imageSmoothingEnabled = false; c.drawImage(C13, fr * fw + 1, 0, fw - 2, C13.height, q.x * u - cw / 2, cy - ch / 2, cw, ch); return; }
        if (!G.got[i]) { var k = q.g ? 1 : Math.abs(Math.cos(T * 3 + q.y)); L.put(c, I(q.g ? "wj_gem" : "wj_coin"), q.x * u, sy(q.y - 0.36) + Math.sin(T * 3 + i) * u * 0.05, u * 0.66 * Math.max(0.25, k), u * 0.68); } });
      if (M.goal) L.put(c, I("wj_goal"), (M.ledges[M.ledges.length - 1].side > 0 ? 1.8 : 7.2) * u, sy(M.goal.y - 0.2), u * 1.5);
      M.traps.forEach(function (q) { var a = G.trapAt(q, G.T), im = q.k === "burr" ? "wj_burr" : q.k === "stone" ? "wj_stone" : "wj_tile", w = u * (q.k === "burr" ? 1.05 : 1.1); if (q.k === "tile" && !a.r && !a.warn) return; L.put(c, I(im), (a.x + (a.warn ? Math.sin(T * 40) * 0.05 : 0)) * u, sy(a.y - 0.42), w, null, { rot: q.k === "tile" ? (a.warn ? 0 : a.a) : 0, flip: q.k === "stone" && a.d > 0 }); });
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
