/* =========================================================
   미션 틀: inkshoot — 먹물 글자(예산 3판, 세로 화면)
   밤하늘(bg_yesan_night)에서 글자판(ui_square + 글자)이 줄지어 내려옴. 토끼가 아래에서 먹물(ink_drop)을 뿌려
   지금 낱말에 들어가는 글자만 맞혀 모음. (생물을 해치지 않음: 대상은 글자판)
   8차:
   - 자동 발사 없음. "뿌리기" 단추·스페이스·화면 누르기 때만 먹물이 나감. 먹물은 cfg.inkMax 개까지, cfg.inkRefill 초마다 1개씩 다시 참
   - 글자는 무리(4~6장)로 나와 지그재그로 내려오거나, 원을 그리며 돌면서 내려옴(슈팅 게임처럼)
   - 틀린 글자판은 먹물 방울을 아래로 떨어뜨림(약한 탄막). 세기 cfg.dropRate(초급 거의 없음 ~ 고급 피하기 바쁨). 맞으면 -20, 1초 깜빡이며 무적
   - 낱말을 완성하면 화면 가운데 큰 글씨로 낱말과 뜻 한 줄(cfg.meanings — data/missions.js 의 확인된 문장만)
   조작: 방향키/AD 또는 화면을 누른 채 좌우로 끌기(누르는 순간 한 번 뿌림), 스페이스·Enter·단추 = 뿌리기
   난이도(K.ramp): 내려오는 속도 0.07 → 0.16(화면 높이/초), 무리 간격 3.2 → 1.6초, 틀린 글자 비율 45% → 65%
   점수: 맞는 글자 +40, 낱말 완성 +120, 다른 글자 -30, 먹물 방울에 맞음 -20. 0~1000
   cfg: words, decoys, meanings, durationSec(40), inkMax(6), inkRefill(1.3), dropRate(0.4)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;

  function D(t) { return K.ramp(t, { easy: 10, ramp: 35 }); }
  function fallV(t) { return K.lerp(0.07, 0.16, D(t)); }
  function waveGap(t) { return K.lerp(3.2, 1.6, D(t)); }
  function wrongP(t) { return K.lerp(0.45, 0.65, D(t)); }

  function run(api, cfg) {
    var WORDS = cfg.words || ["농민독본", "윤봉길", "덕산"];
    var DECOY = cfg.decoys || ["모", "래", "눈", "달", "책", "물", "꽃", "별", "바", "람", "구", "름", "해", "강"];
    var MEAN = cfg.meanings || {};
    var DUR = cfg.durationSec || 40, INKMAX = cfg.inkMax || 6, REFILL = cfg.inkRefill || 1.3, DROP = cfg.dropRate === undefined ? 0.4 : cfg.dropRate;
    var s = K.stage6(api, { aspect: 1.25, aspectPhone: 1.5, vh: 0.76 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "word", icon: "books", text: "낱말 1/" + WORDS.length },
      { id: "ink", icon: "ink_drop", text: "먹물 " + INKMAX },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var wi = 0, word = WORDS[0].split(""), have = word.map(function () { return false; });
    var row = s.letterRow(word);
    var SP = K.sprites(["bg_yesan_night", "ui_square", "ink_drop", "ink_splat", "hero_03", "hero_04", "hero_11", "hero_12"]);
    var fx = K.fx6();
    var keys = { l: 0, r: 0 };
    function hk(k) { return function (on) { keys[k] = on ? 1 : 0; }; }
    var unkey = K.keys({ _hold: true, ArrowLeft: hk("l"), ArrowRight: hk("r"), a: hk("l"), d: hk("r"), A: hk("l"), D: hk("r"),
      " ": function (on) { if (on) shoot(); }, Enter: function (on) { if (on) shoot(); } });
    api.cleanup(unkey);
    function releaseInput() { keys.l = keys.r = 0; drag = pointerId = null; }
    window.addEventListener("blur", releaseInput);
    document.addEventListener("visibilitychange", releaseInput);
    api.cleanup(function () {
      window.removeEventListener("blur", releaseInput);
      document.removeEventListener("visibilitychange", releaseInput);
    });
    K.holdButtons(s.controls, [{ id: "l", label: "◀" }], function (id, on) { keys.l = on ? 1 : 0; });
    var bShoot = el("button", { class: "btn kit-btn wide primary", type: "button", text: "먹물 뿌리기" });
    bShoot.style.wordBreak = "keep-all";
    bShoot.style.paddingInline = "4px";
    bShoot.addEventListener("pointerdown", function (e) { e.preventDefault(); shoot(); });
    s.controls.appendChild(bShoot);
    K.holdButtons(s.controls, [{ id: "r", label: "▶" }], function (id, on) { keys.r = on ? 1 : 0; });
    var drag = null, pointerId = null;
    s.canvas.addEventListener("pointerdown", function (e) {
      if (over || K.paused || pointerId !== null) return;
      e.preventDefault();
      pointerId = e.pointerId;
      s.canvas.setPointerCapture(pointerId);
      drag = s.toLocal(e).x / s.W;
      shoot();
    });
    s.canvas.addEventListener("pointermove", function (e) {
      if (pointerId === e.pointerId && !K.paused) drag = s.toLocal(e).x / s.W;
    });
    ["pointerup", "lostpointercapture", "pointercancel"].forEach(function (n) {
      s.canvas.addEventListener(n, function (e) {
        if (pointerId === e.pointerId) drag = pointerId = null;
      });
    });

    var hero = { x: 0.5, moving: 0, hurt: 0 }, inks = [], bombs = [], waves = [], T = 0, score = 0, waveT = 2.5, over = false;
    var ink = INKMAX, refillT = 0, banner = null, cheer = 0;
    function base() { return Math.min(s.W, s.H); }
    function needLetters() { var out = []; word.forEach(function (ch, i) { if (!have[i]) out.push(ch); }); return out; }

    /* 무리 만들기: zig = 지그재그로 줄지어, ring = 원을 그리며 돌면서 내려옴 */
    function newWave() {
      var need = needLetters(), n = 4 + Math.floor(Math.random() * 3), wp = wrongP(T);
      var kind = Math.random() < 0.5 ? "zig" : "ring";
      var letters = [];
      for (var i = 0; i < n; i++) letters.push(Math.random() < wp ? DECOY[Math.floor(Math.random() * DECOY.length)] : need[Math.floor(Math.random() * need.length)] || DECOY[0]);
      if (need.length && !letters.some(function (c) { return need.indexOf(c) >= 0; })) letters[Math.floor(Math.random() * n)] = need[Math.floor(Math.random() * need.length)];
      waves.push({
        kind: kind, t: 0, v: fallV(T) * (0.9 + Math.random() * 0.2), cx: kind === "ring" ? 0.3 + Math.random() * 0.4 : 0.5,
        amp: kind === "zig" ? 0.28 + Math.random() * 0.1 : 0.15 + Math.random() * 0.05, spin: (Math.random() < 0.5 ? -1 : 1) * K.lerp(1.1, 1.8, D(T)),
        tiles: letters.map(function (c, k) { return { ch: c, k: k, x: -1, y: -1, dead: false, bad: false, fireT: 1 + Math.random() * 2 }; }), n: n
      });
    }
    function tri(v) { var f = v - Math.floor(v); return f < 0.5 ? f * 4 - 1 : 3 - f * 4; }   // -1~1 세모 물결
    function placeWave(w) {
      w.tiles.forEach(function (t) {
        if (w.kind === "zig") {
          var st = w.t - t.k * 0.42;   // 줄지어 들어옴
          t.on = st >= 0;
          t.y = -0.07 + st * w.v * 1.6;
          t.x = w.cx + w.amp * tri(st * 0.32 + 0.25);
        } else {
          var cy = -0.2 + w.t * w.v, a = w.t * w.spin + t.k * Math.PI * 2 / w.n;
          t.on = true;
          t.x = w.cx + Math.cos(a) * w.amp; t.y = cy + Math.sin(a) * w.amp * 0.75 * s.W / s.H;
        }
      });
    }
    function isNeed(ch) { for (var i = 0; i < word.length; i++) if (!have[i] && word[i] === ch) return i; return -1; }

    function shoot() {
      if (K.paused) return;
      if (over || ink < 1) { if (!over && ink < 1) K.sfx("bad"); return; }
      ink--;
      inks.push({ x: hero.x, y: 0.84 });
      K.sfx("ink");
      hud();
    }
    function hitTile(t) {
      t.dead = true;
      var px = t.x * s.W, py = t.y * s.H, idx = isNeed(t.ch);
      if (idx >= 0) {
        have[idx] = true; row.fill(idx); score += 40;
        fx.burst(px, py, 8, "gold"); fx.judge(px, py, "great", "+40 '" + t.ch + "'"); K.sfx("coin");
        if (have.every(Boolean)) {
          score += 120;
          fx.ring(s.W / 2, s.H * 0.4, 200);
          fx.judge(s.W / 2, s.H * 0.3, "clear", "+120");
          banner = { w: word.join(""), m: MEAN[word.join("")] || "", t: 0 };
          cheer = 1.6;
          K.sfx("gold");
          wi = (wi + 1) % WORDS.length;
          word = WORDS[wi].split(""); have = word.map(function () { return false; });
          row.reset(word);
          waves.forEach(function (w) { w.fade = true; });
          bombs.length = 0;
          waveT = 2.2;
        }
      } else if (word.indexOf(t.ch) >= 0) {
        fx.pop(px, py, "이미 모았어요", "#FFF4D6");
      } else {
        var loss = Math.min(score, 30);
        score -= loss;
        fx.burst(px, py, 3, "ink"); fx.judge(px, py, "miss", loss ? "-" + loss : ""); fx.shake(0.5); K.sfx("bad");
      }
      hud();
    }
    function hud() {
      s.hudSet("word", "낱말 " + (wi + 1) + "/" + WORDS.length);
      s.hudSet("ink", "먹물 " + ink + "/" + INKMAX, ink < 1 ? "warn" : "");
      s.hudSet("score", score + "점");
    }

    function update(dt) {
      T += dt;
      if (cheer > 0) cheer -= dt;
      if (hero.hurt > 0) hero.hurt -= dt;
      if (banner) { banner.t += dt; if (banner.t > 2.2) banner = null; }
      // 먹물 다시 차기
      if (ink < INKMAX) { refillT += dt; if (refillT >= REFILL) { refillT = 0; ink++; hud(); } } else refillT = 0;
      var vx = keys.r - keys.l;
      if (drag !== null) { var tx = drag - hero.x; vx = Math.abs(tx) > 0.01 ? Math.sign(tx) * Math.min(1, Math.abs(tx) * 8) : 0; }
      hero.moving = vx;
      hero.x = U.clamp(hero.x + vx * 0.85 * dt, 0.06, 0.94);
      inks.forEach(function (o) { o.y -= 1.35 * dt; if (o.y < -0.05) o.dead = true; });
      waveT -= dt;
      if (waveT <= 0) { newWave(); waveT = waveGap(T); }
      var tw = base() * 0.1, hx = hero.x * s.W, hy = s.H * 0.9;
      waves.forEach(function (w) {
        w.t += dt * (w.fade ? 2.5 : 1);
        placeWave(w);
        w.tiles.forEach(function (t) {
          if (t.dead || !t.on || w.fade) return;
          // 틀린 글자판은 먹물 방울을 떨어뜨림(탄막)
          if (T >= 10 && DROP > 0 && isNeed(t.ch) < 0 && t.y > 0.05 && t.y < 0.6) {
            t.fireT -= dt * DROP * K.lerp(0.5, 1, D(T));
            if (t.fireT <= 0) { t.fireT = 1.6 + Math.random() * 1.6; bombs.push({ x: t.x, y: t.y + 0.04, vy: K.lerp(0.32, 0.45, D(T)) }); }
          }
          inks.forEach(function (o) {
            if (o.dead || t.dead) return;
            if (Math.abs((o.x - t.x) * s.W) < tw * 0.55 && Math.abs((o.y - t.y) * s.H) < tw * 0.6) { o.dead = true; hitTile(t); }
          });
        });
        if (w.tiles.every(function (t) { return t.dead || t.y > 1.08; }) || w.t > 40) w.dead = true;
      });
      bombs.forEach(function (b) {
        b.y += b.vy * dt;
        if (b.y > 1.05) b.dead = true;
        if (!b.dead && hero.hurt <= 0 && Math.abs(b.x * s.W - hx) < base() * 0.05 && Math.abs(b.y * s.H - hy) < base() * 0.07) {
          b.dead = true; hero.hurt = 1;
          var loss = Math.min(score, 20);
          score -= loss;
          fx.burst(hx, hy - 20, 4, "ink"); fx.judge(hx, hy - 60, "miss", loss ? "-" + loss : ""); fx.shake(0.6); api.shake(); K.sfx("bad");
          hud();
        }
      });
      inks = inks.filter(function (o) { return !o.dead; });
      bombs = bombs.filter(function (b) { return !b.dead; });
      waves = waves.filter(function (w) { return !w.dead; });
      fx.update(dt);
    }

    function draw() {
      var W = s.W, H = s.H, b = base();
      ctx.save();
      fx.applyShake(ctx);
      K.cover(ctx, SP.bg_yesan_night && SP.bg_yesan_night.ok ? SP.bg_yesan_night : null, W, H);
      var tw = b * 0.1;
      waves.forEach(function (w) {
        w.tiles.forEach(function (t) {
          if (t.dead || !t.on || t.y < -0.1) return;
          var x = t.x * W, y = t.y * H, a = w.fade ? 0.35 : 1;
          K.spr(ctx, SP.ui_square, x, y, tw, tw, { alpha: a, name: "ui_square" });
          ctx.save();
          ctx.globalAlpha = a;
          ctx.font = "700 " + Math.round(tw * 0.55) + "px Pretendard, sans-serif";
          ctx.fillStyle = "#1d1a17"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(t.ch, x, y + 1);
          ctx.restore();
        });
      });
      // 떨어지는 먹물 방울(피해야 함): 붉은 테두리로 내 먹물과 구분
      bombs.forEach(function (o) { K.spr(ctx, SP.ink_drop, o.x * W, o.y * H, b * 0.04, null, { name: "ink_drop", outline: "#FF9C8C" }); });
      inks.forEach(function (o) { K.spr(ctx, SP.ink_drop, o.x * W, o.y * H, b * 0.035, null, { rot: Math.PI, name: "ink_drop", outline: "#8FB4E8" }); });
      var hh = b * 0.17;
      var id = hero.hurt > 0.6 ? "hero_12" : cheer > 0 ? "hero_11" : (hero.moving && Math.floor(T * 8) % 2 ? "hero_04" : "hero_03");
      var im = SP[id];
      K.spr(ctx, im, hero.x * W, H - hh * 0.55, K.wAt(im, hh), hh, { name: id, alpha: hero.hurt > 0 && Math.floor(T * 12) % 2 ? 0.4 : 1 });
      // 남은 먹물(왼쪽 아래 점)
      for (var i = 0; i < INKMAX; i++) {
        ctx.beginPath(); ctx.arc(14 + i * 14, H - 14, 5, 0, Math.PI * 2);
        ctx.fillStyle = i < ink ? "#1d1a17" : "rgba(255,244,214,.35)"; ctx.fill();
        ctx.strokeStyle = "#FFF4D6"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      fx.draw(ctx);
      ctx.restore();
      // 낱말 완성: 큰 글씨 + 뜻 한 줄
      if (banner) {
        var k = Math.min(1, banner.t / 0.2), fade = banner.t > 1.8 ? 1 - (banner.t - 1.8) / 0.4 : 1;
        ctx.save(); ctx.globalAlpha = Math.max(0, fade);
        ctx.fillStyle = "rgba(20,14,8,.62)"; ctx.fillRect(0, H * 0.3, W, H * 0.22);
        K.text(ctx, banner.w + " 완성!", W / 2, H * 0.37, Math.round(Math.max(28, W / 9) * (0.7 + 0.3 * k)), { color: "#FFE066" });
        if (banner.m) K.text(ctx, banner.m, W / 2, H * 0.46, Math.round(Math.max(11, Math.min(20, W * 0.9 / (banner.m.length * 0.95)))), { color: "#FFF4D6" });   // 폭에 맞춰 줄임
        ctx.restore();
      }
      if (T < 3) K.text(ctx, "'" + word.join("") + "' 글자만 맞혀요!", W / 2, H * 0.1, Math.round(Math.max(15, W / 22)));
      if (ink < 1 && T > 1) K.text(ctx, "먹물이 다시 차는 중…", W / 2, H * 0.8, Math.round(Math.max(13, W / 32)), { color: "#FFB4A8" });
    }

    hud();
    if (K.ff()) K.fastForward(function (dt) {
      // 빨리 감기: 필요한 글자 아래로 가서 뿌림
      var best = null;
      waves.forEach(function (w) { w.tiles.forEach(function (t) { if (!t.dead && t.on && !w.fade && isNeed(t.ch) >= 0 && (!best || t.y > best.y)) best = t; }); });
      keys.l = keys.r = 0;
      if (best) { if (best.x > hero.x + 0.02) keys.r = 1; else if (best.x < hero.x - 0.02) keys.l = 1; else if (ink > 0 && Math.random() < 0.2) shoot(); }
      update(dt);
    }, K.ff());
    keys.l = keys.r = 0;
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, function () {
      over = true;
      api.say("먹물 글자 모으기 끝! " + score + "점", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    api.say("뿌리기 단추·스페이스·화면 누르기로 먹물을 뿌려요. 먹물은 " + INKMAX + "개, 천천히 다시 차요. 붉은 먹물 방울은 피해요!", "point");
  }

  /* 난이도 값(tests.html·보고서용). k = 내려오는 속도 × (무리 간격의 역수) × 10 */
  run.diffAt = function (t, cfg) {
    cfg = cfg || {};
    return { k: +(fallV(t) / waveGap(t) * 100).toFixed(2), fall: +fallV(t).toFixed(3), gap: +waveGap(t).toFixed(2), wrong: +wrongP(t).toFixed(2), drops: cfg.dropRate === undefined ? 0.4 : cfg.dropRate };
  };
  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.inkshoot = run;
})();
