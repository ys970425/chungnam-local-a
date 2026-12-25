/* 실험 3. 읍성 1인칭 탐험 — 한 줄씩 빛을 쏘아 벽까지 거리를 재는 방식(레이캐스팅). 낮은 해상도로 그려 키움
   깃발 3개를 모으면 성문이 열림. 거위는 "지나지 않아도 모두 갈 수 있는 길"에서만 왔다 갔다 함(자동 검사로 확인) */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var F0 = L.D.fort, SIZE = F0.size;
  /* 우물 문제(서산). 다른 지역에서 쓸 때는 config.quiz 로 바꿈. 보기의 맨 앞이 정답(화면에서는 섞임). 출처는 docs/보고서.md */
  var QUIZ = [
    { q: "서산 6쪽마늘은 언제 심을까요?", a: ["10월", "1월", "4월", "7월"], ex: "10월 초쯤 심어 이듬해 6월에 거두어요." },
    { q: "서산 뜸부기쌀은 어느 곳의 물로 기를까요?", a: ["천수만", "예당호", "탑정호", "삽교호"], ex: "서산 뜸부기쌀은 천수만 물로 길러요." },
    { q: "서산 앞바다에서 감태를 뜯는 때는 언제일까요?", a: ["추운 겨울", "더운 여름", "비 많은 장마철", "단풍 드는 가을"], ex: "12월에서 3월까지 추운 때에 뜯어요." },
    { q: "서산이 전국 생산량의 33%를 차지하는 농산물은 무엇일까요?", a: ["생강", "감자", "당근", "고구마"], ex: "서산은 우리나라에서 생강이 많이 나는 곳이에요." },
    { q: "서산 6쪽마늘은 언제 거둘까요?", a: ["6월", "1월", "3월", "12월"], ex: "가을에 심어 이듬해 6월에 거두어요." }
  ];
  var D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function bfs(M, sx, sy, block) {
    var n = M.n, dist = new Int32Array(n * n).fill(-1), q = [sy * n + sx]; dist[q[0]] = 0;
    for (var h = 0; h < q.length; h++) { var c = q[h], x = c % n, y = (c / n) | 0; D4.forEach(function (d) { var k = (y + d[1]) * n + x + d[0]; if (!M.w[k] && dist[k] < 0 && !(block && block[k])) { dist[k] = dist[c] + 1; q.push(k); } }); }
    return dist;
  }
  function build(lv, seed) {
    for (var tryN = 0; tryN < 60; tryN++) {
      var rnd = L.rng(seed * 101 + tryN), n = SIZE[lv], M = { n: n, w: new Uint8Array(n * n).fill(1) }, st = [[1, 1]], i, k; M.w[n + 1] = 0;
      while (st.length) {
        var t = st[st.length - 1], o = D4.filter(function (d) { var x = t[0] + d[0] * 2, y = t[1] + d[1] * 2; return x > 0 && y > 0 && x < n - 1 && y < n - 1 && M.w[y * n + x]; });
        if (!o.length) { st.pop(); continue; }
        var d = o[Math.floor(rnd() * o.length)]; M.w[(t[1] + d[1]) * n + t[0] + d[0]] = 0; M.w[(t[1] + d[1] * 2) * n + t[0] + d[0] * 2] = 0; st.push([t[0] + d[0] * 2, t[1] + d[1] * 2]);
      }
      // 막다른 길을 줄이고 돌아갈 길을 만듦
      var open = Math.round(n * n / 14), g = 0;
      while (open > 0 && g++ < 900) { var x = 1 + Math.floor(rnd() * (n - 2)), y = 1 + Math.floor(rnd() * (n - 2)); k = y * n + x; if (!M.w[k]) continue; var h = !M.w[k - 1] && !M.w[k + 1] && M.w[k - n] && M.w[k + n], v = !M.w[k - n] && !M.w[k + n] && M.w[k - 1] && M.w[k + 1]; if (h || v) { M.w[k] = 0; open--; } }
      var dist = bfs(M, 1, 1), far = [];
      for (i = 0; i < n * n; i++) if (dist[i] >= 4 && (i % n) % 2 && ((i / n) | 0) % 2) far.push(i);
      // 깃발: 서로 멀리, 문: 바깥 벽(오른쪽이나 아래) 중 먼 곳
      var flags = [], cand = far.slice().sort(function (a, b) { return dist[b] - dist[a]; });
      for (i = 0; i < cand.length && flags.length < 3; i++) { var c = cand[i]; if (flags.every(function (f) { return Math.abs(f % n - c % n) + Math.abs(((f / n) | 0) - ((c / n) | 0)) >= n * 0.45; })) flags.push(c); }
      if (flags.length < 3) continue;
      var gate = null; for (i = n - 2; i > 1 && !gate; i -= 1) if (!M.w[i * n + n - 2] && flags.indexOf(i * n + n - 2) < 0) gate = { k: i * n + n - 1, from: i * n + n - 2 };
      if (!gate) continue;
      M.w[gate.k] = 9;
      // 벽 무늬: 1 돌, 2 이끼, 3 거친 돌, 4 기와 담
      for (i = 0; i < n * n; i++) if (M.w[i] === 1) { var r = rnd(); M.w[i] = r < 0.5 ? 1 : r < 0.72 ? 2 : r < 0.86 ? 3 : 4; }
      // 거위: 길 3칸을 막아도 모든 깃발·문에 갈 수 있는 곳에만
      var geese = [], blocked = {}, must = flags.concat([gate.from]);
      for (g = 0; g < 500 && geese.length < F0.geese[lv]; g++) {
        var s = Math.floor(rnd() * n * n), dr = rnd() < 0.5 ? 1 : n, cells = [s, s + dr, s + 2 * dr];
        if (cells.some(function (q) { return q >= n * n || M.w[q] || blocked[q] || must.indexOf(q) >= 0 || dist[q] < 4; })) continue;
        var b = Object.assign({}, blocked); cells.forEach(function (q) { b[q] = 1; }); var ds = bfs(M, 1, 1, b);
        if (must.every(function (m) { return ds[m] >= 0; })) { blocked = b; geese.push({ a: cells[0], b: cells[2], p: rnd(), dir: 1 }); }
      }
      var used = must.concat(Object.keys(blocked).map(Number)), deco = [], chest = [];
      far.forEach(function (c) { if (used.indexOf(c) < 0 && rnd() < 0.5) { if (chest.length < 2) chest.push(c); else if (deco.length < 3) deco.push({ c: c, id: "fp_brazier" }); } });
      // 우물: 깃발로 가는 길 위 외길을 막음. 문제를 맞히면 사라짐
      var well = [], way = {}; flags.forEach(function (f) { var q = f; while (dist[q] > 0) { way[q] = 1; q = [q - 1, q + 1, q - n, q + n].filter(function (z) { return dist[z] === dist[q] - 1; })[0]; } });
      var wc = Object.keys(way).map(Number).filter(function (q) { return dist[q] >= 4 && must.indexOf(q) < 0 && !blocked[q] && chest.indexOf(q) < 0 && !deco.some(function (o) { return o.c === q; }) && [q - 1, q + 1, q - n, q + n].filter(function (z) { return !M.w[z]; }).length === 2; });
      while (wc.length && well.length < F0.wells[lv]) { var wq = wc.splice(Math.floor(rnd() * wc.length), 1)[0]; if (well.every(function (o) { return Math.abs(o % n - wq % n) + Math.abs(((o / n) | 0) - ((wq / n) | 0)) >= 5; })) well.push(wq); }
      M.well = well;
      M.flags = flags; M.gate = gate; M.geese = geese; M.blocked = blocked; M.deco = deco; M.chest = chest; M.dist = dist;
      // 꾸미기(길을 막지 않음): 벽 쪽에 붙은 작은 물건, 담 위로 솟은 소나무
      var prop = [], tree = [], PR = ["onggi_brown", "road_stones", "onggi_dark", "road_hay", "onggi_gray", "obs_rock", "road_crate"], keep = must.concat(chest, well, deco.map(function (q) { return q.c; }), [n + 1]);
      for (i = 0; i < n * n; i++) {
        var X = i % n, Y = (i / n) | 0;
        if (!M.w[i] && keep.indexOf(i) < 0 && rnd() < 0.42) { var wd = D4.filter(function (d) { var v = M.w[(Y + d[1]) * n + X + d[0]]; return v && v !== 9; }); if (wd.length) { var e = wd[Math.floor(rnd() * wd.length)], sh = (rnd() - 0.5) * 0.5; prop.push({ x: X + 0.5 + e[0] * 0.39 + (e[1] ? sh : 0), y: Y + 0.5 + e[1] * 0.39 + (e[0] ? sh : 0), id: PR[Math.floor(rnd() * PR.length)] }); } }
        if (M.w[i] && M.w[i] !== 9 && rnd() < 0.16) tree.push({ x: X + 0.5, y: Y + 0.5, h: 1.75 + rnd() * 0.5 });
      }
      for (i = 0; i < n; i += 2) [[i, -1.6], [i, n + 1.6], [-1.6, i], [n + 1.6, i]].forEach(function (q) { if (rnd() < 0.75) tree.push({ x: q[0] + rnd(), y: q[1], h: 2.6 + rnd() }); });
      M.prop = prop; M.tree = tree;
      return M;
    }
    return null;
  }
  function route(M, seed) {   // 거위 길을 안 지나고 깃발 셋 → 문까지 가장 짧은 걸음 수
    var best = 1e9, F = M.flags, P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], n = M.n, ds = F.map(function (f) { return bfs(M, f % n, (f / n) | 0, M.blocked); }), d0 = bfs(M, 1, 1, M.blocked); void seed;
    P.forEach(function (p) { var a = d0[F[p[0]]], b = ds[p[0]][F[p[1]]], c = ds[p[1]][F[p[2]]], e = ds[p[2]][M.gate.from]; if (Math.min(a, b, c, e) >= 0) best = Math.min(best, a + b + c + e); });
    return best;
  }
  L.checks.fort = function () {
    return [0, 1, 2].map(function (lv) {
      var n = 300, ok = 0, mx = 0, g = 0, w = 0;
      for (var i = 0; i < n; i++) { var M = build(lv, i + 1); if (!M) continue; var r = route(M); if (r < 1e8) { ok++; mx = Math.max(mx, r); } g += M.geese.length; w += M.well.length; }
      return { lv: lv, n: n, ok: ok, maxSteps: mx, maxSec: +(mx / SPEED).toFixed(0), geese: +(g / n).toFixed(1), wells: +(w / n).toFixed(1), limit: F0.dur[lv] };
    });
  };
  var SPEED = 2.5, TURN = 1.9;

  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), DUR = F0.dur[lv], s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.15, flex: 1.0, flexPhone: 1.35 }), lo = L.low(s, 300), fx = K.fx6(), M = build(lv, L.seed() + 1), n = M.n, T = 0, over = false, BOT = L.bot();
    var I = L.imgs("v12_fort_gate_1 v12_fort_gate_2 v12_fort_gate_3 v12_fort_gate_4 v12_fort_gate_5 v12_fort_shield v12_fort_compass v12_fort_coins v12_fort_boots v12_fort_snail v12_fort_fog tex_wall tex_wall_moss tex_wall_rough tex_roof_wall tex_gate tex_floor tex_cobble race_sky fp_flag_red fp_flag_blue fp_flag_yellow v12_fort_goose_walk_1 v12_fort_goose_walk_2 v12_fort_goose_chase_1 v12_fort_goose_chase_2 fp_brazier fp_well fp_chest onggi_brown onggi_dark onggi_gray road_stones road_hay road_crate road_pine obs_rock bird_magpie_1 bird_magpie_2"), WT = [null, ["tex_wall", "tex_wall", "tex_wall"], ["tex_wall_moss", "tex_wall", "tex_wall_moss"], ["tex_wall_rough", "tex_wall_rough", "tex_wall_rough"], ["tex_roof_wall", "tex_wall", "tex_wall"]];
    var P = { x: 1.5, y: 1.5, a: 0 }, FL = M.flags.map(function (c, i) { return { c: c, id: ["fp_flag_red", "fp_flag_blue", "fp_flag_yellow"][i], got: false }; }), CH = M.chest.map(function (c) { return { c: c, got: false }; }), WL = M.well.map(function (c) { return { c: c, got: false }; }), QS = (cfg.quiz || QUIZ).slice().sort(function () { return Math.random() - 0.5; }), asked = 0, seen = {}, backs = 0, safe = 0, bonus = 0, leftT = DUR, img, buf, zb, gc = document.createElement("canvas");
    for (var a0 = 0; a0 < 4; a0++) if (!M.w[(1 + D4[a0][1]) * n + 1 + D4[a0][0]]) { P.a = a0 * Math.PI / 2; break; }
    var startAngle = P.a, returned = 0, drag = null;
    s.hudDefs([{ id: "flag", icon: "v10_fp_flag_red", text: "0/3" }, { id: "gate", icon: "v10_tex_gate", text: "닫힘" }]);
    var keys = {}, buttons = {}, map = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", w: "u", s: "d", a: "l", d: "r" }, km = { _hold: true };
    function enabled() { return !K.paused && !document.hidden && !over && !opening; }
    function held(id) { return buttons[id] || Object.keys(map).some(function (k) { return map[k] === id && keys[k]; }) ? 1 : 0; }
    Object.keys(map).forEach(function (k) { km[k] = function (on) { keys[k] = on && enabled(); }; }); api.cleanup(K.keys(km));
    var btns = K.holdButtons(s.controls, [{ id: "l", label: "◀ 돌기" }, { id: "u", label: "▲ 앞으로" }, { id: "d", label: "▼ 뒤로" }, { id: "r", label: "돌기 ▶" }], function (id, on) {
      buttons[id] = on && enabled();
      if (!buttons[id]) btns[id].classList.remove("on");
    });
    function clearInput() {
      drag = null; keys = {}; buttons = {};
      Object.keys(btns).forEach(function (id) { btns[id].classList.remove("on"); });
    }
    function onPauseKey(e) { if (e.key === "Escape" || e.key === "p" || e.key === "P" || e.key === "ㅔ") clearInput(); }
    function onPauseClick(e) { if (e.target.closest(".pause-btn, .pause-go")) clearInput(); }
    window.addEventListener("blur", clearInput);
    document.addEventListener("visibilitychange", clearInput);
    document.addEventListener("keydown", onPauseKey, true);
    document.addEventListener("click", onPauseClick, true);
    api.cleanup(function () {
      window.removeEventListener("blur", clearInput);
      document.removeEventListener("visibilitychange", clearInput);
      document.removeEventListener("keydown", onPauseKey, true);
      document.removeEventListener("click", onPauseClick, true);
    });
    s.canvas.style.touchAction = "none";
    s.canvas.addEventListener("pointerdown", function (e) {
      if (drag || !enabled() || e.button !== 0) return;
      e.preventDefault(); drag = { id: e.pointerId, x: s.toLocal(e).x };
      try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    });
    s.canvas.addEventListener("pointermove", function (e) {
      if (!drag || drag.id !== e.pointerId || !enabled()) return;
      var x = s.toLocal(e).x; P.a -= (x - drag.x) / s.W * 2.4; drag.x = x;
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (v) {
      s.canvas.addEventListener(v, function (e) { if (drag && drag.id === e.pointerId) drag = null; });
    });
    s.onResize = function () { lo.fit(); }; if (Store.testMode) { L.G = P; L.GM = M; }
    function solid(x, y) { var c = Math.floor(y) * n + Math.floor(x); return M.w[c] > 0 || WL.some(function (q) { return !q.got && q.c === c; }); }
    function well(q) {
      function done() { q.got = true; fx.judge(s.W / 2, s.H * 0.4, "great", "우물이 사라졌어요!"); K.sfx("item"); }
      if (BOT || stepBot) return done();
      clearInput(); L.quiz(api, QS[asked++ % QS.length], "우물이 낸 문제 · 맞히면 길이 열려요", done);
    }
    function got() { return FL.filter(function (f) { return f.got; }).length; }
    function move(dx, dy) { var r = 0.34; if (!solid(P.x + dx + Math.sign(dx) * r, P.y - r) && !solid(P.x + dx + Math.sign(dx) * r, P.y + r)) P.x += dx; if (!solid(P.x - r, P.y + dy + Math.sign(dy) * r) && !solid(P.x + r, P.y + dy + Math.sign(dy) * r)) P.y += dy; }
    function near(c, r) { return Math.hypot(c % n + 0.5 - P.x, ((c / n) | 0) + 0.5 - P.y) < r; }
    function goose(g) { var ax = g.a % n + 0.5, ay = ((g.a / n) | 0) + 0.5, bx = g.b % n + 0.5, by = ((g.b / n) | 0) + 0.5; return { x: ax + (bx - ax) * g.p, y: ay + (by - ay) * g.p }; }
    var random = L.rng(L.seed() + 224), effects = {}, opening = 0;
    var names = {shield:"무적", compass:"길 안내", coins:"+50점", boots:"빠르게", snail:"느리게", fog:"좁은 시야"};
    function active(k) { return effects[k] > T; }
    function treasure() {
      var k = Object.keys(names)[Math.floor(random() * 6)];
      if (k === "coins") bonus++;
      if (k === "snail") delete effects.boots;
      if (k === "boots") delete effects.snail;
      effects[k] = T + (k === "snail" || k === "fog" ? 5 : k === "coins" ? 1.5 : 3);
      fx.pop(s.W / 2, s.H * 0.55, "상자 · " + names[k]);
      K.sfx("item");
    }
    // 가까운 깃발로 통하는 길의 다음 칸. 거위가 다니는 길은 피한다.
    function heading() {

      var tg = FL.filter(function (f) { return !f.got; }), bd = 1e9, goal = M.gate.from, cx = Math.floor(P.x), cy = Math.floor(P.y), ds;
      tg.forEach(function (f) { var d = bfs(M, f.c % n, (f.c / n) | 0, M.blocked)[cy * n + cx]; if (d >= 0 && d < bd) { bd = d; goal = f.c; } });
      ds = bfs(M, goal % n, (goal / n) | 0, M.blocked); var bx = P.x, by = P.y, best = ds[cy * n + cx];
      if (best === 0 && goal === M.gate.from) { bx = n; by = cy + 0.5; } else D4.forEach(function (d) { var k = (cy + d[1]) * n + cx + d[0]; if (ds[k] >= 0 && ds[k] < best) { best = ds[k]; bx = cx + d[0] + 0.5; by = cy + d[1] + 0.5; } });
      var da = Math.atan2(by - P.y, bx - P.x) - P.a;
      return Math.atan2(Math.sin(da), Math.cos(da));
    }
    function bot(dt) {
      var da = heading();
      P.a += L.clamp(da, -TURN * dt, TURN * dt);
      return Math.abs(da) < 0.3 ? 1 : 0;
    }
    function step(dt) {
      if (opening) { opening += dt; if (opening >= 2.4) finish(true); return; }
      if (dt <= 0) return;
      T += dt; leftT -= dt; if (safe > 0) safe -= dt; if (returned > 0) returned -= dt;
      var speed = SPEED * (active("snail") ? 0.5 : active("boots") ? 1.45 : 1);
      var f = held("u") - held("d"); if (BOT || stepBot) f = bot(dt); else P.a += (held("r") - held("l")) * TURN * dt;
      if (f) move(Math.cos(P.a) * f * speed * (f < 0 ? 0.7 : 1) * dt, Math.sin(P.a) * f * speed * (f < 0 ? 0.7 : 1) * dt);
      var c = Math.floor(P.y) * n + Math.floor(P.x); seen[c] = 1;
      FL.forEach(function (q) { if (!q.got && near(q.c, 0.55)) { q.got = true; fx.judge(s.W / 2, s.H * 0.4, "great", "깃발 " + got() + "/3"); K.sfx("item"); api.say(got() === 3 ? "깃발을 다 모았어요! 이제 성문을 찾아요." : "깃발을 찾았어요! " + (3 - got()) + "개 남았어요.", "cheer"); } });
      var closeWell = WL.find(function (q) { return !q.got && near(q.c, 0.95); });
      if (closeWell) { well(closeWell); if (K.paused) return; }
      CH.forEach(function (q) { if (!q.got && near(q.c, 0.55)) { q.got = true; treasure(); } });
      M.geese.forEach(function (g) {
        var o0 = goose(g); g.mad = T >= 10 && safe <= 0 && Math.hypot(o0.x - P.x, o0.y - P.y) < 3; g.p += g.dir * dt * F0.gooseV[lv] * (g.mad ? F0.chase[lv] : 1); if (g.p > 1) { g.p = 1; g.dir = -1; } if (g.p < 0) { g.p = 0; g.dir = 1; }
        var o = goose(g);
        if (safe <= 0 && !active("shield") && Math.hypot(o.x - P.x, o.y - P.y) < 0.45) {
          P.x = P.y = 1.5; P.a = startAngle; c = n + 1; safe = returned = 2; backs++;
          clearInput();
          fx.judge(s.W / 2, s.H * 0.4, "miss", "꽥! 처음 자리로");
          api.say("거위를 만나 처음 자리로 돌아왔어요. 깃발은 그대로예요.", "sad");
        }
      });
      if (got() === 3 && Math.floor(P.y) * n + n - 2 === M.gate.from && c === M.gate.from && P.x > n - 1.55) { opening = 0.001; K.sfx("item"); api.say("성문이 열려요!", "cheer"); }
      else if (c === M.gate.from && got() < 3 && P.x > n - 1.55 && !(T < (step.n || 0))) { step.n = T + 3; api.say("성문이 잠겨 있어요. 깃발 " + (3 - got()) + "개를 더 찾아요!", "point"); }
    }
    /* 바닥 무늬 16가지(네 쪽 중 어디가 길인지)를 줄인 단계마다 한 번만 만듦: 가운데는 흙길, 벽 쪽은 돌을 깐 길(경계는 조금 울퉁불퉁) */
    var floors = null, fcell = null;
    function makeFloors(FT, FD) {
      floors = FT.map(function (F, l) {
        var m = F.n, out = [], E = FD[l];
        for (var v = 0; v < 16; v++) { var d = new Uint32Array(m * m); for (var y = 0; y < m; y++) for (var x = 0; x < m; x++) {
          var ux = (x + 0.5) / m, uy = (y + 0.5) / m, j = (((ux * 11) & 1) ^ ((uy * 11) & 1)) * 0.05, a = 0.24 + j, b = 0.76 - j, ix = ux > a && ux < b, iy = uy > a && uy < b;
          d[y * m + x] = (ix && iy || iy && (ux <= a ? v & 1 : v & 2) || ix && (uy <= a ? v & 4 : v & 8) ? E : F).d[y * m + x]; } out.push(d); }
        return { n: m, v: out };
      });
      fcell = new Uint8Array(n * n); for (var i = 0; i < n * n; i++) { var X = i % n, Y = (i / n) | 0; fcell[i] = (X > 0 && !M.w[i - 1] ? 1 : 0) | (X < n - 1 && !M.w[i + 1] ? 2 : 0) | (Y > 0 && !M.w[i - n] ? 4 : 0) | (Y < n - 1 && !M.w[i + n] ? 8 : 0); }
    }
    var stepBot = false;
    function finish(win) { if (over) return; over = true; L.end(api, fx, s, win ? 560 + Math.min(300, Math.max(0, leftT) * 8) + bonus * 50 + (backs ? 0 : 40) : got() * 130 + bonus * 50, win ? "성문을 나왔어요! " + Math.round(T) + "초 걸렸어요." : "시간이 다 됐어요! 깃발 " + got() + "개를 찾았어요.", win ? "clear" : "good"); }
    function mirror(t) { if (!t._m) { var m = document.createElement("canvas"), q = m.getContext("2d"); m.width = t.width; m.height = t.height; q.translate(t.width, 0); q.scale(-1, 1); q.drawImage(t, 0, 0); t._m = m; } return t._m; }
    function draw() {
      var W = lo.W, H = lo.H, x = lo.ctx, TX = WT.map(function (t, i) { return t ? L.wall("w" + i, t.map(I), 1) : null; }), TD = WT.map(function (t, i) { return t ? L.wall("w" + i, t.map(I), 0.8) : null; }), GR = [I("tex_wall"), I("tex_wall"), I("tex_wall")], GT = L.wall("gate", GR, 1, I("tex_gate")), FT = floors || L.mips(I("tex_cobble"), 0.95, 4, 2), FD = floors || L.mips(I("tex_floor"), 1, 4, 2), sky = I("race_sky");
      if (!TX[1] || !TX[2] || !TX[4] || !GT || !FT || !FD || !sky || !sky.ok) return;
      if (!floors) makeFloors(FT, FD);
      if (!img || img.width !== W || img.height !== H) { img = x.createImageData(W, H); buf = new Uint32Array(img.data.buffer); zb = new Float32Array(W); gc.width = W; gc.height = H; }
      buf.fill(0);
      var lastK = -1, lastU = 0, ca = Math.cos(P.a), sa = Math.sin(P.a), fov = (W > H ? 0.74 : 0.5) * (active("fog") ? 0.6 : 1), px = -sa * fov, py = ca * fov, hz = H / 2, pr = W / 2 / fov, i, y;
      // 바닥
      for (y = Math.ceil(hz); y < H; y++) {
        var d = 0.5 * pr / (y - hz + 0.5); if (d > 14) continue; var lm = Math.min(7, Math.max(0, Math.round(Math.log2(d * 256 / pr) + 0.6))), F = floors[lm], fn = F.n, FV = F.v, N1 = n - 1, fx0 = P.x + d * (ca - px), fy0 = P.y + d * (sa - py), sx = d * 2 * px / W, sy = d * 2 * py / W, o = y * W;
        for (i = 0; i < W; i++) { if (fx0 > 0 && fy0 > 0 && fx0 < n && fy0 < n) { var ix = fx0 | 0, iy = fy0 | 0; buf[o + i] = FV[fcell[iy * n + ix]][((fy0 - iy) * fn | 0) * fn + ((fx0 - ix) * fn | 0)]; } fx0 += sx; fy0 += sy; }
      }
      // 벽
      for (i = 0; i < W; i++) {
        var cm = 2 * (i + 0.5) / W - 1, rx = ca + px * cm, ry = sa + py * cm, mx = Math.floor(P.x), my = Math.floor(P.y), ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry), stx = rx < 0 ? -1 : 1, sty = ry < 0 ? -1 : 1, sdx = (rx < 0 ? P.x - mx : mx + 1 - P.x) * ddx, sdy = (ry < 0 ? P.y - my : my + 1 - P.y) * ddy, side = 0, w = 0, gd = 0;
        while (!w && gd++ < 60) { if (sdx < sdy) { sdx += ddx; mx += stx; side = 0; } else { sdy += ddy; my += sty; side = 1; } w = M.w[my * n + mx]; }
        var dist = Math.max(0.05, side ? sdy - ddy : sdx - ddx), hh = pr / dist, u = side ? P.x + dist * rx : P.y + dist * ry; u -= Math.floor(u); zb[i] = dist;
        // 세로로 줄어든 만큼, 비스듬히 볼 때 가로로 촘촘해진 만큼 가운데 더 큰 쪽에 맞는 단계를 고름
        var mp = w === 9 ? GT : (side ? TD : TX)[w], n0 = mp[0].n, wk = mx * 4 + my * 4096 + side, du = wk === lastK ? Math.min(Math.abs(u - lastU), 0.2) * n0 : 0; lastK = wk; lastU = u;
        var q = mp[Math.min(mp.length - 1, Math.max(0, Math.round(Math.log2(Math.max(n0 / hh, du * 0.7)) + 0.15)))], tu = Math.min(q.n - 1, Math.floor(u * q.n)), y0 = hz - hh / 2, ya = Math.max(0, Math.ceil(y0)), yb = Math.min(H, Math.ceil(y0 + hh)), yt = y0;
        var dv = q.n / hh, vv = (ya - y0) * dv, qn = q.n, qd = q.d, oo = ya * W + i, vm = qn - 0.001;
        for (y = ya; y < yb; y++) { buf[oo] = qd[((vv < vm ? vv : vm) | 0) * qn + tu]; oo += W; vv += dv; }
        if (w < 4 || w === 9) { var cu = (u * 3) % 1; if (cu > 0.14 && cu < 0.86) { yt = y0 - hh * 0.13; for (y = Math.max(0, Math.ceil(yt)); y < Math.min(H, ya); y++) buf[y * W + i] = q.d[Math.min(q.n - 1, Math.max(0, Math.floor((y - yt) / hh * q.n))) * q.n + tu]; } }   // 성가퀴(담 위 톱니)
      }
      K.mirrorX(x, sky, { x: 4, y: 4, w: 910, h: 206 }, W, P.a / (Math.PI * 2) * Math.round(H * 0.56 * 1820 / 206), 0, Math.ceil(H * 0.56));
      // 하늘을 나는 까치 3마리(멀리, 보는 방향에 맞춰 움직임)
      for (i = 0; i < 3; i++) { var ba = (T * 0.05 * (i % 2 ? -1 : 1) + i * 2.1 + 0.6) - P.a; ba = Math.atan2(Math.sin(ba), Math.cos(ba)); if (Math.abs(ba) < 1.2) L.put(x, I("bird_magpie_" + (1 + Math.floor(T * 5 + i) % 2)), W / 2 * (1 + Math.tan(ba) / fov), H * (0.14 + i * 0.07) + Math.sin(T + i) * 3, H * 0.075, null, { flip: i % 2 === 0 }); }
      gc.getContext("2d").putImageData(img, 0, 0);
      // 담 너머 소나무: 통째로 그리고, 벽·땅 그림을 그 위에 덮음
      var pn = I("road_pine"); if (pn && pn.ok) M.tree.map(function (b) { var dx = b.x - P.x, dy = b.y - P.y; return { z: dx * ca + dy * sa, s: (-dx * sa + dy * ca) / fov, h: b.h }; }).sort(function (a, b) { return b.z - a.z; }).forEach(function (b) {
        if (b.z < 2.6 || b.z > 12) return; var h = b.h * pr / b.z, w = h * pn.width / pn.height * 0.8, sx = W / 2 * (1 + b.s / b.z), y = hz + 0.5 * pr / b.z - h; if (sx + w / 2 < 0 || sx - w / 2 > W || h > H * 5) return;
        var ch = L.chain(pn), k = 0; while (k < ch.length - 1 && ch[k + 1].width >= w) k++; x.globalAlpha = Math.min(1, (b.z - 2.6) / 0.7); x.drawImage(ch[k], Math.round(sx - w / 2), Math.round(y), Math.round(w), Math.round(h)); x.globalAlpha = 1;   // 아래쪽은 뒤에 덮는 벽 그림이 가림
      });
      x.drawImage(gc, 0, 0);   // 땅·벽을 나무 위에 덮음(경계에 틈이 안 생김)
      // 물건·거위: 먼 것부터, 벽에 가린 세로줄은 빼고
      var B = []; function add(c, id, h, up) { B.push({ x: c % n + 0.5, y: ((c / n) | 0) + 0.5, id: id, h: h, up: up || 0 }); }
      FL.forEach(function (f) { if (!f.got) add(f.c, f.id, 0.7, 0.03 + 0.03 * Math.sin(T * 3)); }); CH.forEach(function (f) { if (!f.got) add(f.c, "fp_chest", 0.36); }); M.deco.forEach(function (q) { add(q.c, q.id, 0.56); }); M.prop.forEach(function (q) { B.push({ x: q.x, y: q.y, id: q.id, h: /onggi/.test(q.id) ? 0.3 : 0.2, up: 0 }); });
      M.geese.forEach(function (g) { var o = goose(g); var e = (g.b - g.a === 2 ? [g.dir, 0] : [0, g.dir]), rt = -sa * e[0] + ca * e[1]; B.push({ x: o.x, y: o.y, id: "v12_fort_goose_" + (g.mad ? "chase_" : "walk_") + (1 + Math.floor(T * (g.mad ? 9 : 5)) % 2), h: 0.62, up: 0, flip: rt < 0 }); }); WL.forEach(function (q) { if (!q.got) add(q.c, "fp_well", 0.62); });
      B.forEach(function (b) { var dx = b.x - P.x, dy = b.y - P.y; b.z = dx * ca + dy * sa; b.s = (-dx * sa + dy * ca) / fov; });
      B.sort(function (a, b) { return b.z - a.z; }).forEach(function (b) {
        if (b.z < 0.2) return; var im = I(b.id); if (!im || !im.ok) return; var ch = L.chain(im), h = b.h * pr / b.z, w = h * im.width / im.height, sx = W / 2 * (1 + b.s / b.z), y = hz + 0.5 * pr / b.z - h - b.up * pr / b.z, k = 0; while (k < ch.length - 1 && ch[k + 1].width >= w) k++; var tx = ch[k]; if (b.flip) tx = mirror(tx); var l = Math.max(0, Math.floor(sx - w / 2)), r = Math.min(W, Math.ceil(sx + w / 2)), run0 = -1;
        for (var i = l; i <= r; i++) { var vis = i < r && b.z < zb[i]; if (vis && run0 < 0) run0 = i; if (!vis && run0 >= 0) { var u0 = L.clamp((run0 - sx + w / 2) / w, 0, 1), u1 = L.clamp((i - sx + w / 2) / w, 0, 1); if (u1 > u0) x.drawImage(tx, u0 * tx.width, 0, (u1 - u0) * tx.width, tx.height, run0, y, i - run0, h); run0 = -1; } }
      });
      var c = s.ctx; c.save(); lo.show(c);
      if (opening) {
        var frame = Math.min(5, Math.floor(opening / 0.4) + 1);
        var gate = I("v12_fort_gate_" + frame);
        if (!gate || !gate.ok) { c.restore(); return; }
        var w = Math.min(s.W, s.H * gate.width / gate.height) * (0.78 + 0.21 * Math.min(1, opening / 2.2));
        c.fillStyle = "rgba(33,20,9,.64)"; c.fillRect(0, 0, s.W, s.H);
        c.imageSmoothingEnabled = true;
        L.put(c, gate, s.W / 2, s.H / 2 + w * gate.height / gate.width / 2, w);
        fx.draw(c); c.restore(); return;
      }
      // 작은 지도(오른쪽 위): 지나온 길. 깃발은 표의 mapFlags 가 1 인 난이도만
      var ms = Math.min(s.W, s.H) * (K.isPhone() ? 0.36 : 0.3), q2 = ms / n, ox = s.W - ms - 14, oy = 26;
      c.fillStyle = "#3B2414"; c.fillRect(ox - 6, oy - 6, ms + 12, ms + 12); c.fillStyle = "#E8C98C"; c.fillRect(ox, oy, ms, ms);
      for (i = 0; i < n * n; i++) { var gx = i % n, gy = (i / n) | 0, known = seen[i]; if (M.w[i]) { c.fillStyle = M.w[i] === 9 ? "#C43D2B" : "#7A6A58"; c.fillRect(ox + gx * q2, oy + gy * q2, q2 + 0.6, q2 + 0.6); } else if (known) { c.fillStyle = "#F6E3BC"; c.fillRect(ox + gx * q2, oy + gy * q2, q2 + 0.6, q2 + 0.6); } }
      if (F0.mapFlags[lv]) FL.forEach(function (f) { if (!f.got) L.put(c, I(f.id), ox + (f.c % n + 0.5) * q2, oy + (((f.c / n) | 0) + 1) * q2, q2 * 1.1); });
      c.strokeStyle = "#206C43"; c.lineWidth = 2;
      c.strokeRect(ox + q2, oy + q2, q2, q2);
      c.save(); c.translate(ox + P.x * q2, oy + P.y * q2); c.rotate(P.a); c.fillStyle = "#C43D2B"; c.strokeStyle = "#3B2414"; c.lineWidth = 2; c.beginPath(); c.moveTo(q2 * 0.65, 0); c.lineTo(-q2 * 0.45, q2 * 0.42); c.lineTo(-q2 * 0.45, -q2 * 0.42); c.closePath(); c.fill(); c.stroke(); c.restore();
      if (T < 3.5 || returned > 0) {
        K.label(c, window.I18N && I18N.lang() === "en" ? "Start" : "출발", ox + q2 * 1.5, oy + ms + 16, { size: 13, bg: "#E1F0D0", color: "#205738" });
      }
      fx.draw(c);
      var y = 10, u = Math.max(26, Math.min(46, s.W * 0.07));
      Object.keys(effects).forEach(function (k) {
        if (!active(k)) return;
        var name = names[k];
        if (k === "compass") {
          var angle = heading();
          name = (got() === 3 ? "성문 " : "깃발 ") + (Math.abs(angle) < 0.35 ? "앞 ↑" : angle > 0 ? "오른쪽 →" : "왼쪽 ←");
        }
        L.put(c, I("v12_fort_" + k), u * 0.75, y + u, u, u);
        L.text(c, name + (k === "coins" ? "" : " " + Math.ceil(effects[k] - T) + "초"), u + Math.min(90,s.W*.21), y + u / 2, Math.max(13, u * 0.46), "#FFE669");
        y += u + 6;
      });
      if (T < 3.5 && returned <= 0) L.text(c, "깃발 3개를 찾아 성문으로!", s.W / 2, Math.max(oy + ms + 41, s.H * 0.16), Math.max(14, s.W / 44));
      c.restore();
    }
    if (K.ff()) { stepBot = true; K.fastForward(function (dt) { if (!over) step(dt); }, K.ff()); stepBot = false; }
    var loop = K.loop(function (dt) { fx.update(dt); if (!over) step(dt); s.hudSet("flag", got() + "/3"); s.hudSet("gate", opening ? "열림" : got() === 3 ? "성문으로" : "닫힘"); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 15) api.say("15초 남았어요!", "point"); }, function () { if (!opening) finish(false); });
    api.say("깃발 3개를 찾아요. 우물은 문제를 맞히면 사라져요. 거위는 피해 가요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_fort = run;
})();
