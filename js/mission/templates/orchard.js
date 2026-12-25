/* =========================================================
   미션 틀: orchard — 사과 수확 러시(예산 1판)
   위에서 내려다본 과수원(bg_yesan_orchard). 토끼가 돌아다니며 잘 익은 사과를 따고 벌레 사과는 피함.
   조작: 방향키/WASD, 또는 화면을 누르고 있으면 그쪽으로 걸어감
   난이도(K.ramp): 처음 10초는 사과가 천천히·오래 나오고 벌레 사과가 적고 가만히 있음.
                   그 뒤 40초 동안 사과가 빨리 사라지고, 벌레 사과가 많아지고 토끼 쪽으로 기어 옴.
   점수: 사과 +25, 황금 사과 +80, 벌레 사과 -40(잠깐 어지러움). 연속 수확 보너스. 0~1000
   그림: bg_yesan_orchard, apple, apple_gold, apple_bug, apple_basket, hero_*, sparkle_* (모두 v6)
   cfg: durationSec(60), easySec(10), rampSec(40)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;

  function run(api, cfg) {
    var DUR = cfg.durationSec || 60;
    var s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.3, vh: 0.76 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "basket", icon: "apple_basket", text: "0개" },
      { id: "score", icon: "ui_coin", text: "0점" },
      { id: "combo", icon: "sparkle_gold", text: "연속 0" }
    ]);
    var SP = K.sprites(["bg_yesan_orchard", "apple", "apple_gold", "apple_bug", "hero_12", "hero_15"].concat(K.heroIds()));
    var fx = K.fx6();
    var P = K.pointer(s.canvas, s);
    var keys = { l: 0, r: 0, u: 0, d: 0 };
    function hk(k) { return function (on) { keys[k] = on ? 1 : 0; }; }
    var unkey = K.keys({ _hold: true, ArrowLeft: hk("l"), ArrowRight: hk("r"), ArrowUp: hk("u"), ArrowDown: hk("d"),
      a: hk("l"), d: hk("r"), w: hk("u"), s: hk("d"), A: hk("l"), D: hk("r"), W: hk("u"), S: hk("d") });
    api.cleanup(unkey);
    function releaseInput() { keys.l = keys.r = keys.u = keys.d = 0; P.down = false; P.taps.length = 0; goal = null; }
    window.addEventListener("blur", releaseInput);
    document.addEventListener("visibilitychange", releaseInput);
    api.cleanup(function () {
      window.removeEventListener("blur", releaseInput);
      document.removeEventListener("visibilitychange", releaseInput);
    });

    var hero = { x: 0.5, y: 0.6, dx: 0, dy: 1, moving: false, stun: 0, pick: 0 };   // 0~1 좌표
    var walker = K.heroWalker({ dir: "down" });   // 9차 [6]: 바라보는 방향 기억
    var goal = null, arrived = true;   // 화면을 눌러 걸을 때 목표에 닿았는지(닿은 뒤 조금 더 멀어져야 다시 걸음 — 제자리 흔들림 없음)
    var apples = [], T = 0, score = 0, got = 0, combo = 0, lastPick = -9, spawnT = 0, over = false;
    var diffLog = [];

    function base() { return Math.min(s.W, s.H); }
    function D() { return K.ramp(T, { easy: cfg.easySec || 10, ramp: cfg.rampSec || 40 }); }
    function spawn() {
      var d = D();
      var r = Math.random();
      var bugP = T < 3 ? 0 : T < 10 ? 0.1 : K.lerp(0.12, 0.4, d), goldP = 0.07;
      var kind = r < bugP ? "bug" : r < bugP + goldP ? "gold" : "apple";
      for (var tries = 0; tries < 12; tries++) {
        var x = 0.07 + Math.random() * 0.86, y = 0.19 + Math.random() * 0.73;
        var far = Math.hypot((x - hero.x) * s.W, (y - hero.y) * s.H) > base() * 0.22;
        var free = apples.every(function (a) { return Math.hypot((a.x - x) * s.W, (a.y - y) * s.H) > base() * 0.1; });
        if (far && free) {
          apples.push({ x: x, y: y, kind: kind, t: 0, life: kind === "gold" ? K.lerp(3.5, 2.2, d) : K.lerp(6.5, 3.2, d), seed: Math.random() * 6 });
          return;
        }
      }
    }

    function pickUp(a) {
      a.dead = true;
      var px = a.x * s.W, py = a.y * s.H;
      if (a.kind === "bug") {
        var loss = Math.min(score, 40);
        score -= loss;
        combo = 0;
        hero.stun = 0.7;
        fx.burst(px, py, 5, "ink");
        fx.judge(px, py - 34, "miss", loss ? "-" + loss : "");
        fx.shake(0.8);
        api.shake();
        api.toast("벌레 사과는 피해요", false);
        K.sfx("bad");
      } else {
        combo = T - lastPick < 1.6 ? combo + 1 : 1;
        lastPick = T;
        var add = (a.kind === "gold" ? 80 : 25) + Math.min(5, combo - 1) * 3;
        score += add;
        got++;
        hero.pick = 0.3;
        fx.burst(px, py, a.kind === "gold" ? 10 : 6, a.kind === "gold" ? "gold" : "");
        if (combo >= 3 && combo % 3 === 0) { fx.ring(px, py, 110); fx.judge(px, py - 34, "combo", combo + " · +" + add); }
        else fx.judge(px, py - 34, a.kind === "gold" ? "great" : "good", "+" + add);
        K.sfx(a.kind === "gold" ? "gold" : "coin");
      }
      s.hudSet("basket", got + "개");
      s.hudSet("score", score + "점");
      s.hudSet("combo", "연속 " + combo);
    }

    function update(dt) {
      T += dt;
      var d = D();
      // 사과 나오기: 처음엔 1.3초마다, 어려워지면 0.5초마다. 한 번에 최대 4 → 9개
      spawnT -= dt;
      var maxOn = Math.round(K.lerp(4, 9, d));
      if (spawnT <= 0) { if (apples.length < maxOn) spawn(); spawnT = K.lerp(1.3, 0.5, d); }
      // 토끼 움직임
      var vx = keys.r - keys.l, vy = keys.d - keys.u;
      if (P.taps.length) {
        goal = P.taps.pop();
        P.taps.length = 0;
        arrived = false;
      }
      if (P.down) goal = { x: P.x, y: P.y };
      if (vx || vy) goal = null;
      if (goal) {
        var tx = U.clamp(goal.x / s.W, 0.08, 0.92) - hero.x;
        var ty = U.clamp(goal.y / s.H, 0.17, 0.95) - hero.y;
        var dist = Math.hypot(tx * s.W, ty * s.H);
        // 9차 [6]: 목표에 닿으면(0.03) 멈추고, 0.06 넘게 멀어져야 다시 걸음
        if (arrived ? dist > base() * 0.06 : dist > base() * 0.03) { arrived = false; vx = tx * s.W / dist; vy = ty * s.H / dist; }
        else { arrived = true; goal = null; }
      } else arrived = true;
      var len = Math.hypot(vx, vy);
      hero.moving = len > 0 && hero.stun <= 0;
      if (hero.stun > 0) hero.stun -= dt;
      if (hero.pick > 0) hero.pick -= dt;
      if (hero.moving) {
        var sp = base() * 0.62;
        hero.x = U.clamp(hero.x + vx / len * sp * dt / s.W, 0.08, 0.92);
        hero.y = U.clamp(hero.y + vy / len * sp * dt / s.H, 0.17, 0.95);
        hero.dx = vx; hero.dy = vy;
      }
      walker.update(vx, vy, hero.moving, dt, 1);
      if (run.trace) run.trace.push(walker.pose().id + (walker.pose().flip ? "<" : ">") + walker.dir);
      // 사과
      var bugSpeed = T >= 10 && d > 0 ? K.lerp(0.05, 0.24, d) * base() : 0;
      apples.forEach(function (a) {
        a.t += dt;
        if (a.kind === "bug" && bugSpeed > 0 && a.t > 0.6) {
          var ax = hero.x * s.W - a.x * s.W, ay = hero.y * s.H - a.y * s.H, al = Math.hypot(ax, ay) || 1;
          a.x += ax / al * bugSpeed * dt / s.W;
          a.y += ay / al * bugSpeed * dt / s.H;
        }
        if (a.t > a.life) a.dead = true;
        var hit = Math.hypot((a.x - hero.x) * s.W, (a.y - (hero.y - 0.02)) * s.H) < base() * 0.075;
        if (!a.dead && hit && hero.stun <= 0 && a.t > 0.25) pickUp(a);
      });
      apples = apples.filter(function (a) { return !a.dead; });
      fx.update(dt);
      if (Math.floor(T) % 10 === 0 && !diffLog[Math.floor(T)]) diffLog[Math.floor(T)] = { t: Math.floor(T), d: +d.toFixed(2), spawn: +K.lerp(1.3, 0.5, d).toFixed(2), life: +K.lerp(6.5, 3.2, d).toFixed(1), bug: +K.lerp(0.12, 0.4, d).toFixed(2) };
    }

    function draw() {
      var W = s.W, H = s.H, b = base();
      ctx.save();
      fx.applyShake(ctx);
      K.cover(ctx, SP.bg_yesan_orchard && SP.bg_yesan_orchard.ok ? SP.bg_yesan_orchard : null, W, H);
      // 사과(나타날 때 톡 커지고, 사라지기 1초 전부터 깜빡)
      apples.slice().sort(function (p, q) { return p.y - q.y; }).forEach(function (a) {
        var grow = Math.min(1, a.t / 0.25);
        var blink = a.life - a.t < 1 && Math.floor(a.t * 8) % 2 === 0;
        var size = b * (a.kind === "gold" ? 0.095 : 0.085) * (0.4 + 0.6 * grow) * (1 + Math.sin(T * 5 + a.seed) * 0.04);
        var im = a.kind === "bug" ? SP.apple_bug : a.kind === "gold" ? SP.apple_gold : SP.apple;
        K.spr(ctx, im, a.x * W, a.y * H, size, null, { alpha: blink ? 0.45 : 1, name: "apple" });
        if (a.kind === "gold" && Math.random() < 0.08) fx.burst(a.x * W, a.y * H, 1, "gold");
      });
      // 토끼
      var hh = b * 0.17, pose;
      if (hero.stun > 0) pose = { id: "hero_12", flip: false };
      else if (hero.pick > 0) pose = { id: "hero_15", flip: false };
      else pose = walker.pose();
      var im2 = SP[pose.id];
      K.spr(ctx, im2, hero.x * W, hero.y * H - hh * 0.45, K.wAt(im2, hh), hh, { flip: pose.flip, name: pose.id, rot: hero.stun > 0 ? Math.sin(T * 30) * 0.15 : 0 });
      fx.draw(ctx);
      ctx.restore();
      if (T < 2.5) K.text(ctx, "잘 익은 사과를 따요! 벌레 사과는 피해요", W / 2, H * 0.08, Math.round(Math.max(16, W / 34)));
      if (T >= 10 && T < 11) K.text(ctx, "벌레 사과가 기어 와요!", W / 2, H * 0.08, Math.round(Math.max(16, W / 30)), { color: "#FFB4A8" });
    }

    if (K.ff()) K.fastForward(update, K.ff());
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) {
      if (left === 10) api.say("10초 남았어요! 빨리빨리!", "point");
    }, function () {
      over = true;
      api.say("바구니에 사과 " + got + "개! 잘했어요!", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    api.say("방향키나 화면을 눌러 토끼를 움직여요. 사과 +25, 황금 사과 +80, 벌레 사과 -40!", "basket");
    run.last = { diff: function () { return diffLog.filter(Boolean); } };
  }

  /* 난이도 값(tests.html·보고서용). k = 대표 값(클수록 어려움): 1초에 나오는 사과 수 */
  run.diffAt = function (t, cfg) {
    cfg = cfg || {};
    var d = K.ramp(t, { easy: cfg.easySec || 10, ramp: cfg.rampSec || 40 });
    return { k: +(1 / K.lerp(1.3, 0.5, d)).toFixed(2), gap: +K.lerp(1.3, 0.5, d).toFixed(2), life: +K.lerp(6.5, 3.2, d).toFixed(1),
             bug: +K.lerp(0.12, 0.4, d).toFixed(2), bugSpeed: t >= 10 && d > 0 ? +K.lerp(0.05, 0.24, d).toFixed(2) : 0, maxOn: Math.round(K.lerp(4, 9, d)) };
  };
  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.orchard = run;
})();
