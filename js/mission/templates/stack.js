/* =========================================================
   미션 틀: stack — 토굴 항아리 쌓기(홍성 2판)
   토굴(bg_hongseong_cave) 안 10×16 칸(10차 [4]: 20줄 → 16줄, 칸이 25% 커짐). 블록 7가지(I O T S Z J L)의 칸은 옹기 블록 그림(v10_onggi_*: 칸을 꽉 채워 쌓으면 벽처럼 보임).
   - 10차 [4]: 줄이 차면 금 간 옹기(v10_onggi_*_crack)로 바뀌었다가 조각으로 깨져 흩어짐
   - 다음 블록·보관(hold, 블록마다 한 번) 칸은 캔버스 오른쪽
   - 조작: ←→ 옮기기, ↑/X 돌리기(Z 반대), ↓ 천천히 내리기, 스페이스 바로 내리기, C/Shift 보관
           단추: ◀ ▶ ↻ ▼ ⤓ 보관 / 화면: 누르면 돌리기, 좌우로 밀면 옮기기, 아래로 밀면 바로 내리기
   - 맨 위까지 차면 토굴을 비우고 다시(-100, 끝나지 않음)
   난이도: 처음 10초는 한 칸 내려오는 데 0.8초. 그 뒤 50초 동안 0.18초까지 빨라짐
   점수: 한꺼번에 1/2/3/4줄 = 100/250/450/700. 0~1000. 80초
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;

  function grav(t) {
    var d = K.ramp(t, { easy: 10, ramp: 50 });
    return K.lerp(0.8, 0.18, d * Math.min(1, t / 12));
  }

  var SHAPES = {
    I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]], T: [[1, 0], [0, 1], [1, 1], [2, 1]],
    S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]]
  };
  var JAR = { I: 2, O: 3, T: 1, S: 4, Z: 1, J: 3, L: 2 };   // 블록 → 옹기 색 번호
  var ONGGI = ["", "v10_onggi_brown", "v10_onggi_dark", "v10_onggi_ochre", "v10_onggi_gray"];
  var COLS = 10, ROWS = 16, BREAK_T = 0.22;

  function run(api, cfg) {
    var DUR = cfg.durationSec || 80;
    var s = K.stage6(api, { aspect: 1.05, flex: 0.95, aspectPhone: 1.4, vh: 0.78 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "lines", icon: "v10_onggi_brown", text: "0줄" },
      { id: "speed", icon: "sparkle_s", text: "속도 1" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var SP = K.sprites(["bg_hongseong_cave", "v10_onggi_brown", "v10_onggi_dark", "v10_onggi_ochre", "v10_onggi_gray", "v10_onggi_brown_crack", "v10_onggi_dark_crack", "v10_onggi_ochre_crack", "v10_onggi_gray_crack", "v10_fx_dust", "sparkle_gold"]);
    var fx = K.fx6();
    [["◀", function () { move(-1); }], ["▶", function () { move(1); }], ["↻", function () { rotate(1); }], ["▼", function () { soft(); }], ["⤓", function () { hard(); }], ["보관", function () { hold(); }]].forEach(function (d) {
      var b = el("button", { class: "btn kit-btn", type: "button", text: d[0] });
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); if (!K.paused) d[1](); });
      s.controls.appendChild(b);
    });
    function once(action) { return function (on, e) { if (!e.repeat) action(); }; }
    var unkey = K.keys({ _repeat: true,
      ArrowLeft: function () { move(-1); }, ArrowRight: function () { move(1); }, ArrowDown: function () { soft(); }, ArrowUp: once(function () { rotate(1); }),
      x: once(function () { rotate(1); }), X: once(function () { rotate(1); }), z: once(function () { rotate(-1); }), Z: once(function () { rotate(-1); }),
      " ": once(hard), c: once(hold), C: once(hold), Shift: once(hold) });
    api.cleanup(unkey);
    K.swipe(s.canvas, function (d) { if (K.paused) return; if (d === "tap") rotate(1); else if (d === "left") move(-1); else if (d === "right") move(1); else if (d === "down") hard(); });

    var grid = [], bag = [], cur = null, next = null, held = null, canHold = true, T = 0, fallT = 0, lockT = 0, score = 0, lines = 0, over = false, flash = [], breaking = null, shards = [];
    for (var r = 0; r < ROWS; r++) grid.push(new Array(COLS).fill(null));
    function draw7() { if (!bag.length) bag = U.shuffle(Object.keys(SHAPES)); return bag.pop(); }
    function cells(p) {
      return SHAPES[p.t].map(function (c) {
        var x = c[0], y = c[1];
        if (p.t !== "O") for (var i = 0; i < ((p.r % 4) + 4) % 4; i++) { var n = p.t === "I" ? 3 : 2; var nx = n - y; y = x; x = nx; }
        return [p.x + x, p.y + y];
      });
    }
    function fits(p) { return cells(p).every(function (c) { return c[0] >= 0 && c[0] < COLS && c[1] < ROWS && (c[1] < 0 || !grid[c[1]][c[0]]); }); }
    function spawn(t) {
      cur = { t: t || next || draw7(), x: 3, y: -1, r: 0 };
      if (!t) next = draw7();
      canHold = true;
      fallT = lockT = 0;
      if (!fits(cur)) topOut();
    }
    function topOut() {
      for (var y = 0; y < ROWS; y++) grid[y].fill(null);
      score = Math.max(0, score - 100);
      fx.shake(1.2); api.shake();
      api.toast("토굴이 꽉 찼어요. 비우고 다시 쌓아요(-100)", false);
      K.sfx("bad");
      hud();
    }
    function move(d) { if (!cur || over) return; var p = { t: cur.t, x: cur.x + d, y: cur.y, r: cur.r }; if (fits(p)) { cur = p; lockT = 0; } }
    function rotate(d) {
      if (!cur || over) return;
      var kicks = [0, -1, 1, -2, 2];
      for (var i = 0; i < kicks.length; i++) { var p = { t: cur.t, x: cur.x + kicks[i], y: cur.y, r: cur.r + d }; if (fits(p)) { cur = p; lockT = 0; K.sfx("turn"); return; } }
    }
    function soft() { if (!cur || over) return; var p = { t: cur.t, x: cur.x, y: cur.y + 1, r: cur.r }; if (fits(p)) { cur = p; fallT = 0; } }
    function hard() {
      if (!cur || over) return;
      var n = 0;
      while (fits({ t: cur.t, x: cur.x, y: cur.y + 1, r: cur.r })) { cur.y++; n++; }
      fx.shake(0.25);
      lock();
    }
    function hold() {
      if (!cur || !canHold || over) return;
      var t = cur.t;
      if (held) { spawn(held); } else { spawn(); }
      held = t; canHold = false;
    }
    function lock() {
      var placed = cells(cur);
      if (placed.some(function (c) { return c[1] < 0; })) {
        topOut();
        spawn();
        return;
      }
      placed.forEach(function (c) { grid[c[1]][c[0]] = JAR[cur.t]; });
      var full = [];
      for (var y = 0; y < ROWS; y++) if (grid[y].every(Boolean)) full.push(y);
      if (!full.length) K.sfx("tick");
      if (full.length) {
        var add = [0, 100, 250, 450, 700][full.length];
        score += add; lines += full.length;
        var L = layout();
        full.forEach(function (y) { flash.push({ y: y, t: 0 }); fx.burst(L.x + L.c * COLS / 2, L.y + (y + 0.5) * L.c, 8, "gold"); });
        fx.judge(L.x + L.c * COLS / 2, L.y + full[0] * L.c, full.length >= 3 ? "perfect" : full.length === 2 ? "great" : "good", full.length + "줄 +" + add);
        if (full.length >= 3) { fx.ring(L.x + L.c * COLS / 2, L.y + full[0] * L.c, L.c * 8); fx.shake(0.8); }
        K.sfx(full.length >= 3 ? "gold" : "coin");
        hud();
        cur = null; breaking = { rows: full, t: 0 };   // 금 간 그림을 잠깐 보여 준 뒤 깨짐
        return;
      }
      spawn();
    }
    /* 금 간 옹기 그림을 3×3 조각으로 나눠 흩뿌리고 줄을 지움 */
    function shatter() {
      var L = layout();
      breaking.rows.forEach(function (y) {
        for (var x = 0; x < COLS; x++) {
          var n = grid[y][x];
          for (var q = 0; q < 9; q++) {
            var qx = q % 3, qy = (q / 3) | 0;
            shards.push({ n: n, qx: qx, qy: qy, x: L.x + (x + (qx + 0.5) / 3) * L.c, y: L.y + (y + (qy + 0.5) / 3) * L.c, vx: (Math.random() - 0.5) * L.c * 9, vy: -Math.random() * L.c * 9, rot: 0, vr: (Math.random() - 0.5) * 14, t: 0, s: L.c / 3 });
          }
        }
      });
      breaking.rows.forEach(function (y) { grid.splice(y, 1); grid.unshift(new Array(COLS).fill(null)); });
      breaking = null;
      spawn();
    }
    function hud() { s.hudSet("lines", lines + "줄"); s.hudSet("score", Math.min(1000, score) + "점"); }
    function layout() {
      var bottom = s.controls.classList.contains("ctl-over") ? s.controls.offsetHeight + 18 : 0;
      var top = K.isPhone() ? 0 : 32;
      var c = Math.floor(Math.min((s.H - top - bottom - 16) / ROWS, (s.W * (K.isPhone() ? 0.72 : 0.68)) / COLS));
      var bw = c * COLS, side = Math.max(c * (K.isPhone() ? 3.1 : 4), 70);
      var x = Math.floor((s.W - bw - side - 10) / 2);
      return { c: c, x: x, y: top + Math.floor((s.H - top - bottom - c * ROWS) / 2), sx: x + bw + 10, side: side };
    }
    function update(dt) {
      if (over) return;
      T += dt;
      shards.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.s * 90 * dt; p.rot += p.vr * dt; });
      shards = shards.filter(function (p) { return p.t < 0.7; });
      fx.update(dt);
      if (breaking) { breaking.t += dt; if (breaking.t >= BREAK_T) shatter(); return; }
      var g = grav(T);
      fallT += dt;
      var below = { t: cur.t, x: cur.x, y: cur.y + 1, r: cur.r };
      if (fits(below)) { lockT = 0; if (fallT >= g) { fallT = 0; cur = below; } }
      else { lockT += dt; if (lockT > 0.45) { lockT = 0; lock(); } }
      flash.forEach(function (f) { f.t += dt; });
      flash = flash.filter(function (f) { return f.t < 0.4; });
      s.hudSet("speed", "속도 " + (1 + Math.round((0.8 - g) / 0.62 * 9)));
    }
    function jar(n, x, y, c, alpha, crack) {
      var im = SP[ONGGI[n] + (crack ? "_crack" : "")];
      if (!im || !im.ok) { if (!im) K.need(ctx, x, y, c, c, ONGGI[n]); return; }
      ctx.save(); if (alpha) ctx.globalAlpha = alpha;
      ctx.drawImage(im, 2, 2, im.width - 4, im.height - 4, x, y, c, c);   // 칸을 꽉 채움(틈 없이 벽처럼)
      ctx.restore();
    }
    function piece(t, cx, cy, c) {   // 다음·보관 칸에 작게
      var cs = SHAPES[t];
      var minx = Math.min.apply(null, cs.map(function (q) { return q[0]; })), maxx = Math.max.apply(null, cs.map(function (q) { return q[0]; }));
      var miny = Math.min.apply(null, cs.map(function (q) { return q[1]; })), maxy = Math.max.apply(null, cs.map(function (q) { return q[1]; }));
      cs.forEach(function (q) { jar(JAR[t], cx + (q[0] - (minx + maxx + 1) / 2) * c, cy + (q[1] - (miny + maxy + 1) / 2) * c, c); });
    }
    function draw() {
      var W = s.W, H = s.H, L = layout(), c = L.c;
      ctx.save();
      fx.applyShake(ctx);
      K.cover(ctx, SP.bg_hongseong_cave && SP.bg_hongseong_cave.ok ? SP.bg_hongseong_cave : null, W, H);
      // 쌓는 자리: 어둡게(토굴 안쪽)
      ctx.fillStyle = "rgba(20,12,6,.62)";
      ctx.fillRect(L.x, L.y, c * COLS, c * ROWS);
      // 옅은 칸 줄과 나무색 틀(어디까지가 쌓는 자리인지)
      ctx.strokeStyle = "rgba(255,236,200,.08)"; ctx.lineWidth = 1;
      for (var gx = 1; gx < COLS; gx++) { ctx.beginPath(); ctx.moveTo(L.x + gx * c + 0.5, L.y); ctx.lineTo(L.x + gx * c + 0.5, L.y + c * ROWS); ctx.stroke(); }
      ctx.strokeStyle = "#8a5a2c"; ctx.lineWidth = Math.max(3, c * 0.09); ctx.strokeRect(L.x - ctx.lineWidth / 2, L.y - ctx.lineWidth / 2, c * COLS + ctx.lineWidth, c * ROWS + ctx.lineWidth);
      // 다음·보관 칸 바탕
      var bh = c * 3.6; ctx.fillStyle = "rgba(20,12,6,.55)";
      [L.y, L.y + bh + c * 0.3].forEach(function (by) { ctx.fillRect(L.sx, by, L.side, bh); ctx.lineWidth = Math.max(2, c * 0.05); ctx.strokeRect(L.sx, by, L.side, bh); });
      for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) if (grid[y][x]) jar(grid[y][x], L.x + x * c, L.y + y * c, c, 0, breaking && breaking.rows.indexOf(y) >= 0);
      shards.forEach(function (p) {
        var im = SP[ONGGI[p.n] + "_crack"];
        if (!im || !im.ok) return;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.t / 0.7); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.drawImage(im, p.qx * im.width / 3, p.qy * im.height / 3, im.width / 3, im.height / 3, -p.s / 2, -p.s / 2, p.s, p.s);
        ctx.restore();
      });
      flash.forEach(function (f) { K.spr(ctx, SP.sparkle_gold, L.x + c * COLS / 2, L.y + (f.y + 0.5) * c, c * 2 * (1 + f.t * 2), null, { alpha: 1 - f.t / 0.4 }); });
      if (cur) {
        // 떨어질 자리(흐리게) + 지금 블록
        var gh = { t: cur.t, x: cur.x, y: cur.y, r: cur.r };
        while (fits({ t: gh.t, x: gh.x, y: gh.y + 1, r: gh.r })) gh.y++;
        cells(gh).forEach(function (q) { if (q[1] >= 0) jar(JAR[cur.t], L.x + q[0] * c, L.y + q[1] * c, c, 0.25); });
        cells(cur).forEach(function (q) { if (q[1] >= 0) jar(JAR[cur.t], L.x + q[0] * c, L.y + q[1] * c, c); });
      }
      // 오른쪽: 다음 / 보관 / 토굴 온도(승인 사실)
      var fs = Math.max(13, Math.round(c * 0.5)), pc = Math.min(c * 0.8, L.side / 4.6);
      K.text(ctx, "다음", L.sx + L.side / 2, L.y + fs, fs);
      if (next) piece(next, L.sx + L.side / 2, L.y + bh * 0.62, pc);
      K.text(ctx, "보관 (C)", L.sx + L.side / 2, L.y + bh + c * 0.3 + fs, fs);
      if (held) piece(held, L.sx + L.side / 2, L.y + bh + c * 0.3 + bh * 0.62, pc);
      K.text(ctx, "토굴 안", L.sx + L.side / 2, L.y + c * ROWS - fs * 2.4, Math.round(fs * 0.85));
      K.text(ctx, "14~15℃", L.sx + L.side / 2, L.y + c * ROWS - fs * 1.1, Math.round(fs * 0.85), { color: "#C8F0A8" });
      fx.draw(ctx);
      ctx.restore();
      if (T < 3) K.text(ctx, "한 줄을 가득 채우면 사라져요!", L.x + c * COLS / 2, L.y + c * 4, Math.round(Math.max(13, c * 0.65)));
      if (T >= 10 && T < 11) K.text(ctx, "점점 빨라져요!", L.x + c * COLS / 2, L.y + c * 4, Math.round(Math.max(14, c * 0.9)), { color: "#FFB4A8" });
    }

    next = draw7();
    spawn();
    if (K.ff()) {
      // 빨리 감기: 아무렇게나 쌓되, 가장 낮은 자리로 바로 내림
      var ffT = 0;
      K.fastForward(function (dt) {
        update(dt); ffT += dt;
        if (ffT > 0.6 && cur) {
          ffT = 0;
          var best = null, bestY = -1;
          for (var r = 0; r < 4; r++) for (var x = -2; x < COLS; x++) {
            var p = { t: cur.t, x: x, y: cur.y, r: r };
            if (!fits(p)) continue;
            while (fits({ t: p.t, x: p.x, y: p.y + 1, r: p.r })) p.y++;
            var lowY = Math.min.apply(null, cells(p).map(function (q) { return q[1]; }));
            if (lowY > bestY) { bestY = lowY; best = p; }
          }
          if (best) { cur = best; lock(); }
        }
      }, K.ff());
    }
    var loop = K.loop(function (dt) { update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, function () {
      over = true;
      api.say("항아리 " + lines + "줄을 채웠어요! 새우젓이 잘 익겠어요!", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    api.say("←→ 옮기기, ↑ 돌리기, 스페이스 바로 내리기, C 보관. 한 줄을 채우면 사라져요!", "point");
  }

  /* 난이도 값. k = 1초에 내려오는 칸 수 */
  run.diffAt = function (t) { var g = grav(t); return { k: +(1 / g).toFixed(2), sec: +g.toFixed(2) }; };

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.stack = run;
})();
