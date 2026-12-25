/* =========================================================
   미션 틀: seashoot — 남당항 바다 지키기(홍성 1판, 세로 화면)
   바다(bg_hongseong_sea, 세로로 이어지는 그림)가 흐르고, 배(boat)가 아래쪽에서 자유롭게 움직임.
   물대포는 저절로 물(water_shot: water_cannon 그림의 물방울을 잘라 씀)을 뿜음.
   - 쓰레기(can, plastic_bag): 물에 맞으면 치워짐 +20
   - 해파리(jellyfish): 물에 맞으면 뒤로 밀려나고, 두 번 맞으면 멀리 헤엄쳐 감 +15 (해치지 않음)
   - 대하(daeha)·새조개(saejogae): 물은 그냥 지나감(해치지 않음). 배로 닿으면 그물(net)로 받음 +40
   - 쓰레기·해파리에 배가 부딪히면 -30, 1초 무적
   조작: 방향키/WASD 누르고 있기, 화면을 누르고 끌기(배가 따라옴)
   난이도: 처음 10초는 드문드문·천천히. 그 뒤 40초 동안 나오는 간격 1.0 → 0.35초, 내려오는 속도 0.12 → 0.30(화면 높이/초),
           쓰레기·해파리 비율 55% → 75%, 20초 뒤부터 좌우로 흔들리며 내려옴
   점수: 0~1000. 60초
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;

  function D(t) { return K.ramp(t, { easy: 10, ramp: 40 }) * Math.min(1, Math.max(0, (t - 8) / 6)); }
  function gap(t) { return K.lerp(1.0, 0.35, D(t)); }
  function fall(t) { return K.lerp(0.12, 0.30, D(t)); }
  function badP(t) { return K.lerp(0.55, 0.75, D(t)); }

  function run(api, cfg) {
    var DUR = cfg.durationSec || 60;
    var s = K.stage6(api, { aspect: 1.25, aspectPhone: 1.5, vh: 0.76 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "catch", icon: "net", text: "그물 0" },
      { id: "clean", icon: "can", text: "치움 0" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var SP = K.sprites(["bg_hongseong_sea", "boat", "net", "water_shot", "can", "plastic_bag", "jellyfish", "daeha", "saejogae"]);
    var fx = K.fx6();
    var P = K.pointer(s.canvas, s);
    var keys = { l: 0, r: 0, u: 0, d: 0 };
    function hk(k) { return function (on) { keys[k] = on ? 1 : 0; }; }
    var unkey = K.keys({ _hold: true, ArrowLeft: hk("l"), ArrowRight: hk("r"), ArrowUp: hk("u"), ArrowDown: hk("d"),
      a: hk("l"), d: hk("r"), w: hk("u"), s: hk("d"), A: hk("l"), D: hk("r"), W: hk("u"), S: hk("d") });
    api.cleanup(unkey);
    function releaseInput() { keys.l = keys.r = keys.u = keys.d = 0; P.down = false; P.taps.length = 0; target = null; }
    window.addEventListener("blur", releaseInput);
    document.addEventListener("visibilitychange", releaseInput);
    api.cleanup(function () {
      window.removeEventListener("blur", releaseInput);
      document.removeEventListener("visibilitychange", releaseInput);
    });
    K.holdButtons(s.controls, [{ id: "l", label: "◀" }, { id: "u", label: "▲" }, { id: "d", label: "▼" }, { id: "r", label: "▶" }], function (id, on) { keys[id] = on ? 1 : 0; });

    var target = null;
    var boat = { x: 0.5, y: 0.84, safe: 0, net: 0 }, shots = [], objs = [], T = 0, spawnT = 0.8, shotT = 0, score = 0, caught = 0, cleaned = 0, over = false;
    var KIND = {
      can: { bad: true, hp: 1, img: "can", size: 0.075, pts: 20 },
      bag: { bad: true, hp: 1, img: "plastic_bag", size: 0.085, pts: 20 },
      jelly: { bad: true, hp: 2, img: "jellyfish", size: 0.09, pts: 15, jelly: true },
      daeha: { good: true, img: "daeha", size: 0.085, pts: 40 },
      clam: { good: true, img: "saejogae", size: 0.08, pts: 40 }
    };
    function base() { return Math.min(s.W, s.H); }
    function spawn() {
      var r = Math.random(), k;
      if (T > 2 && r < badP(T)) { var b = Math.random(); k = b < 0.35 ? "can" : b < 0.7 ? "bag" : "jelly"; }
      else k = Math.random() < 0.5 ? "daeha" : "clam";
      var x = 0.08 + Math.random() * 0.84;
      objs.push({ k: k, x: x, x0: x, y: -0.06, vy: fall(T) * (0.8 + Math.random() * 0.4), hp: KIND[k].hp, push: 0,
                  wob: T > 20 / K.TS ? K.lerp(0, 0.08, D(T)) : 0, ph: Math.random() * 6, rot: (Math.random() - 0.5) * 0.4 });
    }
    function hud() { s.hudSet("catch", "그물 " + caught); s.hudSet("clean", "치움 " + cleaned); s.hudSet("score", Math.min(1000, score) + "점"); }
    function update(dt) {
      T += dt;
      var b = base();
      var vx = keys.r - keys.l, vy = keys.d - keys.u;
      if (P.taps.length) {
        target = P.taps.pop();
        P.taps.length = 0;
      }
      if (P.down) target = { x: P.x, y: P.y };
      if (vx || vy) target = null;
      if (target) {
        var tx = U.clamp(target.x / s.W, 0.09, 0.91) - boat.x;
        var ty = U.clamp(target.y / s.H - 0.06, 0.55, 0.9) - boat.y;
        if (Math.abs(tx) < 0.01 && Math.abs(ty) < 0.01) target = null;
        vx = Math.abs(tx) > 0.01 ? U.clamp(tx * 10, -1, 1) : 0; vy = Math.abs(ty) > 0.01 ? U.clamp(ty * 10, -1, 1) : 0;
      }
      boat.x = U.clamp(boat.x + vx * 0.8 * dt, 0.09, 0.91);
      boat.y = U.clamp(boat.y + vy * 0.6 * dt, 0.55, 0.9);
      if (boat.safe > 0) boat.safe -= dt;
      if (boat.net > 0) boat.net -= dt;
      shotT -= dt;
      if (shotT <= 0) { shots.push({ x: boat.x, y: boat.y - 0.06 }); shotT = 0.2; }
      shots.forEach(function (o) { o.y -= 1.3 * dt; if (o.y < -0.05) o.dead = true; });
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = gap(T); }
      objs.forEach(function (o) {
        var K2 = KIND[o.k];
        if (o.leave) { o.x += o.leave * dt * 0.6; o.y -= dt * 0.1; if (o.x < -0.1 || o.x > 1.1) o.dead = true; return; }
        if (o.push > 0) { o.push -= dt; o.y -= dt * 0.45; } else o.y += o.vy * dt;
        if (o.wob) o.x = U.clamp(o.x0 + Math.sin(T * 2 + o.ph) * o.wob, 0.05, 0.95);
        if (o.y > 1.08) o.dead = true;
        var px = o.x * s.W, py = o.y * s.H, rad = K2.size * b * 0.5;
        // 물 맞음(생물인 대하·새조개는 그냥 지나감)
        if (K2.bad) shots.forEach(function (w) {
          if (w.dead || o.dead || o.leave) return;
          if (Math.abs(w.x * s.W - px) < rad && Math.abs(w.y * s.H - py) < rad * 1.2) {
            w.dead = true;
            o.hp--;
            if (K2.jelly) {
              if (o.hp <= 0) { o.leave = o.x < 0.5 ? -1 : 1; score += K2.pts; cleaned++; fx.judge(px, Math.max(45, py - 24), "good", "+" + K2.pts); K.sfx("coin"); }
              else { o.push = 0.35; fx.burst(px, py, 3); K.sfx("pop"); }
            } else if (o.hp <= 0) {
              o.dead = true; score += K2.pts; cleaned++;
              fx.burst(px, py, 7); fx.judge(px, Math.max(45, py - 24), "good", "+" + K2.pts); K.sfx("coin");
            }
            hud();
          }
        });
        // 배에 닿음
        var bx = boat.x * s.W, by = boat.y * s.H;
        if (!o.dead && !o.leave && Math.abs(bx - px) < rad + b * 0.05 && Math.abs(by - py) < rad + b * 0.05) {
          if (K2.good) {
            o.dead = true; score += K2.pts; caught++; boat.net = 0.4;
            fx.burst(px, py, 8, "gold"); fx.judge(px, py - 28, "great", (o.k === "daeha" ? "대하" : "새조개") + " +" + K2.pts); K.sfx("gold");
          } else if (boat.safe <= 0) {
            var loss = Math.min(score, 30);
            boat.safe = 1; score -= loss;
            fx.shake(1); api.shake(); K.sfx("bad");
            fx.judge(bx, by - 44, "miss", loss ? "-" + loss : "");
            if (!K2.jelly) o.dead = true; else o.leave = o.x < 0.5 ? -1 : 1;
          }
          hud();
        }
      });
      shots = shots.filter(function (o) { return !o.dead; });
      objs = objs.filter(function (o) { return !o.dead; });
      fx.update(dt);
    }
    function draw() {
      var W = s.W, H = s.H, b = base();
      ctx.save();
      fx.applyShake(ctx);
      K.tileY(ctx, SP.bg_hongseong_sea, W, H, T * H * 0.12);
      objs.forEach(function (o) {
        var K2 = KIND[o.k];
        K.spr(ctx, SP[K2.img], o.x * W, o.y * H, K2.size * b, null, { rot: o.rot + (o.leave ? Math.sin(T * 8) * 0.2 : 0), flip: o.leave > 0, name: K2.img });
      });
      shots.forEach(function (o) { K.spr(ctx, SP.water_shot, o.x * W, o.y * H, b * 0.03, null, { name: "water_shot" }); });
      var bw = b * 0.16;
      K.spr(ctx, SP.boat, boat.x * W, boat.y * H, bw, null, { alpha: boat.safe > 0 && Math.floor(T * 12) % 2 ? 0.45 : 1, name: "boat" });
      if (boat.net > 0) K.spr(ctx, SP.net, boat.x * W, boat.y * H - bw * 0.45, bw * 0.75, null, { alpha: Math.min(1, boat.net * 3) });
      fx.draw(ctx);
      ctx.restore();
      if (T < 3) K.text(ctx, "쓰레기는 물로 치우고, 대하·새조개는 배로 받아요!", W / 2, H * 0.08, Math.round(Math.max(13, W / 30)));
      if (T >= 10 && T < 11) K.text(ctx, "물살이 빨라져요!", W / 2, H * 0.08, Math.round(Math.max(15, W / 20)), { color: "#FFB4A8" });
    }
    if (K.ff()) K.fastForward(function (dt) {
      // 빨리 감기: 가장 가까운 대하·새조개 쪽으로
      var g = objs.filter(function (o) { return KIND[o.k].good && o.y < boat.y; }).sort(function (p, q) { return q.y - p.y; })[0];
      keys.l = keys.r = 0;
      if (g) { if (g.x > boat.x + 0.02) keys.r = 1; else if (g.x < boat.x - 0.02) keys.l = 1; }
      update(dt);
    }, K.ff());
    keys.l = keys.r = 0;
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, function () {
      over = true;
      api.say("바다를 " + cleaned + "번 깨끗이 하고 해산물 " + caught + "개를 받았어요!", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    api.say("물은 저절로 나가요. 쓰레기는 치우고, 해파리는 밀어내고, 대하·새조개는 배로 받아요!", "point");
  }

  /* 난이도 값. k = 1초에 나오는 수 × 내려오는 속도 × 10 */
  run.diffAt = function (t) { return { k: +((1 / gap(t)) * fall(t) * 10).toFixed(2), gap: +gap(t).toFixed(2), fall: +fall(t).toFixed(2), bad: +badP(t).toFixed(2), wobble: t > 20 / K.TS }; };

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.seashoot = run;
})();
