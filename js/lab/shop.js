/* 실험 6(12차에 새로 만듦). 서산 6쪽마늘 키우기 — 밭 이랑 6~9칸을 돌아다니며 심기 → 물 주기 → 잡초 뽑기·벌레 쫓기 → 제때 거두기.
   칸마다 자라는 빠르기가 달라서, 무엇을 먼저 할지 고르는 재미. 너무 늦게 거두면 점수가 줄어듦(잃는 일은 없음).
   규칙(Sim)은 화면과 나눔. 자리는 "칸" 단위. 사실 글은 helpy/서산마늘.md 의 공식 출처 확인된 것만 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var DUR = 80, N = [6, 8, 9], COLS = [3, 4, 3], COLSP = [2, 2, 3];
  var GROW = [[11, 17], [9, 16], [8, 15]], WET = [[9, 13], [7, 11], [6, 9]], TROUBLE = [0.6, 1.1, 1.5], WIN = [7, 5, 4], SPEED = [4.2, 4.6, 5], WORK = 0.32, FADE = 9, LOW = 0.4, UNIT = [60, 60, 60];
  function Sim(lv, seed, cols) {
    var rnd = L.rng(seed), n = N[lv], G = { lv: lv, T: 0, cols: cols, rows: Math.ceil(n / cols), p: [], q: [], act: 0, n: 0, good: 0, pts: 0, ev: [], x: cols / 2, y: Math.ceil(n / cols) / 2, face: "down", go1: false }, i;
    function r2(a) { return a[0] + rnd() * (a[1] - a[0]); }
    for (i = 0; i < n; i++) G.p.push({ s: 0, g: 0, hp: 1, w: 0, tr: null, at: [], age: 0, t: 9 });
    G.win = WIN[lv];
    G.need = function (p) { return p.s === 0 ? "seed" : p.s === 2 ? "pick" : p.tr || (p.w <= 0 ? "water" : null); };
    G.fresh = function (p) { return p.age <= WIN[lv] ? 1 : Math.max(LOW, 1 - (p.age - WIN[lv]) / FADE * (1 - LOW)); };
    G.at = function (i) { return { x: i % cols + 0.2, y: Math.floor(i / cols) + 0.62 }; };
    G.go = function (i) { if (i < 0 || i >= n || G.q[G.q.length - 1] === i || G.q.length > 2) return false; G.q.push(i); return true; };   // 세 곳까지 차례로 예약
    function work(i) {
      var p = G.p[i], k = G.need(p), q; p.t = 0; if (!k) { G.ev.push({ k: "wait", i: i }); return; }
      if (k === "seed") { p.s = 1; p.g = 0; p.hp = 1; p.w = 0; p.tr = null; p.age = 0; p.sec = r2(GROW[lv]); p.at = []; q = Math.floor(TROUBLE[lv] + rnd()); while (q-- > 0) p.at.push({ g: 0.22 + rnd() * 0.6, k: rnd() < 0.5 ? "weed" : "bug" }); p.at.sort(function (a, b) { return a.g - b.g; }); }
      if (k === "water") p.w = r2(WET[lv]);
      if (k === "weed" || k === "bug") p.tr = null;
      if (k === "pick") { var f = G.fresh(p) * p.hp, add = Math.round(UNIT[lv] * f); G.n++; G.pts += add; if (p.age <= WIN[lv]) G.good++; p.s = 0; G.ev.push({ k: "pick", i: i, f: f, add: add, late: p.age > WIN[lv] }); return; }
      G.ev.push({ k: k, i: i });
    }
    G.step = function (dt) {
      G.T += dt;
      G.p.forEach(function (p, i) {
        p.t += dt; if (p.s === 2) { var a = p.age; p.age += dt; if (a <= WIN[lv] && p.age > WIN[lv]) G.ev.push({ k: "late", i: i }); return; } if (p.s !== 1) return;
        if (p.tr) p.hp = Math.max(0.6, p.hp - dt * 0.02);   // 그냥 두면 조금 작아짐
        var v = p.w <= 0 ? 0 : p.tr ? 0.3 : 1; p.w -= dt; p.g += dt / p.sec * v;
        if (p.at.length && p.g >= p.at[0].g && !p.tr) { p.tr = p.at.shift().k; G.ev.push({ k: "trouble", i: i, w: p.tr }); }
        if (p.g >= 1) { p.s = 2; p.g = 1; p.age = 0; p.tr = null; G.ev.push({ k: "ripe", i: i }); }
      });
      G.go1 = false; if (G.act > 0) { G.act -= dt; if (G.act <= 0) { G.act = 0; work(G.q.shift()); } return; }
      if (!G.q.length) return; var t = G.at(G.q[0]), dx = t.x - G.x, dy = t.y - G.y, d = Math.hypot(dx, dy), m = SPEED[lv] * dt;
      if (d <= m) { G.x = t.x; G.y = t.y; G.act = WORK; G.face = "down"; } else { G.x += dx / d * m; G.y += dy / d * m; G.go1 = true; G.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; }
    };
    /* 다음에 할 일 고르기(자동 검사·확인용): 거두기(늦을수록 급함) > 벌레·잡초 > 물 > 심기, 가까운 곳 먼저 */
    G.bot = function () { if (G.q.length || G.act > 0) return; var b = -1, bs = -1e9; G.p.forEach(function (p, i) { var k = G.need(p); if (!k || (k === "seed" && DUR - G.T < GROW[lv][0])) return; var t = G.at(i), s = { pick: 6 + p.age * 0.8, bug: 5, weed: 5, water: 4.5, seed: 3.5 }[k] - Math.hypot(t.x - G.x, t.y - G.y) * 0.9; if (s > bs) { bs = s; b = i; } }); if (b >= 0) G.go(b); };
    G.score = function () { return Math.min(1000, G.pts); };
    return G;
  }
  L.checks.shop = function () {
    return [0, 1, 2].map(function (lv) {
      var m = 30, o = { lv: lv, n: m, ok: 0 }; [["fast", 0.15, 0], ["slow", 0.7, 0], ["lazy", 1.5, 0.15]].forEach(function (B) { var s = 0, h = 0, g = 0, mn = 9999, w, i; for (i = 1; i <= m; i++) { var G = Sim(lv, i, COLS[lv]), r = L.rng(i); w = 0; while (G.T < DUR) { if (!G.q.length && G.act <= 0) { w += 1 / 60; if (w > B[1]) { w = 0; if (r() < B[2]) G.go(Math.floor(r() * N[lv])); else G.bot(); } } G.step(1 / 60); G.ev.length = 0; } s += G.score(); h += G.n; g += G.good; mn = Math.min(mn, G.n); } o[B[0]] = Math.round(s / m) + "점 " + (h / m).toFixed(1) + "통(제때 " + (g / m).toFixed(1) + ")"; if (B[0] === "slow" && mn >= 5) o.ok = m; }); return o;
    });
  };
  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, flex: 1.0, flexPhone: 1.3 }), fx = K.fx6(), ph = s.W < s.H, G = Sim(lv, L.seed(), (ph ? COLSP : COLS)[lv]), T = 0, over = false, BOT = L.bot(), R = {}, cur = -1, base = null, endT = -1, hop = {}, fly = [], bw = 0;
    var I = L.imgs("v12_gar_soil v12_gar_sprout v12_gar_leaf v12_gar_ripe v12_gar_weed v12_gar_bug v12_gar_basket v12_gar_braid v12_cr_grass tex_floor gi_garlic gi_peeled gi_bubble irr_drop irr_splash gi_hourglass shop_bg v9_oeam_thatch_s v9_oeam_strawstack v9_oeam_flowers v9_oeam_persimmon " + ["down", "up", "left", "right"].map(function (d) { return [1, 2, 3, 4].map(function (k) { return "v9_hero_top_" + d + "_" + k; }).join(" "); }).join(" "));
    s.hudDefs([{ id: "n", icon: "v10_gi_garlic", text: "0통" }, { id: "c", icon: "v9_star", text: "0점" }]);
    function layout() {
      var W = s.W, H = s.H, top = H * (ph ? 0.15 : 0.2), m = W * (ph ? 0.05 : 0.07), fw = W - m * 2, fh = H * (ph ? 0.81 : 0.75); R = { x: m, y: top, w: fw, h: fh, cw: fw / G.cols, ch: fh / G.rows };
    }
    function box(i) { return { x: R.x + (i % G.cols) * R.cw, y: R.y + Math.floor(i / G.cols) * R.ch, w: R.cw, h: R.ch }; }
    function tap(i) { if (over || i < 0 || i >= G.p.length) return; if (G.go(i)) { cur = i; hop[i] = 0.18; } }
    s.canvas.style.touchAction = "none"; s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); var p = s.toLocal(e), c = Math.floor((p.x - R.x) / R.cw), r = Math.floor((p.y - R.y + R.ch * 0.06) / R.ch); if (c >= 0 && c < G.cols && r >= 0 && r < G.rows) tap(r * G.cols + c); });
    function mv(dx, dy) { if (over) return; if (cur < 0) { cur = 0; return; } var c = cur % G.cols + dx, r = Math.floor(cur / G.cols) + dy, i = r * G.cols + c; if (c >= 0 && c < G.cols && r >= 0 && i < G.p.length) cur = i; }
    api.cleanup(K.keys({ ArrowLeft: function () { mv(-1, 0); }, ArrowRight: function () { mv(1, 0); }, ArrowUp: function () { mv(0, -1); }, ArrowDown: function () { mv(0, 1); }, " ": function () { tap(cur < 0 ? cur = 0 : cur); }, Enter: function () { tap(cur < 0 ? cur = 0 : cur); } }));
    s.onResize = function () { base = null; }; layout(); if (Store.testMode) L.G = G;
    function mid(i) { var b = box(i); return { x: b.x + b.w / 2, y: b.y + b.h * 0.42 }; }
    function update(dt) {
      T += dt; fx.update(dt); if (endT >= 0) { endT += dt; if (Math.floor(endT * 5) !== Math.floor((endT - dt) * 5)) fx.burst(s.W * (0.25 + Math.random() * 0.5), s.H * (0.3 + Math.random() * 0.3), 3, "gold"); }
      for (var k in hop) if (hop[k] > 0) hop[k] -= dt; fly.forEach(function (f) { f.t += dt; }); fly = fly.filter(function (f) { return f.t < 0.6; });
      if (over) return; if (BOT && (bw -= dt) <= 0) { G.bot(); bw = 0.25; } G.step(dt);
      G.ev.forEach(function (e) {
        var m = mid(e.i);
        if (e.k === "pick") { fx.judge(m.x, m.y - s.H * 0.05, e.f > 0.95 ? "perfect" : e.f > 0.75 ? "great" : "good", "+" + e.add + (e.late ? " 조금 늦었어요" : "")); fx.burst(m.x, m.y, 6, "gold"); fly.push({ x: m.x, y: m.y, t: 0, k: "gi_garlic" }); K.sfx("coin"); }
        if (e.k === "seed") { fx.pop(m.x, m.y, "심었어요!", "#FFE9B8"); if (G.T < 12) K.sfx("coin"); }
        if (e.k === "water") fly.push({ x: m.x, y: m.y, t: 0, k: "irr_splash" });
        if (e.k === "weed") { fx.pop(m.x, m.y, "쏙 뽑았어요!", "#CDEB8B"); fly.push({ x: m.x, y: m.y, t: 0, k: "v12_gar_weed" }); } if (e.k === "bug") { fx.pop(m.x, m.y, "저리 가렴!", "#CDEB8B"); fly.push({ x: m.x, y: m.y, t: 0, k: "v12_gar_bug", go: 1 }); }
        if (e.k === "wait") fx.pop(m.x, m.y, "쑥쑥 자라는 중", "#FFF4D6"); if (e.k === "late") fx.pop(m.x, m.y - 10, "얼른 거둬요!", "#FFB4A8");
      }); G.ev.length = 0; s.hudSet("n", G.n + "통"); s.hudSet("c", G.score() + "점");
    }
    /* 안 바뀌는 것: 풀밭·집·밭 바탕·마른 이랑을 한 장에 */
    function ground() {
      var g = I("v12_cr_grass"), f = I("tex_floor"), d = I("v12_gar_soil"), im = [g, f, d, I("v9_oeam_thatch_s"), I("v9_oeam_strawstack"), I("v9_oeam_flowers"), I("v9_oeam_persimmon")]; if (im.some(function (q) { return q && !q.ok; })) return null;
      var c = document.createElement("canvas"), x = c.getContext("2d", { alpha: false }), W = s.W, H = s.H, n = Math.round(Math.min(W, H) * 0.36), i, j; c.width = s.canvas.width; c.height = s.canvas.height; x.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); x.imageSmoothingQuality = "high";
      for (i = 0; i * n < W; i++) for (j = 0; j * n < H; j++) x.drawImage(g, i * n, j * n, n + 1, n + 1);
      var y0 = R.y + R.h * 0.01, q = ph ? [["thatch_s", 0.17, 0.26], ["persimmon", 0.5, 0.2], ["strawstack", 0.8, 0.2]] : [["thatch_s", 0.12, 0.15], ["flowers", 0.27, 0.1], ["strawstack", 0.7, 0.11], ["persimmon", 0.87, 0.13]]; q.forEach(function (o) { L.put(x, I("v9_oeam_" + o[0]), W * o[1], y0, W * o[2]); });
      x.fillStyle = "#4A2A14"; x.fillRect(R.x - 10, R.y - 10, R.w + 20, R.h + 20); x.save(); x.beginPath(); x.rect(R.x - 5, R.y - 5, R.w + 10, R.h + 10); x.clip(); n = Math.round(R.cw * 0.8); for (i = 0; i * n < R.w + 10; i++) for (j = 0; j * n < R.h + 10; j++) x.drawImage(f, 4, 4, f.width - 8, f.height - 8, R.x - 5 + i * n, R.y - 5 + j * n, n + 1, n + 1); x.fillStyle = "rgba(255,226,170,.35)"; x.fillRect(R.x - 5, R.y - 5, R.w + 10, R.h + 10); x.restore();
      G.p.forEach(function (p, i) { var b = box(i); x.drawImage(d, b.x + b.w * 0.05, b.y + b.h * 0.12, b.w * 0.9, b.h * 0.8); });
      return c;
    }
    /* 물 먹은 흙 = 같은 흙 그림을 어둡게 한 번만 만들어 둠 */
    var dampIm = null; function damp() { var d = I("v12_gar_soil"); if (!dampIm && d && d.ok) { var q = document.createElement("canvas"), x = q.getContext("2d"); q.width = d.width; q.height = d.height; x.drawImage(d, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(58,30,14,.45)"; x.fillRect(0, 0, q.width, q.height); q.ok = true; dampIm = q; } return dampIm; }
    var SPOT = [[-0.25, -0.2], [0.25, -0.2], [0, 0.03]];   // 한 이랑에 세 포기(뒤 → 앞)
    function plant(c, i) {
      var p = G.p[i], b = box(i), cx = b.x + b.w / 2, by = b.y + b.h * 0.8, u = Math.min(b.w, b.h * 1.05), z = 1 + (p.t < 0.25 ? Math.sin(p.t / 0.25 * Math.PI) * 0.14 : 0), k = G.need(p), sway = Math.sin(T * 2 + i) * u * 0.006;
      if (p.s === 1 && p.w > 0) { var wet = damp(b); if (wet) L.put(c, wet, b.x + b.w / 2, b.y + b.h * 0.92, b.w * 0.9, b.h * 0.8, { snap: 1 }); }   // 물 먹은 흙
      if (i === cur) { c.strokeStyle = "#FFE066"; c.lineWidth = 4; c.strokeRect(b.x + b.w * 0.05, b.y + b.h * 0.12, b.w * 0.9, b.h * 0.8); }
      if (p.s === 1) SPOT.forEach(function (q) { L.put(c, I(p.g < 0.45 ? "v12_gar_sprout" : "v12_gar_leaf"), cx + q[0] * u + sway, by + q[1] * u, Math.round(u * (0.17 + p.g * 0.24) * 50) / 50 * z, null, { snap: 1 }); });
      if (p.s === 2) {
        var own = K.has("v12_gar_ripe"), up = Math.abs(Math.sin(T * 4 + i)) * u * 0.02; SPOT.forEach(function (q) { var x = cx + q[0] * u, y = by + q[1] * u; if (own) L.put(c, I("v12_gar_ripe"), x, y - up, u * 0.42 * z, null, { snap: 1 }); else { L.put(c, I("v12_gar_leaf"), x, y - u * 0.1, u * 0.34 * z, null, { snap: 1 }); L.put(c, I("gi_garlic"), x, y + u * 0.02 - up, u * 0.29 * z, null, { snap: 1 }); } });
      }
      if (p.tr === "weed") [[-0.27, 0.06, 0.2], [0.27, 0.02, 0.22], [0.05, 0.1, 0.18]].forEach(function (q, j) { L.put(c, I("v12_gar_weed"), cx + q[0] * u, by + q[1] * u, q[2] * u, null, { flip: j % 2 === 1, snap: 1 }); });
      if (p.tr === "bug") L.put(c, I("v12_gar_bug"), cx + Math.sin(T * 1.6 + i) * u * 0.2, by - u * 0.02 - Math.abs(Math.sin(T * 6)) * 3, u * 0.24, null, { flip: Math.cos(T * 1.6 + i) < 0, snap: 1 });
      /* 자란 만큼 막대 → 다 자라면 싱싱함 막대 */
      if (p.s) { var f = p.s === 2 ? p.age < G.win ? 1 - p.age / G.win : 0 : p.g, w = b.w * 0.66, hh = Math.max(7, b.h * 0.045), x0 = cx - w / 2, y0 = b.y + b.h * 0.835; c.fillStyle = "#3B2414"; c.fillRect(x0 - 2, y0 - 2, w + 4, hh + 4); c.fillStyle = "#7A5534"; c.fillRect(x0, y0, w, hh); c.fillStyle = p.s === 2 ? (f > 0.35 ? "#FFC14D" : "#E2573B") : p.w > 0 ? "#7CCB5A" : "#8FA8B8"; c.fillRect(x0, y0, w * (p.s === 2 && !f ? 1 : f), hh); }
      if (k) {   // 할 일 말풍선
        var bob = Math.sin(T * 4 + i) * 2, bw2 = u * 0.34 * (k === "pick" ? 1 + Math.sin(T * 7) * 0.06 : 1), bx = b.x + b.w * 0.8, yb = b.y + b.h * 0.36 + bob, ic = { seed: "gi_peeled", water: "irr_drop", weed: "v12_gar_weed", bug: "v12_gar_bug", pick: G.fresh(p) < 1 ? "gi_hourglass" : "v12_gar_basket" }[k]; if (k === "seed" && DUR - G.T < 8) return;
        L.put(c, I("gi_bubble"), bx, yb, bw2 * 1.25, bw2); var im = I(ic), iw = im && im.ok ? Math.min(bw2 * 0.72, bw2 * 0.56 * im.width / im.height) : 0; L.put(c, im, bx, yb - bw2 * 0.26, iw, null, { snap: k === "pick" ? 0 : 1 });
      }
    }
    function rabbit(c) { var f = G.go1 ? Math.floor(T * 9) % 4 + 1 : 1, x = R.x + G.x * R.cw, y = R.y + (G.y + 0.24) * R.ch, w = Math.min(R.cw, R.ch) * 0.48; c.fillStyle = "rgba(40,22,10,.3)"; c.beginPath(); c.ellipse(x, y, w * 0.34, w * 0.1, 0, 0, 7); c.fill(); L.put(c, I("v9_hero_top_" + G.face + "_" + f), x, y - (G.act > 0 ? Math.abs(Math.sin(G.act / WORK * Math.PI)) * w * 0.14 : 0), w, null, { snap: 1 }); }
    /* 끝: 마늘 가게 앞에 소복한 바구니와 엮은 다발. 거둔 만큼 많아짐 */
    function ending(c) {
      var W = s.W, H = s.H, im = I("shop_bg"), k = Math.max(W / (im && im.width || 1), H / (im && im.height || 1)), a = Math.min(1, endT / 0.35), z = endT < 0.6 ? 0.7 + endT / 0.6 * 0.36 : 1.06 - Math.min(0.06, (endT - 0.6) * 0.3), n = G.n; c.save(); c.globalAlpha = a;
      if (im && im.ok) c.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); c.fillStyle = "rgba(50,26,10,.38)"; c.fillRect(0, 0, W, H);
      var u = Math.min(W * (ph ? 0.62 : 0.34), H * 0.55) * z, cx = W / 2, by = H * 0.8, b = I("v12_gar_basket"), g = I("gi_garlic"), br = I("v12_gar_braid"), nb = Math.min(4, Math.floor(n / 4)), i, j;
      for (i = 0; i < nb; i++) { var sd = i % 2 ? 1 : -1, far = i > 1 ? 1 : 0; L.put(c, br, cx + sd * u * (ph ? 0.56 - far * 0.04 : 0.78 + far * 0.4), ph ? by - far * u * 0.66 : by + u * 0.02, u * (ph ? 0.36 : 0.5)); }
      if (b && b.ok) {
        var bh = u * b.height / b.width, alt = !K.has("v12_gar_basket"); L.put(c, b, cx, by, u); if (alt && n > 3) { var rows = n > 13 ? [2, 3, 4, 4] : n > 8 ? [2, 3, 4] : [2, 3], gw = u * 0.25, y = by - bh * 0.52; for (i = 0; i < rows.length; i++) for (j = 0; j < rows[i]; j++) { var row = rows.length - 1 - i; L.put(c, g, cx + (j - (rows[i] - 1) / 2) * gw * 0.68, y - row * gw * 0.5 + gw * 0.5, gw); } c.drawImage(b, 0, b.height * 0.5, b.width, b.height * 0.5, cx - u / 2, by - bh * 0.5, u, bh * 0.5); }
        if (n) for (i = 0; i < Math.min(5, Math.ceil(n / 4)); i++) L.put(c, g, cx + (i - 2) * u * 0.27 + u * 0.06, by + u * (0.07 + (i % 2) * 0.05), u * 0.24);
      }
      K.text(c, "마늘 " + n + "통을 거뒀어요!", cx, H * 0.11, Math.round(Math.min(W * 0.075, H * 0.09)), { color: "#FFE066", weight: "800", family: "Pretendard, sans-serif", stroke: "#5A2A10" });
      K.text(c, "제때 거둔 것 " + G.good + "통", cx, H * (ph ? 0.165 : 0.2), Math.round(Math.min(W * 0.045, H * 0.05)), { color: "#FFF4D6", weight: "800", family: "Pretendard, sans-serif", stroke: "#5A2A10" }); K.text(c, "서산 6쪽마늘은 한 통에 6~8쪽이 들어 있어요", cx, H * 0.93, Math.round(Math.min(W * 0.04, H * 0.048)), { color: "#FFF4D6", weight: "800", family: "Pretendard, sans-serif", stroke: "#5A2A10" }); c.restore();
    }
    function draw() {
      var c = s.ctx; ph = s.W < s.H; layout(); c.save(); fx.applyShake(c);
      if (endT < 0.4) {
        if (!base) base = ground(); c.imageSmoothingEnabled = false; if (base) c.drawImage(base, 0, 0, base.width / s.dpr, base.height / s.dpr); else { c.fillStyle = "#6E9A3C"; c.fillRect(0, 0, s.W, s.H); } c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low";
        var ry = Math.floor(G.y); for (var r = 0; r < G.rows; r++) { for (var q = 0; q < G.cols; q++) if (r * G.cols + q < G.p.length) plant(c, r * G.cols + q); if (r === ry || (r === G.rows - 1 && ry > r)) rabbit(c); }
        G.q.forEach(function (i, j) { if (j || G.act <= 0) { var b = box(i); L.text(c, String(j + 1), b.x + b.w * 0.12, b.y + b.h * 0.24, Math.max(14, b.h * 0.13), "#FFE066"); } });
        fly.forEach(function (f) { var k = f.t / 0.6, w = Math.min(R.cw, R.ch) * 0.36; if (f.k === "irr_splash") L.put(c, I(f.k), f.x, f.y + w * 0.7, w * (0.7 + k * 0.6), null, { alpha: 1 - k }); else if (f.k === "gi_garlic") L.put(c, I(f.k), f.x + (s.W * 0.45 - f.x) * k * k, f.y + (0 - f.y) * k * k + w * 0.4, w * (1 - k * 0.4)); else L.put(c, I(f.k), f.x + (f.go ? k * s.W * 0.14 : 0), f.y - k * s.H * 0.1 + w * 0.3, w * 0.8, null, { alpha: 1 - k * k, rot: f.go ? 0 : k * 1.2 }); });
        if (T < 4.5) L.text(c, ph ? "말풍선이 뜬 밭을 눌러요!" : "말풍선이 뜬 밭을 누르면 토끼가 달려가요!", s.W / 2, R.y + R.h * 0.5, Math.max(16, s.W / 30));
      }
      if (endT >= 0) ending(c); fx.draw(c); c.restore();
    }
    if (K.ff()) K.fastForward(function (dt) { if ((bw -= dt) <= 0) { G.bot(); bw = 0.3; } G.step(dt); G.ev.length = 0; T = 9; }, K.ff());
    var loop = K.loop(function (dt) { update(dt); draw(); }); api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (l) { if (l === 15) api.say("곧 끝나요! 다 자란 마늘부터 거둬요!", "point"); }, stop);
    function stop() { if (over) return; over = true; endT = 0; L.end(api, fx, s, G.score(), "마늘 " + G.n + "통을 거뒀어요!", "none", 4800); } if (Store.testMode) L.stop = stop;
    api.say("심고, 물 주고, 잡초와 벌레를 돌보다가, 다 자라면 바로 거둬요!", "basket");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_shop = run;
})();
