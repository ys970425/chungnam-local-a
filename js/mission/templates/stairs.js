/* =========================================================
   미션 틀: stairs — 추사 붓길(예산 2판)
   규칙은 vendor/stairs-original(예산 엔트리봇 무한의 계단, 제작: myoLab(산쌤))의 src/config.js·main.js 그대로:
   - 시간 게이지 100, 한 계단 +7, 초당 감소량 표(0계단 14 / 50 18 / 100 22 / 200 26 / 300 30, 그 뒤 100계단마다 +2, 최대 40)
   - 처음 3계단 같은 방향, 방향 바뀔 확률 0.35, 같은 방향 최대 7계단
   - 6번째 계단쯤부터 글자, 글자 사이 6~11계단(중복 가능, 못 모은 글자가 나오게 돕는 정도 0.08)
   - 글자를 다 모으면 부스터 5초(계단이 일직선, 아무 단추나 연타), 끝나면 게이지 가득 + 무적 1.5초, 글자 다시 모으기
   - 첫 단추를 누르기 전에는 게이지가 줄지 않음(준비 상태)
   바뀐 것(6차): 그림만 v6(붓 자국 발판 brush_step_1~3, 붓길 배경 bg_yesan_brushpath, 토끼 hero_*, 글자판 ui_square),
   모으는 글자 cfg.word = 세·한·도(3글자라 목표 계단을 8글자 115 → 3글자 43으로 비율 맞춤)
   판 끝(9차 [7]): 떨어지면 하트 하나 줄고 그 계단에서 1초 무적으로 다시(cfg.lives: 초급 5·중급 3·고급 3). 하트가 0이면 끝.
   cfg.goalSteps(기본 250)에 닿아도 끝. 점수 = 계단×4 + 부스터×60 (최대 1000)
   ========================================================= */
