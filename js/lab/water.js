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
    var I = L.imgs("irr_bg irr_drop v12_irr_field_dry v12_irr_field_wet v12_irr_field_full v12_irr_field_over v12_irr_gate v12_irr_gate_open v12_irr_channel irr_rock irr_splash irr_sprout v12_cr_dirt");
    s.hudDefs([{ id: "q", icon: "v10_irr_sprout", text: "" }, { id: "i", icon: "v10_irr_drop", text: "" }].concat(lv ? [{ id: "o", icon: "v10_irr_splash", text: "넘침 0" }] : []));
    function gate() { if (over || G.done) return; G.open = !G.open; gateT = 0.3; K.sfx("coin"); }
    K.holdButtons(s.controls, [{ id: "g", label: "수문" }, { id: "x", label: "모두 지우기" }], function (id, on) { if (!on || over) return; if (id === "g") gate(); else G.clear(); }); api.cleanup(K.keys({ " ": gate, Backspace: function () { G.clear(); }, c: function () { G.clear(); } }));
    s.canvas.style.touchAction = "none"; function W2(e) { var p = s.toLocal(e); return [p.x / s.W * 100, p.y / s.H * 100]; }
    s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); if (over || G.done) return; last = W2(e); if (last[1] < GATE.y + 3 && Math.abs(last[0] - GATE.x) < 12) { last = null; gate(); return; } try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } });
    s.canvas.addEventListener("pointermove", function (e) { if (!last || over || G.done) return; var p = W2(e), d = Math.hypot(p[0] - last[0], p[1] - last[1]); if (d < 1.2) return; if (G.line(last, p) || d > 2) last = p; });
    ["pointerup", "pointercancel"].forEach(function (v) { s.canvas.addEventListener(v, function () { last = null; }); }); s.onResize = function () { tex = null; };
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
    /* 수로 안쪽 물: 물 무늬 그림을 물길 폭에 맞게 줄여 이어 붙임 */
    var pat = null; function flow(c) { var w = I("v12_irr_channel"), n = Math.round(s.W * 0.09); if (!w || !w.ok) return "#4FA3D8"; if (!pat || pat.n !== n) { var q = document.createElement("canvas"); q.width = q.height = n; q.getContext("2d").drawImage(w, 0, 0, w.width, w.height, 0, 0, n, n); pat = c.createPattern(q, "repeat"); pat.n = n; } return pat; }
    function draw() {
      var c = s.ctx, u = s.W / 100, v = s.H / 100; c.save(); fx.applyShake(c); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low"; if (!tex) tex = ground(); if (tex) c.drawImage(tex, 0, 0, s.W, s.H);
      G.f.forEach(function (f) { var k = f.n / G.need, d = I("v12_irr_field_dry"), w = I(k >= 1 ? "v12_irr_field_full" : "v12_irr_field_wet"), x = f.x * u, y = f.y * v, fw = f.w * u, fh = f.h * v, e = 1.1 * u, wet = lv && f.over > SPARE, now = wet && G.T - f.wet < 0.7;
        c.fillStyle = "#4A2A14"; c.fillRect(x - e - 3, y - 3, fw + e * 2 + 6, fh + e + 6); c.fillStyle = k >= 1 ? "#D9A441" : "#A8703A"; c.fillRect(x - e, y, fw + e * 2, fh + e); c.fillStyle = "rgba(255,240,200,.35)"; c.fillRect(x - e, y, e * 0.4, fh + e);   // 논둑
        if (d && d.ok) c.drawImage(d, x, y, fw, fh); if (w && w.ok && k > 0) c.drawImage(w, 0, w.height * (1 - k), w.width, w.height * k, x, y + fh * (1 - k), fw, fh * k); if (wet) { var o = I("v12_irr_field_over"); if (K.has("v12_irr_field_over")) c.drawImage(o, x - e, y - e * 0.5, fw + e * 2, fh + e * 1.5); else if (o && o.ok) { c.save(); c.globalAlpha = now ? 0.85 : 0.5; c.drawImage(o, 0, 0, o.width, o.height * 0.5, x - e * 1.6, y + fh * 0.35, fw + e * 3.2, fh * 0.65 + e * 1.7); c.restore(); } if (now) L.put(c, I("irr_splash"), x + fw * (0.5 + 0.4 * Math.sin(T * 9)), y + 6, fw * 0.4); }   // 넘침
        K.text(c, wet ? "넘쳤어요" : k >= 1 ? "가득!" : f.n + "/" + G.need, x + fw / 2, y + fh / 2, Math.max(14, Math.round(s.W / 38)), { color: wet ? "#BFE9FF" : k >= 1 ? "#FFE066" : "#FFF4D6" }); });
      G.r.forEach(function (r) { L.put(c, I("irr_rock"), r[0] * u, (r[1] + r[2] * 1.05) * v, r[2] * 2.35 * u, r[2] * 2.2 * v); });
      c.lineCap = "round"; c.lineJoin = "round"; [["#4A2A14", TH * 2 + 1.3], ["#B98046", TH * 2 + 0.5], [flow(c), TH * 1.35]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1] * u; c.beginPath(); G.segs.forEach(function (g) { c.moveTo(g[0] * u, g[1] * v); c.lineTo(g[2] * u, g[3] * v); }); c.stroke(); });
      G.drops.forEach(function (d) { L.put(c, I("irr_drop"), d.x * u, (d.y + R * 1.25) * v, R * 2.2 * u); });
      spl.forEach(function (q) { L.put(c, I("irr_splash"), q.x * u, q.y * v + 8, (q.big ? 10 : 6) * u, null, { alpha: 1 - q.t / 0.35 }); });
      var gz = 15 * (gateT > 0 ? 1 + gateT * 0.4 : !G.open && !G.done && G.segs.length ? 1 + Math.sin(T * 6) * 0.03 : 1); L.put(c, I(G.open ? "v12_irr_gate_open" : "v12_irr_gate"), GATE.x * u, (GATE.y + 1.5) * v, gz * u, gz * v);
      if (lv && !G.done) L.text(c, G.open ? "누르면 닫혀요" : "누르면 열려요", GATE.x * u, (GATE.y - 14) * v, Math.max(13, s.W / 48), G.open ? "#BFE9FF" : "#FFE066");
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
