/* 실험 4. 성벽 벽 점프 — 단추 하나. 저절로 걷고, 벽에 붙어 미끄러지고, 누르면 반대쪽 벽으로 뜀. 손으로 만든 구간 4개
   칸 글자: # 벽돌, o 동전, g 보석, ^ 밤송이(초급은 하나 걸러 하나), x 밤송이(고급만), S 굴러오는 돌(왼쪽에서), Z 굴러오는 돌(오른쪽에서), T 기와가 떨어지는 곳, F 깃발 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DUR = 90, STEP = 1 / 60, GR = 30, JVY = 13.5, WVX = 9.5, HW = 0.34, HH = 0.95;
  var SEC = [[   // 1구간(맨 아래): 벽 점프 익히기 — 쉴 턱이 왼쪽·오른쪽으로 번갈아 있고, 보석은 왼쪽 턱 바로 밑에 숨어 있음
    "#.......#", "#..ooo..#", "#.......#", "#.......#", "#....####", "#..o....#", "#.......#", "#.....o.#",
    "#.......#", "####....#", "#g......#", "#.......#", "#....o..#", "#.......#", "#..o....#", "#.......#",
    "#....####", "#.......#", "#..o....#", "#.......#", "#....o..#", "#.......#", "#...o...#"], [   // 2구간: 가운데 기둥 — 왼쪽 좁은 길은 안전하고 동전이 많지만 느림, 오른쪽 넓은 길은 밤송이가 있지만 빠름. 그 위는 밤송이 지그재그
    "#.......#", "#..o.o..#", "#.......#", "#.......#", "#.......#", "#...g...#", "#......^#", "#.......#",
    "#.......#", "#^......#", "#.......#", "####....#", "#.......#", "#..#....#", "#o.#..o.#", "#..#...^#",
    "#o.#....#", "#..#.o..#", "#o.#....#", "#..#...x#", "#o.#....#", "#..#..o.#", "#..#....#", "#.......#",
    "#....o..#", "#.......#", "####....#"], [   // 3구간: 구르는 돌 두 층 — 아래층은 오른쪽 틈, 위층은 왼쪽 틈으로 빠져나감. 사이에 밤송이와 보석
    "#.......#", "#...o...#", "#......Z#", "#..######", "#.......#", "#.o.....#", "#.......#", "#.......#",
    "#.g....^#", "#.......#", "#.......#", "#..o....#", "#S......#", "######..#", "#.......#", "#.....o.#",
    "#.......#", "#...o...#", "#.......#", "#..o....#", "#.......#", "####....#"], [   // 4구간(꼭대기): 기와가 떨어지는 줄 두 곳을 때맞춰 지나고, 마지막은 밤송이 사이로
    "#.......#", "#...F...#", "#..###..#", "#.......#", "#.o...o.#", "#.......#", "#^......#", "#.......#",
    "#...g...#", "#......^#", "#.......#", "#.T.....#", "#.......#", "#..o.o..#", "#.......#", "#....####",
    "#.......#", "#.....T.#", "#..o....#", "#.......#", "#x......#", "#.......#", "#.....o.#", "#.......#",
    "####....#"]];
  function Map3(lv) {
    var rows = ["#########"], cps = [{ x: 2, y: 1 }], it = [], traps = [], nb = 0, goal = null, all = [];
    SEC.forEach(function (S, si) {   // 아래부터 쌓음. 줄 번호 0 = 바닥
      var base = all.length + 1; if (si) cps.push({ x: 2, y: base + 1 });
      for (var r = S.length - 1; r >= 0; r--) all.push(S[r]);
    });
    all.forEach(function (row, i) {
      var y = i + 1, o = ""; for (var x = 0; x < 9; x++) {
        var ch = row[x], s = "."; if (ch === "#") s = "#";
        if (ch === "o" || ch === "g") it.push({ x: x + 0.5, y: y + 0.5, g: ch === "g" });
        if ((ch === "^" && (lv || nb++ % 2 === 0)) || (ch === "x" && lv === 2)) traps.push({ k: "burr", x: x + 0.5, y: y + 0.5 });
        if (ch === "S") traps.push({ k: "stone", x0: x + 0.6, x1: 5.4, y: y + 0.5 });
        if (ch === "Z") traps.push({ k: "stone", x0: 3.6, x1: x + 0.4, y: y + 0.5 });
        if (ch === "T" && lv) traps.push({ k: "tile", x: x + 0.5, y: y + 0.5 });
        if (ch === "F") goal = { x: x + 0.5, y: y };
        o += s;
      }
      rows.push(o);
    });
    return { rows: rows, cps: cps, items: it, traps: traps, goal: goal, H: rows.length };
  }
  function Sim(lv) {
    var M = Map3(lv), G = { M: M, lv: lv, n: 0, T: 0, cp: 0, coins: 0, gems: 0, hurt: 0, hurts: 0, top: 1, win: false, ev: [], got: {}, p: { x: 2, y: 1, vx: 0, vy: 0, dir: 1, st: "walk" } };
    var SL = [1.1, 1.6, 2.2][lv], WALK = [2.6, 3, 3.4][lv];
    function B(x, y) { if (x < 0 || x > 8) return true; var r = M.rows[y]; return y < 0 || !!(r && r[x] === "#"); }
    function box(x, y) { for (var i = Math.floor(x - HW); i <= Math.floor(x + HW); i++) for (var j = Math.floor(y + 0.001); j <= Math.floor(y + HH); j++) if (B(i, j)) return true; return false; }
    G.trapAt = function (q, T) {
      if (q.k === "burr") return { x: q.x, y: q.y, r: 0.4 };
      if (q.k === "stone") { var w = q.x1 - q.x0, v = [1.3, 1.8, 2.3][lv], u = (T * v) % (2 * w); return { x: q.x0 + (u < w ? u : 2 * w - u), y: q.y, r: 0.42, d: u < w ? 1 : -1, a: T * v / 0.45 }; }
      var t = T % 3.4; return { x: q.x, y: q.y - Math.max(0, t - 0.9) * 6.5, r: t > 0.9 && t < 2.3 ? 0.38 : 0, warn: t <= 0.9, a: t * 4 };
    };
    G.can = function () { return G.hurt <= 0 && G.p.st !== "air"; };
    G.jump = function () {
      var p = G.p; if (!G.can()) return false;
      if (p.st === "cling") { p.dir = -p.side; p.vx = p.dir * WVX; p.vy = JVY; G.ev.push("wall"); } else { p.vx = p.dir * 5.2; p.vy = JVY; G.ev.push("jump"); }
      p.st = "air"; return true;
    };
    G.step = function () {
      var p = G.p, dt = STEP; G.n++; G.T = G.n * STEP; if (G.win) return;
      if (G.hurt > 0) { G.hurt -= dt; if (G.hurt <= 0) { var c = M.cps[G.cp]; p.x = c.x; p.y = c.y; p.vx = p.vy = 0; p.dir = 1; p.st = "walk"; } return; }
      if (p.st === "walk") {
        var nx = p.x + p.dir * WALK * dt; if (box(nx, p.y) || !B(Math.floor(nx + p.dir * HW), Math.floor(p.y - 0.1))) p.dir = -p.dir; else p.x = nx;
      } else if (p.st === "cling") {
        p.y -= SL * dt; if (box(p.x, p.y)) { p.y = Math.floor(p.y) + 1; p.st = "walk"; p.dir = -p.side; }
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
      for (var i = M.cps.length - 1; i > G.cp; i--) if (p.st === "walk" && p.y >= M.cps[i].y - 0.01) { G.cp = i; G.ev.push("cp"); break; }
      M.items.forEach(function (q, i) { if (!G.got[i] && Math.abs(q.x - p.x) < 0.75 && Math.abs(q.y - cy) < 0.85) { G.got[i] = 1; if (q.g) G.gems++; else G.coins++; G.ev.push(q.g ? "gem" : "coin"); } });
      if (M.goal && Math.abs(M.goal.x - p.x) < 1 && p.y >= M.goal.y - 0.05 && p.y < M.goal.y + 1.2) { G.win = true; G.ev.push("win"); return; }
      for (i = 0; i < M.traps.length; i++) { var a = G.trapAt(M.traps[i], G.T); if (a.r && Math.hypot(a.x - p.x, a.y - cy) < a.r + 0.3) { G.hurt = 0.9; G.hurts++; G.ev.push("hurt"); return; } }
    }
    G.save = function () { return { n: G.n, T: G.T, cp: G.cp, top: G.top, win: G.win, hurt: G.hurt, hurts: G.hurts, p: Object.assign({}, G.p) }; };
    G.load = function (q) { G.n = q.n; G.T = q.T; G.cp = q.cp; G.top = q.top; G.win = q.win; G.hurt = q.hurt; G.hurts = q.hurts; G.p = Object.assign({}, q.p); G.ev.length = 0; };
    G.score = function (left) { return Math.round((G.win ? 560 : 0) + (G.win ? Math.min(160, left * 5) : G.top / M.H * 430) + G.coins * 9 + G.gems * 30); };
    return G;
  }
  /* 길 찾기: 붙어 있을 때 0.1초마다 "뛰기/기다리기"를 골라 안 다치고 꼭대기까지. 찾은 길 = 뛸 때의 걸음 번호 */
  function solve(lv, all) {
    var G = Sim(lv), open = [{ s: G.save(), path: [] }], seen = {}, n = 0;
    while (open.length && n++ < 60000) {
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
  L.checks.walljump = function () { return [0, 1, 2].map(function (lv) { var r = solve(lv), a = solve(lv, 1); return { lv: lv, items: a.got + '/' + a.items, miss: a.miss, ok: r.ok, sec: r.sec && +r.sec.toFixed(1), jumps: r.jumps, n: r.n, top: r.top, rows: Map3(lv).H }; }); };

  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 1.2, aspectPhone: 1.35, flex: 1.1, flexPhone: 1.35 }), fx = K.fx6(), G = Sim(lv), M = G.M, acc = 0, over = false, cam = 0, T = 0, pool = null, left = DUR, bot = L.bot() || K.ff() ? solve(lv).path || [] : [], bi = 0, botOn = L.bot(), dust = [];
    var I = L.imgs("wj_block wj_block_moss wj_burr wj_coin wj_gem wj_goal wj_stone wj_tile wj_rabbit_cling wj_rabbit_fall wj_rabbit_hurt wj_rabbit_jump wj_rabbit_stand wj_rabbit_walk_1 wj_rabbit_walk_2 wj_rabbit_walk_3 fx_dust tex_wall tex_wall_moss tex_wall_rough tex_roof_wall wj_slab wj_crenel wj_ladder wj_hay fp_brazier road_flags fp_flag_yellow fp_flag_blue bird_magpie_1 bird_magpie_2 onggi_brown onggi_dark"), SKY = K.sprites(["bg_asan_steam"]);
    s.hudDefs([{ id: "h", icon: "v10_wj_goal", text: "0%" }, { id: "c", icon: "v10_wj_coin", text: "0" }, { id: "g", icon: "v10_wj_gem", text: "0" }]);
    function press() { if (!over) pool = 0.14; }   // 조금 일찍 눌러도 받아 줌(0.14초)
    api.cleanup(K.keys({ " ": press, ArrowUp: press, Enter: press }));
    K.holdButtons(s.controls, [{ id: "j", label: "뛰기 ▲", cls: "wide" }], function (id, on) { if (on) press(); });
    s.canvas.style.touchAction = "none"; s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); press(); });
    function ts() { return s.W / 9; }
    function sy(y) { return s.H - (y - cam) * ts(); }
    function tick(dt, quiet) {
      acc += dt; while (acc >= STEP) {
        acc -= STEP;
        if (botOn) { if (bi < bot.length && G.n >= bot[bi]) { G.jump(); bi++; } }
        else if (pool !== null) { if (G.jump()) pool = null; else if ((pool -= STEP) <= 0) pool = null; }
        G.step();
        if (!quiet) G.ev.forEach(event); G.ev.length = 0;
      }
    }
    function event(e) {
      var x = G.p.x * ts(), y = sy(G.p.y + 0.6);
      if (e === "coin" || e === "gem") { fx.pop(x, y - 20, e === "gem" ? "보석 +30" : "+9", e === "gem" ? "#A8F0B0" : "#FFE066"); fx.burst(x, y, 4, "gold"); K.sfx("coin"); }
      if (e === "jump" || e === "wall" || e === "land") dust.push({ x: G.p.x, y: G.p.y, t: 0 });
      if (e === "cp") { fx.judge(s.W / 2, s.H * 0.35, "great", (G.cp + 1) + "번째 구간!"); api.say("여기서부터 다시 할 수 있어요!", "cheer"); }
      if (e === "hurt") { fx.shake(0.6); fx.judge(x, y - 30, "miss"); }
      if (e === "win") { over = true; L.end(api, fx, s, G.score(left), "꼭대기에 올랐어요! 동전 " + G.coins + "개, 보석 " + G.gems + "개", "clear"); }
    }
    function update(dt) {
      T += dt; fx.update(dt); if (!over || G.win) tick(dt);
      var rows = s.H / ts(), want = L.clamp(G.p.y - rows * 0.38, 0, M.H - rows + 1.2); cam += (want - cam) * Math.min(1, dt * 6);
      dust.forEach(function (d) { d.t += dt; }); dust = dust.filter(function (d) { return d.t < 0.35; });
      s.hudSet("h", Math.round(Math.min(1, G.p.y / (M.goal.y)) * 100) + "%"); s.hudSet("c", G.coins); s.hudSet("g", G.gems + "/" + M.items.filter(function (q) { return q.g; }).length);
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
      M.items.forEach(function (q, i) { if (!G.got[i]) { var k = q.g ? 1 : Math.abs(Math.cos(T * 3 + q.y)); L.put(c, I(q.g ? "wj_gem" : "wj_coin"), q.x * u, sy(q.y - 0.36) + Math.sin(T * 3 + i) * u * 0.05, u * 0.66 * Math.max(0.25, k), u * 0.68); } });
      if (M.goal) L.put(c, I("wj_goal"), M.goal.x * u, sy(M.goal.y) + 2, u * 1.5);
      M.traps.forEach(function (q) { var a = G.trapAt(q, G.T), im = q.k === "burr" ? "wj_burr" : q.k === "stone" ? "wj_stone" : "wj_tile", w = u * (q.k === "burr" ? 1.05 : 1.1); if (q.k === "tile" && !a.r && !a.warn) return; L.put(c, I(im), (a.x + (a.warn ? Math.sin(T * 40) * 0.05 : 0)) * u, sy(a.y - 0.42), w, null, { rot: q.k === "tile" ? (a.warn ? 0 : a.a) : 0, flip: q.k === "stone" && a.d > 0 }); });
      dust.forEach(function (d) { L.put(c, I("fx_dust"), d.x * u, sy(d.y) + u * 0.1, u * (0.6 + d.t), null, { alpha: 1 - d.t / 0.35 }); });
      var p = G.p, h = u * 1.5, w = h * 166 / 200, pose = G.hurt > 0 ? "wj_rabbit_hurt" : p.st === "cling" ? "wj_rabbit_cling" : p.st === "air" ? (p.vy > -2 ? "wj_rabbit_jump" : "wj_rabbit_fall") : G.win ? "wj_rabbit_stand" : "wj_rabbit_walk_" + (1 + Math.floor(T * 9) % 3);
      if (pose === "wj_rabbit_jump") pose = "wj_rabbit_walk_3";   // 점프 그림에는 벽 조각이 붙어 있어 공중에서는 달리는 그림을 씀
      var px = p.x * u, fl = p.st === "cling" ? p.side > 0 : p.st === "air" ? p.vx < 0 || (!p.vx && p.dir < 0) : p.dir < 0;
      if (p.st === "cling") px = (p.side < 0 ? Math.round(p.x - HW) : Math.round(p.x + HW)) * u - p.side * (w / 2 - w * 0.16);
      L.put(c, I(pose), px, sy(p.y) + h * 0.045, w, h, { flip: fl, rot: p.st === "air" && p.vy > -2 ? (fl ? 0.18 : -0.18) : 0 });
      fx.draw(c);
      if (T < 4) L.text(c, "벽에 붙으면 눌러서 반대쪽으로!", s.W / 2, s.H * 0.14, Math.max(15, s.W / 24));
      c.restore();
    }
    if (K.ff()) { var keep = botOn; botOn = true; tick(K.ff(), true); botOn = keep; cam = Math.max(0, G.p.y - 4); }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (l) { left = l; if (l === 15) api.say("15초 남았어요!", "point"); }, function () { if (over) return; over = true; L.end(api, fx, s, G.score(0), "시간이 다 됐어요! " + Math.round(G.top / M.goal.y * 100) + "% 올라갔어요.", "good"); });
    api.say("단추 하나로 뛰어요. 벽에 붙으면 반대쪽으로 뛰어요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_walljump = run;
})();
