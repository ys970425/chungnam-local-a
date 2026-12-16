/* 실험 8. 베틀 리듬 — 4줄(D F J K / 터치), 긴 실(누르고 있기). 잘 맞출수록 모시가 짜임
   ★ 음악 넣는 자리: 파일을 넣고 SONG.on = true, bpm·offset(첫 박까지 초)만 적으면 실뭉치가 그 박자에 저절로 맞음.
     난이도는 BPM 을 바꾸지 않고 악보의 촘촘함과 떨어지는 빠르기만 바꿈(음악이 있을 때). METRO = 똑딱 소리 파일 이름(assets/sfx/<이름>.mp3), 없으면 장구 그림만 박자에 맞춰 움직임 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var SONG = { on: false, src: "assets/audio/lab_loom.mp3", bpm: 100, offset: 0 }, METRO = "";
  var LEN = 62, BPM = [84, 100, 112], FALL = [2.1, 1.65, 1.3], WIN = [[0.085, 0.14, 0.2], [0.06, 0.11, 0.16], [0.048, 0.09, 0.135]], COL = ["red", "yellow", "green", "blue"], KEYS = ["D", "F", "J", "K"];
  /* 12차: 점수 게이지(0~1000)의 다섯 칸 = 끝에 보여 줄 베 다섯 단계 */
  var TIER = [0, 350, 550, 750, 900], CLOTH = ["v12_cloth_1", "v12_cloth_2", "v12_cloth_3", "v12_cloth_4", "v12_cloth_5"], WORD = ["성긴 베를 짰어요. 한 번 더 해 볼까요?", "베 모양이 나왔어요!", "고른 베를 짰어요!", "곱고 예쁜 베를 짰어요!", "화려한 베를 짰어요!"], STAR = [10, 30, 50];
  function tier(p) { var k = 0; TIER.forEach(function (t, i) { if (p >= t) k = i; }); return k; }
  /* 마디 무늬(8분음표 8칸). 숫자 = 줄, - = 쉼, [줄들] = 같이, {l,n} = 긴 실(n칸) */
  var BAR = [
    [["0---1---", "2---3---", "1---2---", "3---0---"], ["0-1-2---", "3-2-1---", "0---3-1-", "L2------", "L1--3---"]],
    [["0-1-2-3-", "3-2-1-0-", "0-2-1-3-", "L1--2-3-", "L2--1-0-"], ["0-12-3--", "3-21-0--", "0-1-23--", "B---1-2-", "L0--2-31", "L3--1-02"]],
    [["0-12-3-1", "3-21-0-2", "01--23--", "32--10--", "B-1-B-2-"], ["0123-2-1", "3210-1-2", "L0--2-32", "L3--1-01", "B-12-3-0", "01-23-B-"]]
  ];
  function chart(lv, seed) {
    var rnd = L.rng(seed), bpm = SONG.on ? SONG.bpm : BPM[lv], e = 30 / bpm, N = [], t = (SONG.on ? SONG.offset : 0) + Math.max(2.4, 8 * e), last = -1;
    while (t < LEN - 4 * e * 2) {
      var set = BAR[lv][t < LEN * 0.4 ? 0 : 1], b; do { b = Math.floor(rnd() * set.length); } while (b === last); last = b;
      var s = set[b]; for (var i = 0; i < 8; i++) { var c = s[i]; if (c === "-") continue; if (c === "L") { N.push({ t: t + i * e, l: +s[++i], d: 3 * e }); continue; } if (c === "B") { var p = rnd() < 0.5 ? [0, 3] : [1, 2]; N.push({ t: t + i * e, l: p[0] }, { t: t + i * e, l: p[1] }); continue; } N.push({ t: t + i * e, l: +c }); }
      t += 8 * e;
    }
    N.sort(function (a, b) { return a.t - b.t; }); N.forEach(function (n) { n.d = n.d || 0; n.st = 0; }); return { notes: N, beat: 60 / bpm, bpm: bpm };
  }
  function Sim(lv, seed) {
    var C = chart(lv, seed), G = { C: C, T: 0, combo: 0, best: 0, sum: 0, max: 0, cnt: { perfect: 0, great: 0, good: 0, miss: 0 }, ev: [], held: [null, null, null, null] }, W = WIN[lv];
    C.notes.forEach(function (n) { G.max += n.d ? 2 : 1; });
    function mark(n, j) { G.cnt[j]++; G.sum += { perfect: 1, great: 0.8, good: 0.5, miss: 0 }[j]; G.combo = j === "miss" ? 0 : G.combo + 1; G.best = Math.max(G.best, G.combo); G.ev.push({ j: j, l: n.l }); }
    G.down = function (l) { var b = null; C.notes.forEach(function (n) { if (n.l === l && !n.st && Math.abs(n.t - G.T) <= W[2] && (!b || n.t < b.t)) b = n; }); if (!b) return; var d = Math.abs(b.t - G.T), j = d <= W[0] ? "perfect" : d <= W[1] ? "great" : "good"; mark(b, j); if (b.d) { b.st = 1; G.held[l] = b; } else b.st = 2; };
    G.up = function (l) { var n = G.held[l]; if (!n) return; G.held[l] = null; var r = n.t + n.d - G.T; n.st = 2; mark(n, r <= W[1] * 1.6 ? "perfect" : r <= W[2] * 2 ? "good" : "miss"); };
    G.set = function (t) { G.T = t; C.notes.forEach(function (n) { if (!n.st && t - n.t > W[2]) { n.st = 3; mark(n, "miss"); if (n.d) mark(n, "miss"); } }); G.held.forEach(function (n, l) { if (n && t >= n.t + n.d) G.up(l); }); };
    G.acc = function () { var d = G.cnt.perfect + G.cnt.great + G.cnt.good + G.cnt.miss; return d ? G.sum / d : 1; };
    G.score = function () { return Math.round(G.sum / G.max * 940 + Math.min(60, G.best)); };
    return G;
  }
  L.checks.loom = function () {
    return [0, 1, 2].map(function (lv) {
      var gap = 9, same = 9, mx = 0, i, j, out, bad = 0; for (var sd = 1; sd <= 30; sd++) { var N = chart(lv, sd).notes; for (i = 0; i < N.length; i++) { var k = 0; for (j = 0; j < N.length; j++) { if (Math.abs(N[j].t - N[i].t) < 0.01) k++; if (j > i && N[j].t > N[i].t + 0.01) gap = Math.min(gap, N[j].t - N[i].t); if (j > i && N[j].l === N[i].l) { same = Math.min(same, N[j].t - N[i].t - N[i].d); if (N[j].t < N[i].t + N[i].d + 0.05) bad++; } } mx = Math.max(mx, k); } }
      var G = Sim(lv, 1), rnd = L.rng(5); G.C.notes.forEach(function (n) { n.e = (rnd() - 0.5) * 0.14; }); for (var t = 0; t < LEN; t += 1 / 120) { G.set(t); G.C.notes.forEach(function (n) { if (!n.st && !n.p && t >= n.t + n.e) { n.p = 1; G.down(n.l); } }); G.ev.length = 0; }
      out = { lv: lv, n: 30, ok: bad ? 0 : 30, notes: G.C.notes.length, bpm: G.C.bpm, minGap: +gap.toFixed(2), sameLane: +same.toFixed(2), together: mx, sloppyBot: G.score(), miss: G.cnt.miss }; return out;
    });
  };
  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, flex: 1.0, flexPhone: 1.3 }), fx = K.fx6(), G = Sim(lv, L.seed()), clock = 0, over = false, BOT = L.bot(), fl = [0, 0, 0, 0], on = [0, 0, 0, 0], ptr = {}, lastBeat = -1, au = null, shuttle = 0, A = {}, gauge = 0, pop = 0, party = 0, endT = 0, res = null;
    var I = L.imgs("loom_bg yarn_red yarn_yellow yarn_green yarn_blue ring_red ring_yellow ring_green ring_blue janggu loom_shuttle loom_sparkle ramie_1 ramie_2 ramie_3 " + CLOTH.join(" "));
    if (SONG.on) { au = new Audio(SONG.src); au.play().catch(function () { au = null; }); api.cleanup(function () { if (au) au.pause(); }); }
    s.hudDefs([{ id: "a", icon: "v10_ramie_2", text: "100%" }, { id: "c", icon: "v10_ramie_roll", text: "0점" }]);
    function dn(l) { if (over) return; if (!on[l]) { on[l] = 1; fl[l] = 0.16; G.down(l); } } function up(l) { on[l] = 0; if (!over) G.up(l); }
    var km = { _hold: true }; [["d", "D", "ㅇ"], ["f", "F", "ㄹ"], ["j", "J", "ㅓ"], ["k", "K", "ㅏ"]].forEach(function (a, l) { a.forEach(function (k) { km[k] = function (d) { if (d) dn(l); else up(l); }; }); }); api.cleanup(K.keys(km));
    if (Store.testMode) L.G = G; s.canvas.style.touchAction = "none"; function lane(e) { var p = s.toLocal(e); return p.x < A.x || p.x > A.x + A.w ? -1 : Math.min(3, Math.floor((p.x - A.x) / A.w * 4)); }
    s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); var l = lane(e); if (l >= 0) { ptr[e.pointerId] = l; dn(l); } }); ["pointerup", "pointercancel", "pointerleave"].forEach(function (v) { s.canvas.addEventListener(v, function (e) { if (ptr[e.pointerId] !== undefined) { up(ptr[e.pointerId]); delete ptr[e.pointerId]; } }); });
    function layout() { var ph = s.W < s.H; A = ph ? { x: s.W * 0.06, w: s.W * 0.88, ph: true } : { x: s.W * 0.565, w: s.W * 0.4 }; A.y = s.H * (ph ? 0.2 : 0.05); A.hit = s.H * 0.83; A.bot = s.H * 0.965; }
    function update(dt) {
      fx.update(dt); layout(); clock += dt; if (au && !au.paused) { var at = au.currentTime; if (Math.abs(at - clock) > 0.03) clock = at; }   // 음악이 있으면 음악 시계를 따름
      if (au) { if (K.paused) au.pause(); }
      if (!over) { G.set(clock); if (BOT) G.C.notes.forEach(function (n) { if (!n.st && clock >= n.t) { fl[n.l] = 0.16; G.down(n.l); } }); }
      for (var l = 0; l < 4; l++) if (fl[l] > 0) fl[l] -= dt; if (shuttle > 0) shuttle -= dt;
      var b = Math.floor(clock / G.C.beat); if (b !== lastBeat) { lastBeat = b; if (METRO && !over) K.sfx(METRO); }
      G.ev.forEach(function (e) { var x = A.x + (e.l + 0.5) * A.w / 4; fx.judge(x, A.hit - s.H * 0.09, e.j, "");
        if (e.j !== "miss") pop = 1; if (e.j !== "miss" && (STAR.indexOf(G.combo) >= 0 || (G.combo > 50 && G.combo % 50 === 0))) { party = 1.1; for (var z = 0; z < 4; z++) fx.burst(s.W * (0.36 + z * 0.09), s.H * 0.17, 7, "gold"); fx.ring(s.W / 2, s.H * 0.17, s.W * 0.3); api.say(G.combo + " 콤보! 베가 반짝반짝해요!", "cheer"); }
        void 0; if (e.j !== "miss") { shuttle = 0.25; if (e.j === "perfect") fx.ring(x, A.hit, A.w / 4); } }); G.ev.length = 0;
      s.hudSet("a", Math.round(G.acc() * 100) + "%"); s.hudSet("c", G.score() + "점");
      gauge += (Math.min(1, G.score() / 1000) - gauge) * Math.min(1, dt * 7); if (pop > 0) pop = Math.max(0, pop - dt * 6); if (party > 0) party -= dt; if (res) endT += dt;
      if (!over && clock > LEN) { over = true; var full = !G.cnt.miss, p = G.score(); res = { k: full ? 4 : tier(p), full: full, p: p }; G.combo = 0; if (full) for (var y = 0; y < 6; y++) fx.burst(s.W * (0.2 + y * 0.12), s.H * 0.3, 8, "gold"); L.end(api, fx, s, p, full ? "화려하고 아름다운 베가 완성되었어요!" : WORD[res.k], "none", 4200); }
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
    /* 점수 게이지: PC 는 줄 왼쪽에 세로로, 폰은 줄 위에 가로로. 칸(베 단계)마다 금을 긋고, 넘으면 색이 바뀜 */
    function meter(c) {
      var ph = A.ph, w = ph ? A.w : Math.max(18, s.W * 0.022), h = ph ? Math.max(13, s.H * 0.02) : A.bot - A.y, x = ph ? A.x : A.x - w - 22, y = ph ? A.y - h - 9 : A.y, k = tier(gauge * 1000), C = ["#8FC3EA", "#5FC7C0", "#7CCB5A", "#F2B632", "#FF7A4D"][k], g = Math.max(0, Math.min(1, gauge));
      c.fillStyle = "#3B2414"; c.fillRect(x - 4, y - 4, w + 8, h + 8); c.fillStyle = "#6B4526"; c.fillRect(x, y, w, h); c.fillStyle = C; if (ph) c.fillRect(x, y, w * g, h); else c.fillRect(x, y + h * (1 - g), w, h * g);
      c.fillStyle = "rgba(255,255,255,.35)"; if (ph) c.fillRect(x, y, w * g, h * 0.35); else c.fillRect(x, y + h * (1 - g), w * 0.35, h * g);
      c.fillStyle = "#FFF4D6"; if (g > 0.01) { if (ph) c.fillRect(x + w * g - 3, y - 2, 4, h + 4); else c.fillRect(x - 2, y + h * (1 - g) - 2, w + 4, 4); }
      TIER.forEach(function (t, i) { if (!i) return; var v = t / 1000; c.fillStyle = g >= v ? "#FFE066" : "#3B2414"; if (ph) c.fillRect(x + w * v - 1, y - 3, 3, h + 6); else c.fillRect(x - 3, y + h * (1 - v) - 1, w + 6, 3); });
    }
    /* 끝: 짠 베를 크게 보여 줌. 하나도 안 놓쳤으면 FULL COMBO! */
    function result(c) {
      var W = s.W, H = s.H, a = Math.min(1, endT / 0.4), b = Math.min(1, Math.max(0, (endT - 0.3) / 0.35)), im = I(CLOTH[res.k]), h = H * (A.ph ? 0.34 : 0.5), w = im && im.ok ? h * im.width / im.height : h; if (w > W * 0.8) { h *= W * 0.8 / w; w = W * 0.8; }
      c.fillStyle = "rgba(40,22,10," + 0.72 * a + ")"; c.fillRect(0, 0, W, H); if (!b) return;
      var z = b < 1 ? 0.6 + b * 0.5 : 1.1 - Math.min(0.1, (endT - 0.65) * 0.5); L.put(c, im, W / 2, H * 0.53 + h * z / 2, w * z, h * z);
      if (res.full) K.text(c, "FULL COMBO!", W / 2, H * 0.14, Math.round(Math.min(W * 0.11, H * 0.12) * (1 + 0.05 * Math.sin(endT * 7))), { color: "#FFE066", weight: "800", stroke: "#8A2E10" });
      K.text(c, res.full ? "화려하고 아름다운 베가 완성되었어요!" : WORD[res.k], W / 2, H * 0.87, Math.round(Math.min(W / (res.full ? 21 : 18), H * 0.055)), { color: "#FFF4D6", weight: "800", stroke: "#4A2410" });
      for (var i = 0; i < 5; i++) { c.fillStyle = "#3B2414"; c.fillRect(W / 2 + (i - 2) * 34 - 13, H * 0.93 - 7, 26, 14); c.fillStyle = i <= res.k ? "#FFC14D" : "#6B4526"; c.fillRect(W / 2 + (i - 2) * 34 - 10, H * 0.93 - 4, 20, 8); }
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
      var q = G.sum / G.max, id = q > 0.5 ? "ramie_3" : q > 0.22 ? "ramie_2" : "ramie_1", cw = A.ph ? H * 0.13 : H * 0.24, cx = A.ph ? W * 0.16 : W * 0.15, cy = A.ph ? H * 0.165 : H * 0.42;
      var beat = 1 - (clock / G.C.beat) % 1; L.put(c, I(id), cx, cy, cw); if (shuttle > 0 && !over) L.put(c, I("loom_shuttle"), cx + (shuttle / 0.25 - 0.5) * cw * 1.1 * (G.combo % 2 ? 1 : -1), cy - cw * 0.35, cw * 0.5);
      meter(c);
      L.put(c, I("janggu"), A.ph ? W * 0.85 : W * 0.15, A.ph ? H * 0.152 : H * 0.66, (A.ph ? W * 0.14 : H * 0.17) * (1 + 0.12 * beat * beat));
      if (G.combo > 1 && !over) { var cs = Math.round(Math.min(W, H) * (A.ph ? 0.13 : 0.15) * (1 + pop * 0.22)), hot = G.combo >= 50 ? "#FF9C5C" : G.combo >= 30 ? "#FFC14D" : G.combo >= 10 ? "#FFE066" : "#FFF4D6", ccy = A.ph ? H * 0.085 : H * 0.17; K.text(c, String(G.combo), W / 2, ccy, cs, { color: hot, weight: "800", stroke: "#4A2410" }); K.text(c, "COMBO", W / 2, ccy + Math.min(W, H) * (A.ph ? 0.085 : 0.1), Math.round(Math.min(W, H) * 0.04), { color: "#FFF4D6", weight: "800", stroke: "#4A2410" }); }
      if (res) result(c);
      fx.draw(c); if (clock < 2.2) L.text(c, "고리에 닿을 때 눌러요!", A.x + A.w / 2, H * 0.42, Math.max(15, A.w / 14)); c.restore();
    }
    if (K.ff()) for (; clock < K.ff(); clock += 1 / 60) { G.set(clock); G.C.notes.forEach(function (n) { if (!n.st && clock >= n.t) G.down(n.l); }); G.ev.length = 0; }
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); }); api.timer(LEN, null, null);
    api.say("실뭉치가 고리에 닿을 때 D·F·J·K 또는 그 줄을 눌러요!", "point");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_loom = run;
})();
