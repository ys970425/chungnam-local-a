/* 실험 6. 마늘 가게 장사 — 말풍선대로 바구니에 담고, 보자기로 싸서, 손님에게. 끌어 놓기와 누르기 둘 다 됨 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DUR = 80, KIND = ["garlic", "peeled", "braid"], IMG = { garlic: "gi_garlic", peeled: "gi_peeled", braid: "gi_braid" }, WHO = ["bear", "cat", "raccoon", "squirrel"];
  function Sim(lv, seed) {
    var rnd = L.rng(seed), G = { T: 0, slots: [null, null, null], basket: {}, n: 0, wrapped: false, coins: 0, served: 0, lost: 0, ev: [], next: 0.4, no: 0 };
    function order() {   // 뒤로 갈수록 종류·개수가 늘어남
      var k = Math.min(1, G.no / [14, 11, 9][lv]), kinds = Math.min(3, 1 + Math.floor(k * [1.6, 2.2, 2.6][lv] + rnd() * 0.8)), tot = Math.max(kinds, Math.min([3, 4, 5][lv], 1 + Math.floor(k * [2, 3, 4][lv] + rnd() * 1.2))), o = {}, p = U.shuffle ? KIND.slice() : KIND.slice(), i;
      for (i = p.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; }
      for (i = 0; i < tot; i++) { var q = p[i < kinds ? i : Math.floor(rnd() * kinds)]; o[q] = (o[q] || 0) + 1; }
      return { need: o, tot: tot };
    }
    G.add = function (k) { if (G.wrapped || G.n >= 6) { G.ev.push({ k: "full" }); return false; } G.basket[k] = (G.basket[k] || 0) + 1; G.n++; G.ev.push({ k: "add" }); return true; };
    G.clear = function () { G.basket = {}; G.n = 0; G.wrapped = false; };
    G.wrap = function () { if (!G.n || G.wrapped) return false; G.wrapped = true; G.ev.push({ k: "wrap" }); return true; };
    G.give = function (i) {
      var c = G.slots[i]; if (!c || c.out || !G.n) return false;
      if (!G.wrapped) { G.ev.push({ k: "nowrap", i: i }); return false; }
      var same = KIND.every(function (k) { return (c.need[k] || 0) === (G.basket[k] || 0); });
      if (!same) { c.left -= c.max * 0.15; c.mad = 0.8; G.ev.push({ k: "wrong", i: i }); return false; }
      var r = c.left / c.max, pay = 10 * c.tot + (r > 0.66 ? 15 : r > 0.33 ? 8 : 0); G.coins += pay; G.served++; c.out = 1.1; c.happy = true; G.clear(); G.ev.push({ k: "ok", i: i, pay: pay, j: r > 0.66 ? "perfect" : r > 0.33 ? "great" : "good" }); return true;
    };
    G.step = function (dt) {
      G.T += dt; G.next -= dt;
      var max = [2, 3, 3][lv], cnt = G.slots.filter(Boolean).length;
      if (G.next <= 0 && cnt < max) { var free = [1, 0, 2].filter(function (i) { return !G.slots[i]; })[0]; if (free !== undefined) { var o = order(); o.who = WHO[(G.no + Math.floor(rnd() * 2)) % 4]; if (G.slots.some(function (c) { return c && c.who === o.who; })) o.who = WHO.filter(function (w) { return !G.slots.some(function (c) { return c && c.who === w; }); })[0]; o.max = o.left = [26, 21, 17][lv] + o.tot * 1.6; o.in = 0.4; G.slots[free] = o; G.no++; G.next = [5, 3.6, 2.6][lv]; } }
      G.slots.forEach(function (c, i) {
        if (!c) return; if (c.in > 0) c.in -= dt; if (c.mad > 0) c.mad -= dt;
        if (c.out) { c.out -= dt; if (c.out <= 0) G.slots[i] = null; return; }
        c.left -= dt; if (c.left <= 0) { c.out = 1; c.left = 0; G.lost++; G.ev.push({ k: "leave", i: i }); }
      });
    };
    G.botStep = function () {   // 한 번에 손동작 하나
      var b = -1; G.slots.forEach(function (c, i) { if (c && !c.out && (b < 0 || c.left < G.slots[b].left)) b = i; }); if (b < 0) return; var c = G.slots[b], miss = null;
      KIND.forEach(function (k) { if ((G.basket[k] || 0) < (c.need[k] || 0)) miss = k; if ((G.basket[k] || 0) > (c.need[k] || 0)) miss = "x"; });
      if (miss === "x") G.clear(); else if (miss) { if (G.wrapped) G.clear(); else G.add(miss); } else if (!G.wrapped) G.wrap(); else G.give(b);
    };
    G.score = function () { return Math.min(1000, Math.round(G.coins * [1.5, 1.1, 1.05][lv])); };
    return G;
  }
  L.checks.shop = function () {
    return [0, 1, 2].map(function (lv) { var n = 40, s = 0, v = 0, l = 0; for (var i = 0; i < n; i++) { var G = Sim(lv, i + 1), w = 0; while (G.T < DUR) { if ((w -= 1 / 30) <= 0) { G.botStep(); w = [1.0, 0.85, 0.7][lv]; } G.step(1 / 30); G.ev.length = 0; } s += G.score(); v += G.served; l += G.lost; } return { lv: lv, n: n, ok: v / n >= 8 ? n : 0, score: Math.round(s / n), served: +(v / n).toFixed(1), lost: +(l / n).toFixed(1) }; });
  };
  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, flex: 1.0, flexPhone: 1.3 }), fx = K.fx6(), G = Sim(lv, L.seed()), T = 0, over = false, drag = null, BOT = L.bot(), bw = 0, R = {};
    var I = L.imgs("shop_bg gi_garlic gi_peeled gi_braid gi_basket gi_basket_full gi_bojagi gi_bubble gi_coin gi_hourglass gi_star " + WHO.map(function (w) { return "cu_" + w + " cu_" + w + "_angry cu_" + w + "_happy"; }).join(" "));
    s.hudDefs([{ id: "c", icon: "v10_gi_coin", text: "0냥" }, { id: "s", icon: "v10_gi_basket_full", text: "손님 0" }]);
    K.holdButtons(s.controls, [{ id: "x", label: "비우기" }], function (id, on) { if (on && !over) G.clear(); });
    var keys = { Backspace: function () { if (!over) G.clear(); }, " ": function () { if (!over) G.wrap(); } }; KIND.forEach(function (k, i) { keys[String(i + 1)] = function () { if (!over) G.add(k); }; }); api.cleanup(K.keys(keys));
    /* 자리: 손님 3 · 담는 것 3 · 바구니 · 보자기 */
    function layout() {
      var W = s.W, H = s.H, ph = W < H, th = ph ? H * 0.3 : H * 0.29, y = H - th, cs = ph ? W * 0.32 : Math.min(W * 0.2, H * 0.34); R = { th: th, cs: cs, tray: [], cust: [] };
      for (var i = 0; i < 3; i++) R.cust.push({ x: ph ? W * (0.18 + 0.32 * i) : W * (0.22 + 0.28 * i), y: y + cs * 0.06, w: cs });
      if (ph) { KIND.forEach(function (k, i) { R.tray.push({ k: k, x: W * (0.18 + 0.32 * i), y: y + th * 0.25, r: Math.min(W * 0.14, th * 0.22) }); }); R.basket = { x: W * 0.34, y: y + th * 0.69, r: Math.min(W * 0.16, th * 0.2) }; R.boj = { x: W * 0.74, y: y + th * 0.69, r: Math.min(W * 0.14, th * 0.2) }; }
      else { var u = Math.min(th * 0.4, W * 0.075); KIND.forEach(function (k, i) { R.tray.push({ k: k, x: W * (0.1 + 0.14 * i), y: y + th * 0.46, r: u }); }); R.basket = { x: W * 0.665, y: y + th * 0.42, r: u * 1.15 }; R.boj = { x: W * 0.875, y: y + th * 0.45, r: u }; }
      R.y = y;
    }
    function inR(p, o, m) { return Math.abs(p.x - o.x) < o.r * (m || 1.15) && Math.abs(p.y - o.y) < o.r * (m || 1.15); }
    function custAt(p) { for (var i = 0; i < 3; i++) { var c = R.cust[i]; if (G.slots[i] && Math.abs(p.x - c.x) < c.w * 0.55 && p.y < c.y + 10 && p.y > c.y - c.w * 1.75) return i; } return -1; }
    s.canvas.style.touchAction = "none";
    s.canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault(); if (over) return; var p = s.toLocal(e); try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
      R.tray.forEach(function (t) { if (inR(p, t)) drag = { k: t.k, sx: p.x, sy: p.y, x: p.x, y: p.y }; });
      if (!drag && inR(p, R.boj)) drag = { k: "boj", sx: p.x, sy: p.y, x: p.x, y: p.y }; if (!drag && inR(p, R.basket) && G.wrapped) drag = { k: "gift", sx: p.x, sy: p.y, x: p.x, y: p.y };
      if (!drag) { var i = custAt(p); if (i >= 0) G.give(i); }
    });
    s.canvas.addEventListener("pointermove", function (e) { if (drag) { var p = s.toLocal(e); drag.x = p.x; drag.y = p.y; } });
    s.canvas.addEventListener("pointerup", function () { if (!drag) return; var d = drag, tap = Math.hypot(d.x - d.sx, d.y - d.sy) < 12; drag = null; if (over) return; if (d.k === "gift") { var i = custAt(d); if (i >= 0) G.give(i); } else if (tap || inR(d, R.basket, 1.5)) { if (d.k === "boj") G.wrap(); else G.add(d.k); } });
    s.canvas.addEventListener("pointercancel", function () { drag = null; });
    layout(); if (Store.testMode) L.G = G;
    function update(dt) {
      T += dt; fx.update(dt); if (!over) { if (BOT && (bw -= dt) <= 0) { G.botStep(); bw = 0.8; } G.step(dt); } layout();
      G.ev.forEach(function (e) {
        var c = R.cust[e.i] || R.basket, x = c.x, y = c.y - s.H * 0.12;
        if (e.k === "ok") { fx.judge(x, y, e.j, "+" + e.pay + "냥"); fx.burst(x, y, 6, "gold"); K.sfx("coin"); }
        if (e.k === "wrong") { fx.judge(x, y, "miss", "다른 걸 달라고 했어요"); fx.shake(0.3); }
        if (e.k === "nowrap") fx.pop(x, y, "보자기로 싸 주세요!", "#FFE9B8"); if (e.k === "leave") fx.pop(x, y, "다음에 올게요…", "#FFB4A8"); if (e.k === "wrap") fx.pop(R.basket.x, R.basket.y - 30, "다 쌌어요!", "#FFE066"); if (e.k === "full") fx.pop(R.basket.x, R.basket.y - 30, G.wrapped ? "먼저 건네줘요!" : "가득 찼어요!", "#FFE9B8");
      }); G.ev.length = 0; s.hudSet("c", G.coins + "냥"); s.hudSet("s", "손님 " + G.served);
    }
    function panel(c, x, y, w, h) { c.fillStyle = "#3B2414"; c.fillRect(x, y, w, h); c.fillStyle = "#A8703A"; c.fillRect(x + 4, y + 4, w - 8, h - 8); c.fillStyle = "#E8C98C"; c.fillRect(x + 9, y + 9, w - 18, h - 18); }
    function draw() {
      var c = s.ctx, W = s.W, H = s.H, im = I("shop_bg"); layout(); c.save(); fx.applyShake(c); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
      if (im && im.ok) { var k = Math.max(W / im.width, (R.y + R.th * 0.25) / im.height); L.bg(c, im, 0, 0, im.width, im.height, (W - im.width * k) / 2, 0, im.width * k, im.height * k); }
      G.slots.forEach(function (q, i) {
        if (!q) return; var p = R.cust[i], a = q.in > 0 ? 1 - q.in / 0.4 : q.out ? Math.min(1, q.out * 2) : 1, w = p.w, r = q.left / q.max, mood = q.happy ? "_happy" : q.mad > 0 || r < 0.28 || q.out ? "_angry" : "";
        L.put(c, I("cu_" + q.who + mood), p.x + (q.mad > 0 ? Math.sin(T * 40) * 4 : 0), p.y + (1 - a) * 30 + Math.sin(T * 2 + i) * 2, w * 1.1, null, { snap: 1, alpha: a }); if (q.out) return;
        var bw2 = w * 1.06, bh = bw2 * 0.62, bx = p.x - bw2 / 2, by = p.y - w * 1.02 - bh * 0.86, b = I("gi_bubble"); L.put(c, b, p.x, by + bh, bw2, bh, { snap: 1 });
        var L2 = []; KIND.forEach(function (k) { if (q.need[k]) L2.push(k); }); var cw = bw2 * 0.86 / L2.length, sz = Math.min(cw * 0.6, bh * 0.5);
        L2.forEach(function (k, j) { var ix = bx + bw2 * 0.07 + cw * (j + 0.5), iy = by + bh * 0.4; L.put(c, I(IMG[k]), ix - sz * 0.24, iy + sz * 0.5, sz, null, { snap: 1 }); K.text(c, "×" + q.need[k], ix + sz * 0.5, iy + sz * 0.22, Math.max(12, Math.round(sz * 0.46)), { color: "#5A3418", stroke: "#FFF4D6" }); });
        c.fillStyle = "#3B2414"; c.fillRect(p.x - w * 0.42, p.y - w * 1.04, w * 0.84, Math.max(8, w * 0.07)); c.fillStyle = r > 0.5 ? "#6E9A3C" : r > 0.28 ? "#D89A35" : "#C43D2B"; c.fillRect(p.x - w * 0.42 + 2, p.y - w * 1.04 + 2, (w * 0.84 - 4) * r, Math.max(4, w * 0.07 - 4));
      });
      panel(c, 0, R.y, W, R.th); var fs = Math.max(13, Math.round(R.tray[0].r * 0.3)), NM = { garlic: "통마늘", peeled: "깐 마늘", braid: "마늘 묶음" };
      R.tray.forEach(function (t, i) { c.fillStyle = "#C99C5E"; c.fillRect(t.x - t.r, t.y - t.r * 0.95, t.r * 2, t.r * 1.95); c.strokeStyle = "#8A5A2C"; c.lineWidth = 3; c.strokeRect(t.x - t.r, t.y - t.r * 0.95, t.r * 2, t.r * 1.95); var g = I(IMG[t.k]), w = g && g.ok ? Math.min(t.r * 1.6, t.r * 1.35 * g.width / g.height) : t.r; L.put(c, g, t.x, t.y + t.r * 0.5, w, null, { snap: 1 }); K.text(c, NM[t.k], t.x, t.y + t.r * 0.78, fs, { color: "#4A2A12", stroke: "#F1D9A8", family: "Pretendard, sans-serif", weight: "800" }); void i; });
      var bk = R.basket, bj = R.boj, hot = drag && drag.k !== "gift";
      if (hot) { c.strokeStyle = "#FFE066"; c.lineWidth = 5; c.beginPath(); c.arc(bk.x, bk.y, bk.r * 1.12, 0, 7); c.stroke(); }
      if (G.wrapped) { if (!(drag && drag.k === "gift")) L.put(c, I("gi_bojagi"), bk.x, bk.y + bk.r * 0.75 + Math.sin(T * 5) * 2, bk.r * 1.7, null, { snap: 1 }); }
      else { L.put(c, I("gi_basket"), bk.x, bk.y + bk.r * 0.78, bk.r * 1.65, null, { snap: 1 }); var n = 0; KIND.forEach(function (k) { for (var j = 0; j < (G.basket[k] || 0); j++, n++) L.put(c, I(IMG[k]), bk.x + (n % 3 - 1) * bk.r * 0.42, bk.y + bk.r * (0.22 - Math.floor(n / 3) * 0.3), bk.r * 0.5, null, { snap: 1 }); }); var f = I("gi_basket"); if (n && f && f.ok) c.drawImage(f, 0, f.height * 0.52, f.width, f.height * 0.48, bk.x - bk.r * 0.825, bk.y + bk.r * 0.78 - bk.r * 1.65 * f.height / f.width * 0.48, bk.r * 1.65, bk.r * 1.65 * f.height / f.width * 0.48); }
      K.text(c, G.wrapped ? "손님에게 주기" : "바구니", bk.x, bk.y + bk.r * 1.0, fs, { color: "#4A2A12", stroke: "#F1D9A8", family: "Pretendard, sans-serif", weight: "800" }); L.put(c, I("gi_bojagi"), bj.x, bj.y + bj.r * 0.55, bj.r * 1.5, null, { snap: 1, alpha: G.wrapped || !G.n ? 0.6 : 1 }); K.text(c, "보자기로 싸기", bj.x, bj.y + bj.r * 0.85, fs, { color: "#4A2A12", stroke: "#F1D9A8", family: "Pretendard, sans-serif", weight: "800" });
      if (drag) { var dk = drag.k === "boj" || drag.k === "gift" ? "gi_bojagi" : IMG[drag.k]; L.put(c, I(dk), drag.x, drag.y + R.tray[0].r * 0.6, R.tray[0].r * 1.15); }
      fx.draw(c); c.restore();
    }
    if (K.ff()) { var w = 0; K.fastForward(function (dt) { if ((w -= dt) <= 0) { G.botStep(); w = 0.9; } G.step(dt); G.ev.length = 0; }, K.ff()); }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (l) { if (l === 10) api.say("10초 뒤에 가게 문을 닫아요!", "point"); }, function () { over = true; drag = null; L.end(api, fx, s, G.score(), "손님 " + G.served + "명에게 팔고 " + G.coins + "냥을 벌었어요!", "clear"); });
    api.say("말풍선대로 담고, 보자기로 싸서 손님에게 줘요!", "basket");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_shop = run;
})();
