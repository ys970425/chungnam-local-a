/* =========================================================
   미션 틀: rhythm — 호두과자 리듬(천안 2판)
   빵집(bg_cheonan_bakery) 위 4줄. 줄마다 재료 그림(반죽 mold_dough / 팥 mold_redbean / 호두 walnut / 굽기 mold_baked)이
   내려오고, 맞춤 고리(beat_ring)에 닿을 때 그 줄을 누름. 순서는 정해져 있지 않고 무작위(같은 줄 3번 연속 없음).
   조작: D F J K 키, 캔버스의 줄을 누르기, 아래 단추 4개
   판정: ±0.07초 PERFECT!(1점), ±0.15초 GOOD(0.6점), 놓치면 MISS (9차 [4])
   난이도: 처음 10초는 박자 80bpm·한 번에 하나. 그 뒤 40초 동안 박자 80 → 150bpm,
           두 줄 동시 누르기(화음) 0 → 35%, 연타(같은 줄 반 박자 3번) 0 → 25%, 내려오는 시간 1.8 → 1.15초
   점수: (얻은 판정 점수 ÷ 지나간 재료 수) × 1000. 재료 8개를 맞히면 호두과자 하나 완성(HUD)
   cfg: durationSec(60)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;

  function D(t) { return K.ramp(t, { easy: 15 / (K.LV && K.LV.easyMul || 1), ramp: 40 }); }
  function bpm(t) { return K.lerp(80, 150, D(t)); }
  function chordP(t) { return K.lerp(0, 0.35, D(t)); }
  function rapidP(t) { var d = D(t); return d > 0.2 ? K.lerp(0, 0.25, d) : 0; }
  function travel(t) { return K.lerp(1.8, 1.15, D(t)); }

  function run(api, cfg) {
    var DUR = cfg.durationSec || 60;
    var windowSec = cfg.level === "beginner" ? 0.21 : cfg.level === "hard" ? 0.13 : 0.16;
    var LANES = [
      { name: "반죽", img: "mold_dough", keys: ["d", "D", "1"] },
      { name: "팥", img: "mold_redbean", keys: ["f", "F", "2"] },
      { name: "호두", img: "walnut", keys: ["j", "J", "3"] },
      { name: "굽기", img: "mold_baked", keys: ["k", "K", "4"] }
    ];
    var s = K.stage6(api, { aspect: 1.15, aspectPhone: 1.35, vh: 0.72 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "cakes", icon: "mold_baked", text: "호두과자 0개" },
      { id: "combo", icon: "star_burst", text: "연속 0" },
      { id: "acc", icon: "ui_star", text: "정확도 -" }
    ]);
    var SP = K.sprites(["bg_cheonan_bakery", "beat_ring", "mold_dough", "mold_redbean", "walnut", "mold_baked", "star_burst", "sparkle_small"]);
    var fx = K.fx6();
    var press = [0, 0, 0, 0];

    LANES.forEach(function (ln, i) {
      var b = el("button", { class: "btn kit-btn", type: "button", "aria-label": K.sub(ln.name) + " 줄" }, [K.GRAY ? el("span", { class: "hud-icon gray-icon" }) : U.img(ln.img, "", "kit-btn-img"), el("span", { text: K.sub(ln.name) })]);
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); hit(i); });
      s.controls.appendChild(b);
    });
    var km = {};
    LANES.forEach(function (ln, i) { ln.keys.forEach(function (k) { km[k] = function () { hit(i); }; }); });
    var unkey = K.keys(km);
    api.cleanup(unkey);
    s.canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      var p = s.toLocal(e);
      hit(U.clamp(Math.floor(p.x / (s.W / 4)), 0, 3));
    });

    var notes = [], T = 0, nextBeat = 1.2, lastLane = -1, sameRun = 0;
    var earned = 0, judged = 0, hits = 0, combo = 0, best = 0, cakes = 0, over = false;
    function hitY() { return s.H * (s.controls.classList.contains("ctl-over") ? 0.74 : 0.82); }
    function pickLane(except) {
      for (var k = 0; k < 20; k++) {
        var l = Math.floor(Math.random() * 4);
        if (except && except.indexOf(l) >= 0) continue;
        if (l === lastLane && sameRun >= 2) continue;     // 같은 줄 3번 연속 없음
        sameRun = l === lastLane ? sameRun + 1 : 1;
        lastLane = l;
        return l;
      }
      return (lastLane + 1) % 4;
    }
    function addNote(lane, at) { if (at + windowSec < DUR) notes.push({ lane: lane, at: at, done: false }); }
    function schedule() {
      // 지금 시각 T 에 "at = T + travel" 에 맞춤 고리에 닿을 재료를 만듦
      var at = T + travel(T);
      var r = Math.random();
      if (T >= 10 && r < rapidP(T)) {
        var l = pickLane();
        var half = 30 / bpm(T);
        addNote(l, at); addNote(l, at + half); addNote(l, at + half * 2);
        nextBeat += 60 / bpm(T) * 1.5;
        return;
      }
      var l1 = pickLane();
      addNote(l1, at);
      if (T >= 10 && Math.random() < chordP(T)) addNote(pickLane([l1]), at);
      nextBeat += 60 / bpm(T);
    }
    function judge(n, kind) {
      n.done = true;
      judged++;
      var x = (n.lane + 0.5) * s.W / 4, y = hitY();
      if (kind === "miss") {
        combo = 0;
        fx.judge(x, y - 44, "miss"); K.sfx("miss");
      } else {
        var v = kind === "perfect" ? 1 : 0.6;
        earned += v; hits++; combo++; best = Math.max(best, combo);
        // 9차 [4]: 판정 글자 그림(PERFECT!·GOOD·MISS·COMBO)
        if (kind === "perfect") { fx.ring(x, y, s.W / 5); fx.judge(x, y - 48, "perfect"); }
        else { fx.burst(x, y, 4); fx.judge(x, y - 48, "good"); }
        if (combo > 0 && combo % 10 === 0) { fx.judge(s.W / 2, s.H * 0.35, "combo", combo); fx.shake(0.3); }
        if (hits % 8 === 0) { cakes++; s.hudSet("cakes", "호두과자 " + cakes + "개", "good"); fx.burst(s.W / 2, s.H * 0.45, 10, "gold"); K.sfx("gold"); }
        K.sfx(kind === "perfect" ? "perfect" : "good");
      }
      s.hudSet("combo", "연속 " + combo);
      s.hudSet("acc", "정확도 " + Math.round(100 * earned / Math.max(1, judged)) + "%");
    }
    function hit(lane) {
      if (over || K.paused) return;
      press[lane] = 0.12;
      var cand = null;
      notes.forEach(function (n) {
        if (n.done || n.lane !== lane) return;
        var dtv = Math.abs(n.at - T);
        if (dtv <= windowSec && (!cand || Math.abs(cand.at - T) > dtv)) cand = n;
      });
      if (cand) judge(cand, Math.abs(cand.at - T) <= 0.07 ? "perfect" : "good");
      else { if (combo) fx.judge((lane + 0.5) * s.W / 4, hitY() - 48, "miss"); combo = 0; s.hudSet("combo", "연속 0"); }
    }

    function update(dt) {
      T += dt;
      for (var i = 0; i < 4; i++) press[i] = Math.max(0, press[i] - dt);
      while (T >= nextBeat && T < DUR - 2) schedule();
      notes.forEach(function (n) { if (!n.done && T - n.at > windowSec) judge(n, "miss"); });
      notes = notes.filter(function (n) { return !n.done || T - n.at < 0.3; });
      fx.update(dt);
    }

    function draw() {
      var W = s.W, H = s.H, lw = W / 4, hy = hitY();
      ctx.save();
      fx.applyShake(ctx);
      K.cover(ctx, SP.bg_cheonan_bakery && SP.bg_cheonan_bakery.ok ? SP.bg_cheonan_bakery : null, W, H);   // 7차: 흐린 판(K.soft)이 이미 어두워 덧막 없앰
      var tr = travel(T), size = Math.min(lw * 0.72, H * 0.11);
      for (var l = 0; l < 4; l++) {
        var cx = (l + 0.5) * lw;
        K.spr(ctx, SP.beat_ring, cx, hy, size * 1.35 * (press[l] > 0 ? 1.15 : 1), null, { alpha: press[l] > 0 ? 1 : 0.8, name: "beat_ring" });
      }
      notes.forEach(function (n) {
        if (n.done) return;
        var k = 1 - (n.at - T) / tr;                       // 0(위) → 1(고리)
        if (k < -0.05) return;
        var y = -size + k * (hy + size);
        K.spr(ctx, SP[LANES[n.lane].img], (n.lane + 0.5) * lw, y, size, null, { name: LANES[n.lane].img });
      });
      fx.draw(ctx);
      ctx.restore();
      var fs = Math.round(Math.max(13, lw * 0.16));
      var over = s.controls.classList.contains("ctl-over");   // 단추가 판 위에 얹힌 화면(4:3 태블릿): 이름은 단추에 있으니 고리 안에 글쇠만(글자 겹침 막기)
      LANES.forEach(function (ln, i) { K.text(ctx, over ? ln.keys[0].toUpperCase() : ln.name + " " + ln.keys[0].toUpperCase(), (i + 0.5) * lw, over ? hy + size * 0.92 : H - fs, fs); });
      if (T < 3) K.text(ctx, "재료가 고리에 닿을 때 눌러요!", W / 2, H * 0.3, Math.round(Math.max(16, W / 22)));
      if (K.at(T, 15)) K.text(ctx, "박자가 빨라져요!", W / 2, H * 0.3, Math.round(Math.max(16, W / 20)), { color: "#FFB4A8" });
      if (K.at(T, 27)) K.text(ctx, "두 줄 동시·연타가 나와요!", W / 2, H * 0.3, Math.round(Math.max(16, W / 22)), { color: "#FFB4A8" });
    }

    if (K.ff()) K.fastForward(function (dt) {
      update(dt);
      notes.forEach(function (n) { if (!n.done && Math.abs(n.at - T) < 0.03 && Math.random() < 0.85) judge(n, Math.random() < 0.6 ? "perfect" : "good"); });
    }, K.ff());
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요! 박자를 놓치지 마요!", "point"); }, function () {
      over = true;
      var pts = judged ? Math.round(1000 * earned / judged) : 0;
      api.say("호두과자 " + cakes + "개 완성! 가장 긴 연속 " + best + "번!", "cheer");
      api.later(function () { api.finish(pts); }, 900);
    });
    api.say("D·F·J·K 키나 줄을 눌러요. 재료 순서는 매번 달라요!", "point");
  }

  /* 난이도 값. k = 1초에 내려오는 재료 수(박자 × (1 + 화음) + 연타) */
  run.diffAt = function (t) {
    var b = bpm(t);
    return { k: +((b / 60) * (1 + chordP(t)) + rapidP(t) * 2).toFixed(2), bpm: Math.round(b), chord: +chordP(t).toFixed(2), rapid: +rapidP(t).toFixed(2), travel: +travel(t).toFixed(2) };
  };

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.rhythm = run;
})();
