/* 실험 2. 진흙 축제 던지기 — 1인칭. 겨누고(좌우) 길게 누른 만큼 멀리 날아감(포물선). 과녁은 모두 물건·풍선 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DUR = 60, CHARGE = 1.15;   // CHARGE = 힘이 다 차는 시간(초)
  /* 과녁: w = 크기(화면 높이 비율, 가장 가까울 때), pt = 점수, air = 떠 있는 높이(화면 높이 비율) */
  var KIND = {
    drum: { id: "tgt_drum", w: 0.25, pt: 30 }, cans: { id: "tgt_cans", w: 0.2, pt: 35 }, scarecrow: { id: "tgt_scarecrow", w: 0.27, pt: 30 }, duck: { id: "tgt_duck", w: 0.24, pt: 40, move: true },
    red: { id: "balloon_red", w: 0.16, pt: 35, air: 0.13, balloon: true }, blue: { id: "balloon_blue", w: 0.16, pt: 35, air: 0.13, balloon: true }, gold: { id: "balloon_gold", w: 0.19, pt: 100, air: 0.15, balloon: true, move: true }
  };
  var TOL = [0.17, 0.13, 0.1];   // 거리 어긋남을 봐주는 폭(0~1)
  function Sim(lv, seed) {
    var rnd = L.rng(seed), G = { lv: lv, T: 0, aim: 0, pow: 0, hold: false, ball: null, tg: [], splats: [], pts: 0, hits: 0, miss: 0, combo: 0, cool: 0, ev: [], gold: 8 };
    /* d: 0 = 바로 앞, 1 = 맨 뒤. x: -1~1(진흙 밭 폭) */
    G.spawn = function (k) {
      var D = KIND[k], d, x, n = 0;
      do { d = 0.12 + 0.8 * rnd(); x = (rnd() * 2 - 1) * 0.8; n++; } while (n < 40 && G.tg.some(function (o) { return Math.abs(o.x - x) < 0.36 && Math.abs(o.d - d) < 0.3; }));
      var mv = D.move || rnd() < [0, 0.25, 0.5][lv];
      G.tg.push({ k: k, D: D, d: d, x: x, vx: mv ? (rnd() < 0.5 ? -1 : 1) * [0.14, 0.2, 0.3][lv] : 0, t: 0, dead: 0, ph: rnd() * 6 });
    };
    var BAG = ["drum", "scarecrow", "cans", "red", "duck", "blue"], bi = 0;
    function next() { var k = BAG[bi++ % BAG.length]; G.spawn(k); }
    for (var i = 0; i < 4; i++) next();
    G.release = function () {
      if (!G.hold) return; G.hold = false;
      G.ball = { x: G.aim, d: 0.04 + G.pow * 0.96, t: 0, T: 0.42 + G.pow * 0.5 }; G.pow = 0; G.cool = 0.16; G.ev.push({ k: "throw" });
    };
    G.press = function () { if (!G.hold && !G.ball && G.cool <= 0) { G.hold = true; G.pow = 0; G.dir = 1; } };
    G.step = function (dt) {
      G.T += dt; if (G.cool > 0 && !G.ball) G.cool -= dt;
      if (G.hold) { G.pow += G.dir * dt / CHARGE; if (G.pow >= 1) { G.pow = 1; G.dir = -1; } if (G.pow <= 0) { G.pow = 0; G.dir = 1; } }   // 다 차면 다시 줄어듦(한 번 더 노릴 수 있게)
      if (G.T > G.gold) { G.gold = G.T + 14; G.spawn("gold"); }
      G.tg.forEach(function (o) { o.t += dt; if (o.dead) o.dead += dt; else { o.x += o.vx * dt; if (Math.abs(o.x) > 0.88) { o.x = L.clamp(o.x, -0.88, 0.88); o.vx *= -1; } } });
      G.tg = G.tg.filter(function (o) { return o.dead < 0.5 && !(o.k === "gold" && o.t > 9 && !o.dead); });
      while (G.tg.filter(function (o) { return !o.dead && o.k !== "gold"; }).length < 4) next();
      G.splats.forEach(function (p) { p.t += dt; }); G.splats = G.splats.filter(function (p) { return p.t < 2.5; });
      var b = G.ball; if (!b) return;
      b.t += dt; if (b.t < b.T) return;
      var hit = null, be = 9;
      G.tg.forEach(function (o) {
        if (o.dead) return;
        var ex = Math.abs(o.x - b.x) / (o.D.w * 0.95), ed = Math.abs(o.d - b.d) / TOL[lv], e = Math.max(ex, ed);
        if (e <= 1 && e < be) { be = e; hit = o; }
      });
      if (hit) {
        hit.dead = 0.001; G.hits++; G.combo++;
        var kind = be < 0.35 ? "perfect" : be < 0.7 ? "great" : "good", p = Math.round(hit.D.pt * { perfect: 1.5, great: 1.2, good: 1 }[kind]) + Math.min(20, (G.combo - 1) * 4);
        G.pts += p; G.ev.push({ k: "hit", j: kind, o: hit, p: p });
      } else { G.combo = 0; G.miss++; G.splats.push({ x: b.x, d: b.d, t: 0, v: rnd() < 0.5 }); G.ev.push({ k: "miss", x: b.x, d: b.d }); }
      G.ball = null;
    };
    /* bot: 가장 쉬운 과녁을 겨눠 조금 어긋나게 던짐(사람 흉내) */
    G.bot = function (dt) {
      if (G.ball) return;
      var o = G.botT; if (!o || o.dead || G.tg.indexOf(o) < 0) { o = G.botT = G.tg.filter(function (q) { return !q.dead; }).sort(function (a, b) { return b.D.pt - a.D.pt || a.d - b.d; })[0]; G.err = (rnd() - 0.5) * 0.12; }
      if (!o) return;
      var tx = L.clamp(o.x + o.vx * (0.5 + o.d * 0.5), -0.88, 0.88); G.aim += L.clamp(tx - G.aim, -1.5 * dt, 1.5 * dt);
      if (!G.hold) G.press(); else if (G.dir > 0 && G.pow >= (o.d - 0.04) / 0.96 + G.err && Math.abs(tx - G.aim) < 0.06) { G.release(); G.botT = null; }
    };
    G.score = function () { return Math.min(1000, Math.round(G.pts * 0.5)); };
    return G;
  }
  L.checks.mud = function () {
    return [0, 1, 2].map(function (lv) {
      var pts = 0, hits = 0, miss = 0, n = 30;
      for (var i = 0; i < n; i++) { var G = Sim(lv, i + 1); while (G.T < DUR) { G.bot(1 / 60); G.step(1 / 60); G.ev.length = 0; } pts += G.score(); hits += G.hits; miss += G.miss; }
      return { lv: lv, n: n, ok: n, score: Math.round(pts / n), hits: +(hits / n).toFixed(1), miss: +(miss / n).toFixed(1) };
    });
  };

  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.3, flex: 1.0, flexPhone: 1.3 }), fx = K.fx6(), G = Sim(lv, L.seed()), BOT = L.bot(), over = false, T = 0, thr = 9, kl = 0, kr = 0, pops = [];
    var I = L.imgs("mud_ball mud_festival_bg mud_splat mud_splat_2 tgt_cans tgt_drum tgt_duck tgt_scarecrow balloon_blue balloon_gold balloon_red balloon_pop hand_hold hand_wind hand_throw hand_release");
    s.hudDefs([{ id: "pt", icon: "v10_gi_star", text: "0점" }, { id: "hit", icon: "v10_tgt_drum", text: "0" }, { id: "combo", icon: "v10_mud_ball", text: "연속 0" }]);
    api.cleanup(K.keys({ _hold: true, ArrowLeft: function (d) { kl = d; }, ArrowRight: function (d) { kr = d; }, " ": function (d) { if (d) G.press(); else G.release(); } }));
    K.holdButtons(s.controls, [{ id: "l", label: "◀" }, { id: "t", label: "길게 눌러 던지기", cls: "wide" }, { id: "r", label: "▶" }], function (id, on) { if (id === "l") kl = on; else if (id === "r") kr = on; else if (on) G.press(); else G.release(); });
    s.canvas.style.touchAction = "none";
    function aim(e) { var p = s.toLocal(e); G.aim = L.clamp((p.x / s.W - 0.5) / (fieldW(0.5) / s.W), -1, 1); }
    s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); if (over) return; aim(e); G.press(); try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } });
    s.canvas.addEventListener("pointermove", function (e) { if (!over) aim(e); });
    ["pointerup", "pointercancel"].forEach(function (v) { s.canvas.addEventListener(v, function () { G.release(); }); });
    /* 원근: 배경 그림의 진흙 밭에 맞춤. 배경은 세로를 채우고 가운데 정렬 */
    function bgRect() { var im = I("mud_festival_bg"), k = im && im.ok ? Math.max(s.W / (im.width - 8), s.H / (im.height - 8)) : 1; return { k: k, w: 932 * k, h: 524 * k }; }
    function gy(d) { var b = bgRect(), y0 = (s.H - b.h) / 2; return y0 + b.h * (0.95 - 0.27 * Math.pow(d, 0.85)); }
    function sc(d) { return 1 - 0.52 * Math.pow(d, 0.85); }
    function fieldW(d) { return Math.min(s.W * 0.46, bgRect().w * 0.36 * (1.12 - 0.36 * d)); }
    function px(x, d) { return s.W / 2 + x * fieldW(d); }
    function size(D, d) { return D.w * Math.min(s.H, s.W * 0.95) * sc(d); }
    function update(dt) {
      T += dt; thr += dt; fx.update(dt);
      if (!over) {
        if (BOT) G.bot(dt); else G.aim = L.clamp(G.aim + ((kr ? 1 : 0) - (kl ? 1 : 0)) * 1.3 * dt, -1, 1);
        G.step(dt);
      }
      G.ev.forEach(function (e) {
        if (e.k === "throw") { thr = 0; K.sfx("throw"); }
        if (e.k === "hit") { var o = e.o, x = px(o.x, o.d), y = gy(o.d) - size(o.D, o.d) * 0.6 - (o.D.air || 0) * s.H * sc(o.d); fx.judge(x, y - s.H * 0.05, e.j, "+" + e.p); fx.shake(0.25); if (o.k === "gold") fx.burst(x, y, 10, "gold"); for (var i = 0; i < 8; i++) pops.push({ x: x, y: y, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 320, t: 0, r: 5 + Math.random() * 9 }); }
        if (e.k === "miss") fx.pop(px(e.x, e.d), gy(e.d) - 20, "철퍽!", "#FFD9A8");
      });
      G.ev.length = 0;
      pops.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; }); pops = pops.filter(function (p) { return p.t < 0.6; });
      s.hudSet("pt", G.pts + "점"); s.hudSet("hit", G.hits + "개"); s.hudSet("combo", "연속 " + G.combo);
    }
    function draw() {
      var c = s.ctx, W = s.W, H = s.H, b = bgRect(), im = I("mud_festival_bg");
      c.save(); fx.applyShake(c); c.imageSmoothingEnabled = false;
      if (im && im.ok) L.bg(c, im, 4, 4, im.width - 8, im.height - 8, (W - b.w) / 2, (H - b.h) / 2, b.w, b.h);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
      G.splats.forEach(function (p) { L.put(c, I(p.v ? "mud_splat" : "mud_splat_2"), px(p.x, p.d), gy(p.d) + 10 * sc(p.d), H * 0.16 * sc(p.d), null, { alpha: Math.min(1, (2.5 - p.t) * 2) }); });
      G.tg.slice().sort(function (a, q) { return q.d - a.d; }).forEach(function (o) {
        var w = size(o.D, o.d), x = px(o.x, o.d), y = gy(o.d), up = (o.D.air || 0) * H * sc(o.d) + (o.D.air ? Math.sin(T * 2 + o.ph) * H * 0.012 : 0), a = Math.min(1, o.t * 4);
        if (o.D.air) { c.strokeStyle = "#5A3418"; c.lineWidth = Math.max(1.5, 3 * sc(o.d)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6 * Math.sin(T * 2), y - up * 0.5, x, y - up); c.stroke(); }
        c.fillStyle = "rgba(40,22,8,.3)"; c.beginPath(); c.ellipse(x, y, w * 0.4, w * 0.09, 0, 0, 7); c.fill();
        if (o.dead && o.D.balloon) { L.put(c, I("balloon_pop"), x, y - up, w * 1.2, null, { alpha: 1 - o.dead * 2 }); return; }
        L.put(c, I(o.D.id), x, y - up + (o.dead ? o.dead * 30 : 0), w, null, { alpha: o.dead ? 1 - o.dead * 2 : a, rot: o.dead ? o.dead * 1.4 : (o.D.move && o.k === "duck" ? Math.sin(T * 5) * 0.05 : 0), flip: o.k === "duck" && o.vx < 0 });
        if (o.dead) L.put(c, I("mud_splat"), x, y - up - w * 0.25, w * 0.9, null, { alpha: 1 - o.dead * 2 });
      });
      // 겨누는 선: 초급·중급은 떨어질 자리를 보여 줌
      var ax = px(G.aim, 0.5), hx = W * 0.5 + (px(G.aim, 0.1) - W / 2) * 0.55, hw = Math.min(H * 0.34, W * 0.42);
      if (!over) {
        c.strokeStyle = "rgba(255,244,214,.75)"; c.lineWidth = 3; c.setLineDash([8, 9]); c.beginPath(); c.moveTo(px(G.aim, 0), gy(0)); c.lineTo(px(G.aim, 1), gy(1)); c.stroke(); c.setLineDash([]);
        if (G.hold && lv < 2) { var d = 0.04 + G.pow * 0.96, r = H * 0.055 * sc(d); c.strokeStyle = "#FFE066"; c.lineWidth = 4; c.beginPath(); c.ellipse(px(G.aim, d), gy(d), r * 1.5, r * 0.6, 0, 0, 7); c.stroke(); c.strokeStyle = "#5A3418"; c.lineWidth = 2; c.beginPath(); c.ellipse(px(G.aim, d), gy(d), r * 1.5 + 3, r * 0.6 + 3, 0, 0, 7); c.stroke(); }
      }
      var ball = G.ball;
      if (ball) { var k = ball.t / ball.T, q = ball.d * k, bx = hx + (px(ball.x, ball.d) - hx) * k, by = H * 0.86 + (gy(ball.d) - H * 0.86) * k - Math.sin(k * Math.PI) * H * (0.2 + 0.18 * ball.d), bs = H * 0.15 * (1 - 0.66 * k * (0.4 + 0.6 * ball.d)); L.put(c, I("mud_ball"), bx, by + bs / 2, bs, null, { rot: T * 8 }); void q; }
      pops.forEach(function (p) { c.globalAlpha = 1 - p.t / 0.6; c.fillStyle = "#7A4A24"; c.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); c.globalAlpha = 1; });
      // 손
      var hand = G.hold ? "hand_wind" : thr < 0.14 ? "hand_throw" : thr < 0.5 ? "hand_release" : "hand_hold";
      L.put(c, I(hand), hx + hw * 0.12, H + hw * 0.1 + (G.hold ? G.pow * hw * 0.12 : 0) + (thr < 0.14 ? -hw * 0.08 : 0), hw * 0.9, null, { rot: G.hold ? Math.sin(T * 30) * 0.02 * G.pow : 0 });
      // 힘 막대
      var gx = W * 0.045, gyy = H * 0.3, gh = H * 0.42, gw = Math.max(14, W * 0.018);
      c.fillStyle = "#3B2414"; c.fillRect(gx - 4, gyy - 4, gw + 8, gh + 8); c.fillStyle = "#E8C98C"; c.fillRect(gx, gyy, gw, gh);
      c.fillStyle = G.pow > 0.66 ? "#C43D2B" : G.pow > 0.33 ? "#D89A35" : "#6E9A3C"; c.fillRect(gx, gyy + gh * (1 - G.pow), gw, gh * G.pow);
      L.text(c, "멀리", gx + gw / 2 + 6, gyy - 20, Math.max(13, H * 0.024)); L.text(c, "가까이", gx + gw / 2 + 12, gyy + gh + 22, Math.max(13, H * 0.024));
      void ax;
      fx.draw(c);
      if (T < 3.5) L.text(c, "길게 누를수록 멀리 날아가요!", W / 2, H * 0.16, Math.max(15, W / 42));
      c.restore();
    }
    if (K.ff()) K.fastForward(function (dt) { G.bot(dt); G.step(dt); G.ev.length = 0; }, K.ff());
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, function () { over = true; G.hold = false; L.end(api, fx, s, G.score(), "과녁 " + G.hits + "개를 맞혔어요!", "clear"); });
    api.say("겨누고 길게 눌렀다가 놓아요. 누를수록 멀리 날아가요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_mud = run;
})();
