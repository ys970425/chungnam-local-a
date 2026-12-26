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
  /* ===== 난이도 표(13차, 사용자 기준) =====
     초급 = 초등 저학년 · 중급 = 초등 고학년 · 고급 = 중·고등학생.  예전 고급이 지금의 초급. 중급·고급은 확실히 어렵게.
     값은 [초급, 중급, 고급] 차례. 게임 파일에는 숫자를 적지 않고 var D = L.D.게임이름 으로 읽음 → 난이도는 여기 한곳만 고치면 됨.
     mud(옛 진흙 축제)·shop(옛 마늘 키우기)은 이제 어느 화면에서도 부르지 않음(파일만 남겨 둠). */
  L.D = {
    kart: { pace: [66, 75, 84],                                          // 최고 속력(초당 길 조각)
      limit: [[35, 32, 32], [27, 23, 23], [23, 19.5, 19.5]],             // 관문마다 받는 시간(초)
      gap: [[88, 35], [62, 26], [44, 18]],                               // 길 위 장애물 사이(조각: 기본, 더해지는 무작위)
      rival: [40, 52, 62] },                                             // 앞지른 뒤 경쟁 카트가 따라오는 빠르기
    mud: { tol: [0.1, 0.078, 0.06], move: [0.6, 0.8, 1], amp: [0.105, 0.12, 0.14], v: [0.16, 0.21, 0.27], goldV: [0.34, 0.4, 0.48], charge: [1.15, 0.95, 0.78] },
    fort: { size: [15, 15, 17], dur: [90, 90, 100], geese: [2, 3, 5], gooseV: [0.22, 0.32, 0.44], chase: [1.3, 1.8, 2.3], wells: [1, 2, 2], mapFlags: [1, 1, 0] },   // chase = 가까이 오면 빨라지는 배수, mapFlags 0 = 지도에 깃발이 안 보임
    walljump: { slide: [0.95, 1.35, 1.8], stone: [2.3, 2.9, 3.6], tile: [3.4, 2.8, 2.3], early: [0.34, 0.2, 0.12] },   // early = 조금 일찍 눌러도 받아 주는 시간
    shop: { n: [9, 9, 9], grow: [[8, 15], [7, 13], [6, 11]], wet: [[6, 9], [5, 7.5], [4, 6]], trouble: [1.5, 2, 2.6], win: [4, 3, 2.2] },
    /* Codex 게임 6종(PR #2~#7 에서 옮김) */
    mudthrow: { charge: [1.32, 1.07, 0.88], speed: [0.95, 1.55, 2.1], need: [600, 800, 1000], drift: [0.045, 0.096, 0.135], angle: [0.19, 0.145, 0.112], distance: [0.125, 0.096, 0.073] },   // charge = 끝까지 힘이 차는 시간, need = 목표 점수, angle·distance = 맞은 것으로 보는 폭
    garlicfarm: { interval:[3.6,2.7,2.1], walk:[0.94,0.72,0.58], bite:[2.3,1.65,1.2], hold:[5,4,3], rocks:[2,4,6], boar:[0.15,0.35,0.65], goal:[14,16,18] },
    birds: { speed: [0.2, 0.235, 0.27], friends: [15, 18, 21], gap: [0.14, 0.11, 0.09], goal: [11, 14, 17] },   // gap = 친구를 만난 것으로 보는 높이 차이
    dig: { pace: [0.95, 0.86, 0.79], variation: [0, 0.16, 0.25], goal: [700, 800, 900] },        // pace = 다음에 캘 때까지 기다리는 시간, variation = 그때그때 달라지는 폭
    water: { lines: [3, 2, 1], length: [1.35, 1.12, 0.98], drops: [16, 18, 20], count: [4, 5, 6], dur: [88, 85, 80] },
    loom: { bpm: [110, 128, 150], fall: [1.35, 1.12, 0.94], win: [[0.052, 0.095, 0.14], [0.041, 0.078, 0.113], [0.029, 0.056, 0.085]] }   // win = [PERFECT, GREAT, GOOD] 로 봐 주는 시간(초)
  };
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
    if (window.Snd) Snd.sfx(/miss|fail|over|lose|bad/.test(kind || "") ? "lose" : "win");   // [1-5] 판 끝 소리
    if (text) api.say(text, "cheer");
    api.later(function () { api.finish(L.clamp(Math.round(points), 0, 1000)); }, ms || 1500);
  };
  /* 판 도중에 뜨는 4지선다 1개(시간은 멈춤). q = { q, a: [정답이 맨 앞인 보기 4개], ex }. 틀리면 그 보기만 지우고 다시 고름. 맞히면 ok() */
  L.quiz = function (api, q, title, ok) {
    if (document.querySelector(".lab-quiz")) return;
    var host = document.createElement("div"), list = q.a.map(function (t, i) { return { t: t, ok: !i }; }).sort(function () { return Math.random() - 0.5; });
    host.className = "pause-veil lab-quiz"; host.setAttribute("role", "dialog"); host.setAttribute("aria-modal", "true"); host.setAttribute("aria-label", title);
    host.innerHTML = '<div class="pause-panel"><p class="pause-sub"></p><h2></h2><div class="lab-quiz-row"></div><p class="lab-quiz-res qr" aria-live="polite"></p></div>';
    host.querySelector(".pause-sub").textContent = title; host.querySelector("h2").textContent = q.q;
    var row = host.querySelector(".lab-quiz-row"), res = host.querySelector(".lab-quiz-res"), t = 0;
    /* 12-26 힌트: q.hint 가 있으면 "힌트 보기" 단추(틀린 뒤에도 다시 볼 수 있음). 확인 모드에서는 주소 #…&hint=글 로 잠깐 줘 볼 수 있음.
       설명 자리는 맞음·틀림·힌트 글을 보이지 않게 겹쳐(qr-res) 긴 쪽 높이를 미리 잡음 → 글이 바뀌어도 보기·단추가 움직이지 않음 */
    var thm = window.Store && Store.testMode && /[#&]hint=([^&]*)/.exec(location.hash);
    var hint = thm ? decodeURIComponent(thm[1]) : (typeof q.hint === "string" ? q.hint.trim() : "");
    ["맞았어요! " + q.ex, "아쉬워요. 다시 골라 봐요!", hint ? "힌트: " + hint : ""].forEach(function (s) {
      if (!s) return; var r = document.createElement("span"); r.className = "qr-res"; r.setAttribute("aria-hidden", "true"); r.textContent = s; res.appendChild(r);
    });
    var resText = document.createElement("span"); resText.className = "qr-txt"; res.appendChild(resText);
    var hintBtn = null;
    if (hint) {
      var hr = document.createElement("div"); hr.className = "lab-quiz-hint-row";
      hintBtn = document.createElement("button"); hintBtn.type = "button"; hintBtn.className = "btn lab-hint"; hintBtn.textContent = "힌트 보기";
      hintBtn.onclick = function () { resText.textContent = "힌트: " + hint; };
      hr.appendChild(hintBtn); host.querySelector(".pause-panel").appendChild(hr);
    }
    function close() { clearTimeout(t); document.removeEventListener("keydown", key, true); if (host.parentNode) host.parentNode.removeChild(host); }
    function pick(b, o) {
      if (o.ok) { b.classList.add("right"); row.querySelectorAll("button").forEach(function (e) { e.disabled = true; }); if (hintBtn) { hintBtn.disabled = true; hintBtn.classList.add("done"); } resText.textContent = "맞았어요! " + q.ex; api.freeze(false); K.sfx("ok"); api.freeze(true); t = setTimeout(function () { close(); api.freeze(false); ok(); }, 2200); }
      else { if (window.Snd) Snd.sfx("miss"); b.disabled = true; b.classList.add("wrong"); resText.textContent = "아쉬워요. 다시 골라 봐요!"; }
    }
    function key(e) { var i = "1234".indexOf(e.key); if (e.key && e.key.length === 1 && i >= 0) { e.preventDefault(); e.stopPropagation(); var b = row.children[i]; if (b && !b.disabled) b.click(); } }
    list.forEach(function (o, i) { var b = document.createElement("button"); b.type = "button"; b.className = "btn choice"; b.textContent = (i + 1) + ". " + o.t; b.onclick = function () { pick(b, o); }; row.appendChild(b); });
    document.body.appendChild(host); document.addEventListener("keydown", key, true); api.freeze(true); api.cleanup(close); row.children[0].focus();
  };
  L.begin = function () { L._over = false; L.result(null); };
  /* 12-22 밤 [1-5]: 효과음. 이름 = tap hit miss coin jump splash win lose tick whoosh pop level (js/sound.js 가 합성) */
  L.sfx = function (name) { if (window.MissionKit && MissionKit.paused) return; if (window.Snd) Snd.sfx(name); };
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
