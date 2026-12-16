/* =========================================================
   실험 게임(lab.html) 공통 도구 — LabKit(L)
   게임마다 js/lab/<이름>.js 가 MissionTemplates.lab_<이름>(api, cfg) 를 만들고,
   규칙(Sim)은 화면과 나눠 L.checks.<이름>() 자동 검사가 같은 코드를 씀.
   - L.lv(cfg)          : 0 초급 · 1 중급 · 2 고급
   - L.rng(seed)        : 같은 씨앗이면 같은 순서의 무작위
   - L.mips(im, bright) : 그림을 반씩 줄인 픽셀 묶음(땅·벽을 원근으로 깔 때)
   - L.low(s, h)        : 낮은 해상도 캔버스(확대해서 보여 줌)
   - L.put(ctx, im, x, y, w, h, o) : 줄여 둔 그림 중 알맞은 크기를 골라 그림(x 가운데, y 바닥). o.snap = 기기 픽셀에 맞춰 1:1(움직이는 물건이 많을 때)
   - L.end(api, fx, s, points, text) : CLEAR! 를 띄우고 판을 끝냄
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit, L = { checks: {} }, LV = { beginner: 0, normal: 1, hard: 2 };
  L.lv = function (cfg) { var v = LV[(cfg || {}).level]; return v === undefined ? 1 : v; };
  L.rng = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  L.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  function half(c) {
    var d = document.createElement("canvas"); d.width = Math.max(1, c.width >> 1); d.height = Math.max(1, c.height >> 1);
    var x = d.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, d.width, d.height); return d;
  }
  L.chain = function (im) {
    if (im._chain) return im._chain;
    var a = [im], c = im; while (Math.min(c.width, c.height) > 8) { c = half(c); a.push(c); }
    return im._chain = a;
  };
  /* 정사각 무늬 → [{n, d:Uint32Array}] (n = 2의 거듭제곱) */
  L.mips = function (im, bright, crop, rep) {
    if (!im || !im.ok) return null;
    rep = rep || 1; var key = "_mip" + (bright || 1) + "x" + rep; if (im[key]) return im[key];
    var out = [], n = 128 * rep, c = document.createElement("canvas"); c.width = c.height = n;
    var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    var e = crop || 4; for (var a = 0; a < rep; a++) for (var b = 0; b < rep; b++) x.drawImage(im, e, e, im.width - e * 2, im.height - e * 2, a * 128, b * 128, 128, 128);   // 가장자리 줄은 뺌(이음매)
    while (n >= 1) {
      var p = c.getContext("2d").getImageData(0, 0, n, n).data;
      if (bright) for (var i = 0; i < p.length; i += 4) { p[i] *= bright; p[i + 1] *= bright; p[i + 2] *= bright; }
      for (var j = 3; j < p.length; j += 4) p[j] = 255;
      out.push({ n: n, d: new Uint32Array(p.buffer.slice(0)) });
      if (n === 1) break;
      c = half(c); n >>= 1;
    }
    return im[key] = out;
  };
  /* 벽 무늬 짜기: 그림을 원래 도트 크기(반)로 줄여 세로 3칸 × 가로 3칸으로 이어 붙인 벽 한 장 → 단계별로 줄인 픽셀 묶음.
     rows = 위에서부터 그림 3개, door = 가운데 아래에 얹을 문 그림. 가까이 가도 도트가 크게 깨지지 않고 벽마다 도트 크기가 같음 */
  var T1 = 92;
  L.wall = function (key, rows, bright, door) {
    if (!rows.every(function (r) { return r && r.ok; }) || (door && !door.ok)) return null;
    var B = L.wall.c || (L.wall.c = {}); key += "_" + bright; if (B[key]) return B[key];
    var n = T1 * 3, c = document.createElement("canvas"), x = c.getContext("2d"), out = []; c.width = c.height = n; x.imageSmoothingEnabled = false;
    rows.forEach(function (im, r) { for (var i = 0; i < 3; i++) x.drawImage(im, 4, 4, im.width - 8, im.height - 8, i * T1, r * T1, T1, T1); });
    if (door) x.drawImage(door, 4, 4, door.width - 8, door.height - 8, T1 / 2, T1, T1 * 2, T1 * 2);
    for (;;) {
      n = c.width; var p = c.getContext("2d").getImageData(0, 0, n, n).data;
      for (var j = 0; j < p.length; j += 4) { p[j] *= bright; p[j + 1] *= bright; p[j + 2] *= bright; p[j + 3] = 255; }
      out.push({ n: n, d: new Uint32Array(p.buffer.slice(0)) }); if (n < 12) break; c = half(c);
    }
    return B[key] = out;
  };
  L.low = function (s, h) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), o = { c: c, ctx: x, W: 0, H: 0 };
    o.fit = function () {
      var H = h, W = Math.round(h * s.W / s.H); if (W < 220) { W = 220; H = Math.round(220 * s.H / s.W); }
      if (o.W === W && o.H === H) return;
      o.W = c.width = W; o.H = c.height = H; x.imageSmoothingEnabled = false;
    };
    o.show = function (ctx) { ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, s.W, s.H); };
    o.fit(); return o;
  };
  L.put = function (ctx, im, x, y, w, h, o) {
    if (!im || !im.ok || w < 1) return;
    o = o || {};
    var a = L.chain(im), i = 0; while (i < a.length - 1 && a[i + 1].width >= w) i++;
    if (!h) h = w * im.height / im.width;
    var pic = a[i];
    if (ctx.imageSmoothingEnabled) pic = L.fit(im, pic, w, h, ctx);   // 화면 해상도로 그릴 때: 그 크기로 한 번 줄여 둔 것을 1:1 로
    if (o.snap && !o.rot && pic !== a[i]) {   // 기기 픽셀에 맞춰 크기를 바꾸지 않고 1:1 로(그래픽 카드가 없는 기기에서 빠름)
      var d = L.dpr(ctx), pw = pic.width / d, ph = pic.height / d, lx = Math.round((x - w / 2) * d) / d, ty = Math.round((y - h / 2) * d - pic.height / 2) / d;
      ctx.save(); ctx.imageSmoothingEnabled = false; if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
      if (o.flip) { ctx.translate(lx + pw, ty); ctx.scale(-1, 1); ctx.drawImage(pic, 0, 0, pw, ph); } else ctx.drawImage(pic, lx, ty, pw, ph);
      ctx.restore(); return;
    }
    ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    ctx.translate(x, y - h / 2); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1);
    ctx.drawImage(pic, -w / 2, -h / 2, w, h); ctx.restore();
  };
  /* 크기마다 한 번만 부드럽게 줄여 둠(그래픽 가속이 없는 컴퓨터에서도 빠르게). 크기가 계속 바뀌면 40개까지만 */
  function scaled(src, sx, sy, sw, sh, w, h) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(src, sx, sy, sw, sh, 0, 0, w, h); return c;
  }
  /* 이미 화면 해상도로 만들어 둔 캔버스를 기기 픽셀에 맞춰 1:1 로 깔기. from(0~1) = 위쪽을 그만큼 빼고 */
  L.flat = function (ctx, cv, x, y, from) {
    var d = L.dpr(ctx), sy = Math.round(cv.height * (from || 0)), h = cv.height - sy, m = ctx.imageSmoothingEnabled; if (h < 1) return;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, sy, cv.width, h, Math.round(x * d) / d, (Math.round(y * d) + sy) / d, cv.width / d, h / d); ctx.imageSmoothingEnabled = m;
  };
  L.dpr = function (ctx) { return ctx.canvas.clientWidth ? ctx.canvas.width / ctx.canvas.clientWidth : 1; };
  L.fit = function (im, src, w, h, ctx) {
    var d = L.dpr(ctx), q = function (v) { v *= d; return Math.max(1, v < 40 ? Math.round(v) : Math.round(v / 3) * 3); }, W = q(w), H = q(h), k = W + "x" + H, F = im._fit || (im._fit = { n: 0, m: {} });
    if (F.m[k]) return F.m[k];
    if (F.n >= 40) { F.n = 0; F.m = {}; }
    F.n++; return F.m[k] = scaled(src, 0, 0, src.width, src.height, W, H);
  };
  /* 배경(맨 먼저 그림): 판에 보이는 만큼만 기기 픽셀 크기로 한 번 그려 두고 1:1 로 깔기. 판 밖으로 나간 부분·소수점 자리 때문에 매번 다시 섞이지 않음 */
  L.bg = function (ctx, im, sx, sy, sw, sh, dx, dy, dw, dh) {
    if (!im || !im.ok) return;
    var d = L.dpr(ctx), W = ctx.canvas.width, H = ctx.canvas.height, k = [sx, sy, sw, sh, dx, dy, dw, dh, W, H].join(), B = im._bg;
    if (!B || B.k !== k) {
      var c = document.createElement("canvas"), x = c.getContext("2d", { alpha: false }); c.width = W; c.height = H;
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(im, sx, sy, sw, sh, dx * d, dy * d, dw * d, dh * d); B = im._bg = { k: k, c: c };
    }
    var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(B.c, 0, 0, W / d, H / d); ctx.imageSmoothingEnabled = sm;
  };
  /* 밀기·누르기: 손가락을 뗄 때까지 기다리지 않고 22px 밀린 순간 fn("left"…), 안 밀고 떼면 fn("tap") */
  L.swipe = function (cv, fn) {
    var p = null; cv.style.touchAction = "none";
    cv.addEventListener("pointerdown", function (e) { p = { id: e.pointerId, x: e.clientX, y: e.clientY, n: 0 }; });
    cv.addEventListener("pointermove", function (e) { if (!p || p.id !== e.pointerId || p.n) return; var dx = e.clientX - p.x, dy = e.clientY - p.y, ax = Math.abs(dx), ay = Math.abs(dy); if (Math.max(ax, ay) < 22) return; p.n = 1; fn(ax > ay ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); });
    cv.addEventListener("pointerup", function () { if (p && !p.n) fn("tap"); p = null; }); cv.addEventListener("pointercancel", function () { p = null; });
  };
  L.end = function (api, fx, s, points, text, kind, ms) {   // ms = 끝 화면으로 넘어가기까지(기본 1500)
    if (L._over) return;
    L._over = true;
    if (kind !== "none") fx.judge(s.W / 2, s.H * 0.42, kind || "clear");
    if (text) api.say(text, "cheer");
    api.later(function () { api.finish(L.clamp(Math.round(points), 0, 1000)); }, ms || 1500);
  };
  L.begin = function () { L._over = false; L.result(null); };
  /* 12차: 게임 파일이 자기 설명 카드·결과 글을 직접 줄 수 있음(화면을 뒤져 고치지 않아도 됨)
     - L.card("mud", { rule, how, steps, items, icon, title }) : 파일을 읽을 때 한 번. lab.js 의 기본 글을 덮음(적은 것만)
       steps = [["lr", "설명"], …]  items = [["v12_mud_crab", "꽃게"], …](그림 이름은 앞말까지)
     - L.result("김 · 대천김\n꽃게 · …")   : 판이 끝나기 전에. 결과 창 토끼 말풍선에 그대로(줄 바꿈 됨). 없으면 "잘했어요!" */
  L.cards = {}; L.card = function (id, o) { L.cards[id] = o; };
  L.result = function (t) { if (L.mission) L.mission.labText = t || ""; };
  /* 확인 모드에서 저절로 놀기: #...&bot=1 */
  L.bot = function () { return !!(window.Store && Store.testMode && /bot=1/.test(location.hash)); };
  L.seed = function () { return window.Store && Store.testMode ? 7 : Math.floor(Math.random() * 1e6); };
  L.imgs = function (names) {
    function id(n) { return /^v\d+_/.test(n) ? n : "v10_" + n; }   // 12차: "v12_이름" 처럼 적으면 그 묶음에서, 그냥 이름이면 v10
    var SP = K.sprites(names.split(" ").map(id));
    return function (n) { return SP[id(n)]; };
  };
  L.text = function (ctx, t, x, y, size, color) { K.text(ctx, t, x, y, Math.round(size), { color: color || "#FFF4D6", weight: "800" }); };
  window.LabKit = L;
})();
