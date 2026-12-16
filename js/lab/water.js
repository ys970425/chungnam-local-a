/* 실험 7. 논에 물길 내기 — 그은 선이 물길 둑이 되어 물방울이 굴러감. 물방울은 작은 공 물리(중력·선·바위·서로 부딪힘). 세계 100×100
   12차: 중급·고급은 수문을 여닫아 딱 필요한 만큼만 보냄. 다 찬 논에 물이 SPARE 방울 넘게 더 들어가면 넘침(점수 깎임)
   문제마다 sol = 푸는 방법 하나(차례로 긋고, 다 차면 지우고 다음) → 자동 검사가 실제 규칙으로 돌려 봄 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DURS = [90, 120, 120], R = 1.15, GY = 62, TH = 0.75, STEP = 1 / 120, SPARE = 2, LOSS = 12, GATE = { x: 50, y: 33 };
  var P = [
    { ink: 46, f: [[16, 82, 22]], r: [], sol: [[[57, 45], [34, 66]]] },
    { ink: 50, f: [[6, 80, 20], [74, 80, 20]], r: [], sol: [[[58, 45], [26, 68]], [[42, 45], [74, 68]]] },
    { ink: 56, f: [[74, 82, 20]], r: [[50, 60, 8], [78, 62, 6]], sol: [[[42, 42], [60, 50], [68, 70], [76, 76]]] },
    { ink: 60, f: [[4, 62, 18], [70, 84, 20]], r: [[34, 64, 6], [64, 58, 7]], sol: [[[58, 42], [22, 56]], [[42, 43], [52, 56], [60, 70], [74, 78]]] },
    { ink: 62, f: [[3, 58, 16], [42, 84, 17], [80, 66, 17]], r: [[50, 56, 8], [26, 74, 7], [72, 80, 6]], sol: [[[58, 40], [20, 52]], [[42, 40], [66, 50], [82, 60]], [[43, 42], [58, 48], null, [74, 58], [60, 76]]] },
    { ink: 64, f: [[4, 84, 18], [78, 50, 18]], r: [[40, 62, 8], [64, 70, 8]], sol: [[[58, 42], [26, 56], [13, 78]], [[42, 40], [79, 48]]] }
  ];
  function Sim(lv, pi) {
    var p = P[pi], G = { p: p, pi: pi, T: 0, drops: [], segs: [], strokes: [], used: 0, ink: p.ink * [1.5, 1.2, 1][lv], need: [12, 15, 18][lv], emit: 0, f: p.f.map(function (q) { return { x: q[0], y: q[1], w: q[2], h: 14, n: 0, over: 0 }; }), open: lv === 0, lv: lv, spill: 0, r: p.r, done: false, ev: [], c: 0 };
    G.blocked = function (x, y) { return y < GATE.y + 2 || y > 99 || x < 0 || x > 100 || G.r.some(function (q) { return Math.hypot(x - q[0], y - q[1]) < q[2] + 0.4; }) || G.f.some(function (q) { return x > q.x - 0.5 && x < q.x + q.w + 0.5 && y > q.y - 0.5; }); };
    G.line = function (a, b) {   // 한 토막 긋기. 바위·논·남은 길이에 막히면 false
      var d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 0.01) return true; var n = Math.ceil(d); for (var i = 0; i <= n; i++) if (G.blocked(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false;
      if (G.used + d > G.ink) { G.ev.push({ k: "ink" }); return false; } G.used += d; G.segs.push([a[0], a[1], b[0], b[1]]); return true;
    };
    G.clear = function () { G.segs = []; G.used = 0; };
    G.step = function () {
      var i, j, D = G.drops, d; G.T += STEP; G.emit -= STEP;
      if (G.open && !G.done && G.emit <= 0 && D.length < 80) { G.emit = 0.1; G.c++; D.push({ x: GATE.x + Math.sin(G.c * 2.4) * 2.2, y: GATE.y + 1, vx: 0, vy: 14 }); }
      for (i = 0; i < D.length; i++) {
        d = D[i]; d.vy += GY * STEP; if (d.vy > 70) d.vy = 70; d.x += d.vx * STEP; d.y += d.vy * STEP;
        for (j = 0; j < G.segs.length; j++) { var s = G.segs[j], ex = s[2] - s[0], ey = s[3] - s[1], t = ((d.x - s[0]) * ex + (d.y - s[1]) * ey) / (ex * ex + ey * ey); t = t < 0 ? 0 : t > 1 ? 1 : t; push(d, s[0] + ex * t, s[1] + ey * t, R + TH); }
        for (j = 0; j < G.r.length; j++) push(d, G.r[j][0], G.r[j][1], G.r[j][2] + R);
        if (d.x < R) { d.x = R; d.vx = Math.abs(d.vx) * 0.3; } if (d.x > 100 - R) { d.x = 100 - R; d.vx = -Math.abs(d.vx) * 0.3; }
      }
      for (i = 0; i < D.length; i++) for (j = i + 1; j < D.length; j++) { var a = D[i], b = D[j], dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy, m = R * 1.7; if (q < m * m && q > 1e-6) { q = Math.sqrt(q); var o = (m - q) / 2 * 0.6; dx /= q; dy /= q; a.x -= dx * o; a.y -= dy * o; b.x += dx * o; b.y += dy * o; var rv = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy; if (rv < 0) { a.vx += dx * rv * 0.5; a.vy += dy * rv * 0.5; b.vx -= dx * rv * 0.5; b.vy -= dy * rv * 0.5; } } }
      for (i = D.length - 1; i >= 0; i--) { d = D[i]; d.w = (d.w || 0) + STEP; if (d.w >= 1.2) { d.still = Math.hypot(d.x - (d.px || 0), d.y - (d.py || 0)) < 2; d.px = d.x; d.py = d.y; d.w = 0; } var gone = d.y > 103 || d.still;   // 구석에 걸려 제자리인 물방울은 땅에 스며듦
        G.f.forEach(function (f) { if (!gone && d.y > f.y + 1 && d.x > f.x && d.x < f.x + f.w) { gone = true; if (f.n < G.need) { f.n++; if (f.n === G.need) G.ev.push({ k: "full", f: f }); else G.ev.push({ k: "in", f: f, x: d.x }); } else if (!G.done) { f.over++; f.wet = G.T; if (lv && f.over > SPARE && G.spill < 10) { G.spill++; G.ev.push({ k: "over", f: f, x: d.x }); } } } }); if (gone) D.splice(i, 1); }
      if (G.f.every(function (f) { return f.n >= G.need; }) && lv) G.open = false;   // 다 차면 수문은 저절로 닫힘(흘러가던 물은 마저 들어감)
      if (!G.done && G.f.every(function (f) { return f.n >= G.need; }) && (!lv || !D.length)) { G.done = true; G.ev.push({ k: "done" }); }
    };
    function push(d, x, y, r) { var dx = d.x - x, dy = d.y - y, q = dx * dx + dy * dy; if (q >= r * r || q < 1e-9) return; q = Math.sqrt(q); dx /= q; dy /= q; d.x = x + dx * r; d.y = y + dy * r; var v = d.vx * dx + d.vy * dy; if (v < 0) { d.vx -= dx * v * 1.1; d.vy -= dy * v * 1.1; } }
    G.draw1 = function (k) { G.clear(); var q = p.sol[k], ok = true; for (var i = 1; i < q.length; i++) if (q[i] && q[i - 1]) ok = G.line(q[i - 1], q[i]) && ok; return ok; };
    /* 답대로: 차례로 긋고, 그 논이 차면 다음 것 */
    G.auto = function () {
      if (lv) {   // 딱 맞게: 흘러가는 물방울까지 세어 수문을 닫고, 다 들어간 뒤 다음 물길을 그음
        if (G.ak === undefined) { G.ak = 0; G.okLine = G.draw1(0); G.open = true; return; }
        var q = G.f[order(G.ak)], D = G.drops.length; if (q.n < G.need) { if (!D && !G.open) { G.goal = G.c + Math.max(G.need - q.n, 3); G.open = true; } if (G.open && G.c >= (G.goal || G.need)) G.open = false; return; } G.open = false;
        if (!D && G.ak < p.sol.length - 1) { G.ak++; G.okLine = G.draw1(G.ak) && G.okLine; G.goal = G.c + G.need; G.open = true; } return;
      }
      var k = G.ak || 0; if (G.ak === undefined) { G.ak = 0; G.okLine = G.draw1(0); } else if (G.f[order(k)].n >= G.need && k < p.sol.length - 1) { G.ak = k + 1; G.okLine = G.draw1(k + 1) && G.okLine; } };
    function order(k) { return pi === 4 ? [0, 2, 1][k] : k; }
    return G;
  }
  var COUNT = [4, 5, 6];
  L.simWater = Sim;
  L.checks.water = function () {
    var out = []; [0, 1, 2].forEach(function (lv) { var t = 0, ok = 0, t2 = 0, det = []; for (var i = 0; i < COUNT[lv]; i++) { var G = Sim(lv, i); while (!G.done && G.T < 60) { G.auto(); G.step(); G.ev.length = 0; } if (G.done && G.okLine) ok++; t += G.T; t2 += G.spill; det.push((G.done ? "" : "못품 ") + G.T.toFixed(1) + "초 " + G.f.map(function (f) { return f.n; }).join("/") + (G.okLine ? "" : " 선막힘")); } out.push({ lv: lv, n: COUNT[lv], ok: ok, spill: t2, sec: +t.toFixed(1), det: det }); }); return out;
  };
  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), DUR = DURS[lv], s = K.stage6(api, { aspect: 1, aspectPhone: 1.3, flex: 1.0, flexPhone: 1.1 }), fx = K.fx6(), no = 0, G = Sim(lv, 0), T = 0, acc = 0, over = false, last = null, wait = 0, pts = 0, left = DUR, BOT = L.bot(), tex = null, warn = 0, spl = [], gateT = 0, spillAll = 0;
    var I = L.imgs("irr_bg v12_irr_drop v12_irr_field_dry v12_irr_field_wet v12_irr_field_over v12_irr_gate v12_irr_channel v12_irr_frog irr_rock irr_splash v12_cr_dirt");
    s.hudDefs([{ id: "q", icon: "v12_irr_field_wet", text: "" }, { id: "i", icon: "v12_irr_drop", text: "" }].concat(lv ? [{ id: "o", icon: "v10_irr_splash", text: "넘침 0" }] : []));
    function gate() { if (over || G.done) return; G.open = !G.open; gateT = 0.3; K.sfx("coin"); }
    K.holdButtons(s.controls, [{ id: "g", label: "수문" }, { id: "x", label: "모두 지우기" }], function (id, on) { if (!on || over) return; if (id === "g") gate(); else G.clear(); }); api.cleanup(K.keys({ " ": gate, Backspace: function () { G.clear(); }, c: function () { G.clear(); } }));
    s.canvas.style.touchAction = "none"; function W2(e) { var p = s.toLocal(e); return [p.x / s.W * 100, p.y / s.H * 100]; }
    s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); if (over || G.done) return; last = W2(e); if (last[1] < GATE.y + 3 && Math.abs(last[0] - GATE.x) < 12) { last = null; gate(); return; } try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } });
    s.canvas.addEventListener("pointermove", function (e) { if (!last || over || G.done) return; var p = W2(e), d = Math.hypot(p[0] - last[0], p[1] - last[1]); if (d < 1.2) return; if (G.line(last, p) || d > 2) last = p; });
    ["pointerup", "pointercancel"].forEach(function (v) { s.canvas.addEventListener(v, function () { last = null; }); }); s.onResize = function () { tex = null; FC = {}; chKey = ""; };
    function ground() {   // 흙바닥 + 위쪽 연못(아래로 서서히 이어지게) 을 한 번만 그려 둠
      var f = I("v12_cr_dirt"), b = I("irr_bg"); if (!f || !f.ok || !b || !b.ok) return null; var c = document.createElement("canvas"), n = Math.round(s.W / 3.4), q; c.width = Math.round(s.W); c.height = Math.round(s.H); var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
      for (var i = 0; i * n < c.width; i++) for (var j = 0; j * n < c.height; j++) x.drawImage(f, i * n, j * n, n + 1, n + 1);
      x.fillStyle = "rgba(255,226,170,.3)"; x.fillRect(0, 0, c.width, c.height); q = document.createElement("canvas"); q.width = c.width; q.height = Math.round(c.height * 0.4); var y = q.getContext("2d"), bw = 1180, bh = bw * q.height / q.width; y.imageSmoothingQuality = "high"; y.drawImage(b, 120, 0, bw, bh, 0, 0, q.width, q.height); y.globalCompositeOperation = "destination-in"; var g = y.createLinearGradient(0, q.height * 0.78, 0, q.height); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); y.fillStyle = g; y.fillRect(0, 0, q.width, q.height); x.drawImage(q, 0, 0); return c;
    }
    function update(dt) {
      T += dt; fx.update(dt); if (warn > 0) warn -= dt; if (gateT > 0) gateT -= dt; spl.forEach(function (q) { q.t += dt; }); spl = spl.filter(function (q) { return q.t < 0.35; });
      if (Store.testMode) L.G = G; if (over) return; acc += dt; while (acc >= STEP) { acc -= STEP; if (BOT) G.auto(); G.step(); }
      var u = s.W / 100, v = s.H / 100;
      G.ev.forEach(function (e) {
        if (e.k === "in" && spl.length < 8) spl.push({ x: e.x, y: e.f.y + 2, t: 0 }); if (e.k === "full") { fx.judge((e.f.x + e.f.w / 2) * u, (e.f.y - 6) * v, "great", "논에 물이 찼어요!"); }
        if (e.k === "over") { spillAll++; if (spl.length < 12) spl.push({ x: e.x, y: e.f.y + 2, t: 0, big: 1 }); fx.pop((e.f.x + e.f.w / 2) * u, (e.f.y - 3) * v, G.spill % 3 === 1 ? "넘쳐요! 수문을 닫아요" : "-" + LOSS, "#FF9C8C"); if (G.spill === 1) api.say("논에 물이 넘쳐요! 딱 필요한 만큼만 보내요.", "sad"); }
        if (e.k === "ink" && warn <= 0) { warn = 1.5; fx.pop(s.W / 2, s.H * 0.5, "더 그을 수 없어요. 지우고 다시!", "#FFE9B8"); }
        if (e.k === "done") { pts += Math.max(Math.round(228 / COUNT[lv]), Math.round(760 / COUNT[lv]) - G.spill * LOSS) + Math.round(Math.max(0, 1 - G.used / G.ink) * 120 / COUNT[lv]); wait = 1.4; fx.judge(s.W / 2, s.H * 0.4, !G.spill ? "perfect" : G.spill < 4 ? "great" : "good", (no + 1) + "번 문제 끝!" + (lv ? G.spill ? " 넘침 " + G.spill : " 딱 맞게!" : "")); }
      }); G.ev.length = 0;
      if (wait > 0 && (wait -= dt) <= 0) { if (++no >= COUNT[lv]) { over = true; L.end(api, fx, s, pts + Math.min(120, left * 3), "모든 논에 물을 채웠어요!", "clear"); } else { G = Sim(lv, no); last = null; } }
      s.hudSet("q", Math.min(no + 1, COUNT[lv]) + " / " + COUNT[lv] + "번"); s.hudSet("i", "남은 길이 " + Math.max(0, Math.round((1 - G.used / G.ink) * 100)) + "%"); s.hudSet("o", "넘침 " + spillAll, spillAll ? "warn" : "");
    }
    /* 논 그림은 거의 정사각이라, 넓적한 논은 가운데 모 줄을 덜어 내서 맞춤(돌 둑·모가 찌그러지지 않게). 크기마다 한 번만 만들어 둠.
       그림 속 자리: 돌 둑 안쪽 위 = 0.14, 모 첫 줄 끝 = 0.42, 셋째 줄 시작 = 0.61 / 끝 = 0.80 */
    var FC = {}; function field(name, w, h) {
      var im = I(name); if (!im || !im.ok) return null; var over = name === "v12_irr_field_over", k = [name, Math.round(w), Math.round(h), s.dpr].join(); if (FC[k]) return FC[k];
      var W = Math.round(w * s.dpr), H = Math.round(h * s.dpr), q = document.createElement("canvas"), x = q.getContext("2d"), z = W / im.width, full = im.height * z; q.width = W; q.height = H; x.imageSmoothingQuality = "high";
      var need = full - H, A0 = over ? 0.4 : 0.43, B0 = [A0, over ? 0.58 : 0.62, over ? 0.76 : 0.8], b = B0.map(function (v) { return [Math.abs((v - A0) * full - need), v]; }).sort(function (m, n) { return m[0] - n[0]; })[0][1], rest = A0 + 1 - b, top = Math.round(H * A0 / rest);
      x.drawImage(im, 0, 0, im.width, im.height * A0, 0, 0, W, top); x.drawImage(im, 0, im.height * b, im.width, im.height * (1 - b), 0, top, W, H - top); q.ok = true; return FC[k] = q;
    }
    /* 수로: 곧은 수로 그림을 물길을 따라 조각조각 이어 붙임(그은 선이 바뀔 때만 다시 그림) */
    var ch = null, chKey = ""; function channel() {
      var w = I("v12_irr_channel"), k = [G.segs.length, G.used.toFixed(2), no, s.canvas.width, s.canvas.height].join(); if (!w || !w.ok) return null; if (ch && chKey === k) return ch; chKey = k;
      if (!ch) ch = document.createElement("canvas"); ch.width = s.canvas.width; ch.height = s.canvas.height; var x = ch.getContext("2d"), u = s.W / 100, v = s.H / 100, cw = 5.2 * u; x.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); x.imageSmoothingQuality = "high"; x.lineCap = x.lineJoin = "round";
      [["#3B2414", cw + 4], ["#C9A27C", cw], ["#4A7CB0", cw * 0.5]].forEach(function (q) { x.strokeStyle = q[0]; x.lineWidth = q[1]; x.beginPath(); G.segs.forEach(function (g) { x.moveTo(g[0] * u, (g[1] + 1.2) * v); x.lineTo(g[2] * u, (g[3] + 1.2) * v); }); x.stroke(); });
      var sx = w.width * 0.165, sw = w.width * 0.645, z = cw / sw, per = w.height * 0.94, at = 0; G.segs.forEach(function (g) {
        var x0 = g[0] * u, y0 = (g[1] + 1.2) * v, dx = (g[2] - g[0]) * u, dy = (g[3] - g[1]) * v, len = Math.hypot(dx, dy), done = 0; x.save(); x.translate(x0, y0); x.rotate(Math.atan2(dy, dx) - Math.PI / 2);
        while (done < len - 0.01) { var sy = at % per, part = Math.min(len - done, (per - sy) * z); if (part < 0.3) { at = 0; part = Math.min(len - done, per * z); sy = 0; } x.drawImage(w, sx, w.height * 0.03 + sy, sw, part / z, -cw / 2, done - 0.4, cw, part + 0.8); done += part; at += part / z; } x.restore();
      });
      return ch;
    }
    function draw() {
      var c = s.ctx, u = s.W / 100, v = s.H / 100; c.save(); fx.applyShake(c); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low"; if (!tex) tex = ground(); if (tex) { c.imageSmoothingEnabled = false; c.drawImage(tex, 0, 0, s.W, s.H); c.imageSmoothingEnabled = true; }
      G.f.forEach(function (f) {
        var k = f.n / G.need, fw = (f.w + 5) * u, fh = (f.h + 5) * v, x = (f.x - 2.5) * u, y = (f.y - 3) * v, wet = lv && f.over > SPARE, now = wet && G.T - f.wet < 0.7, d = field("v12_irr_field_dry", fw, fh), w = field("v12_irr_field_wet", fw, fh), tx = x + fw / 2, ty = y + fh * 0.5;
        if (wet) { var o = field("v12_irr_field_over", fw * 1.13, fh * 1.11); if (o) L.flat(c, o, x - fw * 0.06, y); if (now) L.put(c, I("irr_splash"), x + fw * (0.5 + 0.3 * Math.sin(T * 9)), y + fh * 0.2, fw * 0.35); }
        else if (d && w) { if (k < 1) L.flat(c, d, x, y); if (k > 0) { var q = 0.14 + 0.68 * (1 - k); if (k >= 1) q = 0; L.flat(c, w, x, y, q); } }
        K.text(c, wet ? "넘쳤어요" : k >= 1 ? "가득!" : f.n + "/" + G.need, tx, ty, Math.max(14, Math.round(s.W / 36)), { color: wet ? "#BFE9FF" : k >= 1 ? "#FFE066" : "#FFF4D6" });
        if (k >= 1 && !wet) L.put(c, I("v12_irr_frog"), x + fw * 0.86, y + fh * 0.22 - Math.abs(Math.sin(T * 4 + f.x)) * 4, 6 * u);   // 가득 차면 개구리가 놀러 옴
      });
      G.r.forEach(function (r) { L.put(c, I("irr_rock"), r[0] * u, (r[1] + r[2] * 1.05) * v, r[2] * 2.35 * u, r[2] * 2.2 * v, { snap: 1 }); });
      var C = G.segs.length ? channel() : null; if (C) { c.imageSmoothingEnabled = false; var bx = G.segs.reduce(function (a, g) { return [Math.min(a[0], g[0], g[2]), Math.min(a[1], g[1], g[3]), Math.max(a[2], g[0], g[2]), Math.max(a[3], g[1], g[3])]; }, [100, 100, 0, 0]), m = 4 * u * s.dpr, x0 = Math.max(0, Math.floor(bx[0] * u * s.dpr - m)), y0 = Math.max(0, Math.floor(bx[1] * v * s.dpr - m)), w0 = Math.min(C.width, Math.ceil(bx[2] * u * s.dpr + m)) - x0, h0 = Math.min(C.height, Math.ceil((bx[3] + 1.2) * v * s.dpr + m)) - y0; if (w0 > 0 && h0 > 0) c.drawImage(C, x0, y0, w0, h0, x0 / s.dpr, y0 / s.dpr, w0 / s.dpr, h0 / s.dpr); c.imageSmoothingEnabled = true; }
      G.drops.forEach(function (d) { L.put(c, I("v12_irr_drop"), d.x * u, (d.y + R * 1.6) * v, R * 1.9 * u, null, { snap: 1 }); });
      spl.forEach(function (q) { L.put(c, I("irr_splash"), q.x * u, q.y * v + 8, (q.big ? 10 : 6) * u, null, { snap: 1, alpha: 1 - q.t / 0.35 }); });
      /* 수문: 열림 = 그림 그대로, 닫힘 = 그림 속 나무 문 조각을 물 위로 내림(0.3초 동안 미끄러짐) */
      var gim = I("v12_irr_gate"), gz = 17 * u, down = G.open ? Math.max(0, gateT / 0.3) : 1 - Math.max(0, gateT / 0.3), gy = (GATE.y + 2.5) * v;
      if (gim && gim.ok) { var gh = gz * gim.height / gim.width, gx = GATE.x * u - gz / 2, gt = gy - gh; L.put(c, gim, GATE.x * u, gy, gz, null, { snap: 1 }); if (down > 0) { var dh = 0.27 * down; c.drawImage(gim, gim.width * 0.29, gim.height * (0.46 + 0.27 * (1 - down)), gim.width * 0.415, gim.height * dh, gx + gz * 0.29, gt + gh * 0.72, gz * 0.415, gh * dh); } }
      if (lv && !G.done) L.text(c, G.open ? "누르면 닫혀요" : "누르면 열려요", GATE.x * u, gy - gz * 1.12, Math.max(13, s.W / 48), G.open ? "#BFE9FF" : "#FFE066");
      if (T < 5 && no === 0 && !G.segs.length) { c.setLineDash([10, 10]); c.strokeStyle = "rgba(255,244,214,.9)"; c.lineWidth = 5; c.beginPath(); c.moveTo(57 * u, 45 * v); c.lineTo((57 - 23 * Math.min(1, T % 2.2)) * u, (45 + 21 * Math.min(1, T % 2.2)) * v); c.stroke(); c.setLineDash([]); }
      fx.draw(c); if (T < 5 && no === 0) L.text(c, lv ? "물길을 긋고, 수문을 열어 딱 필요한 만큼만!" : "선을 그어 물을 논으로 보내요!", s.W / 2, s.H * 0.12, Math.max(15, s.W / 28)); c.restore();
    }
    if (K.ff()) { for (var i = 0; i < K.ff() * 120 && no < COUNT[lv]; i++) { G.auto(); G.step(); if (G.done && no < COUNT[lv] - 1) { no++; G = Sim(lv, no); } G.ev.length = 0; } G.done = G.f.every(function (f) { return f.n >= G.need; }); T = 9; }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (l) { left = l; if (l === 15) api.say("15초 남았어요!", "point"); }, function () { if (over) return; over = true; L.end(api, fx, s, pts + G.f.reduce(function (a, f) { return a + f.n / G.need; }, 0) / G.f.length * 120, no + "문제를 풀었어요!", "good"); });
    api.say(lv ? "물길을 긋고 수문을 열어요. 논이 차기 조금 전에 닫아야 안 넘쳐요!" : "선을 그어 물길을 내요. 막히면 '모두 지우기'를 눌러요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_water = run;
})();
