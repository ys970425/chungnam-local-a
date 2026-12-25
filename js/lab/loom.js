/* 실험 8. 베틀 리듬 — 4줄(D F J K / 터치), 긴 실(누르고 있기). 잘 맞출수록 모시가 짜임
   ★ 음악 넣는 자리: 파일을 넣고 SONG.on = true, bpm·offset(첫 박까지 초)만 적으면 실뭉치가 그 박자에 저절로 맞음.
     난이도는 BPM 을 바꾸지 않고 악보의 촘촘함과 떨어지는 빠르기만 바꿈(음악이 있을 때). METRO = 똑딱 소리 파일 이름(assets/sfx/<이름>.mp3), 없으면 장구 그림만 박자에 맞춰 움직임 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var SONG = { on: false, src: "assets/audio/lab_loom.mp3", bpm: 100, offset: 0 }, METRO = "";
  var LEN = 62, BPM = L.D.loom.bpm, FALL = L.D.loom.fall, WIN = L.D.loom.win, COL = ["red", "yellow", "green", "blue"], KEYS = ["D", "F", "J", "K"];
  /* 12차: 점수 게이지(0~1000)의 다섯 칸 = 끝에 보여 줄 베 다섯 단계 */
  var TIER = [0, 350, 550, 750, 900], CLOTH = ["v12_cloth_1", "v12_cloth_2", "v12_cloth_3", "v12_cloth_4", "v12_cloth_5"], WORD = ["성긴 베를 짰어요. 한 번 더 해 볼까요?", "베 모양이 나왔어요!", "고른 베를 짰어요!", "곱고 예쁜 베를 짰어요!", "화려한 베를 짰어요!"], STAR = [10, 30, 50];
  function tier(p) { var k = 0; TIER.forEach(function (t, i) { if (p >= t) k = i; }); return k; }
  /* 마디 무늬(8분음표 8칸). 숫자 = 줄, - = 쉼, [줄들] = 같이, {l,n} = 긴 실(n칸) */
  var BAR = [
    [["0-1-2-3-", "3-2-1-0-", "0-2-1-3-", "L1--2-3-"], ["0-12-3--", "3-21-0--", "B---1-2-", "L0--2-31", "L3--1-02"]],
    [["0-12-3-1", "3-21-0-2", "01--23--", "B-1-B-2-"], ["0123-2-1", "3210-1-2", "L0--2-32", "L3--1-01", "B-12-3-0", "01-23-B-"]],
    [["0123-2-1", "3210-1-2", "L0--2-32", "L3--1-01", "B-12-3-0"], ["01232101", "32101232", "B-12B-30", "L02-3102", "L31-0231", "01B-32B-"]]
  ];
  function chart(lv, seed) {
    var rnd = L.rng(seed), bpm = SONG.on ? SONG.bpm : BPM[lv], e = 30 / bpm, N = [], t = (SONG.on ? SONG.offset : 0) + Math.max(2.4, 8 * e), last = -1, intro = 0;
    while (t < LEN - 4 * e * 2) {
      var s;
      if (t < 7) s = intro++ % 2 ? "3-2-1-0-" : "0-1-2-3-";
      else {
        var set = BAR[lv][t < LEN * 0.4 ? 0 : 1], b;
        do { b = Math.floor(rnd() * set.length); } while (b === last);
        s = set[b]; last = b;
      }
      for (var i = 0; i < 8; i++) { var c = s[i]; if (c === "-") continue; if (c === "L") { N.push({ t: t + i * e, l: +s[++i], d: 3 * e }); continue; } if (c === "B") { var p = rnd() < 0.5 ? [0, 3] : [1, 2]; N.push({ t: t + i * e, l: p[0] }, { t: t + i * e, l: p[1] }); continue; } N.push({ t: t + i * e, l: +c }); }
      t += 8 * e;
    }
    N.sort(function (a, b) { return a.t - b.t; }); N.forEach(function (n) { n.d = n.d || 0; n.st = 0; }); return { notes: N, beat: 60 / bpm, bpm: bpm };
  }
  function Sim(lv, seed) {
    var C = chart(lv, seed), G = { C: C, T: 0, combo: 0, best: 0, sum: 0, max: 0, cnt: { perfect: 0, great: 0, good: 0, miss: 0 }, ev: [], held: [null, null, null, null] }, W = WIN[lv], introWin = [0.07, 0.12, 0.17];
    C.notes.forEach(function (n) { G.max += n.d ? 2 : 1; });
    function mark(n, j, hint) { G.cnt[j]++; G.sum += { perfect: 1, great: 0.8, good: 0.5, miss: 0 }[j]; G.combo = j === "miss" ? 0 : G.combo + 1; G.best = Math.max(G.best, G.combo); G.ev.push({ j: j, l: n.l, hint:hint }); }
    function windows(n) { return n.t < 7 ? introWin : W; }
    G.down = function (l) { var b = null; C.notes.some(function (n) { if (n.l !== l || n.st || Math.abs(n.t - G.T) > windows(n)[2]) return false; b = n; return true; }); if (!b) return; var w = windows(b), d = Math.abs(b.t - G.T), j = d <= w[0] ? "perfect" : d <= w[1] ? "great" : "good"; mark(b, j, j==="perfect"?"":G.T<b.t?"조금 빨라요":"조금 늦어요"); if (b.d) { b.st = 1; G.held[l] = b; } else b.st = 2; };
    G.up = function (l, releaseTime) { var n = G.held[l]; if (!n) return; G.held[l] = null; var r = n.t + n.d - (releaseTime === undefined ? G.T : releaseTime); n.st = 2; mark(n, r <= W[1] * 1.6 ? "perfect" : r <= W[2] * 2 ? "good" : "miss", r>W[1]*1.6?"더 길게!":""); };
    G.set = function (t, regrip) {
      G.T = t;
      if (t < 0) return;
      C.notes.forEach(function (n) { if (!n.st && t - n.t > windows(n)[2]) { n.st = 3; mark(n, "miss"); if (n.d) mark(n, "miss"); } });
      G.held.forEach(function (n, l) { if (n && !(regrip && regrip[l]) && t >= n.t + n.d) G.up(l); });
    };
    G.acc = function () { var d = G.cnt.perfect + G.cnt.great + G.cnt.good + G.cnt.miss; return d ? G.sum / d : 1; };
    G.score = function () { return Math.round(G.sum / G.max * 940 + Math.min(60, G.best)); };
    return G;
  }
  L.checks.loom = function (noise, seed) {
    return [0, 1, 2].map(function (lv) {
      var gap = 9, same = 9, mx = 0, i, j, out, bad = 0; for (var sd = 1; sd <= (noise ? 1 : 30); sd++) { var N = chart(lv, sd).notes; for (i = 0; i < N.length; i++) { var k = 0; for (j = 0; j < N.length; j++) { if (Math.abs(N[j].t - N[i].t) < 0.01) k++; if (j > i && N[j].t > N[i].t + 0.01) gap = Math.min(gap, N[j].t - N[i].t); if (j > i && N[j].l === N[i].l) { same = Math.min(same, N[j].t - N[i].t - N[i].d); if (N[j].t < N[i].t + N[i].d + 0.05) bad++; } } mx = Math.max(mx, k); } }
      var G = Sim(lv, seed || 1), rnd = L.rng(seed || 5); G.C.notes.forEach(function (n) { n.e = (rnd() - 0.5) * (noise ? 0.19 : 0); }); for (var t = 0; t < LEN; t += 1 / 120) { G.set(t); G.C.notes.forEach(function (n) { if (!n.st && !n.p && t >= n.t + n.e) { n.p = 1; G.down(n.l); } }); G.ev.length = 0; }
      out = { lv: lv, n: noise ? 1 : 30, ok: !bad && G.score() >= 700, notes: G.C.notes.length, bpm: G.C.bpm, minGap: +gap.toFixed(2), sameLane: +same.toFixed(2), together: mx, score: G.score(), miss: G.cnt.miss }; return out;
    });
  };
  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, flex: 1.0, flexPhone: 1.3 }), fx = K.fx6(), G = Sim(lv, L.seed()), clock = K.ff() ? 0 : -3, over = false, BOT = L.bot(), fl = [0, 0, 0, 0], on = [0, 0, 0, 0], ptr = {}, lastBeat = -1, au = null, shuttle = 0, A = {}, gauge = 0, pop = 0, party = 0, endT = 0, res = null;
    var I = L.imgs("loom_bg yarn_red yarn_yellow yarn_green yarn_blue ring_red ring_yellow ring_green ring_blue janggu loom_shuttle loom_sparkle v12_rt_combo v12_rt_full v12_rt_gauge v12_rt_bar v12_rt_star 0 1 2 3 4 5 6 7 8 9 ".replace(/ (\d)/g, " v12_rt_$1") + CLOTH.join(" "));
    // 12-25 [26]: 3·2·1 뒤에 시작(시계를 -3초부터). 음악도 0초가 될 때 틂 → 그림을 불러오느라 늦어져도 첫 실뭉치를 놓치지 않음
    var auTried = false; function startSong() { if (auTried || !SONG.on) return; auTried = true; au = new Audio(SONG.src); au.play().catch(function () { au = null; }); } api.cleanup(function () { if (au) au.pause(); });
    s.hudDefs([{ id: "a", icon: "v12_cloth_3", text: "100%" }, { id: "c", icon: "v12_rt_star", text: "0점" }]);
    var pressed = {}, regrip = [null, null, null, null], grace = [0.34, 0.28, 0.22][lv];
    function enabled() { return !over && !K.paused && !document.hidden && clock >= 0; }
    function dn(l, source) {
      if (!enabled() || pressed[source] !== undefined) return;
      pressed[source] = l;
      if (on[l]++ > 0) return;
      fl[l] = 0.16;
      if (regrip[l]) regrip[l] = null;
      else if (!G.held[l]) G.down(l);
    }
    function up(source) {
      var l = pressed[source];
      if (l === undefined) return;
      delete pressed[source];
      if (--on[l] === 0 && enabled()) G.up(l);
    }
    function clearInput() {
      pressed = {}; ptr = {}; on.fill(0);
      G.held.forEach(function (n, l) { if (n && !regrip[l]) regrip[l] = { time: G.T, until: G.T + grace }; });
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
    var km = { _hold: true }; [["d", "D", "ㅇ"], ["f", "F", "ㄹ"], ["j", "J", "ㅓ"], ["k", "K", "ㅏ"]].forEach(function (a, l) { a.forEach(function (k) { km[k] = function (d, e) { var source = "key:" + (e.code || l); if (d) dn(l, source); else up(source); }; }); }); api.cleanup(K.keys(km));
    if (Store.testMode) L.G = G;
    s.canvas.style.touchAction = "none";
    function lane(e) {
      layout();
      var p = s.toLocal(e);
      if (p.x < A.x || p.x > A.x + A.w || p.y < A.y || p.y > A.bot) return -1;
      return Math.min(3, Math.floor((p.x - A.x) / A.w * 4));
    }
    s.canvas.addEventListener("pointerdown", function (e) {
      if (!enabled() || e.button !== 0 || ptr[e.pointerId]) return;
      var l = lane(e);
      if (l < 0) return;
      e.preventDefault();
      ptr[e.pointerId] = true;
      dn(l, "pointer:" + e.pointerId);
      try { s.canvas.setPointerCapture(e.pointerId); } catch (err) { /* */ }
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (v) {
      s.canvas.addEventListener(v, function (e) { if (ptr[e.pointerId]) { delete ptr[e.pointerId]; up("pointer:" + e.pointerId); } });
    });
    function layout() { var ph = s.W < s.H; A = ph ? { x: s.W * 0.06, w: s.W * 0.88, ph: true } : { x: s.W * 0.275, w: s.W * 0.45 }; A.y = s.H * (ph ? 0.245 : 0.19); A.hit = s.H * 0.83; A.bot = s.H * 0.965; }
    function update(dt) {
      fx.update(dt); layout(); clock += Math.min(dt, 0.1); if (clock >= 0) startSong(); if (au && !au.paused) { var at = au.currentTime; if (Math.abs(at - clock) > 0.03) clock = at; }   // 음악이 있으면 음악 시계를 따름
      if (au) { if (K.paused) au.pause(); }
      if (!over) {
        G.set(clock, regrip);
        regrip.forEach(function (pending, l) {
          if (pending && clock >= pending.until) { regrip[l] = null; G.up(l, pending.time); }
        });
        if (BOT) G.C.notes.forEach(function (n) { if (!n.st && clock >= n.t) { fl[n.l] = 0.16; G.down(n.l); } });
      }
      for (var l = 0; l < 4; l++) if (fl[l] > 0) fl[l] -= dt; if (shuttle > 0) shuttle -= dt;
      var b = Math.floor(clock / G.C.beat); if (b !== lastBeat) { lastBeat = b; if (METRO && !over) K.sfx(METRO); }
      G.ev.forEach(function (e) { var x = A.x + (e.l + 0.5) * A.w / 4; fx.judge(x, A.hit - s.H * 0.09, e.j, e.hint||"");
        if (e.j !== "miss") pop = 1; if (e.j !== "miss" && (STAR.indexOf(G.combo) >= 0 || (G.combo > 50 && G.combo % 50 === 0))) { party = 1.1; for (var z = 0; z < 4; z++) fx.burst(s.W * (0.36 + z * 0.09), s.H * 0.17, 7, "gold"); fx.ring(s.W / 2, s.H * 0.17, s.W * 0.3); api.say(G.combo + " 콤보! 베가 반짝반짝해요!", "cheer"); }
        void 0; if (e.j !== "miss") { shuttle = 0.25; if (e.j === "perfect") fx.ring(x, A.hit, A.w / 4); } }); G.ev.length = 0;
      s.hudSet("a", Math.round(G.acc() * 100) + "%"); s.hudSet("c", G.score() + "점");
      gauge += (Math.min(1, G.score() / 1000) - gauge) * Math.min(1, dt * 7); if (pop > 0) pop = Math.max(0, pop - dt * 6); if (party > 0) party -= dt; if (res) endT += dt;
      if (!over && clock >= LEN) { over = true; var full = !G.cnt.miss, p = G.score(); L.result("최고 "+G.best+"콤보 · 정확도 "+Math.round(G.acc()*100)+"%"); res = { k: full ? 4 : tier(p), full: full, p: p }; G.combo = 0; if (full) for (var y = 0; y < 6; y++) fx.burst(s.W * (0.2 + y * 0.12), s.H * 0.3, 8, "gold"); L.end(api, fx, s, p, full ? "화려하고 아름다운 베가 완성되었어요!" : WORD[res.k], "none", 4200); }
    }
    /* 안 바뀌는 것(배경·베틀 판·줄 사이 선)은 기기 픽셀 크기로 한 장에 한 번만 그려 두고 1:1 로 깔기 */
    var base = null, baseKey = "";
    function still(im) {
      var W = s.W, H = s.H, lw = A.w / 4, key = [W, H, s.dpr, !!(im && im.ok)].join(); if (key === baseKey) return base;
      baseKey = key; base = document.createElement("canvas"); base.width = s.canvas.width; base.height = s.canvas.height;
      var c = base.getContext("2d", { alpha: false }); c.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); c.imageSmoothingQuality = "high";
      if (im && im.ok) { var k = Math.max(W / im.width, H / im.height), iw = im.width * k, ih = im.height * k, ix = A.ph ? -iw * 0.28 : (W - iw) / 2; c.drawImage(im, L.clamp(ix, W - iw, 0), (H - ih) / 2, iw, ih); }
      c.fillStyle = "rgba(42,24,12,.8)"; c.fillRect(A.x - 6, A.y, A.w + 12, A.bot - A.y); c.strokeStyle = "#A8703A"; c.lineWidth = 6; c.strokeRect(A.x - 6, A.y, A.w + 12, A.bot - A.y);
      c.fillStyle = "rgba(232,201,140,.4)"; for (var l = 1; l < 4; l++) c.fillRect(A.x + l * lw - 1, A.y + 3, 2, A.bot - A.y - 6);
      return base;
    }
    /* 점수 게이지(줄 바로 위, 가로). 틀은 왼쪽 꽃·오른쪽 등불은 그대로 두고 가운데만 늘림. 속 자리(틀 그림 픽셀): x 37~267, y 78~146 */
    var mf = null, mb = null, mk = "";
    function meter(c) {
      var f = I("v12_rt_gauge"), b = I("v12_rt_bar"), w = A.w + 16, z = Math.min(s.H * (A.ph ? 0.085 : 0.15) / 184, w / 420), h = 184 * z, x = A.x - 8, y = A.y - 8 - 160 * z, ix = x + 37 * z, iy = y + 78 * z, iw = w - (37 + 30) * z, ih = 68 * z, g = Math.max(0, Math.min(1, gauge)); if (!f || !f.ok || !b || !b.ok) return;
      var k = [w, h, s.dpr].join(); if (mk !== k) { mk = k; mf = document.createElement("canvas"); mf.width = Math.round(w * s.dpr); mf.height = Math.round(h * s.dpr); var q = mf.getContext("2d"); q.imageSmoothingQuality = "high"; q.scale(mf.width / w, mf.height / h); q.drawImage(f, 0, 0, 126, 184, 0, 0, 126 * z, h); q.drawImage(f, 126, 0, 70, 184, 126 * z - 0.5, 0, w - (126 + 101) * z + 1, h); q.drawImage(f, 196, 0, 101, 184, w - 101 * z, 0, 101 * z, h); mb = document.createElement("canvas"); mb.width = Math.round(iw * s.dpr); mb.height = Math.round(ih * s.dpr); q = mb.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(b, 22, 12, 212, 78, 0, 0, mb.width, mb.height); }
      c.fillStyle = "#4A2A14"; c.fillRect(ix - 2 * z, iy - 2 * z, iw + 4 * z, ih + 4 * z); if (g > 0.005) { var gw = Math.max(1, Math.round(mb.width * g)); c.imageSmoothingEnabled = false; c.drawImage(mb, 0, 0, gw, mb.height, Math.round(ix * s.dpr) / s.dpr, Math.round(iy * s.dpr) / s.dpr, gw / s.dpr, mb.height / s.dpr); c.imageSmoothingEnabled = true; } if (g > 0.01) { c.fillStyle = "#FFF4D6"; c.fillRect(ix + iw * g - 3, iy, 3, ih); }
      TIER.forEach(function (t, i) { if (i) { c.fillStyle = g * 1000 >= t ? "#FFF4D6" : "#8A5A2C"; c.fillRect(ix + iw * t / 1000 - 1, iy, 3, ih); } }); L.flat(c, mf, x, y);
    }
    /* 콤보 숫자 그림: 자리마다 같은 크기라 나란히 놓음(꽃 장식이 조금 겹치게) */
    function number(c, n, x, y, h) { var t = String(n), st = h * 0.7, i; for (i = 0; i < t.length; i++) L.put(c, I("v12_rt_" + t[i]), x + (i - (t.length - 1) / 2) * st, y, h, null, { snap: 1 }); }
    /* 끝: 짠 베를 크게 보여 줌. 하나도 안 놓쳤으면 FULL COMBO! */
    function result(c) {
      var W = s.W, H = s.H, a = Math.min(1, endT / 0.4), b = Math.min(1, Math.max(0, (endT - 0.3) / 0.35)), im = I(CLOTH[res.k]), h = H * (A.ph ? 0.34 : res.full ? 0.44 : 0.56), w = im && im.ok ? h * im.width / im.height : h; if (w > W * 0.8) { h *= W * 0.8 / w; w = W * 0.8; }
      c.fillStyle = "rgba(40,22,10," + 0.72 * a + ")"; c.fillRect(0, 0, W, H); if (!b) return;
      var z = b < 1 ? 0.6 + b * 0.5 : 1.1 - Math.min(0.1, (endT - 0.65) * 0.5); L.put(c, im, W / 2, H * (res.full ? 0.57 : 0.45) + h * z / 2, w * z, h * z);
      if (res.full) { var fw = Math.min(W * (A.ph ? 0.72 : 0.34), H * 0.36) * b * (1 + 0.03 * Math.sin(endT * 7)); L.put(c, I("v12_rt_full"), W / 2, H * (A.ph ? 0.3 : 0.33), fw); }
      K.text(c, res.full ? "화려하고 아름다운 베가 완성되었어요!" : WORD[res.k], W / 2, H * 0.87, Math.round(Math.min(W / (res.full ? 21 : 18), H * 0.055)), { color: "#FFF4D6", weight: "800", stroke: "#4A2410" });
      for (var i = 0; i < 5; i++) L.put(c, I("v12_rt_star"), W / 2 + (i - 2) * H * 0.065, H * 0.965, H * 0.055, null, { alpha: i <= res.k ? 1 : 0.22 });
      if (res.k >= 3 && Math.floor(endT * 6) !== Math.floor((endT - 1 / 60) * 6)) fx.burst(W * (0.25 + Math.random() * 0.5), H * (0.3 + Math.random() * 0.4), 4, "gold");
    }
    function draw() {
      var c = s.ctx, W = s.W, H = s.H, im = I("loom_bg"), lw = A.w / 4, l; layout(); c.save(); fx.applyShake(c); c.imageSmoothingEnabled = false; c.drawImage(still(im), 0, 0, s.canvas.width / s.dpr, s.canvas.height / s.dpr); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
      for (l = 0; l < 4; l++) { if (on[l] || fl[l] > 0) { c.fillStyle = "rgba(255,224,102,.2)"; c.fillRect(A.x + l * lw, A.y + 3, lw, A.bot - A.y - 6); } }
      c.save(); c.beginPath(); c.rect(A.x - 3, A.y + 3, A.w + 6, A.bot - A.y - 6); c.clip();
      var sp = (A.hit - A.y) / FALL[lv], rs = Math.min(lw * 0.86, H * 0.13), HX = { red: "#C43D2B", yellow: "#E2A52B", green: "#5E9A34", blue: "#2E6FC4" };
      for (var t = Math.ceil(clock / G.C.beat) * G.C.beat; t < clock + FALL[lv]; t += G.C.beat) { c.fillStyle = "rgba(232,201,140,.22)"; c.fillRect(A.x, A.hit - (t - clock) * sp, A.w, 2); }
      for (l = 0; l < 4; l++) { var r = I("ring_" + COL[l]), z = rs * (fl[l] > 0 ? 1.14 : 1); L.put(c, r, A.x + (l + 0.5) * lw, A.hit + z * 0.55, z, null, { snap: 1 }); }
      G.C.notes.forEach(function (n) { if (n.st >= 2 && n.st !== 3) return; var y = A.hit - (n.t - clock) * sp, y1 = A.hit - (n.t + n.d - clock) * sp; if (y1 > A.bot + 40 || y < A.y - 60) return; var x = A.x + (n.l + 0.5) * lw, al = n.st === 3 ? 0.35 : 1; if (n.d) { var ya = n.st === 1 ? A.hit : y; c.globalAlpha = al * 0.9; c.fillStyle = "#3B2414"; c.fillRect(x - lw * 0.14 - 3, y1, lw * 0.28 + 6, ya - y1); c.fillStyle = HX[COL[n.l]]; c.fillRect(x - lw * 0.14, y1 + 3, lw * 0.28, ya - y1 - 3); c.globalAlpha = 1; if (n.st === 1) y = A.hit; } L.put(c, I("yarn_" + COL[n.l]), x, y + rs * 0.4, rs * 0.8, null, { snap: 1, alpha: al, rot: n.st === 1 ? clock * 8 : 0 }); });
      c.restore(); for (l = 0; l < 4; l++) K.text(c, KEYS[l], A.x + (l + 0.5) * lw, A.bot - H * 0.035, Math.round(Math.max(15, H * 0.032)), { color: "#FFF4D6" });
      // 짜이는 모시: 시간과 정확도에 따라 자람
      var id = CLOTH[tier(gauge * 1000)], cw = A.ph ? H * 0.13 : H * 0.24, cx = A.ph ? W * 0.16 : W * 0.15, cy = A.ph ? H * 0.14 : H * 0.42;
      var beat = 1 - (clock / G.C.beat) % 1; L.put(c, I(id), cx, cy, cw, null, { snap: 1 }); if (shuttle > 0 && !over) L.put(c, I("loom_shuttle"), cx + (shuttle / 0.25 - 0.5) * cw * 1.1 * (G.combo % 2 ? 1 : -1), cy - cw * 0.35, cw * 0.5);
      meter(c);
      L.put(c, I("janggu"), A.ph ? W * 0.85 : W * 0.15, A.ph ? H * 0.13 : H * 0.66, (A.ph ? W * 0.14 : H * 0.17) * (1 + 0.03 * Math.round(4 * beat * beat)), null, { snap: 1 });
      if (G.combo > 1 && !over) { var pp = Math.ceil(pop * 3) / 3, ch = (A.ph ? Math.min(H * 0.082,W * 0.15) : Math.min(H * 0.145,W * 0.08)) * (1 + pp * 0.2), cb = A.ph ? H * 0.12 : H * 0.215; number(c, G.combo, W * (A.ph ? 0.5 : 0.86), cb + (ch - ch / (1 + pp * 0.2)) / 2, ch); L.put(c, I("v12_rt_combo"), W * (A.ph ? 0.5 : 0.86), cb + (A.ph ? H * 0.065 : H * 0.14), A.ph ? W * 0.2 : H * 0.17, null, { snap: 1 }); if (party > 0) L.put(c, I("v12_rt_star"), W * (A.ph ? 0.5 : 0.86) + Math.sin(clock * 9) * H * 0.12, cb - ch * 0.5, H * 0.09 * Math.ceil(party * 4) / 4); }
      if (res) result(c);
      G.held.forEach(function(n,i){
        if(n && !over)L.text(c,"꾹",A.x+(i+0.5)*lw,A.hit,Math.max(14,lw*0.23),"#FFEB83");
      });
      fx.draw(c); if (clock < 0) K.text(c, String(Math.ceil(-clock)), A.x + A.w / 2, H * 0.3, Math.round(Math.min(H * 0.16, A.w / 3)), { color: "#FFF4D6", weight: "800", stroke: "#4A2410" }); if (clock < 2.2) L.text(c, "고리에 닿을 때 눌러요!", A.x + A.w / 2, H * 0.42, Math.max(15, A.w / 14)); c.restore();
    }
    if (K.ff()) for (; clock < K.ff(); clock += 1 / 60) { G.set(clock); G.C.notes.forEach(function (n) { if (!n.st && clock >= n.t) G.down(n.l); }); G.ev.length = 0; }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); }); api.timer(LEN + (K.ff() ? 0 : 3), null, null);
    api.say("실뭉치가 고리에 닿을 때 D·F·J·K 또는 그 줄을 눌러요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_loom = run;
})();
