/* 실험 1. 인삼밭 카트 레이싱 — 길을 조각(segment)으로 나눠 원근으로 세우는 방식(굽이·언덕). 낮은 해상도로 그려 키움 */
(function () {
  "use strict";
  var K = window.MissionKit, L = window.LabKit;
  var D = L.D.kart, SEG = 200, PACE = D.pace, INV = 3, PZ = 4.2, CAMH = 900, DEPTH = 0.84, ROAD = 1150, VIEW = 130, BEND = 1.35;   // BEND = 굽이를 눈에 더 크게 보이게(모는 힘은 그대로)
  // 난이도 값(속력·시간·장애물 사이·경쟁 카트)은 labkit.js 의 L.D.kart 표. INV = 황금 인삼 무적 시간(초)
  /* 길: [조각 수, 굽이, 언덕 높이] */
  var PARTS = [   // 처음 10초(약 560조각)는 곧고 완만 → 셋째 구간으로 갈수록 굽이·언덕이 심해짐
    [100, 0, 0], [110, 1.4, 0], [80, 0, 22], [110, -1.6, 0], [90, 0, -24], [80, 0, 0],
    [110, 2.6, 16], [100, -2.8, 0], [80, 0, -30], [110, 3.2, 10], [90, 0, 34], [110, -3.4, -18], [90, 0, -26], [100, 3, 0], [90, 0, 0],
    [90, 4, 0], [90, -4.2, 26], [80, 0, -38], [120, 4.4, 14], [80, -3.8, 0], [80, 0, 40], [110, -4.6, -24], [90, 4.2, 0], [80, 0, -30], [110, 4.8, 28], [110, -4.8, 0], [90, 0, -22], [90, 3, 12],
    [100, 5.2, 0], [100, -5.4, 24], [80, 0, 34], [110, 5.6, -40], [90, -5.2, 0], [100, 5.4, 30], [80, 0, -42], [120, -5.8, 0], [100, 5.4, 20], [100, -5.6, -28], [80, 0, 36], [110, 5.8, -24], [100, -4.8, 0], [80, 2, -20], [130, 0, 0], [100, 0, 0]];
  var SIDE = ["road_ginseng_bed", "road_pine", "road_ginseng_bed", "road_hay", "road_stones", "road_ginseng_bed", "road_rock", "road_pine", "road_pond"];
  var WD = { road_ginseng_bed: 0.95, road_pine: 1.0, road_hay: 0.6, road_stones: 0.5, road_rock: 0.55, road_pond: 0.7 };
  function ease(a, b, p) { return a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5); }
  function track(seed, lv) {
    var rnd = L.rng(seed), S = [], y = 0, n, i, last = -1;
    PARTS.forEach(function (p) {
      var y0 = y, y1 = y + p[2] * 100;
      for (var i = 0; i < p[0]; i++) {
        var k = i / p[0], c = p[1] * (k < 0.25 ? ease(0, 1, k / 0.25) : k > 0.75 ? ease(1, 0, (k - 0.75) / 0.25) : 1);
        S.push({ curve: c * 0.82, y: ease(y0, y1, k), sp: [] });
      }
      y = y1;
    });
    n = S.length;
    function side(i, d) {
      if (rnd() > 0.82) return;
      var id = SIDE[Math.floor(rnd() * SIDE.length)], w = WD[id];
      S[i].sp.push({ id: id, x: d * (1.22 + w / 2 + rnd() * 0.9), w: w, solid: true });
    }
    for (i = 20; i < n - 10; i += 4) { side(i, -1); side(i + 2, 1); }
    for (i = 12; i < n - 10; i += 6) [-1, 1].forEach(function (d) { S[i + (d > 0 ? 3 : 0)].sp.push({ id: rnd() < 0.7 ? "road_ginseng_bed" : "road_pine", x: d * (3.3 + rnd() * 0.5), w: 1.1 }); });   // 먼 줄: 인삼밭
    for (i = 30; i < n - 40; i += 5) if (Math.abs(S[i].curve) > 1.2) S[i].sp.push({ id: "road_flags", x: -Math.sign(S[i].curve) * 1.16, w: 0.24 });   // 굽이 바깥쪽에 깃발을 촘촘히 — 어느 쪽으로 굽는지 멀리서 보임
    var gates = [Math.round(n / 3), Math.round(n * 2 / 3), n - 30];
    function nearGate(i) { return gates.some(function (g) { return Math.abs(g - i) < 12; }); }
    for (i = Math.ceil(PACE[lv] * 10 + PZ); i < n - 80; i += D.gap[lv][0] + Math.floor(rnd() * D.gap[lv][1])) {
      var lane;
      do { lane = [-0.62, 0, 0.62][Math.floor(rnd() * 3)]; } while (lane === last);
      last = lane;
      if (!nearGate(i)) S[i].sp.push({ id: "v12_kart_" + ["barrier", "cone", "broken_cart"][Math.floor(rnd() * 3)], x: lane, w: 0.55, solid: true, road: true });
    }
    for (i = 85; i < n - 100; i += 285) {
      var j = i;
      while (nearGate(j) || S.slice(j - 23, j + 24).some(function (seg) { return seg.sp.some(function (o) { return o.road; }); })) j++;
      S[j].sp.push({ id: "v12_kart_ginseng_gold", x: i === 85 ? 0 : [-0.5, 0, 0.5][Math.floor(rnd() * 3)], w: 0.48, item: true });
    }
    gates.forEach(function (g, k) { S[g].sp.push({ id: k === 2 ? "road_finish" : "road_arch", x: 0, w: 2.75, gate: k + 1 }); });
    for (i = 4; i < 20; i += 5) S[i].sp.push({ id: "road_flags", x: -1.5, w: 0.6 }, { id: "road_flags", x: 1.5, w: 0.6 });
    S.gates = gates;
    return S;
  }
  function Sim(lv, seed) {
    var MAX = PACE[lv], S = track(seed, lv), LIMIT = D.limit[lv], rnd = L.rng(seed + 9);
    var G = { S: S, lv: lv, limit: LIMIT, z: 0, x: 0, v: 0, t: 0, left: LIMIT[0], gate: 0, boost: 0, gins: 0, hits: 0, flung: [], spin: 0, over: null, ev: [],
      rivals: [0.1, 0.28, 0.48, 0.7, 0.9].map(function (q, i) { var x = [-0.62, 0.62, 0, -0.62, 0.62][i]; return { k: i % 2 ? "squirrel" : "raccoon", q: q, z: 14 + i * 11, x: x, tx: x, v: 0 }; }) };   // q = 길의 어디쯤에서 따라잡게 되는지
    G.rank = function () { return 1 + G.rivals.filter(function (r) { return r.z > G.z; }).length; };
    G.step = function (dt, steer) {
      G.ev.length = 0;
      if (G.over) return;
      G.t += dt; G.left -= dt;
      var top = MAX * (G.boost > 0 ? 1.12 : 1), seg = S[Math.min(S.length - 1, Math.floor(G.z + PZ))], sp = G.v / MAX, rank0 = G.rank();
      G.boost = Math.max(0, G.boost - dt);
      G.flung = G.flung.filter(function (o) { o.age += dt; return o.age < 0.55; });
      if (G.spin > 0) G.spin -= dt;
      var off = Math.abs(G.x) > 1.02;
      if (off && !G.boost) top = MAX * (lv === 0 ? 0.82 : 0.72);
      G.v += G.v < top ? Math.min(top - G.v, (G.boost > 0 ? 60 : 24) * dt) : Math.max(top - G.v, (off ? -70 : -30) * dt);
      G.x += steer * 2.1 * dt * Math.min(1, sp * 1.4) - seg.curve * sp * sp * 0.105 * dt;
      G.x = L.clamp(G.x, -2.2, 2.2);
      var z0 = G.z; G.z += G.v * dt; G.off = off;
      var prog = G.z / S.gates[2];
      G.rivals.forEach(function (r, i) {
        /* 앞에 자주 보이게: 따라잡을 곳(q)까지는 내 앞 9~55조각 사이를 지키고, 그 뒤로는 제 빠르기로 달림. 지나친 카트는 조금 느리게 뒤따라와 부딪히면 다시 앞지름 */
        var gap = r.z - G.z, want = 9 + i * 2 + Math.min(44, Math.max(0, r.q - prog) * 150), tv;
        if (gap < 0 && prog >= r.q) tv = D.rival[lv] * 1.1;
        else if (prog < r.q) tv = L.clamp(G.v + (want - gap) * 0.9, 26, Math.max(60, G.v + 12));
        else tv = D.rival[lv];
        r.v += L.clamp(tv - r.v, -60 * dt, 60 * dt); r.z += r.v * dt;
        if (G.t >= 10 && rnd() < dt * 0.5) r.tx = [-0.62, 0, 0.62][Math.floor(rnd() * 3)];
        r.x += L.clamp(r.tx - r.x, -0.5 * dt, 0.5 * dt);
        if (!G.boost && r.z > G.z && r.z - G.z < 1.6 && Math.abs(r.x - G.x) < 0.36 && G.v > r.v) { G.v = r.v * 0.97; G.z = r.z - 1.6; G.ev.push("bump"); }
      });
      for (var i = Math.floor(z0 + PZ); i <= Math.floor(G.z + PZ); i++) (S[i] ? S[i].sp : []).forEach(function (o) {
        if (o.done) return;
        if (o.gate) {
          o.done = true; G.gate = o.gate;
          if (o.gate === 3) { G.over = "finish"; G.ev.push("finish"); } else { G.left += LIMIT[o.gate]; G.ev.push("gate"); }
          return;
        }
        var near = Math.abs(o.x - G.x) < (o.item ? 0.48 : o.road ? 0.31 : o.w / 2 + 0.13);
        if (o.item && near) { o.done = true; G.boost = INV; G.spin = 0; G.gins++; G.ev.push("boost"); }
        else if (o.solid && near && !o.hit) {
          o.hit = true;
          if (G.boost > 0) {
            o.done = true;
            G.flung.push({ id: o.id, age: 0, dir: o.x >= G.x ? 1 : -1 });
            return;
          }
          G.hits++; G.spin = 0.28; if (o.road) o.fly = 0.01;
          G.v *= 0.74; if (!o.road) G.x -= Math.sign(o.x) * 0.25;
          G.ev.push("hit");
        }
      });
      if (G.rank() < rank0) G.ev.push("pass");
      if (!G.over && G.left <= 0) { G.left = 0; G.over = "time"; G.ev.push("time"); }
    };
    /* 사람처럼 보고 모는 bot: 앞쪽 장애물을 피해 줄을 고르고, 굽이를 이겨 냄 */
    G.bot = function () {
      var want = 0, best = 1e9;
      [-0.7, -0.35, 0, 0.35, 0.7].forEach(function (ln) {
        var c = Math.abs(ln) * 0.5 + Math.abs(ln - G.x) * 0.6;
        for (var d = 2; d < 38; d++) (S[Math.floor(G.z + PZ) + d] || { sp: [] }).sp.forEach(function (o) {
          if (o.road && !o.hit && Math.abs(o.x - ln) < o.w / 2 + 0.2) c += 60 / (d + 4);
          if (o.item && !o.done && Math.abs(o.x - ln) < 0.22) c -= 2;
        });
        G.rivals.forEach(function (r) { var d = r.z - G.z; if (d > 0 && d < 14 && Math.abs(r.x - ln) < 0.42) c += 40 / (d + 3); });
        if (c < best) { best = c; want = ln; }
      });
      var e = want - G.x;
      return Math.abs(e) < 0.05 ? 0 : e > 0 ? 1 : -1;
    };
    G.score = function () {
      if (G.over !== "finish") return Math.round(Math.min(1, G.z / S.gates[2]) * 480);
      return Math.round(520 + [0, 240, 170, 110, 70, 35, 0][G.rank()] + Math.min(140, G.left * 10) + Math.min(100, G.gins * 25));
    };
    return G;
  }
  L.checks.kart = function () {
    return [0, 1, 2].map(function (lv) {
      var n = 40, ok = 0, t = 0, left = 99, hits = 0, first = 0, rk = {}, ah = 0, al = 0;
      for (var s = 0; s < n; s++) {
        var G = Sim(lv, 100 + s), st = 0, w = 0;
        while (!G.over) { if ((w -= 1 / 60) <= 0) { st = G.bot(); w = 0.12; } G.step(1 / 60, st); al++; if (G.rivals.some(function (r) { return r.z > G.z && r.z - G.z < 45; })) ah++; if (G.gate < 3) left = Math.min(left, G.left); }
        if (G.over === "finish") { ok++; t += G.t; rk[G.rank()] = (rk[G.rank()] || 0) + 1; first += G.rank() === 1 ? 1 : 0; }
        hits += G.hits;
      }
      return { lv: lv, n: n, rk: rk, ahead: Math.round(ah / al * 100) + '%', ok: ok, sec: +(t / Math.max(1, ok)).toFixed(1), minLeft: +left.toFixed(1), hits: +(hits / n).toFixed(1), first: first };
    });
  };

  function run(api, cfg) {
    L.begin();
    var lv = L.lv(cfg), s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, flex: 1.0, flexPhone: 1.3 }), lo = L.low(s, 272), fx = K.fx6();
    var I = L.imgs("kart_rabbit kart_rabbit_a kart_rabbit_b kart_raccoon_1 kart_raccoon_2 kart_squirrel_1 kart_squirrel_2 road_arch road_finish road_flags road_ginseng_bed road_hay road_pine road_pond road_rock road_stones race_sky v12_kart_ginseng_gold v12_kart_cone v12_kart_broken_cart v12_kart_barrier v12_kart_sparkle v12_kart_flame_1 v12_kart_flame_2 v12_kart_flame_3 tex_floor tex_cobble cr_grass fx_dust");
    var G = Sim(lv, L.seed()), steer = 0, keys = {}, touch = 0, pointer = null, skyX = 0, T = 0, BOT = L.bot(), img = null, buf = null, puffs = [], pts = [], hy = 0, gc = document.createElement("canvas");
    var buttons = {}, btns = {}, ended = false;
    s.hudDefs([{ id: "rank", icon: "v10_road_flags", text: "6위" }, { id: "time", icon: "v10_gi_hourglass", text: "" }, { id: "gate", icon: "v10_road_arch", text: "0/3" }, { id: "spd", icon: "v10_kart_rabbit", text: "0" }]);
    function enabled() { return !K.paused && !document.hidden && !G.over; }
    function key(on, e) { keys[e.key] = on && enabled(); }
    api.cleanup(K.keys({ _hold: true, ArrowLeft: key, ArrowRight: key, a: key, d: key }));
    s.canvas.style.touchAction = "none";
    function at(e) {
      var x = 2 * s.toLocal(e).x / s.W - 1;
      touch = Math.sign(x) * L.clamp((Math.abs(x) - 0.08) / 0.78, 0, 1);
    }
    s.canvas.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" || pointer !== null || !enabled()) return;
      e.preventDefault(); pointer = e.pointerId; at(e);
      try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    });
    s.canvas.addEventListener("pointermove", function (e) { if (pointer === e.pointerId && enabled()) at(e); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (v) {
      s.canvas.addEventListener(v, function (e) { if (pointer === e.pointerId) { pointer = null; touch = 0; } });
    });
    if (navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches) {
      s.controls.classList.add("kart-steer");
      btns = K.holdButtons(s.controls, [{ id: "l", label: "◀", aria: "왼쪽" }, { id: "r", label: "▶", aria: "오른쪽" }], function (id, on) {
        buttons[id] = on && enabled();
        if (!buttons[id]) btns[id].classList.remove("on");
      });
    }
    function clearInput() {
      pointer = null; touch = steer = 0; keys = {}; buttons = {};
      Object.keys(btns).forEach(function (id) { btns[id].classList.remove("on"); });
    }
    function onPauseKey(e) { if (e.key === "Escape" || e.key === "p" || e.key === "P" || e.key === "ㅔ") clearInput(); }
    function onPauseClick(e) { if (e.target.closest(".pause-btn, .pause-go")) clearInput(); }
    window.addEventListener("blur", clearInput);
    document.addEventListener("visibilitychange", clearInput);
    document.addEventListener("keydown", onPauseKey, true);
    document.addEventListener("click", onPauseClick, true);
    api.cleanup(function () {
      window.removeEventListener("blur", clearInput);
      document.removeEventListener("visibilitychange", clearInput);
      document.removeEventListener("keydown", onPauseKey, true);
      document.removeEventListener("click", onPauseClick, true);
    });
    // 저해상도 도로를 한 번 더 큰 캔버스에 복사하는 비용을 제한한다.
    s.onResize = function () {
      lo.fit();
      if (s.canvas.width <= 1200) return;
      s.dpr = 1200 / s.W;
      s.canvas.width = 1200;
      s.canvas.height = Math.round(s.H * s.dpr);
      s.ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      s.ctx.imageSmoothingEnabled = false;
    };
    s.onResize();

    var got = 0, lift = 0;   // got = 방금 인삼을 먹음(구석 글자), lift = 부스터 때 카트가 조금 앞으로 나감(불꽃이 보이게)
    function update(dt) {
      T += dt; fx.update(dt); if (got > 0) got -= dt; lift += ((G.boost > 0 ? 1 : 0) - lift) * Math.min(1, dt * 9);
      var keyboard = Number(!!(keys.ArrowRight || keys.d)) - Number(!!(keys.ArrowLeft || keys.a));
      var button = Number(!!buttons.r) - Number(!!buttons.l);
      var aim = BOT ? G.bot() : keyboard || button * 0.85 || touch;
      steer = BOT || keyboard ? aim : steer + (aim - steer) * (1 - Math.exp(-dt / (aim ? 0.065 : 0.04)));
      if (!aim && Math.abs(steer) < 0.02) steer = 0;
      if (dt > 0) G.step(dt, steer);
      var seg = G.S[Math.min(G.S.length - 1, Math.floor(G.z + PZ))], cx = s.W / 2, cy = s.H * 0.5;
      skyX += seg.curve * G.v * dt * 0.28;
      G.ev.forEach(function (e) {
        if (e === "boost") { got = 0.9; fx.judge(cx, cy, "great", "인삼!"); K.sfx("item"); }
        if (e === "hit" || e === "bump") { fx.shake(0.7); if (e === "hit") fx.judge(cx, cy, "miss"); }
        if (e === "gate") { fx.judge(cx, cy, "perfect", "시간 +" + G.limit[G.gate] + "초"); api.say(G.gate + "번째 문을 지났어요!", "cheer"); }
        if (e === "pass") fx.pop(cx, cy, G.rank() + "위로 올라갔어요!", "#FFE066");
      });
      if (G.over && !ended) {
        ended = true;
        G.ev.length = 0;
        clearInput();
        if (G.over === "finish") L.end(api, fx, s, G.score(), G.rank() + "위로 들어왔어요! 남은 시간 " + Math.floor(G.left) + "초", "clear");
        else L.end(api, fx, s, G.score(), "시간이 다 됐어요! " + Math.round(G.z / G.S.gates[2] * 100) + "% 달렸어요.", "good");
      }
      if (G.off && G.v > 8 && Math.random() < dt * 20) puffs.push({ x: (Math.random() - 0.5) * 0.14, t: 0 });
      puffs.forEach(function (p) { p.t += dt; });
      puffs = puffs.filter(function (p) { return p.t < 0.45; });
      pts.forEach(function (p) { p.s.sp.forEach(function (o) { if (o.fly) o.fly += dt; }); });
      s.hudSet("rank", G.rank() + "위"); s.hudSet("time", Math.ceil(G.left) + "초"); s.hudSet("gate", G.gate + "/3"); s.hudSet("spd", Math.round(G.v * 1.1) + " km");
    }
    function mix(a, b) { a = (a >>> 2 & 0x3F3F3F3F) + (b >>> 2 & 0x3F3F3F3F) * 3; return (a | 0xFF000000) >>> 0; }   // 무늬 1 : 색 3
    var top = 0;
    function ground(W, H, R, hor) {
      var TR = [L.mips(I("tex_floor")), L.mips(I("tex_floor"), 0.86)], TG = [L.mips(I("cr_grass"), 1, 12), L.mips(I("cr_grass"), 0.86, 12)], TC = [L.mips(I("tex_cobble")), L.mips(I("tex_cobble"), 0.8)];
      if (!TR[0] || !TG[0] || !TC[0]) return false;
      var b0 = Math.floor(G.z), f = G.z - b0, SG = G.S, n = SG.length;
      function seg(i) { return SG[Math.max(0, Math.min(n - 1, i))]; }
      var camY = CAMH + seg(b0 + 4).y + (seg(b0 + 5).y - seg(b0 + 4).y) * f, camX = G.x * ROAD;
      buf.fill(0); pts.length = 0;
      var cx = 0, dx = -(seg(b0).curve * BEND * f), maxy = H, p0 = null;
      for (var i = 0; i < VIEW; i++) {
        var sg = seg(b0 + i), zz = (i - f) * SEG, p = null;
        if (zz > 60) { var sc = DEPTH / zz; p = { s: sg, i: b0 + i, iz: 1 / zz, x: W / 2 + sc * (cx - camX) * R, y: hor - sc * (sg.y - camY) * R, w: sc * ROAD * R, clip: maxy }; }
        cx += dx; dx += sg.curve * BEND;
        if (!p) continue;
        pts.push(p);
        var q = p0 || { x: p.x, y: Math.max(H, p.y + 1), w: p.w * 1.3, iz: p.iz * 1.3 };
        var ya = Math.min(maxy, Math.ceil(q.y)), yz = Math.max(0, Math.ceil(p.y));
        for (var y = yz; y < ya; y++) {
          var k = (q.y - y) / (q.y - p.y); if (!(k >= 0)) k = 0; if (k > 1) k = 1;
          var ww = q.w + (p.w - q.w) * k, xx = q.x + (p.x - q.x) * k, wz = 1 / (q.iz + (p.iz - q.iz) * k) + G.z * SEG;
          var wpp = ROAD / ww, band = Math.floor(wz / (SEG * 4)) & 1;
          var lr = Math.min(7, Math.max(0, Math.round(Math.log2(wpp * 128 / 620) + 0.7))), lg = Math.min(7, Math.max(0, Math.round(Math.log2(wpp * 128 / 1000) + 0.7)));
          var mr = TR[band][lr], mc = TC[band][lr], mg = TG[band][lg], rm = mr.n - 1, gm = mg.n - 1;
          var rv = ((wz / 620 * mr.n) & rm) * mr.n, gv = ((wz / 1000 * mg.n) & gm) * mg.n, o = y * W, rs = wpp * mr.n / 620, gs = wpp * mg.n / 1000;
          var xl = L.clamp(Math.round(xx - ww * 1.09), 0, W), xr = L.clamp(Math.round(xx + ww * 1.09), 0, W), el = L.clamp(Math.round(xx - ww), xl, xr), er = L.clamp(Math.round(xx + ww), el, xr), j;
          for (j = 0; j < xl; j++) buf[o + j] = mg.d[gv + (Math.floor((j - xx) * gs) & gm)];
          for (; j < el; j++) buf[o + j] = mc.d[rv + (Math.floor((j - xx) * rs) & rm)];
          for (; j < er; j++) buf[o + j] = mr.d[rv + (Math.floor((j - xx) * rs) & rm)];
          for (; j < xr; j++) buf[o + j] = mc.d[rv + (Math.floor((j - xx) * rs) & rm)];
          if (ww > 5) {   // 차선(흰 점선 2줄)과 길 가장자리 빨강·흰 띠
            var sg8 = Math.floor(wz / SEG), hl = Math.max(0.5, ww * 0.02), he = Math.max(1, ww * 0.06), ec = (sg8 >> 1) & 1 ? 0xFF3A46C8 : 0xFFE2F2FA, q1, q2, e2;
            if ((sg8 & 7) < 4) for (e2 = -1; e2 < 2; e2 += 2) { q1 = L.clamp(Math.round(xx + e2 * ww / 3 - hl), 0, W); q2 = L.clamp(Math.round(xx + e2 * ww / 3 + hl), 0, W); for (; q1 < q2; q1++) buf[o + q1] = mix(buf[o + q1], 0xFFE2F2FA); }
            for (q1 = el; q1 < Math.min(er, Math.round(xx - ww + he)); q1++) buf[o + q1] = mix(buf[o + q1], ec);
            for (q1 = Math.max(el, Math.round(xx + ww - he)); q1 < er; q1++) buf[o + q1] = mix(buf[o + q1], ec);
          }
          for (; j < W; j++) buf[o + j] = mg.d[gv + (Math.floor((j - xx) * gs) & gm)];
        }
        if (yz < maxy) maxy = yz;
        p0 = p;
      }
      top = maxy; return true;
    }
    /* 금색 보호막(코드로 낸 빛): 뒤 = 은은한 빛, 앞 = 얇은 테와 도는 반짝이 */
    var glow = null;
    function aura(x, cx, cy, r, back) {
      if (back) {
        if (!glow) { glow = document.createElement("canvas"); glow.width = glow.height = 96; var g = glow.getContext("2d"), q = g.createRadialGradient(48, 48, 12, 48, 48, 48); q.addColorStop(0, "rgba(255,244,170,.75)"); q.addColorStop(0.7, "rgba(255,206,70,.45)"); q.addColorStop(1, "rgba(255,190,40,0)"); g.fillStyle = q; g.fillRect(0, 0, 96, 96); }
        var z = r * (1.12 + 0.05 * Math.sin(T * 10)); x.drawImage(glow, cx - z, cy - z * 0.95, z * 2, z * 1.9); return;
      }
      x.save(); x.strokeStyle = "rgba(255,226,110,.9)"; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, r * 0.86, r * 0.8, 0, 0, 7); x.stroke();
      x.strokeStyle = "rgba(255,255,230,.75)"; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, r * 0.8, r * 0.74, 0, T * 5, T * 5 + 1.3); x.stroke(); x.restore();
      for (var i = 0; i < 4; i++) { var a = T * 3 + i * Math.PI / 2; L.put(x, I("v12_kart_sparkle"), cx + Math.cos(a) * r * 0.84, cy + Math.sin(a) * r * 0.78 + r * 0.1, r * 0.26); }
    }
    function draw() {
      var W = lo.W, H = lo.H, x = lo.ctx, R = Math.min(W, H * 1.3) / 2, hor = H * 0.44;
      if (!img || img.width !== W || img.height !== H) { img = x.createImageData(W, H); buf = new Uint32Array(img.data.buffer); gc.width = W; gc.height = H; }
      if (!ground(W, H, R, hor)) return;
      x.fillStyle = "#86B04B"; x.fillRect(0, 0, W, H);
      if (!hy) hy = Math.max(hor, Math.min(top, hor + H * 0.2));
      hy += (Math.max(hor, Math.min(top, hor + H * 0.2)) - hy) * 0.2;   // 고개를 넘을 때 먼 산이 땅과 떨어져 보이지 않게 따라 내려감
      K.mirrorX(x, I("race_sky"), { x: 4, y: 4, w: 910, h: 206 }, W, skyX * 0.35 + 200, Math.round(hy - H * 0.64), Math.round(H * 0.68));
      gc.getContext("2d").putImageData(img, 0, 0); x.drawImage(gc, 0, 0);
      function spr(im, sx, sy, w, clip, rot) {
        if (!im || !im.ok) return;
        var h = w * im.height / im.width;
        if (clip < sy - h) return;
        if (!rot) {   // 대부분: 알맞은 크기 그림에서 언덕에 안 가린 위쪽만 바로 그림(빠름)
          var ch = L.chain(im), k = 0, v = Math.min(1, (clip - sy + h) / h); while (k < ch.length - 1 && ch[k + 1].width >= w) k++;
          x.drawImage(ch[k], 0, 0, ch[k].width, ch[k].height * v, sx - w / 2, sy - h, w, h * v); return;
        }
        x.save(); if (clip < sy) { x.beginPath(); x.rect(0, 0, W, clip); x.clip(); }
        L.put(x, im, sx, sy, w, h, { rot: rot }); x.restore();
      }
      // 길가 물건·경쟁 카트: 먼 것부터, 언덕에 가린 만큼 자름
      for (var i = pts.length - 1; i >= 0; i--) {
        var P = pts[i];
        P.s.sp.forEach(function (o) {
          if (o.done && !o.gate) return;
          var w = o.w * P.w, sx = P.x + o.x * P.w, sy = P.y;
          if (w < 3 || sx + w < 0 || sx - w > W) return;
          if (o.fly) { if (o.fly > 0.7) return; sy -= Math.sin(Math.min(1, o.fly * 1.6) * Math.PI) * w * 1.6; sx += o.fly * w * 3 * (o.x >= G.x ? 1 : -1); }
          if (o.item) {
            /* 길을 가리지 않게 카트 머리 위로 높이 띄움. 밑에는 그림자만. 그 아래로 지나가면 먹힘 */
            if (P.clip >= sy) { x.fillStyle = "rgba(60,34,8,.3)"; x.beginPath(); x.ellipse(sx, sy - w * 0.03, w * 0.3, w * 0.07, 0, 0, 7); x.fill(); }
            sy -= w * (1.5 + 0.12 * Math.sin(T * 5)); w *= 0.82;
            spr(I("v12_kart_sparkle"), sx, sy + w * 0.24, w * (1.55 + 0.18 * Math.sin(T * 9)), P.clip, 0);
          }
          if (o.gate) { var ga = (4 * R - w) / R; if (ga <= 0) return; x.globalAlpha = Math.min(1, ga); }   // 문: 화면보다 커지면(지나가는 순간) 흐려짐 — 큰 도트로 화면을 덮지 않게
          spr(I(o.id), sx, sy, w, P.clip, o.fly ? o.fly * 8 : 0); x.globalAlpha = 1;
        });
        G.rivals.forEach(function (r) { if (Math.floor(r.z + PZ) === P.i) spr(I("kart_" + r.k + "_" + (1 + Math.floor(T * 6) % 2)), P.x + r.x * P.w, P.y, 0.42 * P.w, P.clip, 0); });
      }
      var kw = R * 2 * (W < H ? 0.27 : 0.2), ky = H * (0.965 - 0.1 * lift) + Math.sin(T * 30) * Math.min(1, G.v / PACE[lv]) * (G.off ? 2 : 0.6);
      var pose = steer < 0 ? "kart_rabbit_b" : steer > 0 ? "kart_rabbit_a" : "kart_rabbit";
      x.fillStyle = "rgba(30,18,6,.35)"; x.beginPath(); x.ellipse(W / 2, H * (0.955 - 0.1 * lift), kw * 0.46, H * 0.018, 0, 0, 7); x.fill();
      var low = G.boost > 0 && G.boost < 0.8 && Math.floor(T * 12) % 2;   // 끝나기 직전에는 깜박임
      if (G.boost > 0 && !low) aura(x, W / 2, ky - kw * 0.42, kw * 0.86, 1);
      if (G.boost > 0) [-0.25, 0.25].forEach(function (d, i) { var n = [1, 2, 3, 2][Math.floor(T * 14 + i * 2) % 4], f = I("v12_kart_flame_" + (G.boost < 0.5 ? 1 : n)), fw = kw * 0.42; if (f && f.ok) L.put(x, f, W / 2 + d * kw, ky - kw * 0.1 + fw * f.height / f.width, fw); });
      L.put(x, I(pose), W / 2, ky, kw, null, { rot: !G.boost && G.spin > 0 ? Math.sin(G.spin * 25) * 0.15 : 0 });
      if (G.boost > 0 && !low) aura(x, W / 2, ky - kw * 0.42, kw * 0.86, 0);
      G.flung.forEach(function (o) {
        var t = o.age / 0.55;
        L.put(x, I(o.id), W / 2 + o.dir * W * (0.09 + t * 0.52), H * (0.85 - Math.sin(t * Math.PI) * 0.46), kw * (1 - t * 0.6), null, { rot: t * o.dir * 5, alpha: 1 - t * t });
      });
      puffs.forEach(function (p) { L.put(x, I("fx_dust"), W / 2 + p.x * W, H * 0.97, kw * (0.5 + p.t), null, { alpha: 1 - p.t / 0.45 }); });
      var c = s.ctx, bx = s.W * 0.965, by = s.H * 0.16, bh = s.H * 0.5, bw = Math.max(6, s.W * 0.008), fin = G.S.gates[2];
      c.save(); fx.applyShake(c); lo.show(c);
      // 오른쪽 막대: 어디쯤 왔는지
      c.fillStyle = "rgba(59,36,20,.7)"; c.fillRect(bx - bw, by - 4, bw * 2, bh + 8); c.fillStyle = "#E8C98C"; c.fillRect(bx - bw / 2, by, bw, bh);
      G.S.gates.forEach(function (g) { c.fillStyle = "#C43D2B"; c.fillRect(bx - bw, by + bh * (1 - g / fin) - 2, bw * 2, 4); });
      G.rivals.forEach(function (r) { L.put(c, I("kart_" + r.k + "_1"), bx, by + bh * (1 - Math.min(1, r.z / fin)) + 12, s.H * 0.035); });
      L.put(c, I("kart_rabbit"), bx, by + bh * (1 - Math.min(1, G.z / fin)) + 14, s.H * 0.045);
      fx.draw(c);
      if (G.boost > 0) {   // 길을 가리지 않게 오른쪽 위 구석에 작게
        var us = Math.max(13, s.H * 0.026), ux = s.W * 0.925, uy = s.H * 0.1;
        L.put(c, I("v12_kart_ginseng_gold"), ux, uy + us * 0.9, us * 1.8); K.text(c, got > 0 ? "인삼!" : "무적 " + Math.ceil(G.boost), ux - us * 1.2, uy, Math.round(us), { color: "#FFE066", weight: "800", align: "right" });
      }
      if (T < 3) L.text(c, "황금 인삼을 먹고 장애물을 피해요!", s.W / 2, s.H * 0.16, Math.max(14, s.W / 42));
      if (G.off && !G.over) L.text(c, "길로 돌아와요!", s.W / 2, s.H * 0.27, Math.max(16, s.W / 38), "#FFB4A8");
      c.restore();
    }
    if (K.ff()) K.fastForward(function (dt) { G.step(dt, G.bot()); }, K.ff());
    var loop = K.loop(function (dt) { update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.say("← → 로 몰아요. 황금 인삼은 " + INV + "초 무적!", "run");
  }
  (window.MissionTemplates = window.MissionTemplates || {}).lab_kart = run;
})();
