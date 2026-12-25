/* 실험 5. 연잎 징검다리(12차: 크로시로드처럼) — 앞·왼쪽·오른쪽으로 한 칸씩. 줄마다 다름:
   물 줄 = 연잎·통나무·나룻배가 흐르고 타면 같이 흘러감 / 땅 줄 = 소달구지·손수레·자전거 너구리가 지나감 / 잔디 줄 = 쉬는 곳. 끝없이 이어짐 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DUR = 75, COLS = 9, HOP = 0.14, SPAN = COLS + 5;   // SPAN = 물건이 도는 폭(화면 밖 2.5칸씩)
  /* 물건: w = 폭(칸), v = 빠르기(칸/초, 초·중·고급), n = 한 줄에 몇 개 */
  var WATER = {
    pad: { v: [0.42, 0.62, 0.85], n: [6, 5, 5], ids: ["v12_cr_lily_big", "v12_cr_lily_big", "v12_cr_lily_small"], w: [1.4, 1.4, 1.05] },
    log: { v: [0.5, 0.8, 1.15], n: [4, 4, 3], ids: ["v12_cr_log"], w: [2.3] },
    boat: { v: [0.55, 0.9, 1.3], n: [4, 4, 4], ids: ["v12_cr_boat"], w: [1.6] }
  }, ROAD = {
    ox: { v: [0.85, 1.3, 1.75], n: [2, 2, 3], id: "v12_cr_oxcart", w: 1.6 },
    cart: { v: [1.0, 1.6, 2.1], n: [2, 2, 3], id: "v12_cr_handcart", w: 1.4 },
    bike: { v: [1.5, 2.4, 3.2], n: [2, 2, 2], id: "v12_cr_bike", w: 1.05 }
  };
  function Sim(lv, seed) {
    var rnd = L.rng(seed), LN = [], G = { lv: lv, T: 0, r: 0, x: 4.5, fx: 4.5, fr: 0, hop: 0, face: "up", hearts: 3, best: 0, keys: 0, safe: 0, pad: null, last: { r: 0, x: 4.5 }, over: false, ev: [], next: null }, Q = [], dirn = rnd() < 0.5 ? 1 : -1, was = "";
    function pick(a) { return a[Math.floor(rnd() * a.length)]; }
    /* 다음 줄 묶음: 건너는 줄 몇 개 + 잔디. 초급은 잔디가 넉넉, 고급은 물 줄이 연달아 */
    function plan(n) {
      var wet = was === "water" ? rnd() < 0.35 : was === "road" ? rnd() < 0.75 : true, far = Math.min(1, n / 60), c;
      if (lv === 0) c = 1 + (rnd() < 0.35 + far * 0.3 ? 1 : 0); else if (lv === 1) c = 1 + Math.floor(rnd() * (2 + far)); else c = wet ? 2 + Math.floor(rnd() * (2 + far)) : 1 + Math.floor(rnd() * (2 + far));
      was = wet ? "water" : "road"; while (c-- > 0) Q.push(was); Q.push("grass"); if (lv === 0 ? rnd() < 0.65 : lv === 1 && rnd() < 0.25) Q.push("grass");
    }
    function lane(i) {
      while (LN.length <= i) {
        var n = LN.length, o = { k: "grass", v: 0, o: [], key: null }, hard = Math.min(1, Math.max(0, n - 10) / 60), x, q, pre = LN[n - 1];
        if (n === 2) o.k = "water";
        else if (n > 3) { if (!Q.length) plan(n); o.k = Q.shift(); }
        if (o.k === "grass") {
          if (n > 2) { var m = Math.floor(rnd() * 3), used = {}; if (pre.k === "water") m = Math.min(m, 1); while (m-- > 0) { x = Math.floor(rnd() * COLS); if (!used[x]) { used[x] = 1; o.o.push({ x: x + 0.5, id: "cr_stone" }); } } if (rnd() < 0.3) { x = Math.floor(rnd() * COLS); if (!used[x]) o.key = x + 0.5; } }
          if (pre && pre.k === "water" && rnd() < 0.7) o.deco = { s: o.key !== null ? (o.key > COLS / 2 ? 0 : 1) : rnd() < 0.5 ? 0 : 1, id: rnd() < 0.75 ? "v12_cr_lotus_bank" : "v12_cr_frog" };   // 물가 장식: 판 가장자리에 반쯤 걸쳐서만
        } else {
          dirn = -dirn; var T = o.k === "water" ? WATER : ROAD, name = pick(o.k === "water" ? (lv === 0 ? ["pad", "pad", "log"] : ["pad", "log", "boat"]) : (lv === 0 ? ["ox", "cart", "ox"] : ["ox", "cart", "bike"])), D = T[name]; if (o.k === "water" && pre.kind === name && name !== "pad") D = T[name = "pad"]; if (lv === 0 && n > 24 && o.k === "road" && rnd() < 0.3) D = T[name = "bike"];
          if (n === 2) D = T[name = "log"];
          var ease = 0.68 + 0.32 * Math.min(1, (n - 2) / 8);
          o.kind = name; o.v = dirn * D.v[lv] * ease * (0.85 + rnd() * 0.3 + hard * [0.15, 0.35, 0.45][lv]);
          var num = n === 2 ? 5 : D.n[lv], gap = SPAN / num, s0 = n === 2 ? COLS / 2 + 2.5 - o.v * 2 : rnd() * SPAN;
          for (q = 0; q < num; q++) {
            var j = D.ids ? Math.floor(rnd() * D.ids.length) : 0, w = D.ids ? D.w[j] : D.w;
            var shift = n === 2 ? 0 : (rnd() - 0.5) * Math.max(0, gap - w - 0.6) * 0.5;
            o.o.push({ x: s0 + q * gap + shift, w: w, id: D.ids ? D.ids[j] : D.id });
          }
        }
        LN.push(o);
      }
      return LN[i];
    }
    G.lane = lane;
    G.at = function (o, q, t) { var x = (q.x + o.v * t) % SPAN; return (x + SPAN) % SPAN - 2.5; };
    function padAt(r, x, t) { var o = lane(r), b = null, bd = 9; o.o.forEach(function (q) { var d = Math.abs(G.at(o, q, t) - x); if (d < q.w / 2 + 0.14 && d < bd) { bd = d; b = q; } }); return b; }
    function cartHit(r, x, t, m) { var o = lane(r); return o.o.some(function (q) { return Math.abs(G.at(o, q, t) - x) < q.w * 0.43 + m; }); }
    function stone(r, x) { return lane(r).o.some(function (q) { return Math.abs(q.x - x) < 0.5; }); }
    function cell(x) { return L.clamp(Math.floor(x) + 0.5, 0.5, COLS - 0.5); }
    G.go = function (d) {
      if (G.over || G.hurt > 0) return false; if (G.hop > 0) { G.next = d; return false; }   // 뛰는 동안 누른 것은 내려앉자마자
      var r = G.r + (d === "up" ? 1 : 0), x = G.x + (d === "left" ? -1 : d === "right" ? 1 : 0), o = lane(r); G.face = d;
      if (x < 0 || x > COLS) return false; if (o.k !== "water") x = cell(x); if (o.k === "grass" && stone(r, x)) { G.ev.push("block"); return false; }
      G.fx = G.x; G.fr = G.r; G.x = x; G.r = r; G.hop = HOP; G.pad = null; G.ev.push("hop"); return true;
    };
    function hurt(k) { if (G.safe > 0 && k === "cart") return; G.hearts--; G.hurt = 0.8; G.next = null; G.ev.push(k); G.hx = G.x; if (G.hearts <= 0) { G.over = true; G.ev.push("over"); } }
    G.step = function (dt) {
      G.T += dt; if (G.over) return; if (G.safe > 0) G.safe -= dt;
      if (G.hurt > 0) { G.hurt -= dt; if (G.hurt <= 0) { G.r = G.fr = G.last.r; G.x = G.fx = G.last.x; G.pad = null; G.safe = 1.2; G.face = "up"; } return; }
      var o = lane(G.r);
      if (G.hop > 0) {
        G.hop -= dt; if (G.hop > 0) return; G.hop = 0;
        if (o.k === "water") { var p = padAt(G.r, G.x, G.T); if (!p) return hurt("splash"); G.pad = p; G.off = G.x - G.at(o, p, G.T); var lim = Math.max(p.w * 0.22, p.w / 2 - 0.4); G.off = L.clamp(G.off, -lim, lim); }
        if (o.k === "grass") { G.last = { r: G.r, x: G.x }; if (o.key !== null && Math.abs(o.key - G.x) < 0.5) { o.key = null; G.keys++; G.ev.push("key"); } }
        if (G.r > G.best) { G.best = G.r; G.ev.push("new"); }
        if (G.next) { var d = G.next; G.next = null; if (G.pad) G.x = G.at(o, G.pad, G.T) + G.off; G.go(d); if (G.hop > 0) return; }
      }
      if (G.pad) { G.x = G.at(o, G.pad, G.T) + G.off; G.fx = G.x; if (G.x < -0.1 || G.x > COLS + 0.1) return hurt("splash"); }
      if (o.k === "road" && cartHit(G.r, G.x, G.T, 0.1)) hurt("cart");
    };
    /* bot: 몇 걸음 앞(시간까지)을 실제 규칙으로 따져 보고, 가장 멀리 안전하게 가는 쪽으로 */
    function ok(r, x, t, stay) {
      var o = lane(r); if (x < 0.1 || x > COLS - 0.1) return null;
      if (o.k === "grass") { x = cell(x); return stone(r, x) ? null : x; }
      if (o.k === "road") { x = cell(x); for (var k = 0; k <= stay; k += 0.1) if (cartHit(r, x, t + k, 0.25)) return null; return x; }
      var p = padAt(r, x, t); if (!p || Math.abs(G.at(o, p, t) - x) > p.w / 2 - 0.02) return null; var e = x + o.v * stay; return e < 0.25 || e > COLS - 0.25 ? null : x;
    }
    var GAP = 0.3;
    function look(r, x, t, dep) {   // 이 자리(r, x)에 t 에 서 있을 때 앞으로 얼마나 갈 수 있나
      if (!dep) return r; var o = lane(r), best = r - 0.5, x1 = x + o.v * (o.k === "water" ? GAP : 0), y;
      y = ok(r + 1, x1, t + GAP, GAP); if (y !== null) { best = Math.max(best, look(r + 1, y, t + GAP, dep - 1)); if (best >= r + dep) return best; }
      if (ok(r, x, t, GAP * 2) !== null) best = Math.max(best, look(r, x1, t + GAP, dep - 1) - 0.01);
      [-1, 1].forEach(function (d) { y = ok(r, x1 + d, t + GAP, GAP); if (y !== null) best = Math.max(best, look(r, y, t + GAP, dep - 1) - 0.02); });
      return best;
    }
    G.bot = function () {
      if (G.hop > 0 || G.hurt > 0 || G.over) return; var t = G.T + HOP, o = lane(G.r), x = G.x + o.v * (G.pad ? HOP : 0), B = -1, D = null, y, v;
      y = ok(G.r + 1, x, t, GAP); if (y !== null) { B = look(G.r + 1, y, t, 5); D = "up"; }
      if (ok(G.r, G.x, G.T, GAP * 1.6) !== null) { v = look(G.r, G.x + o.v * 0.2, G.T + 0.2, 5) - 0.01; if (v > B) { B = v; D = null; } }
      ["left", "right"].forEach(function (d) { y = ok(G.r, x + (d === "left" ? -1 : 1), t, GAP); if (y === null) return; v = look(G.r, y, t, 5) - 0.02; if (v > B) { B = v; D = d; } });
      if (D) G.go(D);
    };
    G.score = function () { return Math.min(1000, Math.round(G.best * [6.6, 6.4, 8][lv] + G.keys * 20)); };
    return G;
  }
  L.checks.lily = function () {
    return [0, 1, 2].map(function (lv) {
      var bad = [], n = 60, ok = 0, rows = 0, min = 1e9, sc = 0; for (var i = 0; i < n; i++) { var G = Sim(lv, i + 1), w = 0; while (G.T < DUR && !G.over) { if ((w -= 1 / 60) <= 0) { G.bot(); w = 0.22; } G.step(1 / 60); G.ev.length = 0; } rows += G.best; sc += G.score(); min = Math.min(min, G.best); if (G.best < 12) bad.push([i + 1, G.best, G.hearts, G.r, +G.x.toFixed(2), [G.best, G.best + 1].map(function (q) { var o = G.lane(q); return o.k + (o.kind || '') + (o.k === 'grass' ? o.o.map(function (a) { return a.x; }).join('/') : o.v.toFixed(2)); }).join(' ')].join(' ')); if (G.best >= 12) ok++; }
      return { lv: lv, n: n, ok: ok, avgRows: +(rows / n).toFixed(1), minRows: min, bad: bad, score: Math.round(sc / n) };
    });
  };
  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.95, aspectPhone: 1.4, flex: 1.1, flexPhone: 1.3 }), fx = K.fx6(), G = Sim(lv, L.seed()), T = 0, over = false, cam = 0, BOT = L.bot(), bw = 0, sp = [];
    var I = L.imgs("v12_cr_grass v12_cr_dirt v12_cr_water v12_cr_lily_big v12_cr_lily_small v12_cr_log v12_cr_boat v12_cr_lotus_bank v12_cr_frog v12_cr_oxcart v12_cr_handcart v12_cr_bike v12_cr_splash cr_stone cr_key cr_rabbit_up cr_rabbit_left cr_rabbit_right"), tiles = {};
    s.hudDefs([{ id: "r", icon: "v12_cr_lily_big", text: "0칸" }, { id: "k", icon: "v10_cr_key", text: "0" }]); var H = s.hearts(3);
    function enabled() { return !over && !K.paused && !document.hidden; }
    function go(d) { return function (on) { if (on !== false && enabled()) G.go(d); }; }
    api.cleanup(K.keys({ ArrowUp: go("up"), ArrowLeft: go("left"), ArrowRight: go("right"), " ": go("up"), w: go("up"), a: go("left"), d: go("right"), "ㅈ": go("up"), "ㅁ": go("left"), "ㅇ": go("right") }));
    var gesture = null;
    var buttons = K.holdButtons(s.controls, [{ id: "left", label: "◀" }, { id: "up", label: "▲" }, { id: "right", label: "▶" }], function (id, on) {
      if (on && enabled()) G.go(id);
      else buttons[id].classList.remove("on");
    });
    function clearInput() {
      gesture = null; G.next = null;
      Object.keys(buttons).forEach(function (id) { buttons[id].classList.remove("on"); });
    }
    function pauseKey(e) { if (e.key === "Escape" || e.key === "p" || e.key === "P" || e.key === "ㅔ") clearInput(); }
    function pauseClick(e) { if (e.target.closest(".pause-btn, .pause-go")) clearInput(); }
    window.addEventListener("blur", clearInput);
    document.addEventListener("visibilitychange", clearInput);
    document.addEventListener("keydown", pauseKey, true);
    document.addEventListener("click", pauseClick, true);
    api.cleanup(function () {
      window.removeEventListener("blur", clearInput);
      document.removeEventListener("visibilitychange", clearInput);
      document.removeEventListener("keydown", pauseKey, true);
      document.removeEventListener("click", pauseClick, true);
    });
    if (Store.testMode) L.G = G;
    s.canvas.style.touchAction = "none";
    s.canvas.addEventListener("pointerdown", function (e) {
      if (!enabled() || gesture || e.button !== 0) return;
      gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { s.canvas.setPointerCapture(e.pointerId); } catch (err) { /* */ }
    });
    function swipe(e) {
      if (!enabled() || !gesture || gesture.id !== e.pointerId || gesture.moved) return;
      var dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      gesture.moved = true;
      if (Math.abs(dx) > Math.abs(dy)) G.go(dx > 0 ? "right" : "left");
      else if (dy < 0) G.go("up");
    }
    s.canvas.addEventListener("pointermove", swipe);
    s.canvas.addEventListener("pointerup", function (e) {
      if (!gesture || gesture.id !== e.pointerId) return;
      swipe(e);
      if (enabled() && !gesture.moved) G.go("up");
      gesture = null;
    });
    ["pointercancel", "lostpointercapture"].forEach(function (name) {
      s.canvas.addEventListener(name, function (e) { if (gesture && gesture.id === e.pointerId) gesture = null; });
    });
    /* 줄 바닥 무늬: 2칸짜리 그림을 칸 크기로 한 번만 만들어 둠 */
    function tile(id, u) {
      var key = id + u; if (tiles[key]) return tiles[key]; var im = I(id); if (!im || !im.ok) return null; var c = document.createElement("canvas"), n = Math.max(8, Math.round(u)); c.width = c.height = n * 2; var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
      var m = id === "v12_cr_dirt" ? 45 : 0, sw = im.width - m * 2, sh = im.height - m * 2;   // 흙길은 가장자리 풀을 빼고 가운데만
      for (var a = 0; a < 4; a++) { x.setTransform(a & 1 ? -1 : 1, 0, 0, a & 2 ? -1 : 1, a & 1 ? 2 * n : 0, a & 2 ? 2 * n : 0); x.drawImage(im, m, m, sw, sh, 0, 0, n, n); }
      return tiles[key] = c;
    }
    /* 줄 하나(판 폭 + 무늬 한 번)를 기기 픽셀 크기로 미리 만들어 둠 → 매 프레임은 크기를 바꾸지 않고 1:1 로 깔기만(그래픽 카드가 없는 기기에서 2배 빠름) */
    var rows6 = {}, rowKey = "";
    function row(id, odd, u) {
      var d = s.dpr, k = s.W + "x" + s.H + "x" + d; if (k !== rowKey) { rowKey = k; rows6 = {}; tiles = {}; }
      if (rows6[id + odd]) return rows6[id + odd];
      var t = tile(id, u * d); if (!t) return null;
      var two = t.height > t.width / 2, sh = two ? t.height / 2 : t.height, sy0 = two && odd ? sh : 0, p = 2 * u * d, b = document.createElement("canvas"); b.width = Math.ceil(s.W * d + p) + 1; b.height = Math.ceil(u * d) + 1;
      var x = b.getContext("2d", { alpha: false }); x.imageSmoothingQuality = "high";
      for (var i = 0; i * p < b.width; i++) { var x0 = Math.round(i * p); x.drawImage(t, 0, sy0, t.width, sh, x0, 0, Math.round((i + 1) * p) - x0, b.height); }
      return rows6[id + odd] = b;
    }
    function update(dt) {
      T += dt; fx.update(dt); if (!over) { if (BOT && (bw -= dt) <= 0) { G.bot(); bw = 0.22; } G.step(dt); }
      var u = s.W / COLS, rows = s.H / u;
      cam += (Math.max(0, G.r - rows * 0.36) - cam) * Math.min(1, dt * 5);
      cam = Math.min(cam, Math.max(0, G.r - 0.55));
      function X(x) { return x * u; } function Y(r) { return s.H - (r + 0.5 - cam) * u; }
      G.ev.forEach(function (e) {
        if (e === "splash" || e === "cart") { L.sfx(e === "splash" ? "splash" : "hit"); H.set(G.hearts); fx.shake(0.5); fx.judge(X(L.clamp(G.x, 1, COLS - 1)), L.clamp(Y(G.r) - u * 0.7, u, s.H - u), "miss", ""); if (e === "splash") sp.push({ x: G.x, r: G.r, t: 0 }); api.say(e === "splash" ? "물에 빠졌어요! 풀밭에서 다시 가요." : "부딪혔어요! 풀밭에서 다시 가요.", "sad"); }
        if (e === "block") fx.judge(X(L.clamp(G.x, 1, COLS - 1)), L.clamp(Y(G.r) - u, u, s.H - u), "miss", "×");
        if (e === "key") { L.sfx("coin"); fx.pop(X(G.x), Y(G.r) - u * 0.5, "열쇠 +20"); fx.burst(X(G.x), Y(G.r), 6, "gold"); }
        if (e === "new" && G.best % 10 === 0) fx.judge(s.W / 2, s.H * 0.3, G.best % 20 ? "great" : "perfect", G.best + "칸!");
      }); G.ev.length = 0;
      if (G.over && !over) finish("good");
      sp.forEach(function (q) { q.t += dt; }); sp = sp.filter(function (q) { return q.t < 0.6; });
      s.hudSet("r", G.best + "칸"); s.hudSet("k", G.keys);
    }
    function draw() {
      var c = s.ctx, u = s.W / COLS, rows = s.H / u, r; c.save(); fx.applyShake(c); c.imageSmoothingEnabled = false;
      function Y(q) { return s.H - (q + 0.5 - cam) * u; }
      var r0 = Math.max(0, Math.floor(cam) - 1), r1 = Math.ceil(cam + rows) + 1;
      for (r = r0; r <= r1; r++) {
        var o = G.lane(r), y = Y(r) - u / 2, d = s.dpr, t = row(o.k === "grass" ? "v12_cr_grass" : o.k === "road" ? "v12_cr_dirt" : "v12_cr_water", r % 2, u); if (!t) continue;
        var off = o.k === "water" ? ((G.T * o.v * 0.5 * u) % (2 * u) + 2 * u) % (2 * u) : 0;
        c.drawImage(t, Math.round((off - 2 * u) * d) / d, Math.round(y * d) / d, t.width / d, t.height / d);
        if (o.k !== "grass" && G.lane(r + 1).k !== o.k) { c.fillStyle = o.k === "water" ? "rgba(8,40,60,.34)" : "rgba(70,40,15,.3)"; c.fillRect(0, y, s.W, u * 0.1); }   // 윗줄 턱의 그림자
        if (o.k === "grass") { var up = G.lane(r + 1).k, dn = r ? G.lane(r - 1).k : "grass"; c.fillStyle = "#5C7A22"; if (up !== "grass") c.fillRect(0, y, s.W, u * 0.05); if (dn !== "grass") c.fillRect(0, y + u * 0.95, s.W, u * 0.06); }
      }
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
      for (r = r1; r >= r0; r--) {
        var q = G.lane(r), yy = Y(r);
        q.o.forEach(function (a) {
          var ax = q.k === "grass" ? a.x : G.at(q, a, G.T); if (ax < -1.6 || ax > COLS + 1.6) return; var im = I(a.id); if (!im || !im.ok) return;
          if (q.k === "grass") { L.put(c, im, ax * u, yy + u * 0.42, u * 0.84, null, { snap: 1 }); return; }
          var on = G.pad === a, w = a.w * u * 1.04, h = w * im.height / im.width;
          if (q.k === "water") L.put(c, im, ax * u, yy + Math.min(h / 2, u * 0.55) + u * 0.02 + (on ? u * 0.04 : Math.sin(T * 2 + a.x) * u * 0.02), w, h, { snap: 1, flip: q.v > 0 && q.kind === "boat" });
          else { c.fillStyle = "rgba(60,32,10,.28)"; c.beginPath(); c.ellipse(ax * u, yy + u * 0.42, w * 0.46, u * 0.1, 0, 0, 7); c.fill(); L.put(c, im, ax * u, yy + u * 0.48 - (Math.sin(T * 9 + a.x) > 0.6 ? u * 0.02 : 0), w, h, { snap: 1, flip: q.v > 0 }); }
        });
        if (q.deco) { var dk = I(q.deco.id), dw = u * (q.deco.id === "v12_cr_frog" ? 0.8 : 1.35); L.put(c, dk, q.deco.s ? s.W - dw * 0.2 : dw * 0.2, yy + u * 1.0, dw, null, { snap: 1, flip: !!q.deco.s }); }
        if (q.key !== null && q.key !== undefined) L.put(c, I("cr_key"), q.key * u, yy + u * 0.3 + Math.sin(T * 4) * u * 0.06, u * 0.7);
      }
      sp.forEach(function (q) { L.put(c, I("v12_cr_splash"), L.clamp(q.x, 0.5, COLS - 0.5) * u, Y(q.r) + u * 0.5, u * (0.9 + q.t), null, { alpha: 1 - q.t / 0.6 }); });
      if (!(G.hurt > 0 && G.hx !== undefined && G.lane(G.r).k === "water")) {
        var k = G.hop > 0 ? 1 - G.hop / HOP : 1, px = G.fx + (G.x - G.fx) * k, pr = G.fr + (G.r - G.fr) * k; if (k === 1) { px = G.x; pr = G.r; } var lift = Math.sin(k * Math.PI) * u * 0.35;
        c.fillStyle = "rgba(20,30,10,.3)"; c.beginPath(); c.ellipse(px * u, Y(pr) + u * 0.34, u * 0.28, u * 0.09, 0, 0, 7); c.fill();
        var id = "cr_rabbit_" + G.face, hh = u * (G.face === "up" || G.face === "down" ? 1 : 0.98), im = I(id); if (im && im.ok) L.put(c, im, px * u, Y(pr) + u * 0.42 - lift, hh * im.width / im.height, hh, { alpha: G.safe > 0 && Math.floor(T * 12) % 2 ? 0.5 : 1, rot: G.hurt > 0 ? Math.sin(T * 30) * 0.2 : 0 });
      }
      fx.draw(c); if (T < 3.5) L.text(c, "물 위는 타고, 땅에서는 피해요!", s.W / 2, s.H * 0.14, Math.max(15, s.W / 30)); c.restore();
    }
    function finish(kind) {
      if (over) return;
      over = true; clearInput();
      L.end(api, fx, s, G.score(), G.best + "칸을 갔어요!", kind);
    }
    if (K.ff()) { var w = 0; K.fastForward(function (dt) { if ((w -= dt) <= 0) { G.bot(); w = 0.2; } if (!G.over) G.step(dt); G.ev.length = 0; }, K.ff()); H.set(G.hearts); cam = Math.max(0, G.r - 3); }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (l) { if (l === 10) api.say("10초 남았어요!", "point"); }, function () { finish("clear"); });
    api.say("연잎·통나무·나룻배를 타고, 수레와 자전거는 피해요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_lily = run;
})();