(function () {
  "use strict";
  var el = window.U.el;
  var K = window.MissionKit;

  var C = {
    GAUGE_MAX: 100, GAUGE_PER_STEP: 7,
    DRAIN_TABLE: [[0, 14], [50, 18], [100, 22], [200, 26], [300, 30]],
    DRAIN_AFTER_300_PER_100: 2, DRAIN_MAX: 40, GAUGE_WARN: 30,
    START_STRAIGHT: 3, TURN_CHANCE: 0.35, MAX_RUN: 7,
    LETTER_FROM: 6, LETTER_GAP_MIN: 6, LETTER_GAP_MAX: 11, LETTER_HELP: 0.08,
    BOOST_DURATION: 5.0, BOOST_STRAIGHT: 150, AFTER_BOOST_STRAIGHT: 2, GRACE_SEC: 1.5
  };

  function run(api, cfg) {
    var WORD = cfg.word || ["세", "한", "도"];
    var GOAL = cfg.goalSteps || 250;
    var LETTER_TARGET = Math.round(115 * WORD.length / 8);

    var s = K.stage6(api, { aspect: 1.2, aspectPhone: 1.45, vh: 0.76 });
    var ctx = s.ctx;
    var gaugeFill = el("i");
    s.hudDefs([
      { id: "n", icon: "brush_step_1", text: "0계단" },
      { id: "boost", icon: "sparkle_gold", text: "부스터 0/" + WORD.length }
    ]);
    var gaugeBox = el("span", { class: "gauge6", "aria-label": "시간 게이지" }, [gaugeFill]);
    s.hud.appendChild(gaugeBox);
    // 9차 [7]: 기회(하트) 초급 5 · 중급 3 · 고급 3 (data/missions.js levels.lives)
    var LIVES = cfg.lives || 3, lives = LIVES;
    var heartRow = s.hearts(LIVES);
    run.last = { lives: LIVES, left: function () { return lives; } };
    var letters = s.letterRow(WORD);

    var btnTurn = el("button", { class: "btn kit-btn wide", type: "button", text: "↺ 방향 바꾸기" });
    var btnClimb = el("button", { class: "btn kit-btn wide primary", type: "button", text: "오르기 ▲" });
    s.controls.appendChild(btnTurn);
    s.controls.appendChild(btnClimb);

    var SP = K.sprites(["bg_yesan_brushpath", "brush_step_1", "brush_step_2", "brush_step_3", "ui_square",
      "hero_12", "hero_14", "sparkle_gold"].concat(K.heroIds()));
    var fx = K.fx6();

    /* ---------- 계단 만들기(원본 genStairs·pickLetter) ---------- */
    var stairs = [], lastDir = 1, runLen = 0, straightUntil = 0;
    var collected, gotCount, roundStart, nextLetterAt;
    function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pickLetter(i) {
      var missing = [];
      for (var k = 0; k < WORD.length; k++) if (!collected[k]) missing.push(k);
      var q = Math.min(1, Math.max(0, C.LETTER_HELP + (i - roundStart) / LETTER_TARGET - gotCount / WORD.length));
      if (missing.length && Math.random() < q) return missing[randInt(0, missing.length - 1)];
      return randInt(0, WORD.length - 1);
    }
    function newLetterRound(from) {
      collected = WORD.map(function () { return false; });
      gotCount = 0;
      roundStart = from;
      nextLetterAt = from + randInt(C.LETTER_GAP_MIN, C.LETTER_GAP_MAX);
    }
    function genStairs(upto) {
      while (stairs.length <= upto) {
        var i = stairs.length;
        if (i === 0) { stairs.push({ x: 0, v: 0, letter: -1 }); lastDir = 1; runLen = 0; continue; }
        var dir = lastDir;
        if (i > C.START_STRAIGHT && i > straightUntil) {
          if (runLen >= C.MAX_RUN || Math.random() < C.TURN_CHANCE) dir = -dir;
        }
        if (dir === lastDir) runLen++; else runLen = 1;
        lastDir = dir;
        var letter = -1;
        if (i > straightUntil && i >= nextLetterAt) {
          nextLetterAt = i + randInt(C.LETTER_GAP_MIN, C.LETTER_GAP_MAX);
          letter = pickLetter(i);
        }
        stairs.push({ x: stairs[i - 1].x + dir, v: (Math.random() * 3) | 0, letter: letter });
      }
    }
    function rebuildAhead(straightCount) {
      stairs.length = n + 1;
      lastDir = facing; runLen = 0;
      straightUntil = n + straightCount;
      genStairs(n + Math.max(30, straightCount + 30));
    }

    /* ---------- 상태 ---------- */
    var state = "ready", n = 0, facing = 1, gauge = C.GAUGE_MAX, graceUntil = 0;
    var boostActive = false, boostTime = 0, boosts = 0;
    var lastStepAt = -10, rx = 0, ry = 0, camX = 0, camY = 0, fallT = 0;
    var T = 0;
    function clock() { return T; }
    newLetterRound(C.LETTER_FROM - C.LETTER_GAP_MIN);
    genStairs(40);

    function drainRate(sc) {
      var r = C.DRAIN_TABLE[0][1];
      C.DRAIN_TABLE.forEach(function (d) { if (sc >= d[0]) r = d[1]; });
      var last = C.DRAIN_TABLE[C.DRAIN_TABLE.length - 1][0];
      if (sc >= last + 100) r += Math.floor((sc - last) / 100) * C.DRAIN_AFTER_300_PER_100;
      return Math.min(r, C.DRAIN_MAX) * (cfg.drainMul || 1);   // 8차: 난이도(초급 0.75 / 중급 1 / 고급 1.3)
    }

    function doAction(type) {
      if (K.paused || ended) return;
      if (state === "ready") { state = "play"; api.say("방향이 맞으면 '오르기', 꺾이면 '방향 바꾸기'!", "point"); }
      if (state !== "play") return;
      if (boostActive) { facing = stairs[n + 1].x - stairs[n].x; step(); return; }
      if (clock() < graceUntil) { facing = stairs[n + 1].x - stairs[n].x; step(); return; }
      if (type === "turn") facing = -facing;
      var dir = stairs[n + 1].x - stairs[n].x;
      if (dir === facing) step(); else fail();
    }

    function step() {
      n++;
      genStairs(n + 30);
      gauge = Math.min(C.GAUGE_MAX, gauge + C.GAUGE_PER_STEP);
      K.sfx("tick");
      var st = stairs[n];
      var gotAll = false, picked = false;
      if (st.letter >= 0) {
        var li = st.letter;
        st.letter = -1;
        if (!collected[li] && !boostActive) {
          collected[li] = true;
          gotCount++;
          picked = true;
          letters.fill(li);
          fx.burst(sx(st.x), sy(n) - 30, 8, "gold");
          fx.judge(sx(st.x), sy(n) - 60, "great", "'" + WORD[li] + "'");
          K.sfx("coin");
          gotAll = gotCount >= WORD.length;
        }
      }
      if (n % 10 === 0 && !picked) fx.judge(sx(st.x), sy(n) - 50, "good", n + "계단");
      lastStepAt = clock();
      s.hudSet("n", n + "계단", GOAL - n <= 10 ? "good" : "");
      if (gotAll) startBoost();
      if (n >= GOAL) end(true);
    }

    function startBoost() {
      boostActive = true;
      boostTime = C.BOOST_DURATION;
      boosts++;
      s.hudSet("boost", "부스터 " + WORD.join("") + "!", "good");
      api.toast(WORD.join("") + " 완성! 부스터 — 아무 단추나 빨리 눌러요!", true);
      fx.ring(sx(rx), sy(ry) - 40, 140);
      K.sfx("boost");
      rebuildAhead(C.BOOST_STRAIGHT);
    }
    function endBoost() {
      boostActive = false; gauge = C.GAUGE_MAX;
      graceUntil = clock() + C.GRACE_SEC;
      newLetterRound(n + C.AFTER_BOOST_STRAIGHT);
      letters.reset(WORD);
      s.hudSet("boost", "부스터 " + boosts + "번", "");
      rebuildAhead(C.AFTER_BOOST_STRAIGHT);
    }
    /* 9차 [7]: 떨어지면 하트 하나 줄고, 같은 계단에서 1초 무적으로 다시(시간 게이지 +35). 하트가 다 떨어지면 판 끝 */
    function fail() {
      if (state !== "play") return;
      state = "falling"; fallT = 0;
      boostActive = false;
      lives = Math.max(0, lives - 1);
      heartRow.set(lives);
      fx.shake(1.2);
      api.shake();
      K.sfx("fall");
      fx.judge(sx(stairs[n].x), sy(n) - 70, "miss");
      if (lives <= 0) { api.later(function () { end(false); }, 900); return; }
      api.later(function () {
        if (ended) return;
        state = "play"; fallT = 0;
        gauge = Math.min(C.GAUGE_MAX, Math.max(0, gauge) + 35);
        graceUntil = clock() + 1.0;
        facing = stairs[n + 1].x - stairs[n].x;   // 다음 계단 쪽을 보고 다시 섬
        rx = stairs[n].x; ry = n;
        api.toast("하트 " + lives + "개 남았어요 · 1초 무적", true);
      }, 800);
    }

    var ended = false;
    function end(success) {
      if (ended) return;
      ended = true;
      state = "over";
      var pts = Math.min(1000, n * 4 + boosts * 60);
      api.say(success ? "붓길 끝까지 올라갔어요! 세한도 완성!" : n + "계단까지 올라갔어요!", "cheer");
      api.later(function () { api.finish(pts); }, 900);
    }

    btnTurn.addEventListener("pointerdown", function (e) { e.preventDefault(); doAction("turn"); });
    btnClimb.addEventListener("pointerdown", function (e) { e.preventDefault(); doAction("climb"); });
    [btnTurn, btnClimb].forEach(function (b) {
      b.style.paddingInline = "4px";
      b.style.wordBreak = "keep-all";
      b.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (e.repeat) return; doAction(b === btnTurn ? "turn" : "climb"); } });
    });
    s.canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (boostActive) { doAction("climb"); return; }
      var p = s.toLocal(e);
      doAction(p.x < s.W / 2 ? "turn" : "climb");
    });
    var unkey = K.keys({
      ArrowLeft: function () { doAction(boostActive ? "climb" : "turn"); }, a: function () { doAction(boostActive ? "climb" : "turn"); }, A: function () { doAction(boostActive ? "climb" : "turn"); },
      ArrowRight: function () { doAction("climb"); }, d: function () { doAction("climb"); }, D: function () { doAction("climb"); },
      " ": function () { doAction("climb"); }, ArrowUp: function () { doAction("climb"); }
    });
    api.cleanup(unkey);

    /* ---------- 그리기 ---------- */
    function DX() { return s.W * 0.13; }
    function DY() { return s.H * 0.07; }
    function sx(wx) { return s.W / 2 + (wx - camX) * DX(); }
    function sy(wy) { return s.H * 0.64 - (wy - camY) * DY(); }

    function draw() {
      var W = s.W, H = s.H;
      ctx.save();
      fx.applyShake(ctx);
      K.tileY(ctx, SP.bg_yesan_brushpath, W, H, camY * DY() * 0.6);
      var from = Math.max(0, Math.floor(camY) - 9), to = Math.min(stairs.length - 1, Math.ceil(camY) + 12);
      var bw = DX() * 1.55;
      for (var i = to; i >= from; i--) {
        var st = stairs[i];
        var im = SP["brush_step_" + (st.v + 1)];
        var prev = stairs[i - 1] || st;
        K.spr(ctx, im, sx(st.x), sy(i) + DY() * 0.35, bw, null, { flip: st.x < prev.x, name: "brush_step" });
        if (st.letter >= 0 && !collected[st.letter] && !boostActive) {
          var ly = sy(i) - DY() * 0.9 + Math.sin(T * 4 + i) * 4, lx = sx(st.x), ts = Math.max(32, DX() * 0.7);
          K.spr(ctx, SP.ui_square, lx, ly, ts, ts, { name: "ui_square" });
          ctx.save();
          ctx.font = "700 " + Math.round(ts * 0.52) + "px Pretendard, sans-serif";
          ctx.fillStyle = "#1d1a17"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(WORD[st.letter], lx, ly + 1);
          ctx.restore();
        }
      }
      // 토끼(hero_*: 옆 그림은 왼쪽을 봄 → 오른쪽을 볼 때 뒤집음)
      var hh = H * 0.15, hx = sx(rx), hy = sy(ry) - hh * 0.42;
      var id, rot = 0, alpha;
      if (state === "falling") { id = "hero_12"; hy += fallT * fallT * H * 1.4; rot = fallT * 2.4 * -facing; }
      // 9차 [6]: 옆 동작(K.heroSide) — 오르는 순간 걷기 그림(걸음마다 같은 방향), 부스터는 뛰어오름↔걷기, 멈추면 서기
      var pz = null;
      // 9차 [0]: v9 옆 동작 — 떨어짐 = 아픔, 부스터 = 달리기(2장), 시작 전 = 준비 서기 (v9 가 없으면 heroSide 가 v6 로)
      if (state === "falling") pz = K.heroSide("hurt", 0, facing < 0);
      else if (boostActive) pz = K.heroSide("run", T * 10, facing < 0);
      else if (T - lastStepAt < 0.18) pz = K.heroSide("walk", n, facing < 0);
      else if (state === "ready") pz = K.v9("hero_side_ready") ? K.heroSide("ready", 0, facing < 0) : { id: "hero_14", flip: facing < 0 };
      else pz = K.heroSide("stand", 0, facing < 0);
      id = pz.id;
      if (clock() < graceUntil) alpha = 0.55 + 0.45 * Math.abs(Math.sin(T * 14));
      var im2 = SP[id];
      K.spr(ctx, im2, hx, hy, K.wAt(im2, hh), hh, { flip: pz.flip, rot: rot, alpha: alpha, name: id });
      if (run.trace) run.trace.push(id + (pz.flip ? "<" : ">") + facing);
      if (boostActive && Math.random() < 0.5) fx.burst(hx, hy + hh * 0.3, 1, "gold");
      fx.draw(ctx);
      ctx.restore();

      if (state === "ready") K.text(ctx, "아무 단추나 누르면 시작!", W / 2, H * 0.16, Math.round(W / 16));
      if (boostActive) K.text(ctx, "부스터 " + Math.ceil(boostTime) + "초 — 연타!", W / 2, H * 0.1, Math.round(W / 15), { color: "#FFE066" });
      else if (clock() < graceUntil) K.text(ctx, "무적", W / 2, H * 0.1, Math.round(W / 15), { color: "#C8F0A8" });
    }

    /* 확인용 빨리 감기(ff=초): 1초에 2.5계단씩 바르게 오른 상태로 시작 */
    var ffs = K.ff();
    if (ffs) {
      state = "play";
      for (var q = 0; q < ffs * 2.5 && state === "play"; q++) { facing = stairs[n + 1].x - stairs[n].x; step(); if (boostActive) endBoost(); }
      T = ffs; rx = stairs[n].x; ry = n; camX = rx; camY = ry;
    }
    var loop = K.loop(function (dt) {
      if (state !== "ready") T += dt;
      if (state === "play") {
        if (boostActive) {
          boostTime -= dt;
          if (boostTime <= 0) endBoost();
        } else if (clock() >= graceUntil) {
          gauge -= drainRate(n) * dt * (0.7 + 0.3 * Math.min(1, T / 10));
          if (gauge <= 0) { gauge = 0; fail(); }
        }
      }
      if (state === "falling") fallT += dt;
      var a = 1 - Math.exp(-dt * 14);
      rx += (stairs[n].x - rx) * a; ry += (n - ry) * a;
      camX += (rx - camX) * a; camY += (ry - camY) * a;
      gaugeFill.style.width = Math.max(0, gauge) + "%";
      gaugeBox.classList.toggle("warn", gauge < C.GAUGE_WARN && !boostActive);
      gaugeBox.classList.toggle("boost", boostActive);
      fx.update(dt);
      draw();
    });
    api.cleanup(function () { loop.stop(); });
    /* 확인용(tests.html): 난이도 값 */
    run.drainRate = drainRate;
    api.say("'" + WORD.join("") + "' 세 글자를 모으면 부스터! 아무 단추나 누르면 시작해요.", "point");
  }

  /* 난이도 값(tests.html·보고서용). 원본은 계단 수로 빨라짐 → 1초에 2.5계단 오른다고 보고 t초 때 값. k = 초당 게이지 감소량 */
  run.diffAt = function (t, cfg) {
    cfg = cfg || {};
    var sc = Math.floor(t * 2.5);
    var r = C.DRAIN_TABLE[0][1];
    C.DRAIN_TABLE.forEach(function (d) { if (sc >= d[0]) r = d[1]; });
    var last = C.DRAIN_TABLE[C.DRAIN_TABLE.length - 1][0];
    if (sc >= last + 100) r += Math.floor((sc - last) / 100) * C.DRAIN_AFTER_300_PER_100;
    return { k: +(Math.min(r, C.DRAIN_MAX) * (cfg.drainMul || 1)).toFixed(2), steps: sc };
  };
  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.stairs = run;
})();
