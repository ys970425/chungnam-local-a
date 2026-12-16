/* 실험 5. 연잎 징검다리 — 한 칸씩 앞·옆으로. 물 줄은 떠다니는 연잎만 밟을 수 있고, 길 줄은 수레를 피함. 멀리 갈수록 점수 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DUR = 75, COLS = 9, HOP = 0.15, SPAN = COLS + 4;   // SPAN = 연잎·수레가 도는 폭(화면 밖 2칸씩)
  function Sim(lv, seed) {
    var rnd = L.rng(seed), LN = [], G = { lv: lv, T: 0, r: 0, x: 4.5, fx: 4.5, fr: 0, hop: 0, face: "up", hearts: 3, best: 0, keys: 0, safe: 0, pad: null, last: { r: 0, x: 4.5 }, over: false, ev: [] };
    function lane(i) {
      while (LN.length <= i) {
        var n = LN.length, k = n < 2 ? "grass" : null;
        if (!k) { if (!lane.q || !lane.q.length) { var w = rnd() < 0.58, c = 1 + Math.floor(rnd() * [2, 3, 3][lv]); lane.q = []; for (var j = 0; j < c; j++) lane.q.push(w ? "water" : "road"); lane.q.push("grass"); } k = lane.q.shift(); }
        var o = { k: k, v: 0, o: [], key: null }, hard = Math.min(1.5, Math.max(0, n - 8) / 35), x;
        if (k === "grass") { if (n > 1) { var m = Math.floor(rnd() * 3), used = {}; while (m-- > 0) { x = Math.floor(rnd() * COLS); if (!used[x]) { used[x] = 1; o.o.push({ x: x + 0.5, id: rnd() < 0.5 ? "cr_stone" : "cr_lotus" }); } } if (rnd() < 0.3) { x = Math.floor(rnd() * COLS); if (!used[x]) o.key = x + 0.5; } } }
        else {
          lane.d = -(lane.d || (rnd() < 0.5 ? 1 : -1)); var num = k === "water" ? [5, 4, 4][lv] : [2, 2, 3][lv], gap = SPAN / num, s0 = rnd() * SPAN;
          o.v = lane.d * (k === "water" ? [0.45, 0.65, 0.85][lv] : [1.1, 1.6, 2.1][lv]) * (0.8 + rnd() * 0.4 + hard * 0.6);
          for (var q = 0; q < num; q++) { var big = k === "water" ? (q === 0 ? 1 : rnd()) : rnd(); o.o.push({ x: s0 + q * gap + (rnd() - 0.5) * 0.5, w: k === "water" ? (big > 0.35 ? 1.7 : 1.3) : 1.8, id: k === "water" ? (big > 0.75 ? "cr_lily_flower" : big > 0.35 ? "cr_lily_big" : "cr_lily_small") : (big < 0.55 ? "cr_oxcart" : "cr_wagon") }); }
        }
        LN.push(o);
      }
      return LN[i];
    }
    G.lane = lane;
    G.at = function (o, q, t) { var x = (q.x + o.v * t) % SPAN; return (x + SPAN) % SPAN - 2; };
    function padAt(r, x, t) { var o = lane(r), b = null, bd = 9; o.o.forEach(function (q) { var d = Math.abs(G.at(o, q, t) - x); if (d < q.w / 2 + 0.12 && d < bd) { bd = d; b = q; } }); return b; }
    function cartHit(r, x, t, m) { var o = lane(r); return o.o.some(function (q) { return Math.abs(G.at(o, q, t) - x) < q.w / 2 + m; }); }
    G.go = function (d) {
      if (G.hop > 0 || G.over || G.hurt > 0) return false;
      var r = G.r + (d === "up" ? 1 : d === "down" ? -1 : 0), x = G.x + (d === "left" ? -1 : d === "right" ? 1 : 0); G.face = d;
      if (r < 0 || x < 0 || x > COLS) return false; var o = lane(r);
      if (o.k !== "water") x = L.clamp(Math.floor(x) + 0.5, 0.5, COLS - 0.5);
      if (o.k === "grass" && o.o.some(function (q) { return Math.abs(q.x - x) < 0.5; })) return false;
      G.fx = G.x; G.fr = G.r; G.x = x; G.r = r; G.hop = HOP; G.pad = null; G.ev.push("hop"); return true;
    };
    function hurt(k) { if (G.safe > 0 && k === "cart") return; G.hearts--; G.hurt = 0.8; G.ev.push(k); G.hx = G.x; if (G.hearts <= 0) { G.over = true; G.ev.push("over"); } }
    G.step = function (dt) {
      G.T += dt; if (G.over) return; if (G.safe > 0) G.safe -= dt;
      if (G.hurt > 0) { G.hurt -= dt; if (G.hurt <= 0) { G.r = G.fr = G.last.r; G.x = G.fx = G.last.x; G.pad = null; G.safe = 1.2; G.face = "up"; } return; }
      var o = lane(G.r);
      if (G.hop > 0) {
        G.hop -= dt; if (G.hop > 0) return; G.hop = 0;
        if (o.k === "water") { var p = padAt(G.r, G.x, G.T); if (!p) return hurt("splash"); G.pad = p; G.off = G.x - G.at(o, p, G.T); G.off = L.clamp(G.off, -p.w * 0.22, p.w * 0.22); }
        if (o.k === "grass") { G.last = { r: G.r, x: G.x }; if (o.key !== null && Math.abs(o.key - G.x) < 0.5) { o.key = null; G.keys++; G.ev.push("key"); } }
        if (G.r > G.best) { G.best = G.r; G.ev.push("new"); }
      }
      if (G.pad) { G.x = G.at(o, G.pad, G.T) + G.off; G.fx = G.x; if (G.x < 0.1 || G.x > COLS - 0.1) return hurt("splash"); }
      if (o.k === "road" && cartHit(G.r, G.x, G.T, 0.12)) hurt("cart");
    };
    /* bot: 앞 줄이 도착할 때 괜찮으면 앞으로, 아니면 옆으로 비키거나 기다림 */
    function ok(r, x, t) { var o = lane(r); if (x < 0.2 || x > COLS - 0.2) return false; if (o.k === "grass") return !o.o.some(function (q) { return Math.abs(q.x - (Math.floor(x) + 0.5)) < 0.5; }); if (o.k === "water") { var p = padAt(r, x, t); return !!p && x + o.v * 0.6 > 0.6 && x + o.v * 0.6 < COLS - 0.6; } x = Math.floor(x) + 0.5; return !cartHit(r, x, t, 0.35) && !cartHit(r, x, t + 0.3, 0.35); }
    G.bot = function () {
      if (G.hop > 0 || G.hurt > 0) return; var t = G.T + HOP;
      if (G.r !== G.bR) { G.bR = G.r; G.bT = G.T; }
      if (G.back && lane(G.r).k === "grass") { var sd = G.x < 1 ? "right" : G.x > COLS - 1 ? "left" : G.back; G.back = null; if (G.go(sd)) return; }
      if (ok(G.r + 1, G.x, t)) return G.go("up");
      var mid = G.x < COLS / 2 ? "right" : "left", o = lane(G.r), x1 = G.x + (mid === "right" ? 1 : -1), bl = lane(G.r + 1);
      var danger = o.k === "road" && (cartHit(G.r, G.x, G.T + 0.35, 0.35) || cartHit(G.r, G.x, G.T + 0.6, 0.35)), edge = o.k === "water" && (G.x < 1.3 && o.v < 0 || G.x > COLS - 1.3 && o.v > 0);
      if (danger || edge || (bl.k === "grass" && o.k === "road") || (bl.k === "grass" && o.k !== "road" && !(G.T * 4 % 3 > 1)) || (o.k === "grass" && G.T - G.bT > 1.6)) { if (ok(G.r, x1, t)) return G.go(mid); if ((danger || edge) && G.r > 0 && ok(G.r - 1, G.x, t)) { G.back = rnd() < 0.5 ? "left" : "right"; return G.go("down"); } var other = mid === "left" ? "right" : "left"; if (danger && ok(G.r, G.x + (other === "right" ? 1 : -1), t)) return G.go(other); }
    };
    G.score = function () { return Math.min(1000, Math.round(G.best * [10, 11, 12.5][lv] + G.keys * 40)); };
    return G;
  }
  L.checks.lily = function () {
    return [0, 1, 2].map(function (lv) {
      var bad = [], n = 60, ok = 0, rows = 0, min = 1e9, sc = 0; for (var i = 0; i < n; i++) { var G = Sim(lv, i + 1), w = 0; while (G.T < DUR && !G.over) { if ((w -= 1 / 60) <= 0) { G.bot(); w = 0.22; } G.step(1 / 60); G.ev.length = 0; } rows += G.best; sc += G.score(); min = Math.min(min, G.best); if (G.best < 12) bad.push([i + 1, G.best, G.hearts, G.r, +G.x.toFixed(2), [G.best, G.best + 1].map(function (q) { var o = G.lane(q); return o.k + (o.k === 'grass' ? o.o.map(function (a) { return a.x; }).join('/') : o.v.toFixed(2)); }).join(' ')].join(' ')); if (G.best >= 12) ok++; }
      return { lv: lv, n: n, ok: ok, avgRows: +(rows / n).toFixed(1), minRows: min, bad: bad, score: Math.round(sc / n) };
    });
  };
  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.95, aspectPhone: 1.4, flex: 1.1, flexPhone: 1.3 }), fx = K.fx6(), G = Sim(lv, L.seed()), T = 0, over = false, cam = 0, BOT = L.bot(), bw = 0, sp = [];
    var I = L.imgs("cr_grass cr_path cr_water cr_lily_big cr_lily_small cr_lily_flower cr_lotus cr_stone cr_oxcart cr_wagon cr_key cr_splash cr_koi cr_ducks cr_rabbit_up cr_rabbit_down cr_rabbit_left cr_rabbit_right"), tiles = {};
    s.hudDefs([{ id: "r", icon: "v10_cr_lily_big", text: "0칸" }, { id: "k", icon: "v10_cr_key", text: "0" }]); var H = s.hearts(3);
    function go(d) { return function (on) { if (on !== false && !over) G.go(d); }; }
    api.cleanup(K.keys({ ArrowUp: go("up"), ArrowDown: go("down"), ArrowLeft: go("left"), ArrowRight: go("right"), " ": go("up"), w: go("up"), s: go("down"), a: go("left"), d: go("right") }));
    K.holdButtons(s.controls, [{ id: "left", label: "◀" }, { id: "up", label: "▲" }, { id: "down", label: "▼" }, { id: "right", label: "▶" }], function (id, on) { if (on && !over) G.go(id); });
    if (Store.testMode) L.G = G; s.canvas.style.touchAction = "none"; K.swipe(s.canvas, function (d) { if (!over) G.go(d === "tap" ? "up" : d); });
    /* 줄 바닥 무늬: 2칸짜리 그림을 칸 크기로 한 번만 만들어 둠 */
    function tile(id, u) {
      var key = id + u; if (tiles[key]) return tiles[key]; var im = I(id); if (!im || !im.ok) return null; var c = document.createElement("canvas"), n = Math.max(8, Math.round(u)); c.width = n * 2; c.height = n * (id === "cr_path" ? 1 : 2); var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
      if (id === "cr_path") { x.translate(0, c.height); x.rotate(-Math.PI / 2); x.drawImage(im, 8, 8, im.width - 16, im.height - 16, 0, 0, n, n); x.setTransform(1, 0, 0, 1, 2 * n, 0); x.scale(-1, 1); x.translate(0, c.height); x.rotate(-Math.PI / 2); x.drawImage(im, 8, 8, im.width - 16, im.height - 16, 0, 0, n, n); }
      else { var m = id === "cr_water" ? 70 : 8, sw = im.width - m * 2, sh = im.height - m * 2; for (var a = 0; a < 4; a++) { x.setTransform(a & 1 ? -1 : 1, 0, 0, a & 2 ? -1 : 1, a & 1 ? 2 * n : 0, a & 2 ? 2 * n : 0); x.drawImage(im, m, m, sw, sh, 0, 0, n, n); } }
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
      function X(x) { return x * u; } function Y(r) { return s.H - (r + 0.5 - cam) * u; }
      G.ev.forEach(function (e) {
        if (e === "splash" || e === "cart") { H.set(G.hearts); fx.shake(0.5); fx.judge(X(L.clamp(G.x, 1, COLS - 1)), Y(G.r) - u * 0.7, "miss", e === "splash" ? "풍덩!" : "쿵!"); if (e === "splash") sp.push({ x: G.x, r: G.r, t: 0 }); api.say(e === "splash" ? "물에 빠졌어요! 풀밭에서 다시 가요." : "수레에 부딪혔어요! 풀밭에서 다시 가요.", "sad"); }
        if (e === "key") { fx.pop(X(G.x), Y(G.r) - u * 0.5, "열쇠 +40"); fx.burst(X(G.x), Y(G.r), 6, "gold"); }
        if (e === "new" && G.best % 10 === 0) fx.judge(s.W / 2, s.H * 0.3, G.best % 20 ? "great" : "perfect", G.best + "칸!");
        if (e === "over") { over = true; L.end(api, fx, s, G.score(), G.best + "칸을 갔어요!", "good"); }
      }); G.ev.length = 0;
      sp.forEach(function (q) { q.t += dt; }); sp = sp.filter(function (q) { return q.t < 0.6; });
      s.hudSet("r", G.best + "칸"); s.hudSet("k", G.keys);
    }
    function draw() {
      var c = s.ctx, u = s.W / COLS, rows = s.H / u, r; c.save(); fx.applyShake(c); c.imageSmoothingEnabled = false;
      function Y(q) { return s.H - (q + 0.5 - cam) * u; }
      var r0 = Math.max(0, Math.floor(cam) - 1), r1 = Math.ceil(cam + rows) + 1;
      for (r = r0; r <= r1; r++) {
        var o = G.lane(r), y = Y(r) - u / 2, d = s.dpr, t = row(o.k === "grass" ? "cr_grass" : o.k === "road" ? "cr_path" : "cr_water", r % 2, u); if (!t) continue;
        var off = o.k === "water" ? ((G.T * o.v * 0.5 * u) % (2 * u) + 2 * u) % (2 * u) : 0;
        c.drawImage(t, Math.round((off - 2 * u) * d) / d, Math.round(y * d) / d, t.width / d, t.height / d);
        if (o.k === "water") { c.fillStyle = "rgba(10,50,70,.28)"; if (G.lane(r + 1).k !== "water") c.fillRect(0, y, s.W, u * 0.09); }
      }
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
      for (r = r1; r >= r0; r--) {
        var q = G.lane(r), yy = Y(r);
        q.o.forEach(function (a) { var ax = q.k === "grass" ? a.x : G.at(q, a, G.T); if (ax < -2 || ax > COLS + 2) return;
          if (q.k === "grass") L.put(c, I(a.id), ax * u, yy + u * 0.42, u * 0.86, null, { snap: 1 }); else if (q.k === "water") L.put(c, I(a.id), ax * u, yy + u * 0.46 + Math.sin(T * 2 + a.x) * u * 0.02, a.w * u, u * 0.92, { snap: 1 }); else L.put(c, I(a.id), ax * u, yy + u * 0.46, a.w * u, null, { snap: 1, flip: (a.id === "cr_oxcart") === (q.v > 0) }); });
        if (q.key !== null && q.key !== undefined) L.put(c, I("cr_key"), q.key * u, yy + u * 0.3 + Math.sin(T * 4) * u * 0.06, u * 0.7);
      }
      sp.forEach(function (q) { L.put(c, I("cr_splash"), L.clamp(q.x, 0.5, COLS - 0.5) * u, Y(q.r) + u * 0.5, u * (0.9 + q.t), null, { alpha: 1 - q.t / 0.6 }); });
      if (!(G.hurt > 0 && G.hx !== undefined && G.lane(G.r).k === "water")) {
        var k = G.hop > 0 ? 1 - G.hop / HOP : 1, px = G.fx + (G.x - G.fx) * k, pr = G.fr + (G.r - G.fr) * k; if (k === 1) { px = G.x; pr = G.r; } var lift = Math.sin(k * Math.PI) * u * 0.35;
        c.fillStyle = "rgba(20,30,10,.3)"; c.beginPath(); c.ellipse(px * u, Y(pr) + u * 0.34, u * 0.28, u * 0.09, 0, 0, 7); c.fill();
        var id = "cr_rabbit_" + G.face, hh = u * (G.face === "up" || G.face === "down" ? 1 : 0.98), im = I(id); if (im && im.ok) L.put(c, im, px * u, Y(pr) + u * 0.42 - lift, hh * im.width / im.height, hh, { alpha: G.safe > 0 && Math.floor(T * 12) % 2 ? 0.5 : 1, rot: G.hurt > 0 ? Math.sin(T * 30) * 0.2 : 0 });
      }
      fx.draw(c); if (T < 3.5) L.text(c, "연잎만 밟고 건너요!", s.W / 2, s.H * 0.14, Math.max(15, s.W / 30)); c.restore();
    }
    if (K.ff()) { var w = 0; K.fastForward(function (dt) { if ((w -= dt) <= 0) { G.bot(); w = 0.2; } G.step(dt); G.ev.length = 0; }, K.ff()); H.set(G.hearts); cam = Math.max(0, G.r - 3); }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (l) { if (l === 10) api.say("10초 남았어요!", "point"); }, function () { if (over) return; over = true; L.end(api, fx, s, G.score(), G.best + "칸을 갔어요!", "clear"); });
    api.say("연잎을 밟고, 수레는 지나간 다음에 건너요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_lily = run;
})();
