/* =========================================================
   미션 틀: snake — 삼거리 배달 대작전(천안 1판)
   위에서 본 삼거리(bg_cheonan_samgeori)를 위아래로 뒤집어 그려 길이 북(서울)·남서(전라도)·남동(경상도)으로 갈라지게 함.
   보부상 토끼(rabbit_peddler)가 호두(walnut)를 모아 짐(jige_bundle)이 길어지고, 반짝이는 길 끝으로 배달.
   - 길 이름표 3개는 위·아래 이름표 띠 안(놀이 칸 밖)에 고정 → 행렬·호두와 겹치지 않음
   - 가운데 이정표(signpost)는 지나갈 수 있는 장식(7차)
   - 벽·자기 짐에 부딪힐 때만 짐 2개를 잃고 -30(끝나지 않음, 잠깐 무적). 목적지 칸에 들어가는 것은 언제나 배달(7차)
   - 7차: 풀밭은 흐린 판, 흙길만 또렷한 원본(배경 캐시). 행렬·호두는 외곽선. 칸 사이는 보간해 부드럽게
   - 배달할 때마다 줄이 1칸 더 길어진 채로 이어감
   난이도: 처음 10초는 0.24초에 한 칸, 그 뒤 45초 동안 0.10초에 한 칸까지 빨라짐. 30초 뒤부터 호두가 2개씩
   점수: 호두 +10, 배달 +100 + 줄 길이×10. 0~1000
   cfg: durationSec(75), need(3)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;

  var HURRY = 1.8;
  function stepGap(t) { return K.lerp(0.27, 0.105, Math.min(1.08, K.ramp(t, { easy: 15 / (K.LV && K.LV.easyMul || 1), ramp: 45 }))); }

  function run(api, cfg) {
    var DUR = cfg.durationSec || 75, NEED = cfg.need || 3;
    var s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, vh: 0.74 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "carry", icon: "walnut", text: "호두 0/" + NEED },
      { id: "deliv", icon: "rabbit_pack", text: "배달 0번" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var SP = K.sprites(["bg_cheonan_samgeori", "rabbit_peddler", "jige_bundle", "walnut", "signpost", "sparkle_m", "sparkle_gold", "v12_sam_seoul", "v12_sam_jeolla", "v12_sam_gyeongsang", "v12_sam_post", "v12_sam_willow"]);   // 12차: 도착 지점 3곳(서울 쪽은 K.ALT 의 기와집) + 이정표·버드나무
    var fx = K.fx6();

    var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var btns = {};
    [["left", "◀"], ["up", "▲"], ["down", "▼"], ["right", "▶"]].forEach(function (d) {
      var b = el("button", { class: "btn kit-btn", type: "button", text: d[1], "aria-label": d[0] });
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); turn(d[0]); });
      s.controls.appendChild(b);
      btns[d[0]] = b;
    });
    var unkey = K.keys({ ArrowUp: function () { turn("up"); }, ArrowDown: function () { turn("down"); }, ArrowLeft: function () { turn("left"); }, ArrowRight: function () { turn("right"); },
      w: function () { turn("up"); }, s: function () { turn("down"); }, a: function () { turn("left"); }, d: function () { turn("right"); },
      "ㅈ": function () { turn("up"); }, "ㄴ": function () { turn("down"); }, "ㅁ": function () { turn("left"); }, "ㅇ": function () { turn("right"); } });
    api.cleanup(unkey);
    /* 12차: 밀기는 손가락을 뗄 때까지 기다리지 않고 18px 밀린 그 순간 꺾음. 떼지 않고 이어서 밀면 또 꺾음 */
    (function () {
      var p = null, cv = s.canvas; cv.style.touchAction = "none";
      cv.addEventListener("pointerdown", function (e) { if (p || over || K.paused) return; cv.setPointerCapture(e.pointerId); p = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
      cv.addEventListener("pointermove", function (e) {
        if (!p || p.id !== e.pointerId) return;
        var dx = e.clientX - p.x, dy = e.clientY - p.y, ax = Math.abs(dx), ay = Math.abs(dy);
        if (Math.max(ax, ay) < 18) return;
        turn(ax > ay ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); p.x = e.clientX; p.y = e.clientY;
      });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (v) { cv.addEventListener(v, function (e) { if (p && e.pointerId === p.id) p = null; }); });
    })();

    /* ---------- 칸 나누기 ---------- */
    var G = {};
    function layout() {
      var b = Math.min(s.W, s.H);
      G.cell = Math.floor(b / (K.isPhone() ? 10 : 11.5));
      // 7차: 위·아래에 이름표 띠(band)를 따로 두어 이름표가 행렬·호두와 겹치지 않게
      G.band = Math.max(K.isPhone() ? 36 : 22, Math.round(G.cell * 0.8));
      G.cols = Math.floor(s.W / G.cell);
      G.rows = Math.floor((s.H - G.band * 2) / G.cell);
      G.ox = Math.floor((s.W - G.cols * G.cell) / 2);
      G.oy = G.band + Math.floor((s.H - G.band * 2 - G.rows * G.cell) / 2);
      G.bg = null;   // 배경 캐시 다시 만들기
      // 그림 위 길 끝 자리(뒤집은 그림 기준 가로 비율) → 칸. 그림은 화면을 덮도록 늘려 그리므로 같은 식으로 옮김
      var im = SP.bg_cheonan_samgeori, iw = im && im.ok ? im.width : 1672, ih = im && im.ok ? im.height : 941;
      var sc = Math.max(s.W / iw, s.H / ih), dx = (s.W - iw * sc) / 2, dy = (s.H - ih * sc) / 2;
      function gx(fx) { return U.clamp(Math.floor((dx + fx * iw * sc - G.ox) / G.cell), 1, G.cols - 2); }
      function gy(fy) { return U.clamp(Math.floor((dy + fy * ih * sc - G.oy) / G.cell), 1, G.rows - 2); }
      G.gates = [
        { name: "서울", im: "v12_sam_seoul", x: gx(0.487), y: 0, lx: 0.5, ly: 1.6, align: "center" },
        { name: "전라도", im: "v12_sam_jeolla", side: -1, x: Math.max(2, gx(0.16)), y: G.rows - 1, lx: 0.5, ly: -1.1, align: "left" },
        { name: "경상도", im: "v12_sam_gyeongsang", side: 1, x: Math.min(G.cols - 3, gx(0.86)), y: G.rows - 1, lx: 0.5, ly: -1.1, align: "right" }
      ];
      // 가운데 갈림길 이정표(뒤집은 그림에서 0.47, 0.58 쯤) 2칸
      var cx = gx(0.47), cy = gy(0.58);
      G.post = [{ x: cx, y: cy }, { x: cx, y: cy + 1 }];
      G.map = { sc: sc, dx: dx, dy: dy, iw: iw, ih: ih };
    }
    layout();
    s.onResize = function () { var oc = G.cols, orr = G.rows; layout(); if (oc !== G.cols || orr !== G.rows) reset(); };

    /* ---------- 상태 ---------- */
    var body, dir, queue = [], carry, deliveries, score, items, target, T = 0, acc = 0, safe = 0, over = false, lastDeliverT = -9, prev = [];
    var stat = run.last = { bumps: 0, gateBumps: 0, deliveries: 0 };   // 7차: 테스트용 기록
    function reset() {
      var x = Math.floor(G.cols / 2), y = Math.floor(G.rows * 0.3);
      body = [{ x: x, y: y }, { x: x - 1, y: y }, { x: x - 2, y: y }];
      prev = []; acc = 0; dir = "right"; queue = []; carry = 0; items = [];
      if (deliveries === undefined) { deliveries = 0; score = 0; }
      target = Math.floor(Math.random() * 3);
      spawnItem();
    }
    function occupied(x, y) {
      return body.some(function (b) { return b.x === x && b.y === y; }) ||
        G.post.some(function (p) { return p.x === x && p.y === y; }) ||
        items.some(function (i) { return i.x === x && i.y === y; });
    }
    function spawnItem() {
      for (var k = 0; k < 60; k++) {
        var x = 1 + Math.floor(Math.random() * (G.cols - 2)), y = 1 + Math.floor(Math.random() * (G.rows - 2));
        if (G.gates.some(function (q) { return Math.abs(q.x - x) < 2 && Math.abs(q.y - y) < 2; })) continue;   // 12차: 도착 지점 집 위에는 호두를 놓지 않음
        if (!occupied(x, y) && Math.abs(x - body[0].x) + Math.abs(y - body[0].y) > 2) { items.push({ x: x, y: y, t: 0 }); return; }
      }
    }
    function back(a, b) { return dirs[a][0] === -dirs[b][0] && dirs[a][1] === -dirs[b][1]; }   // 바로 뒤로는 못 감
    function turn(d) {
      /* 12차: 입력 대기열 2칸. 마지막으로 예약한 방향과 비교하므로 빠르게 두 번 누르면 차례로 두 번 꺾임 */
      if (over || K.paused || queue.length >= 2) return;
      var r = queue.length ? queue[queue.length - 1] : dir;
      if (d !== r && !back(d, r)) queue.push(d);
    }
    function bump(why) {
      stat.bumps++;
      if (onGate(body[0].x, body[0].y) || T - lastDeliverT < 0.6) stat.gateBumps++;   // 있으면 안 되는 일(테스트가 0인지 봄)
      var loss = Math.min(score, 30);
      score -= loss;
      var lose = Math.min(2, body.length - 3);
      for (var i = 0; i < lose; i++) body.pop();
      safe = 1.0;
      fx.shake(1);
      api.shake();
      fx.judge(cellX(body[0].x), cellY(body[0].y) - 20, "miss", (loss ? "-" + loss + " " : "") + why);
      K.sfx("bad");
      // 막히지 않은 쪽으로 돌기
      var opts = ["up", "right", "down", "left"].filter(function (d) {
        var v = dirs[d], nx = body[0].x + v[0], ny = body[0].y + v[1];
        return nx >= 0 && ny >= 0 && nx < G.cols && ny < G.rows && !body.some(function (b) { return b.x === nx && b.y === ny; }) && !G.post.some(function (p) { return p.x === nx && p.y === ny; });
      });
      if (opts.length) { dir = opts[Math.floor(Math.random() * opts.length)]; queue = []; }
      hud();
    }
    function onGate(x, y) { return G.gates.some(function (q) { return q.x === x && q.y === y; }); }
    /* 가장자리 칸에서 바깥으로 못 나갈 때: 막히지 않은 옆 방향(가능하면 안쪽)으로 조용히 돌기. 충돌 아님 */
    function slideAlong() {
      var h = body[0];
      var opts = ["up", "down", "left", "right"].filter(function (d) {
        var v = dirs[d], c2 = dirs[dir];
        if (v[0] === -c2[0] && v[1] === -c2[1]) return false;
        var nx = h.x + v[0], ny = h.y + v[1];
        return nx >= 0 && ny >= 0 && nx < G.cols && ny < G.rows && !body.some(function (b) { return b.x === nx && b.y === ny; });
      });
      if (!opts.length) return;
      // 가운데 쪽으로 가는 방향 먼저
      opts.sort(function (a, b) {
        function d2(d) { var v = dirs[d]; return Math.abs(h.x + v[0] - G.cols / 2) + Math.abs(h.y + v[1] - G.rows / 2); }
        return d2(a) - d2(b);
      });
      dir = opts[0]; queue = [];
    }
    function hud() {
      stat.deliveries = deliveries;
      s.hudSet("carry", "호두 " + carry + "/" + NEED, carry >= NEED ? "good" : "");
      s.hudSet("deliv", "배달 " + deliveries + "번");
      s.hudSet("score", score + "점");
    }
    function move() {
      prev = body.map(function (b) { return { x: b.x, y: b.y }; });   // 보간용: 걸음 전 자리
      if (queue.length) { var qd = queue.shift(); if (!back(qd, dir)) dir = qd; }
      var v = dirs[dir], h = body[0];
      var nx = h.x + v[0], ny = h.y + v[1];
      // 배달: 짐이 다 찼을 때 반짝이는 길 끝 칸에 닿으면
      var g = G.gates[target];
      // 7차: 목적지 칸에 들어가는 것(또는 목적지 칸에서 바깥쪽으로 나가는 것)은 언제나 배달. 충돌로 치지 않음
      var into = nx === g.x && ny === g.y, outFrom = h.x === g.x && h.y === g.y;
      if (carry >= NEED && (into || outFrom)) {
        deliveries++;
        lastDeliverT = T;
        var add = 100 + body.length * 10;
        score += add;
        carry = 0;
        fx.ring(cellX(nx), cellY(ny), 150);
        fx.burst(cellX(nx), cellY(ny), 12, "gold");
        fx.judge(s.W / 2, s.H * 0.45, "clear", "+" + add);
        // 7차: 배달 글자는 알림(toast) 하나만 — 캔버스 위 글자가 행렬과 겹치지 않게
        api.toast(g.name + "로 배달 완료!", true);
        K.sfx("gold");
        // 머리가 목적지 칸으로 들어감(꼬리는 그대로 → 줄이 1칸 더 길어짐)
        if (into && !body.some(function (b) { return b.x === nx && b.y === ny; })) body.unshift({ x: nx, y: ny });
        else body.push({ x: body[body.length - 1].x, y: body[body.length - 1].y });
        var old = target;
        while (target === old) target = Math.floor(Math.random() * 3);
        safe = Math.max(safe, 0.5);   // 배달 직후 잠깐은 아무것도 충돌로 치지 않음
        // 다음 걸음이 바깥이면 미리 가장자리를 따라 돌기
        var v2 = dirs[dir], hx = body[0].x + v2[0], hy = body[0].y + v2[1];
        if (hx < 0 || hy < 0 || hx >= G.cols || hy >= G.rows) slideAlong();
        hud();
        return;
      }
      var out = nx < 0 || ny < 0 || nx >= G.cols || ny >= G.rows;
      // 7차: 길 끝 칸(어느 길이든)에 서 있다가 밖으로 나가려 하면 충돌이 아니라 가장자리를 따라 돌아 줌
      if (out && onGate(h.x, h.y)) { slideAlong(); return; }
      if (out) { if (safe <= 0) bump("벽"); return; }
      // 7차: 충돌은 벽·자기 짐만. 이정표는 지나갈 수 있는 장식
      if (body.slice(0, -1).some(function (b) { return b.x === nx && b.y === ny; })) { if (safe <= 0) { bump("짐"); return; } }
      body.unshift({ x: nx, y: ny });
      var ate = -1;
      items.forEach(function (it, i) { if (it.x === nx && it.y === ny) ate = i; });
      if (ate >= 0) {
        items.splice(ate, 1);
        score += 10;
        var justFilled = carry === NEED - 1;
        if (carry < NEED) carry++;
        fx.burst(cellX(nx), cellY(ny), 6);
        fx.judge(U.clamp(cellX(nx), 60, s.W - 60), Math.max(72, cellY(ny) - 24), carry >= NEED ? "great" : "good", "+10");
        if (justFilled) api.toast("호두를 다 모았어요. " + G.gates[target].name + " 쪽 길 끝으로 배달해요", true);
        K.sfx("coin");
        spawnItem();
        if (T > 30 / K.TS && items.length < 2) spawnItem();
        hud();
      } else {
        body.pop();
      }
    }
    function cellX(x) { return G.ox + (x + 0.5) * G.cell; }
    function cellY(y) { return G.oy + (y + 0.5) * G.cell; }

    function update(dt) {
      T += dt;
      if (safe > 0) safe -= dt;
      acc += dt * (queue.length ? HURRY : 1);   // 꺾기를 예약하면 지금 칸의 남은 길을 서둘러 마침
      var gap = stepGap(T);
      while (acc >= gap) { acc -= gap; move(); }
      items.forEach(function (i) { i.t += dt; });
      fx.update(dt);
    }

    function draw() {
      var W = s.W, H = s.H, c = G.cell;
      ctx.save();
      fx.applyShake(ctx);
      var bg = G.bg || (G.bg = buildBg());
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      else { ctx.fillStyle = "#7aa860"; ctx.fillRect(0, 0, W, H); }
      // 이름표 띠(위·아래): 반투명 나무색
      var bT = G.oy, bB = G.oy + G.rows * c, lw = Math.max(2, Math.round(H * 0.004));
      ctx.fillStyle = "rgba(74,46,22,.82)"; ctx.fillRect(0, 0, W, bT); ctx.fillRect(0, bB, W, H - bB);
      ctx.fillStyle = "#3A2210"; ctx.fillRect(0, bT - lw, W, lw); ctx.fillRect(0, bB, W, lw);      // 10차 [6]: 띠 안쪽에 나무 테 두 줄(잘린 네모처럼 보이지 않게)
      ctx.fillStyle = "#E0A94A"; ctx.fillRect(0, bT - lw * 2, W, lw); ctx.fillRect(0, bB + lw, W, lw);
      // 길 끝(배달 자리). 12차: 길과 이어진 마당 위에 집을 앉힘 — 빛은 바닥에, 그림자는 집 밑에
      G.gates.forEach(function (g, i) {
        var on = i === target, full = on && carry >= NEED, gxp = cellX(g.x), gyp = cellY(g.y), q = gateFoot(g);
        if (on) {
          var pul = 1 + Math.sin(T * (DUR - T < 10 ? 8 : 5)) * (full ? 0.12 : 0.06);
          ctx.save(); ctx.beginPath(); ctx.rect(0, bT, W, bB - bT); ctx.clip(); ctx.globalAlpha = full ? 0.75 : 0.35; ctx.fillStyle = "#FFE48A"; ctx.beginPath(); ctx.ellipse(gxp, q.y + c * 0.02, c * 1.12 * pul, c * 0.42 * pul, 0, 0, 7); ctx.fill(); ctx.restore();
        }
        /* 전라도·경상도 집은 화면 옆 끝에 붙는 그림(잘린 쪽이 끝선) → 길 끝 칸 바로 옆에 앉힘 */
        var hw = g.side ? g.side < 0 ? Math.min(c * 3.1, gxp - c * 0.35) : Math.min(c * 2.7, W - gxp - c * 0.35) : q.w, hx = g.side ? g.side < 0 ? hw / 2 : W - hw / 2 : gxp, hy = g.side ? bB - lw : q.y;
        ctx.fillStyle = "rgba(52,30,12,.34)"; ctx.beginPath(); ctx.ellipse(hx, hy - c * 0.1, hw * 0.5, c * 0.2, 0, 0, 7); ctx.fill();
        K.spr(ctx, SP[g.im], hx, hy, hw, null, { anchor: "bottom", name: g.im });
        if (full) K.spr(ctx, SP.sparkle_gold, gxp, q.y - q.w * 0.95 + Math.sin(T * 5) * 3, c * 0.8, null, {});
      });
      // 이정표(장식 — 지나갈 수 있음)
      var px = cellX(G.post[0].x), py = cellY(G.post[1].y) + c * 0.5, wx = px + c * 2.7, wy = py - c * 1.5;
      [[wx + c * 0.12, wy, 0.9], [px, py, 0.8]].forEach(function (e) { ctx.fillStyle = "rgba(30,34,12,.32)"; ctx.beginPath(); ctx.ellipse(e[0], e[1] - c * 0.08, c * e[2], c * 0.2, 0, 0, 7); ctx.fill(); });
      K.spr(ctx, SP.v12_sam_willow, wx, wy, c * 3, null, { anchor: "bottom", name: "v12_sam_willow" });
      K.spr(ctx, SP.v12_sam_post, px, py, c * 1.6, null, { anchor: "bottom", name: "v12_sam_post" });
      // 호두: 짙은 갈색 외곽선으로 또렷하게(10차 [6]: 흰 테두리 없앰)
      items.forEach(function (it) {
        var g2 = Math.min(1, it.t / 0.25);
        K.spr(ctx, SP.walnut, cellX(it.x), cellY(it.y) + Math.sin(T * 5 + it.x) * 2, c * 0.85 * (0.5 + 0.5 * g2), null, { name: "walnut", outline: "#4A2A14" });
      });
      // 짐(뒤에서부터) → 머리(보부상 토끼). 칸 사이를 부드럽게 미끄러지듯(보간)
      var blink = safe > 0 && T - lastDeliverT > 0.6 && Math.floor(T * 12) % 2 === 0;
      var f = Math.min(1, acc / stepGap(T));
      function P(i) {
        var b = body[i], p = prev[i];
        if (!p || Math.abs(p.x - b.x) + Math.abs(p.y - b.y) !== 1) return { x: cellX(b.x), y: cellY(b.y) };
        return { x: cellX(p.x + (b.x - p.x) * f), y: cellY(p.y + (b.y - p.y) * f) };
      }
      for (var i = body.length - 1; i >= 1; i--) {
        var q = P(i);
        K.spr(ctx, SP.jige_bundle, q.x, q.y, c * 0.95, null, { alpha: blink ? 0.4 : 1, name: "jige_bundle", outline: "#4A2A14" });
      }
      var hq = P(0);
      K.spr(ctx, SP.rabbit_peddler, hq.x, hq.y - c * 0.15, c * 1.25, null, { flip: dir === "left", alpha: blink ? 0.5 : 1, name: "rabbit_peddler", outline: "#4A2A14" });
      fx.draw(ctx);
      ctx.restore();
      // 길 이름표: 위·아래 띠 안에만(놀이 칸과 안 겹침). 목표 길은 노란 글자 + 길 쪽 화살표
      var fs = Math.round(Math.min(G.band * 0.62, Math.max(13, c * 0.5)));
      G.gates.forEach(function (g, i) {
        var on = i === target, top = g.y === 0;
        var x = cellX(g.x), y = top ? G.oy / 2 + (K.isPhone() ? 6 : 4) : (G.oy + G.rows * c + H) / 2;
        var align = g.align;
        if (top) { align = "left"; x += c * 1.15; }   // 12차: 집 옆에
        if (!top && align === "left") x = W < 900 && !K.isPhone() ? 8 : Math.max(x - c * 0.5, 6);
        if (align === "right") x = W < 900 && !K.isPhone() ? W - 8 : Math.min(x + c * 0.5, W - 6);
        var arrow = on && carry >= NEED ? (top ? " ▼" : " ▲") : "";
        K.text(ctx, (on ? "★ " : "") + g.name + arrow, x, y, fs, { align: align, color: on ? "#FFE066" : "#FFF4D6" });
      });
      // 처음 3초 안내: 가운데 반투명 띠 위에
      if (T < 3) {
        var ts = Math.round(Math.max(15, Math.min(26, W / 30)));
        ctx.fillStyle = "rgba(40,24,12,.6)";
        ctx.fillRect(0, H * 0.5 - ts, W, ts * 2);
        K.text(ctx, "호두 " + NEED + "개를 모아 ★ 길로 배달해요!", W / 2, H * 0.5, ts);
      }
    }
    function gateFoot(g) { return { y: cellY(g.y) + G.cell * (g.y === 0 ? 0.8 : 0.46), w: G.cell * 1.85 }; }
    /* 배경 캐시(크기 바뀔 때만 다시): 풀밭은 흐린 판, 흙길만 또렷한 원본 */
    function buildBg() {
      var im = SP.bg_cheonan_samgeori;
      if (!im || !im.ok) return null;
      var d = s.dpr, M = G.map, Wp = Math.round(s.W * d), Hp = Math.round(s.H * d);
      function canvas(solid) { var cv = document.createElement("canvas"); cv.width = Wp; cv.height = Hp; var x = cv.getContext("2d", { alpha: !solid }); x.setTransform(d, 0, 0, d, 0, 0); return { c: cv, x: x }; }
      function flipped(x, src) {   // 위아래 뒤집기(길이 북·남서·남동으로)
        x.save(); x.translate(0, s.H); x.scale(1, -1);
        x.drawImage(src, M.dx, s.H - M.dy - M.ih * M.sc, M.iw * M.sc, M.ih * M.sc);
        x.restore();
      }
      var A = canvas(true);   // 불투명(매 프레임 옮겨 그리기가 빠름)
      flipped(A.x, K.soft(im, { bright: 0.74, blur: 4, sat: 0.75 }));
      // 길 모양 가림판(뒤집은 그림 기준 비율 좌표)
      var R = canvas();
      function pt(fx, fy) { return [M.dx + fx * M.iw * M.sc, M.dy + fy * M.ih * M.sc]; }
      R.x.lineCap = "round"; R.x.lineJoin = "round"; R.x.strokeStyle = "#000";
      R.x.lineWidth = M.iw * M.sc * 0.115;
      [[[0.485, -0.1], [0.49, 0.62]],
       [[0.49, 0.62], [0.3, 0.72], [0.15, 0.8], [0, 0.9], [-0.1, 0.95]],
       [[0.49, 0.62], [0.68, 0.72], [0.85, 0.8], [1, 0.92], [1.1, 0.97]]].forEach(function (line) {
        R.x.beginPath();
        line.forEach(function (p, k) { var q = pt(p[0], p[1]); if (k) R.x.lineTo(q[0], q[1]); else R.x.moveTo(q[0], q[1]); });
        R.x.stroke();
      });
      /* 12차: 길 → 도착 지점을 잇는 흙길과 마당. 길 그림에서 떼어 낸 무늬를 씀 */
      var sw = Math.round(im.width * 0.04), sh = Math.round(im.height * 0.16), z = Math.max(0.2, M.sc * d), tile = document.createElement("canvas");
      tile.width = Math.max(8, Math.round(sw * z) * 2); tile.height = Math.max(8, Math.round(sh * z) * 2);
      (function (x, w, h) { for (var i = 0; i < 4; i++) { x.save(); x.translate(i & 1 ? w * 2 : 0, i & 2 ? h * 2 : 0); x.scale(i & 1 ? -1 : 1, i & 2 ? -1 : 1); x.drawImage(im, im.width * 0.47, im.height * 0.76, sw, sh, 0, 0, w, h); x.restore(); } })(tile.getContext("2d"), tile.width / 2, tile.height / 2);
      var Y = canvas(), pat = Y.x.createPattern(tile, "repeat"), c = G.cell; Y.x.lineCap = "round"; Y.x.lineJoin = "round"; if (pat.setTransform && window.DOMMatrix) pat.setTransform(new DOMMatrix([1 / d, 0, 0, 1 / d, 0, 0]));
      G.gates.forEach(function (g) {
        if (g.y === 0) return;   // 서울 쪽은 이미 큰길 위
        var x = cellX(g.x), y = gateFoot(g).y, best = null, bd = 1e9;
        [[0.3, 0.72], [0.22, 0.765], [0.15, 0.8], [0.08, 0.85], [0.4, 0.665], [0.58, 0.665], [0.68, 0.72], [0.76, 0.76], [0.85, 0.8], [0.93, 0.865]].forEach(function (p) { var q = pt(p[0], p[1]); if (q[0] < c * 0.4 || q[0] > s.W - c * 0.4) return; var e = Math.hypot(q[0] - x, q[1] - y); if (e < bd) { bd = e; best = q; } });
        [["rgba(96,58,26,.55)", 5], [pat, 0]].forEach(function (k) {
          Y.x.strokeStyle = Y.x.fillStyle = k[0]; Y.x.lineWidth = c * 1.25 + k[1] * 2; if (best) { Y.x.beginPath(); Y.x.moveTo(best[0], best[1]); Y.x.quadraticCurveTo(x, (best[1] + y) / 2, x, y); Y.x.stroke(); }
          Y.x.beginPath(); Y.x.ellipse(x, y, c * 1.25 + k[1], c * 0.55 + k[1], 0, 0, 7); Y.x.fill();
        });
      });
      R.x.globalCompositeOperation = "source-in";
      flipped(R.x, im);
      A.x.setTransform(1, 0, 0, 1, 0, 0);
      A.x.drawImage(Y.c, 0, 0); A.x.drawImage(R.c, 0, 0);
      return A.c;
    }

    reset();
    if (window.Store && Store.testMode) stat.peek = function () { return { x: body[0].x, y: body[0].y, dir: dir, queue: queue.slice(), T: T }; };
    /* 빨리 감기 때만: 호두(가득 차면 목표 길)로 가는 단순 자동 조종 */
    function steer() {
      var h = body[0], goal = carry >= NEED ? G.gates[target] : items[0];
      if (!goal) return;
      var best = null, bestD = 1e9;
      ["up", "down", "left", "right"].forEach(function (d) {
        var v = dirs[d], c2 = dirs[dir];
        if (v[0] === -c2[0] && v[1] === -c2[1]) return;
        var nx = h.x + v[0], ny = h.y + v[1];
        var isGoal = nx === goal.x && ny === goal.y;
        if (!isGoal && (nx < 0 || ny < 0 || nx >= G.cols || ny >= G.rows)) return;
        if (body.some(function (b) { return b.x === nx && b.y === ny; }) || G.post.some(function (p) { return p.x === nx && p.y === ny; })) return;
        var dd = Math.abs(nx - goal.x) + Math.abs(ny - goal.y);
        if (dd < bestD) { bestD = dd; best = d; }
      });
      if (best) queue = best === dir ? [] : [best];
    }
    if (K.ff()) K.fastForward(function (dt) { steer(); update(dt); if (items.length < 1) spawnItem(); }, K.ff());
    hud();
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요! 한 번 더 배달해요!", "point"); }, function () {
      over = true;
      api.say(deliveries + "번 배달했어요! 장터가 북적북적!", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    api.say("방향키·밀기·단추로 움직여요. 호두 " + NEED + "개를 모으면 ★ 길 끝으로 배달!", "point");
  }

  /* 난이도 값(tests.html·보고서용). k = 1초에 움직이는 칸 수 */
  run.diffAt = function (t) { var g = stepGap(t); return { k: +(1 / g).toFixed(2), gap: +g.toFixed(3), double: t > 30 / K.TS }; };

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.snake = run;
})();
