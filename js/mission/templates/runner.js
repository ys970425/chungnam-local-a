/* =========================================================
   미션 틀: runner — 한우 목장 달리기(홍성 3판, 가로 화면) · 10차 [3] 다시 씀
   - 소: 요청 1의 1번 시트 12장(v10_cow_*). 모든 장이 같은 틀(309×276)·같은 바닥선이라 어느 동작이든 같은 배율로 그림.
     (v9 까지 점프할 때 소가 작아진 까닭: 모든 그림을 "같은 높이"로 맞춰 그렸는데 cow_jump 는 세로 261px, 달리기는 209px →
      점프 그림만 209/261 = 80% 로 줄어듦. 이제 틀 높이 하나로 그림)
   - 땅 장애물(울타리·건초·바위·웅덩이)과 낮은 새 = 뛰기, 높은 새 = ↓ 숙이기. 새(까치·참새 떼)는 15초 뒤부터
   - 아이템(반짝임): 황금 워낭 = 3초 무적(닿은 장애물은 튕겨 나감), 여물 바가지 = +30. 가끔만
   - 조작: 스페이스/↑/화면 누르기 = 뛰기(길게 = 높이), ↓/S = 숙이기(공중에서는 빨리 내려오기)
   - 속도 상한(9차 그대로): 초급 1.3 · 중급 1.5 · 고급 1.8배. 장애물 간격은 늘 safeGap 이상
   - Sim = 화면과 상관없는 규칙 하나. 실제 판·자동 검사(run.plan)가 같은 Sim 을 씀
   점수: 달린 거리(m)×0.6 + 넘은 장애물×15 + 여물 30 + 튕겨 낸 것 10 - 부딪힘 40. 0~1000
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;
  // 길이 단위: 세로 = 화면 높이(H), 가로 = 화면 폭(W). ratio = H/W
  var V0 = 0.45, JV = 1.5, G = -5.2, GH = -2.2, HOLD = 0.25, REACT = 0.3, CX = 0.22;
  var CW = 0.1, STAND = 0.21, DUCK = 0.17, BIRD_T = 15, STAR_T = 3;
  var FRAME_H = 0.256;   // 소 그림 틀 높이(화면 높이 비율): 선 키 227/276 → 0.21
  /* 장애물: w·h = 그림 크기, lo·hi = 부딪히는 높이 범위, sink = 땅에 묻는 몫 */
  var OBS = {
    fence: { img: ["v10_obs_fence"], w: 0.165, h: 0.129, lo: 0, hi: 0.095 },
    hay: { img: ["v10_obs_hay"], w: 0.16, h: 0.14, lo: 0, hi: 0.1 },
    rock: { img: ["v10_obs_rock"], w: 0.165, h: 0.127, lo: 0, hi: 0.09 },
    puddle: { img: ["v10_obs_puddle"], w: 0.18, h: 0.104, lo: 0, hi: 0.03, flat: true },
    magpieLow: { img: ["v10_bird_magpie_1", "v10_bird_magpie_2"], w: 0.15, h: 0.11, lo: 0.03, hi: 0.1, y: 0.075, bird: true },
    sparrowLow: { img: ["v10_bird_sparrows_1", "v10_bird_sparrows_2"], w: 0.16, h: 0.12, lo: 0.03, hi: 0.1, y: 0.075, bird: true },
    magpieHigh: { img: ["v10_bird_magpie_1", "v10_bird_magpie_2"], w: 0.15, h: 0.11, lo: 0.19, hi: 0.29, y: 0.245, bird: true, high: true },
    sparrowHigh: { img: ["v10_bird_sparrows_1", "v10_bird_sparrows_2"], w: 0.16, h: 0.12, lo: 0.19, hi: 0.29, y: 0.25, bird: true, high: true }
  };
  var WMAX = 0.18;
  function prog(t) {   // 어려움 곡선 진행도 0~1(난이도의 start·cap 과 상관없이)
    var L = K.LV || { start: 0, cap: 1 };
    var a = L.start || 0, b = L.cap === undefined ? 1 : L.cap;
    var inDiff = K.inDiff; K.inDiff = true;
    var v = b > a ? (K.ramp(t, { easy: 10, ramp: 40 }) - a) / (b - a) : 0;
    K.inDiff = inDiff;
    return Math.max(0, Math.min(1, v)) * Math.min(1, Math.max(0, (t - 9) / 5));
  }
  function speedMax(cfg) { return (cfg && cfg.speedMax) || 1.5; }
  // 세로로 긴 화면(폰)은 장애물이 화면 폭에 비해 넓어 → 속도를 높이 기준으로 맞춤(넘는 시간이 어느 화면이든 같음)
  function vk(ratio) { return Math.max(1, (ratio || 0.9) / 0.9); }
  function speed(t, cfg, ratio) { return V0 * (1 + (speedMax(cfg) - 1) * prog(t)) * vk(ratio); }
  function gapT(t) { return K.lerp(1.7, 1.2, prog(t)); }
  function clusterP(t, cfg) { return (cfg && cfg.cluster > 1) && t > 20 / K.TS ? K.lerp(0.1, 0.35, prog(t)) : 0; }
  function airTime(hold) {
    var y = 0, vy = JV, t = 0, dt = 0.002;
    do { var g = hold && t < HOLD && vy > 0 ? GH : G; vy += g * dt; y += vy * dt; t += dt; } while (y > 0 && t < 3);
    return t;
  }
  var AIR_MAX = airTime(true), AIR_MIN = airTime(false);
  function timeAbove(h) { var y = 0, vy = JV, t = 0, dt = 0.002, up = 0; do { vy += G * dt; y += vy * dt; t += dt; if (y >= h) up += dt; } while (y > 0 && t < 3); return up; }
  function halfW(w, ratio) { return (w + CW) * ratio * 0.375; }        // 부딪히는 반폭(화면 폭 단위)
  function dangerW(ratio) { return halfW(WMAX, ratio) * 2; }
  function safeGap(v, ratio) { return v * (AIR_MAX + REACT) + dangerW(ratio); }
  function nextGap(t, cfg, ratio, rnd, st) {
    var v = speed(t + 2, cfg, ratio), safe = safeGap(v, ratio);
    if (st.left > 0) { st.left--; return { gap: safe * (1.02 + rnd() * 0.06), tight: true }; }
    var n = 1;
    if (rnd() < clusterP(t, cfg)) n = (cfg.cluster >= 3 && rnd() < 0.4) ? 3 : 2;
    st.left = n - 1;
    return { gap: Math.max(safe * 1.25, v * gapT(t) * (0.85 + rnd() * 0.3)), tight: false };
  }

  /* ---------- 규칙(화면과 상관없음) ---------- */
  function Sim(cfg, ratio, rnd) {
    var S = { T: 0, dist: 0, cleared: 0, hits: 0, feed: 0, bounced: 0, star: 0, obs: [], items: [], list: [], ev: [], vmax: 0, clusterMax: 1,
      cow: { y: 0, vy: 0, safe: 0, air: false, holdT: 0, duck: false, land: 0, hurt: 0 }, slow: 0, dx: 0, ratio: ratio };
    var want = { gap: 0.9, tight: false }, since = 0, gst = { left: 0 }, nItem = 9, bells = 0, lastBell = -99, run1 = 1;
    var GROUND = ["fence", "hay", "rock", "puddle"];
    function kind() {
      if (S.T >= BIRD_T && rnd() < (cfg.birdP === undefined ? 0.4 : cfg.birdP)) {
        var hi = rnd() < 0.55, mag = rnd() < 0.5;
        return (mag ? "magpie" : "sparrow") + (hi ? "High" : "Low");
      }
      return GROUND[Math.floor(rnd() * GROUND.length)];
    }
    S.jump = function () { var c = S.cow; if (c.air) return false; c.vy = JV; c.air = true; c.holdT = 0; return true; };
    S.step = function (dt, inp) {
      S.ev.length = 0;
      S.T += dt;
      var r = S.ratio, v0 = speed(S.T, cfg, r), v = v0 * (S.slow > 0 ? 0.6 : 1), c = S.cow;
      S.vmax = Math.max(S.vmax, v0);
      if (S.slow > 0) S.slow -= dt;
      if (S.star > 0) S.star = Math.max(0, S.star - dt);
      var dx = S.dx = v * dt;
      S.dist += v / vk(r) * dt * 20;
      c.duck = !!inp.duck;
      if (c.air) {
        c.holdT += dt;
        var g = c.duck ? G * 3 : (inp.hold && c.holdT < HOLD && c.vy > 0 ? GH : G);
        c.vy += g * dt; c.y += c.vy * dt;
        if (c.y <= 0) { c.y = 0; c.vy = 0; c.air = false; c.land = 0.14; S.ev.push({ k: "land" }); }
      }
      if (c.land > 0) c.land -= dt;
      if (c.safe > 0) c.safe -= dt;
      if (c.hurt > 0) c.hurt -= dt;
      since += dx;
      if (since >= want.gap) {
        var k = kind(), safe = safeGap(v0, r);
        S.obs.push({ k: k, d: OBS[k], x: 1.12, ph: rnd() * 6 });
        run1 = want.tight ? run1 + 1 : 1; S.clusterMax = Math.max(S.clusterMax, run1);
        S.list.push({ t: +S.T.toFixed(2), k: k, gap: +want.gap.toFixed(3), safe: +safe.toFixed(3), speed: +v0.toFixed(3), tight: want.tight, first: !S.list.length });
        since = 0;
        want = nextGap(S.T, cfg, r, rnd, gst);
        // 아이템은 가끔(여물 7~11초, 워낭은 두 번째 아이템부터 16초 넘게 띄워서) — 앞 장애물과 다음 장애물의 가운데, 달리면서 닿는 높이
        if (S.T > nItem) {
          var bell = S.T > 11 && S.T - lastBell > 16 && bells < 2 && rnd() < 0.6;
          if (bell) { bells++; lastBell = S.T; }
          S.items.push({ k: bell ? "bell" : "feed", x: 1.12 + want.gap * 0.5, ph: rnd() * 6 });
          nItem = S.T + 7 + rnd() * 4;
        }
      }
      var hs = c.duck && !c.air ? DUCK : STAND;
      S.obs.forEach(function (o) {
        if (o.fly) { o.x += o.fvx * dt; o.fy += o.fvy * dt; o.fvy -= 3 * dt; o.rot += 9 * dt; return; }
        o.x -= dx;
        if (!o.hit && Math.abs(o.x - CX) < halfW(o.d.w, r) && c.y < o.d.hi && c.y + hs > o.d.lo + 0.005) {
          if (S.star > 0) { o.fly = true; o.fy = 0; o.fvx = 0.9; o.fvy = 1.3; o.rot = 0; S.bounced++; S.ev.push({ k: "bounce", x: o.x, y: (o.d.y || 0.06) }); return; }
          if (c.safe <= 0) { o.hit = true; S.hits++; S.slow = 1; c.safe = 1.2; c.hurt = 0.5; S.ev.push({ k: "hit", x: o.x, y: (o.d.y || 0.06), o: o }); }
        }
        if (!o.passed && o.x < CX - halfW(o.d.w, r) - 0.01) { o.passed = true; if (!o.hit) { S.cleared++; S.ev.push({ k: "clear", high: !!o.d.high }); } }
      });
      S.obs = S.obs.filter(function (o) { return o.x > -0.3 && o.x < 1.6 && !(o.fly && o.fy < -0.6); });
      S.items.forEach(function (it) {
        it.x -= dx;
        if (!it.got && Math.abs(it.x - CX) < (0.11 + CW) * r * 0.5 && c.y < 0.17) {
          it.got = true;
          if (it.k === "bell") S.star = STAR_T; else S.feed++;
          S.ev.push({ k: it.k, x: it.x });
        }
      });
      S.items = S.items.filter(function (it) { return it.x > -0.2 && !it.got; });
    };
    S.score = function () { return Math.max(0, Math.min(1000, Math.round(S.dist * 0.6) + S.cleared * 15 + S.feed * 30 + S.bounced * 10 - S.hits * 40)); };
    /* 자동으로 뛰고 숙이는 손(자동 검사·빨리 감기): 사람처럼 보고 나서 움직임 */
    S.bot = function () {
      var v = speed(S.T, cfg, S.ratio), inp = { hold: false, duck: false }, n = null;
      S.obs.forEach(function (o) { if (!o.fly && !o.hit && o.x > CX - halfW(o.d.w, S.ratio) && (!n || o.x < n.x)) n = o; });
      if (!n) return inp;
      var hw = halfW(n.d.w, S.ratio), eta = (n.x - hw - CX) / v;
      if (n.d.high) { if (eta < 0.14) inp.duck = true; }
      else { inp.hold = hw * 2 / v > 0.33; if (!S.cow.air && eta < 0.12 && eta > -0.02) S.jump(); }
      return inp;
    };
    return S;
  }
  run.Sim = Sim;

  function run(api, cfg) {
    var DUR = cfg.durationSec || 60;
    var s = K.stage6(api, { aspect: 0.5, aspectPhone: 1.5, flexPhone: 1.05 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "dist", icon: "v10_cow_run_1", text: "0m" },
      { id: "jump", icon: "v10_obs_fence", text: "넘음 0" },
      { id: "feed", icon: "v10_item_feed", text: "0" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var ids = ["bg_hongseong_ranch", "v10_item_bell", "v10_item_feed", "v10_fx_sparkle", "v10_fx_dust", "v10_fx_sparkle_gold"];
    ["run_1", "run_2", "run_3", "run_4", "crouch", "jump_up", "jump_fall", "land", "duck_1", "duck_2", "hurt", "cheer"].forEach(function (n) { ids.push("v10_cow_" + n); });
    Object.keys(OBS).forEach(function (k) { OBS[k].img.forEach(function (i) { if (ids.indexOf(i) < 0) ids.push(i); }); });
    var SP = K.sprites(ids), fx = K.fx6();
    var jumpBuffer = 0, holding = false, duckBy = {}, over = false, dust = [];
    function ducking() { return !!(duckBy.key || duckBy.btn); }
    var S = Sim(cfg, s.H / s.W, Math.random);
    run.cur = S;
    function press(on) {
      holding = !!on && !over && !K.paused;
      if (!holding) return;
      if (S.jump()) { jumpBuffer = 0; K.sfx("jump"); }
      else if (S.cow.vy < 0) jumpBuffer = 0.11;
    }
    var bJump = el("button", { class: "btn kit-btn wide primary", type: "button", text: "뛰기 ▲" });
    var bDuck = el("button", { class: "btn kit-btn wide", type: "button", text: "숙이기 ▼" });
    bDuck.style.wordBreak = bJump.style.wordBreak = "keep-all";
    s.controls.appendChild(bDuck); s.controls.appendChild(bJump);
    function holdBtn(b, fn) {
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); if (!K.paused && !over) fn(true); });
      ["pointerup", "pointerleave", "pointercancel", "lostpointercapture"].forEach(function (ev) { b.addEventListener(ev, function () { fn(false); }); });
    }
    holdBtn(bJump, press); holdBtn(s.canvas, press);
    holdBtn(bDuck, function (on) { duckBy.btn = on; bDuck.classList.toggle("on", on); });
    function kd(on) { duckBy.key = !!on; }
    var unkey = K.keys({ _hold: true, " ": press, ArrowUp: press, w: press, W: press, ArrowDown: kd, s: kd, S: kd });
    api.cleanup(unkey);
    function releaseInput() { holding = false; jumpBuffer = 0; duckBy = {}; bDuck.classList.remove("on"); }
    window.addEventListener("blur", releaseInput);
    document.addEventListener("visibilitychange", releaseInput);
    api.cleanup(function () {
      window.removeEventListener("blur", releaseInput);
      document.removeEventListener("visibilitychange", releaseInput);
    });

    var off = { far: 0, near: 0 };
    function groundY() { return s.H * 0.84; }
    function hud() {
      s.hudSet("dist", Math.floor(S.dist) + "m"); s.hudSet("jump", "넘음 " + S.cleared); s.hudSet("feed", "" + S.feed); s.hudSet("score", S.score() + "점");
    }
    function update(dt, inp) {
      S.ratio = s.H / s.W;
      if (!inp && jumpBuffer > 0) {
        if (!ducking() && S.jump()) { jumpBuffer = 0; K.sfx("jump"); }
        else jumpBuffer = Math.max(0, jumpBuffer - dt);
      }
      S.step(dt, inp || { hold: holding, duck: ducking() });
      var dx = S.dx, cx = CX * s.W, gy = groundY();
      off.near += dx * s.W; off.far += dx * s.W * 0.2;
      S.ev.forEach(function (e) {
        if (e.k === "land") dust.push({ x: cx - s.H * 0.04, t: 0 });
        else if (e.k === "hit") { fx.shake(1); api.shake(); fx.judge(e.x * s.W, gy - e.y * s.H - s.H * 0.16, "miss", "-40"); K.sfx("bad"); }
        else if (e.k === "clear") { fx.burst(cx, gy - S.cow.y * s.H - s.H * 0.1, 3); fx.judge(cx, gy - s.H * 0.4, "good", "+15"); }
        else if (e.k === "bounce") { fx.burst(e.x * s.W, gy - e.y * s.H, 8, "gold"); fx.judge(e.x * s.W, gy - s.H * 0.36, "great", "+10"); K.sfx("coin"); }
        else if (e.k === "feed") { fx.burst(e.x * s.W, gy - s.H * 0.13, 8, "gold"); fx.judge(cx, gy - s.H * 0.4, "great", "여물 +30"); K.sfx("coin"); }
        else if (e.k === "bell") { fx.burst(cx, gy - s.H * 0.13, 14, "gold"); fx.judge(cx, gy - s.H * 0.42, "perfect", "3초 무적!"); K.sfx("gold"); }
      });
      dust.forEach(function (d) { d.t += dt; d.x -= dx * s.W; });
      dust = dust.filter(function (d) { return d.t < 0.4; });
      fx.update(dt);
      hud();
    }
    function pose() {
      var c = S.cow, t = S.T;
      if (over) return "cheer";
      if (c.hurt > 0) return "hurt";
      if (c.air) return c.vy > 0 ? "jump_up" : "jump_fall";
      if (c.duck) return "duck_" + (1 + Math.floor(t * 9) % 2);
      if (c.land > 0) return "land";
      return "run_" + (1 + Math.floor(t * 12) % 4);
    }
    function draw() {
      var W = s.W, H = s.H, gy = groundY(), t = S.T;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      fx.applyShake(ctx);
      // 배경 2겹: 먼 목장(천천히) + 땅 띠(빠르게). 그림에 그려진 바위·말뚝은 장애물과 헷갈려서 그 부분은 쓰지 않음
      var im = SP.bg_hongseong_ranch;
      K.mirrorX(ctx, im, { x: 118, y: 40, w: 482, h: 560 }, W, off.far, 0, gy);
      K.mirrorX(ctx, im, { x: 130, y: 606, w: 440, h: 110 }, W, off.near, gy - H * 0.075, H - gy + H * 0.08, 0.25);
      function shadow(x, w, a) {
        ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a; ctx.fillStyle = "rgba(20,12,4,.38)";
        ctx.beginPath(); ctx.ellipse(x, gy + H * 0.006, w * 0.5, H * 0.016, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      S.obs.forEach(function (o) {
        var d = o.d, x = o.x * W, w = d.w * H, img = SP[d.img[d.img.length > 1 ? Math.floor(t * 7 + o.ph) % d.img.length : 0]], h = K.hAt(img, w);
        if (o.fly) { K.spr(ctx, img, x, gy - H * 0.08 - o.fy * H, w, h, { rot: o.rot }); return; }
        if (d.bird) { shadow(x, w * 0.6, 0.55); K.spr(ctx, img, x, gy - (d.y + Math.sin(t * 5 + o.ph) * 0.006) * H, w, h); return; }
        if (!d.flat) shadow(x, w * 1.02);
        K.spr(ctx, img, x, gy + H * (d.flat ? 0.045 : 0.012), w, h, { anchor: "bottom" });
      });
      // 아이템: 반짝이는 것은 아이템뿐(장애물과 한눈에 구별)
      S.items.forEach(function (it) {
        var x = it.x * W, y = gy - H * (0.13 + Math.sin(t * 4 + it.ph) * 0.012), sz = H * (it.k === "bell" ? 0.1 : 0.13);
        ctx.save(); ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 6);
        var gr = ctx.createRadialGradient(x, y, 2, x, y, H * 0.11); gr.addColorStop(0, "rgba(255,240,150,1)"); gr.addColorStop(1, "rgba(255,220,90,0)");
        ctx.fillStyle = gr; ctx.fillRect(x - H * 0.12, y - H * 0.12, H * 0.24, H * 0.24); ctx.restore();
        K.spr(ctx, SP["v10_item_" + it.k], x, y, sz);
        for (var q = 0; q < 3; q++) { var a = t * 2 + q * 2.1; K.spr(ctx, SP.v10_fx_sparkle, x + Math.cos(a) * H * 0.085, y + Math.sin(a) * H * 0.075, H * 0.035, null, { alpha: 0.5 + 0.5 * Math.sin(t * 9 + q * 2) }); }
      });
      dust.forEach(function (d) { K.spr(ctx, SP.v10_fx_dust, d.x, gy - H * 0.02, H * 0.09 * (0.7 + d.t), null, { alpha: 1 - d.t / 0.4 }); });
      // 소: 12장 모두 같은 배율(틀 높이 하나)
      var c = S.cow, cid = "v10_cow_" + pose(), cim = SP[cid], fh = FRAME_H * H, fw = K.wAt(cim, fh), cy = gy - c.y * H + H * 0.012;
      shadow(CX * W, fw * 0.72 * Math.max(0.5, 1 - c.y * 1.5), Math.max(0.3, 1 - c.y * 2.5));
      var blink = S.star > 0 ? (Math.floor(t * 14) % 2 ? 0.7 : 1) : (c.safe > 0 && Math.floor(t * 12) % 2 ? 0.45 : 1);
      if (S.star > 0) {
        ctx.save(); var gg = ctx.createRadialGradient(CX * W, cy - fh * 0.4, 4, CX * W, cy - fh * 0.4, fh * 0.75); gg.addColorStop(0, "rgba(255,236,130,.85)"); gg.addColorStop(1, "rgba(255,210,60,0)");
        ctx.fillStyle = gg; ctx.fillRect(CX * W - fh, cy - fh * 1.3, fh * 2, fh * 1.8); ctx.restore();
      }
      K.spr(ctx, cim, CX * W, cy, fw, fh, { anchor: "bottom", alpha: blink });
      if (S.star > 0) {
        for (var p = 0; p < 4; p++) { var b = t * 3 + p * 1.57; K.spr(ctx, SP.v10_fx_sparkle_gold, CX * W + Math.cos(b) * fw * 0.55, cy - fh * 0.42 + Math.sin(b) * fh * 0.45, H * 0.045, null, { alpha: 0.55 + 0.45 * Math.sin(t * 10 + p) }); }
        // 남은 시간: 동그라미
        var tx = CX * W, ty = cy - fh * 1.22, tr = H * 0.034;
        ctx.save(); ctx.lineWidth = tr * 0.42; ctx.strokeStyle = "rgba(59,36,20,.85)"; ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = tr * 0.28; ctx.strokeStyle = "#FFD84D"; ctx.beginPath(); ctx.arc(tx, ty, tr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * S.star / STAR_T); ctx.stroke(); ctx.restore();
        K.text(ctx, String(Math.ceil(S.star)), tx, ty + 1, Math.round(tr * 1.1));
      }
      fx.draw(ctx);
      ctx.restore();
      var ns = Math.round(Math.max(14, Math.min(30, W / 45)));
      if (t < 2.5) K.text(ctx, "울타리·건초·바위·웅덩이를 뛰어넘어요!", W / 2, H * 0.2, ns);
      if (t >= 10 && t < 11) K.text(ctx, "점점 빨라져요!", W / 2, H * 0.2, ns, { color: "#FFB4A8" });
      if (t > BIRD_T - 0.5 && t < BIRD_T + 2) K.text(ctx, "새가 와요! 낮은 새는 뛰고, 높은 새는 ▼ 숙여요", W / 2, H * 0.2, ns, { color: "#FFE066" });
    }
    if (K.ff()) K.fastForward(function (dt) { update(dt, S.bot()); }, K.ff());
    // 스크린샷용(확인 모드): #...&bot=1 이면 저절로 뛰고 숙임, &star=1 이면 워낭 효과
    var BOT = window.Store && Store.testMode && /bot=1/.test(location.hash);
    if (window.Store && Store.testMode && /star=1/.test(location.hash)) S.star = STAR_T;
    hud();
    var loop = K.loop(function (dt) { if (!over) update(dt, BOT ? S.bot() : null); else fx.update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요! 끝까지 달려요!", "point"); }, function () {
      over = true;
      fx.judge(CX * s.W, groundY() - s.H * 0.42, S.hits === 0 ? "perfect" : "clear");
      api.say(Math.floor(S.dist) + "m를 달렸어요! 장애물 " + S.cleared + "개를 넘었어요!", "cheer");
      api.later(function () { api.finish(S.score()); }, 1200);
    });
    api.say("스페이스·↑·화면 누르기 = 뛰기(길게 = 높이), ↓ = 숙이기", "run");
  }

  /* 난이도 값. k = 1초에 만나는 장애물 수 × 속도 × 10 */
  run.diffAt = function (t, cfg) {
    cfg = cfg || {};
    var v = speed(t, cfg), g = Math.max(safeGap(v, 0.9) * 1.25, v * gapT(t)) / v;
    return { k: +((1 / g) * (1 + clusterP(t, cfg)) * v * 10).toFixed(2), speed: +v.toFixed(3), speedRatio: +(v / V0).toFixed(3), gap: +g.toFixed(2), cluster: +clusterP(t, cfg).toFixed(2) };
  };
  /* 자동 검사: 실제 판과 같은 Sim 을 bot 이 끝까지 달림.
     ok = 모든 간격이 safeGap 이상 + bot 이 한 번도 안 부딪힘(뛰기·숙이기로 모두 피할 수 있음) */
  run.plan = function (cfg, ratio, rnd) {
    cfg = cfg || {}; ratio = ratio || 0.9;
    var S = Sim(cfg, ratio, rnd || Math.random), ducks = 0, jumps = 0, was = false, birds = 0, firstBird = null;
    while (S.T < (cfg.durationSec || 40)) {
      var a = S.cow.air, inp = S.bot();
      S.star = 0;   // 무적 없이도 깰 수 있는지 봄
      if (!a && S.cow.air) jumps++;
      if (inp.duck && !was) ducks++;
      was = inp.duck;
      S.step(1 / 60, inp);
    }
    S.list.forEach(function (o) { if (OBS[o.k].bird) { birds++; if (firstBird === null) firstBird = o.t; } });
    var gapOk = S.list.every(function (o) { return o.first || o.gap + 1e-9 >= o.safe; });
    return { list: S.list, vmax: +S.vmax.toFixed(3), ratioMax: +(S.vmax / (V0 * vk(ratio))).toFixed(3), clusterMax: S.clusterMax, ok: gapOk && S.hits === 0, gapOk: gapOk, hits: S.hits, jumps: jumps, ducks: ducks, birds: birds, firstBird: firstBird, score: S.score(),
      airMax: +AIR_MAX.toFixed(3), airMin: +AIR_MIN.toFixed(3), timeAbove: +timeAbove(0.1).toFixed(3) };
  };
  run.V0 = V0;

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.runner = run;
})();
