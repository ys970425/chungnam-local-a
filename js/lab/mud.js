/* 실험 2. 방향을 한 칸씩 고르고, 누른 시간으로 거리를 맞혀 보령 특산물을 모은다. */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DUR = 60, CHARGE = 1.15;   // CHARGE = 힘이 다 차는 시간(초)
  // 전용 그림이 없는 과녁은 기존 통과 이름표를 함께 쓴다.
  var KIND = {
    gim: { name: "김", note: "김 · 대천김", id: "v12_mud_gim_bundle", w: 0.22, pt: 30 },
    kijogae: { name: "키조개", note: "키조개 · 오천항이 전국 생산량의 60%", id: "v12_mud_tgt_kijogae", prize: "v12_mud_kijogae", w: 0.26, pt: 35 },
    crab: { name: "꽃게", note: "꽃게 · 보령 특산물", id: "v12_mud_tgt_crab", prize: "v12_mud_crab", w: 0.26, pt: 35 },
    oyster: { name: "굴", note: "굴 · 천북굴", id: "tgt_drum", w: 0.22, pt: 30 },
    webfoot: { name: "주꾸미", note: "주꾸미 · 보령 특산물", id: "tgt_drum", w: 0.22, pt: 40 },
    red: { id: "balloon_red", w: 0.16, pt: 35, air: 0.13, balloon: true }, blue: { id: "balloon_blue", w: 0.16, pt: 35, air: 0.13, balloon: true }, gold: { id: "balloon_gold", w: 0.22, pt: 100, air: 0.37, balloon: true, move: true }
  };
  var TOL = [0.17, 0.13, 0.1];   // 거리 어긋남을 봐주는 폭(0~1)
  // 방향키 한 번에 한 줄 이동. 모든 표적은 조준 가능한 줄 안에서만 움직인다.
  var ROW = [0.2, 0.54, 0.88], BONUS = [1, 1.2, 1.5], SLOT = [[1,-0.76],[0,-0.38],[2,0],[0,0.38],[1,0.76]];
  function meters(d) { return 3 + (d - 0.2) / 0.68 * 6; }
  function Sim(lv, seed) {
    var rnd = L.rng(seed), G = { lv: lv, T: 0, bag: {}, flights: [], lane: 2, aim: 0, pow: 0, hold: false, ball: null, tg: [], splats: [], pts: 0, hits: 0, miss: 0, combo: 0, cool: 0, ev: [], gold: 8 };
    /* d: 0 = 바로 앞, 1 = 맨 뒤. x: -1~1(진흙 밭 폭) */
    G.spawn = function (k, sl) {
      var D = KIND[k], gold = k === "gold", q = gold ? [2, rnd() < 0.5 ? -0.38 : 0.38] : SLOT[sl], mv = gold || D.move || rnd() < [0, 0.3, 0.6][lv];
      G.tg.push({ k: k, D: D, sl: gold ? -1 : sl, row: q[0], d: ROW[q[0]], x: q[1], x0: gold ? 0 : q[1], amp: gold ? 0.45 : [0, 0.06, 0.105][lv], pt: Math.round(D.pt * BONUS[q[0]] / 5) * 5, vx: mv ? (rnd() < 0.5 ? -1 : 1) * (gold ? [0.2, 0.26, 0.34] : [0.07, 0.11, 0.16])[lv] : 0, t: 0, dead: 0, ph: rnd() * 6 });
    };
    var BAG = ["gim", "kijogae", "crab", "oyster", "webfoot"], bi = Math.floor(rnd() * 5), wait = SLOT.map(function () { return 0; });
    function next(sl) { G.spawn(BAG[(sl + bi) % BAG.length], sl); }
    SLOT.forEach(function (q, i) { next(i); });
    G.release = function () {
      if (!G.hold) return; G.hold = false;
      G.ball = { x: G.aim, d: 0.04 + G.pow * 0.96, t: 0, T: 0.42 + G.pow * 0.5 }; G.pow = 0; G.cool = 0.16; G.ev.push({ k: "throw" });
    };
    G.press = function () { if (!G.hold && !G.ball && G.cool <= 0) { G.hold = true; G.pow = 0; G.dir = 1; } };
    G.step = function (dt) {
      G.T += dt; if (G.cool > 0 && !G.ball) G.cool -= dt;
      G.flights = G.flights.filter(function (f) { return G.T - f.start < 0.7; });
      if (G.hold) { G.pow += G.dir * dt / CHARGE; if (G.pow >= 1) { G.pow = 1; G.dir = -1; } if (G.pow <= 0) { G.pow = 0; G.dir = 1; } }   // 다 차면 다시 줄어듦(한 번 더 노릴 수 있게)
      if (G.T > G.gold) { G.gold = G.T + 14; G.spawn("gold"); }
      G.tg.forEach(function (o) { o.t += dt; if (o.dead) o.dead += dt; else { o.x += o.vx * dt; if (Math.abs(o.x - o.x0) > o.amp) { o.x = L.clamp(o.x, o.x0 - o.amp, o.x0 + o.amp); o.vx *= -1; } } });
      G.tg = G.tg.filter(function (o) { return o.dead < 0.5 && !(o.k === "gold" && o.t > 9 && !o.dead); });
      SLOT.forEach(function (q, i) { if (G.tg.some(function (o) { return o.sl === i; })) wait[i] = 0.35; else if ((wait[i] -= dt) <= 0) next(i); });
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
        if (hit.k !== "gold") {
          G.bag[hit.k] = (G.bag[hit.k] || 0) + 1;
          G.flights.push({ o: hit, start: G.T });
        }
        var kind = be < 0.35 ? "perfect" : be < 0.7 ? "great" : "good", p = Math.round(hit.pt * { perfect: 1.5, great: 1.2, good: 1 }[kind]) + Math.min(20, (G.combo - 1) * 4);
        G.pts += p; G.ev.push({ k: "hit", j: kind, o: hit, p: p });
      } else { G.combo = 0; G.miss++; G.splats.push({ x: b.x, d: b.d, t: 0, v: rnd() < 0.5 }); G.ev.push({ k: "miss", x: b.x, d: b.d }); }
      G.ball = null;
    };
    /* bot: 가장 쉬운 과녁을 겨눠 조금 어긋나게 던짐(사람 흉내) */
    G.bot = function (dt) {
      if (G.ball) return;
      var o = G.botT; if (!o || o.dead || G.tg.indexOf(o) < 0) { o = G.botT = G.tg.filter(function (q) { return !q.dead; }).sort(function (a, b) { return Number(!!G.bag[a.k]) - Number(!!G.bag[b.k]) || b.pt - a.pt || a.d - b.d; })[0]; G.err = (rnd() - 0.5) * 0.12; }
      if (!o) return;
      var tx = SLOT[o.sl < 0 ? L.clamp(Math.round(o.x / 0.38) + 2, 0, 4) : o.sl][1];
      if (Math.abs(tx - G.aim) > 0.01) {
        if (G.T < (G.nextTurn || 0)) return;
        G.lane += Math.sign(tx - G.aim); G.aim = SLOT[G.lane][1]; G.nextTurn = G.T + 0.16;
      }
      if (!G.hold && Math.abs(tx - G.aim) < 0.06) G.press(); else if (G.hold && G.dir > 0 && G.pow >= (o.d - 0.04) / 0.96 + G.err && Math.abs(tx - G.aim) < 0.06) { G.release(); G.botT = null; }
    };
    G.score = function () { return Math.min(1000, Math.round(G.pts * 0.35)); };
    return G;
  }
  L.checks.mud = function () {
    return [0, 1, 2].map(function (lv) {
      var ok = 0, pts = 0, hits = 0, miss = 0, n = 30;
      for (var i = 0; i < n; i++) { var G = Sim(lv, i + 1); while (G.T < DUR) { G.bot(1 / 60); G.step(1 / 60); G.ev.length = 0; } if (Object.keys(G.bag).length === 5) ok++; pts += G.score(); hits += G.hits; miss += G.miss; }
      return { lv: lv, n: n, ok: ok, score: Math.round(pts / n), hits: +(hits / n).toFixed(1), miss: +(miss / n).toFixed(1) };
    });
  };

  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.3, flex: 1.0, flexPhone: 1.3 }), fx = K.fx6(), G = Sim(lv, L.seed()), BOT = L.bot(), over = false, T = 0, thr = 9, repeat = 0, turn = 0, pops = [];
    var I = L.imgs("mud_ball mud_festival_bg mud_splat mud_splat_2 tgt_drum balloon_gold hand_hold hand_wind hand_throw hand_release gi_basket v12_mud_crab v12_mud_kijogae v12_mud_gim_bundle v12_mud_tgt_crab v12_mud_tgt_kijogae v12_mud_tgt_hit v12_mud_sparkle v12_mud_splash");
    s.hudDefs([{ id: "pt", icon: "v10_gi_star", text: "0점" }, { id: "hit", icon: "v10_gi_basket", text: "0" }, { id: "combo", icon: "v10_mud_ball", text: "연속 0" }]);
    function shift(dir) {
      G.lane = L.clamp(G.lane + dir, 0, SLOT.length - 1);
      G.aim = SLOT[G.lane][1];
    }
    function steer(dir, on) {
      if (on) { turn = dir; shift(dir); repeat = 0.34; }
      else if (turn === dir) turn = 0;
    }
    function charge(on) {
      if (over) return;
      if (on) G.press(); else G.release();
    }
    api.cleanup(K.keys({ _hold: true, ArrowLeft: function (d) { steer(-1, d); }, ArrowRight: function (d) { steer(1, d); }, " ": charge }));
    K.holdButtons(s.controls, [{ id: "l", label: "◀" }, { id: "t", label: "꾹 눌러 던지기", cls: "wide" }, { id: "r", label: "▶" }], function (id, on) {
      if (id === "t") charge(on); else steer(id === "l" ? -1 : 1, on);
    });
    s.canvas.style.touchAction = "none";
    // 판을 누르면 현재 방향 그대로 힘만 모은다.
    s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); if (over) return; charge(true); try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } });

    s.canvas.addEventListener("pointerup", function () { charge(false); });
    s.canvas.addEventListener("pointercancel", function () { G.hold = false; G.pow = 0; });
    /* 원근: 배경 그림의 진흙 밭에 맞춤. 배경은 세로를 채우고 가운데 정렬 */
    function bgRect() { var im = I("mud_festival_bg"), k = im && im.ok ? Math.max(s.W / (im.width - 8), s.H / (im.height - 8)) : 1; return { k: k, w: 932 * k, h: 524 * k }; }
    function gy(d) { return s.H * (0.86 - 0.44 * d); }
    function sc(d) { return 1 - 0.52 * Math.pow(d, 0.85); }
    function fieldW(d) { return Math.min(s.W * 0.43, s.H * 0.86) * (1.06 - 0.15 * d); }
    function px(x, d) { return s.W / 2 + x * fieldW(d); }
    function size(D, d) { return D.w * 0.92 * Math.min(s.H, s.W * 0.95) * sc(d); }
    function update(dt) {
      T += dt; thr += dt; fx.update(dt);
      if (over) G.T += dt;
      if (!over) {
        if (BOT) G.bot(dt); else if (turn && (repeat -= dt) <= 0) { shift(turn); repeat = 0.2; }
        G.step(dt);
      }
      G.ev.forEach(function (e) {
        if (e.k === "throw") { thr = 0; K.sfx("throw"); }
        if (e.k === "hit") { var o = e.o, x = px(o.x, o.d), y = gy(o.d) - size(o.D, o.d) * 0.6 - (o.D.air || 0) * s.H * sc(o.d); fx.judge(x, y - s.H * 0.05, e.j, "+" + e.p);  if (o.k === "gold") fx.burst(x, y, 10, "gold"); for (var i = 0; i < 8; i++) pops.push({ x: x, y: y, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 320, t: 0, r: 5 + Math.random() * 9 }); }
        if (e.k === "miss") fx.pop(px(e.x, e.d), gy(e.d) - 20, "철퍽!", "#FFD9A8");
      });
      G.ev.length = 0;
      pops.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; }); pops = pops.filter(function (p) { return p.t < 0.6; });
      s.hudSet("pt", G.pts + "점"); s.hudSet("hit", Object.keys(G.bag).length + "/5"); s.hudSet("combo", "연속 " + G.combo);
    }
    function draw() {
      var c = s.ctx, W = s.W, H = s.H, b = bgRect(), im = I("mud_festival_bg");
      c.save(); fx.applyShake(c); c.imageSmoothingEnabled = false;
      if (im && im.ok) L.bg(c, im, 4, 4, im.width - 8, im.height - 8, (W - b.w) / 2, (H - b.h) / 2, b.w, b.h);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
      G.splats.forEach(function (p) { L.put(c, I(p.v ? "mud_splat" : "mud_splat_2"), px(p.x, p.d), gy(p.d) + 10 * sc(p.d), H * 0.16 * sc(p.d), null, { snap: 1, alpha: Math.min(1, (2.5 - p.t) * 2) }); });
      var tags = [];
      G.tg.slice().sort(function (a, q) { return q.d - a.d; }).forEach(function (o) {
        var w = size(o.D, o.d), x = px(o.x, o.d), y = gy(o.d), up = (o.D.air || 0) * H * sc(o.d) + (o.D.air ? Math.sin(T * 2 + o.ph) * H * 0.012 : 0), a = Math.min(1, o.t * 4);
        if (o.D.air) { c.strokeStyle = "#5A3418"; c.lineWidth = Math.max(1.5, 3 * sc(o.d)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6 * Math.sin(T * 2), y - up * 0.5, x, y - up); c.stroke(); }
        c.fillStyle = "rgba(40,22,8,.3)"; c.beginPath(); c.ellipse(x, y, w * 0.4, w * 0.09, 0, 0, 7); c.fill();
        if (o.dead && o.D.balloon) { L.put(c, I("v12_mud_sparkle"), x, y - up, w * 1.2, null, { alpha: 1 - o.dead * 2 }); return; }
        L.put(c, I(o.dead ? "v12_mud_tgt_hit" : o.D.id), x, y - up, w, null, {snap:1,alpha:o.dead ? 1 - o.dead * 2 : a});
        if (!o.dead) tags.push([o.D.balloon ? "9m" : o.D.name + " " + [3,6,9][o.row] + "m", x, y - up + Math.max(10,H*0.024), Math.max(13,H*0.031), (o.sl === G.lane && !BOT) ? "#FFEA57" : "#FFF4D6"]);
        if (o.dead) L.put(c, I("v12_mud_splash"), x, y - up - w * 0.25, w * 0.9, null, { alpha: 1 - o.dead * 2 });
      });
      // 겨누는 선: 초급·중급은 떨어질 자리를 보여 줌
      var hx = W * 0.5 + (px(G.aim, 0.1) - W / 2) * 0.55, hw = Math.min(H * 0.23, W * 0.31);
      if (!over) {
        c.strokeStyle = "rgba(255,244,214,.75)"; c.lineWidth = 3; c.setLineDash([8, 9]); c.beginPath(); c.moveTo(px(G.aim, 0), gy(0)); c.lineTo(px(G.aim, 1), gy(1)); c.stroke(); c.setLineDash([]);
        if (G.hold && lv < 2) { var d = 0.04 + G.pow * 0.96, r = Math.min(W * 0.044, H * 0.042) * sc(d); c.strokeStyle = "#FFE066"; c.lineWidth = 4; c.beginPath(); c.ellipse(px(G.aim, d), gy(d), r * 1.5, r * 0.6, 0, 0, 7); c.stroke(); c.strokeStyle = "#5A3418"; c.lineWidth = 2; c.beginPath(); c.ellipse(px(G.aim, d), gy(d), r * 1.5 + 3, r * 0.6 + 3, 0, 0, 7); c.stroke(); }
      }
      tags.forEach(function (q) { L.text(c, q[0], q[1], q[2], q[3], q[4]); });
      var ball = G.ball;
      if (ball) { var k = ball.t / ball.T, q = ball.d * k, bx = hx + (px(ball.x, ball.d) - hx) * k, by = H * 0.86 + (gy(ball.d) - H * 0.86) * k - Math.sin(k * Math.PI) * H * (0.2 + 0.18 * ball.d), bs = H * 0.15 * (1 - 0.66 * k * (0.4 + 0.6 * ball.d)); L.put(c, I("mud_ball"), bx, by + bs / 2, bs, null, { rot: T * 8 }); void q; }
      pops.forEach(function (p) { c.globalAlpha = 1 - p.t / 0.6; c.fillStyle = "#7A4A24"; c.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); c.globalAlpha = 1; });
      // 손
      var hand = G.hold ? "hand_wind" : thr < 0.14 ? "hand_throw" : thr < 0.5 ? "hand_release" : "hand_hold";
      L.put(c, I(hand), hx + hw * 0.12, H + hw * 0.1 + (G.hold ? G.pow * hw * 0.12 : 0) + (thr < 0.14 ? -hw * 0.08 : 0), hw * 0.9, null, { snap: 1, rot: G.hold ? Math.sin(T * 30) * 0.02 * G.pow : 0 });
      // 힘 막대
      var gx = W * 0.042, gyy = H * 0.18, gh = H * 0.33, gw = Math.max(11, W * 0.015);
      c.fillStyle = "#3B2414"; c.fillRect(gx - 4, gyy - 4, gw + 8, gh + 8); c.fillStyle = "#E8C98C"; c.fillRect(gx, gyy, gw, gh);
      c.fillStyle = G.pow > 0.66 ? "#C43D2B" : G.pow > 0.33 ? "#D89A35" : "#6E9A3C"; c.fillRect(gx, gyy + gh * (1 - G.pow), gw, gh * G.pow);
      ROW.forEach(function (d, i) { var ty = gyy + gh * (1 - (d - 0.04) / 0.96); c.fillStyle = "#3B2414"; c.fillRect(gx - 4, ty - 1.5, gw + 12, 3); L.text(c, [3, 6, 9][i] + "m", gx + gw + 18, ty, Math.max(14, H * 0.03)); });
      L.text(c, G.hold ? Math.round(meters(0.04 + G.pow * 0.96)) + "m" : "힘", gx + gw / 2, gyy - 20, Math.max(13, H * 0.028));
      var bw = Math.min(W * 0.15, H * 0.15), destX = W - bw * 0.7, destY = H * 0.19;
      L.put(c, I("gi_basket"), destX, destY, bw, null, {snap:1});
      G.flights.forEach(function (f) {
        if (G.T - f.start >= 0.7) return;
        var o = f.o, t = Math.min(1, (G.T - f.start) / 0.7);
        var x = (1 - t) * px(o.x, o.d) + t * destX;
        var y = (1 - t) * gy(o.d) + t * destY - H * 0.18 * Math.sin(t * Math.PI);
        L.put(c, I(o.D.prize || (o.D.id === "tgt_drum" ? "v12_mud_sparkle" : o.D.id)), x, y, bw * (1 - t * 0.55));
        L.text(c, o.D.name, x, y, Math.max(13,H * 0.03), "#FFE567");
      });
      fx.draw(c);
      if (T < 3.5) L.text(c, "진흙을 맞혀서 특산물을 따자!", W / 2, H * 0.10, Math.max(14, W / 42));
      c.restore();
    }
    if (K.ff()) K.fastForward(function (dt) { G.bot(dt); G.step(dt); G.ev.length = 0; }, K.ff());
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, function () {
      over = true; G.hold = false; turn = 0;
      // 시간 안에 손을 뗀 마지막 공까지 작은 시간 간격으로 판정한다.
      if (G.ball) {
        while (G.ball) G.step(1 / 60);
      }
      fx.judge(s.W / 2, s.H * 0.4, "clear");
      api.later(function () {
        api.finish(G.score());
        var summary = document.querySelector(".lab-done .bubble");
        if (!summary) return;
        var lines = Object.keys(G.bag).map(function (k) { return KIND[k].note; });
        summary.style.whiteSpace = "pre-line";
        if (K.isPhone()) summary.style.paddingInline = "4px";
        summary.style.fontSize = "clamp(12px, 2.1vmin, 21px)";
        summary.textContent = lines.join("\n") || "다음에는 힘을 3m에 맞춰 봐요!";
      }, 1500);
    });
    api.say("← →로 방향을 고르고 스페이스나 던지기 단추를 꾹 눌러요!", "point");
  }
  // 이 게임을 선택한 경우에만 설명 카드의 규칙과 그림을 맞춘다.
  if (new URLSearchParams(location.search).get("g") === "mud") {
    document.addEventListener("DOMContentLoaded", function () {
      var board = document.querySelector(".howto-board");
      if (!board) return;
      board.querySelector(".howto-rule").textContent = "진흙을 맞혀서 특산물을 따자!";
      board.querySelector(".howto-more p").textContent = "← →로 방향을 골라요. 스페이스나 던지기 단추를 누르다가 힘이 과녁의 거리와 같을 때 놓아요.";
      var list = board.querySelector(".howto-items");
      list.replaceChildren();
      [["v12_mud_gim_bundle","대천김"],["v12_mud_tgt_crab","꽃게"],["v12_mud_tgt_kijogae","키조개"]].forEach(function (pair) {
        list.appendChild(U.el("li", {}, [U.img(pair[0], pair[1], "howto-item"), U.el("span", { text: pair[1] })]));
      });
    }, { once: true });
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_mud = run;
})();
