/* =========================================================
   미션 틀: puzzle — 아우내 태극기 퍼즐(천안 3판)
   아우내장터(bg_cheonan_aunae) 앞 깃발. 태극기만 코드로 그림(대한민국국기법 시행령 비율, MissionKit.drawFlag 등).
   - 1단계: 괘 4개가 제자리에 있지만 돌아가 있음 → 눌러서 45°씩 돌려 맞춤
   - 2단계: 괘 자리도 섞임 → 하나를 고르고 다른 괘를 누르면 자리 바꿈, 고른 괘를 한 번 더 누르면 돌림
   - 3단계(그 뒤 되풀이): + 가운데 태극도 돌아가 있음(눌러서 45°씩)
   - 단계마다 시간 제한(20 / 18 / 16초, 되풀이할수록 1초씩 줄어 최소 12초)
   - 10초 뒤부터 깃발이 펄럭여 맞춘 조각 하나가 45° 돌아감(간격 8초 → 3초)
   - 왼쪽 위 작은 본보기 태극기
   점수: 단계 성공 200 + 남은 초×10. 0~1000
   cfg: durationSec(70)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;
  var Q = Math.PI / 4;
  var NAMES = ["geon", "gam", "ri", "gon"];
  var KO = { geon: "건", gon: "곤", gam: "감", ri: "리", center: "태극" };

  function flutterGap(t) { var d = K.ramp(t, { easy: 10, ramp: 40 }); return d > 0 ? K.lerp(8, 3, d) : Infinity; }

  function run(api, cfg) {
    var DUR = cfg.durationSec || 70;
    var s = K.stage6(api, { aspect: 0.68, aspectPhone: 1.05, vh: 0.74 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "stage", icon: "puzzle_piece", text: "1단계" },
      { id: "left", icon: (K.v9 && K.v9("hourglass")) || "ui_heart", text: "20초" },   // 9차 [0]: 시간 = 모래시계
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var SP = K.sprites(["bg_cheonan_aunae", "sparkle_s", "sparkle_m", "sparkle_gold"]);
    var fx = K.fx6();

    var bNext = el("button", { class: "btn kit-btn wide", type: "button", text: "조각 고르기 ▶" });
    var bRot = el("button", { class: "btn kit-btn wide primary", type: "button", text: "↻ 돌리기" });
    var bSwap = el("button", { class: "btn kit-btn wide", type: "button", text: "⇄ 다음 조각과 바꾸기" });
    [bNext, bRot, bSwap].forEach(function (b) { s.controls.appendChild(b); });

    var stage = 0, round = 0, slots = {}, centerRot = 0, sel = null, stageLeft = 20, T = 0, score = 0, over = false;
    var flutT = 0, wasOk = {}, clearT = 0;
    function L() {
      var fw = Math.min(s.W * (K.isPhone() ? 0.9 : 0.66), s.H * 0.72 * 1.5, (s.H * 0.56 - miniW() * 0.67 - 34) * 3);
      return K.flagLayout((s.W - fw) / 2, s.H * 0.56 - fw / 3, fw);
    }
    function miniW() { return K.isPhone() ? 54 : Math.max(70, s.W * 0.14); }
    function mod(a, m) { return ((a % m) + m) % m; }
    function pieceOk(slot) {
      var p = slots[slot], lay = L();
      return p.g === slot && Math.abs(mod(p.rot - lay[slot].a + 0.01, Math.PI) - 0.01) < 0.02;
    }
    function centerOk() { return stage < 2 || Math.abs(mod(centerRot + 0.01, 2 * Math.PI) - 0.01) < 0.02; }
    function allOk() { return NAMES.every(pieceOk) && centerOk(); }

    function newStage() {
      var lay = L();
      var order = NAMES.slice();
      if (stage >= 1) { do { order = U.shuffle(NAMES); } while (order.some(function (g, i) { return g === NAMES[i]; })); }
      NAMES.forEach(function (slot, i) {
        var k = 1 + Math.floor(Math.random() * 3);              // 45/90/135° 어긋나게(0° 아님)
        slots[slot] = { g: order[i], rot: lay[slot].a + k * Q };
      });
      centerRot = stage >= 2 ? (1 + Math.floor(Math.random() * 7)) * Q : 0;
      sel = null;
      stageLeft = Math.max(12, [20, 18, 16][Math.min(stage, 2)] - Math.max(0, round));
      wasOk = {};
      s.hudSet("stage", (stage + 1) + "단계" + (round > 0 ? "+" : ""));
      api.say(stage === 0 ? "괘를 눌러 돌려서 맞춰요!" : stage === 1 ? "괘 자리가 섞였어요! 고른 뒤 다른 괘를 누르면 자리를 바꿔요." : "가운데 태극도 돌아갔어요! 눌러서 돌려요.", "point");
    }
    function rotate(id) {
      if (id === "center") centerRot += Q; else slots[id].rot += Q;
      K.sfx("turn");
    }
    function tap(id) {
      if (over || clearT > 0) return;
      if (id === "center") { if (stage >= 2) rotate("center"); return; }
      if (stage === 0) { rotate(id); return; }
      if (sel === null) { sel = id; return; }
      if (sel === id) { rotate(id); return; }
      var a = slots[sel], b = slots[id], lay = L();
      // 자리 바꿈: 괘는 바뀐 자리에서도 "자기 자리 기준" 돌아간 정도를 유지
      var ra = a.rot - lay[sel].a, rb = b.rot - lay[id].a;
      slots[sel] = { g: b.g, rot: lay[sel].a + rb };
      slots[id] = { g: a.g, rot: lay[id].a + ra };
      sel = null;
      K.sfx("swap");
    }
    function hitTest(p) {
      var lay = L(), best = null, bd = 1e9;
      NAMES.forEach(function (n) { var d = Math.hypot(p.x - lay[n].x, p.y - lay[n].y); if (d < lay.D * 0.42 && d < bd) { bd = d; best = n; } });
      if (!best && Math.hypot(p.x - lay.cx, p.y - lay.cy) < lay.D * 0.55) best = "center";
      return best;
    }
    s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); var id = hitTest(s.toLocal(e)); if (id) tap(id); });
    var cyc = NAMES.concat(["center"]);
    bNext.addEventListener("click", function () {
      var i = sel === null ? -1 : cyc.indexOf(sel);
      do { i = (i + 1) % cyc.length; } while (cyc[i] === "center" && stage < 2);
      sel = cyc[i];
    });
    bRot.addEventListener("click", function () { if (sel) rotate(sel); });
    bSwap.addEventListener("click", function () {
      if (!sel || sel === "center" || stage === 0) return;
      var i = NAMES.indexOf(sel), other = NAMES[(i + 1) % 4], keep = sel;
      sel = keep; tap(other);
    });
    var unkey = K.keys({ "1": function () { sel = "geon"; }, "2": function () { sel = "gam"; }, "3": function () { sel = "ri"; }, "4": function () { sel = "gon"; }, "5": function () { sel = stage >= 2 ? "center" : sel; },
      r: function () { if (sel) rotate(sel); }, R: function () { if (sel) rotate(sel); }, " ": function () { if (sel) rotate(sel); } });
    api.cleanup(unkey);

    function update(dt) {
      T += dt;
      if (clearT > 0) { clearT -= dt; if (clearT <= 0) { stage = Math.min(stage + 1, 2); if (stage === 2) round++; newStage(); } return; }
      stageLeft -= dt;
      s.hudSet("left", Math.max(0, Math.ceil(stageLeft)) + "초", stageLeft < 5 ? "warn" : "");
      // 맞춘 조각 반짝
      NAMES.forEach(function (n) {
        var ok = pieceOk(n);
        if (ok && !wasOk[n]) { var lay = L(); fx.burst(lay[n].x, lay[n].y, 5); fx.judge(lay[n].x, lay[n].y - lay.D * 0.4, "good", KO[n]); }
        wasOk[n] = ok;
      });
      if (allOk()) {
        var add = 200 + Math.max(0, Math.ceil(stageLeft)) * 10;
        score += add;
        var lay2 = L();
        fx.ring(lay2.cx, lay2.cy, lay2.D * 1.6);
        fx.burst(lay2.cx, lay2.cy, 14, "gold");
        fx.pop(lay2.cx, lay2.cy - lay2.D * 0.7, "태극기 완성! +" + add, "#FFE066");
        api.toast("태극기 완성!", true);
        K.sfx("gold");
        s.hudSet("score", score + "점");
        clearT = 1.4;
        return;
      }
      if (stageLeft <= 0) {
        api.toast("시간이 다 됐어요. 다음 깃발!", false);
        fx.shake(0.6);
        clearT = 1.0;
        return;
      }
      // 펄럭임: 맞춘 조각 하나를 45° 돌림
      var gap = flutterGap(T);
      if (gap < Infinity) {
        flutT += dt;
        if (flutT >= gap) {
          flutT = 0;
          var okOnes = NAMES.filter(pieceOk);
          if (okOnes.length) {
            var n = okOnes[Math.floor(Math.random() * okOnes.length)], lay3 = L();
            slots[n].rot += Q;
            wasOk[n] = false;
            fx.judge(lay3[n].x, lay3[n].y - lay3.D * 0.4, "miss");
            fx.shake(0.4);
          }
        }
      }
      fx.update(dt);
    }

    function draw() {
      var W = s.W, H = s.H, lay = L();
      ctx.save();
      fx.applyShake(ctx);
      K.cover(ctx, SP.bg_cheonan_aunae && SP.bg_cheonan_aunae.ok ? SP.bg_cheonan_aunae : null, W, H);
      // 깃발(태극기만 코드로 그림): 흰 바탕 → 태극(돌아간 만큼) → 괘
      var sway = Math.sin(T * 2) * 0.006;
      ctx.save();
      ctx.translate(lay.cx, lay.cy); ctx.rotate(sway); ctx.translate(-lay.cx, -lay.cy);
      K.drawFlag(ctx, lay.cx - lay.W / 2, lay.cy - lay.H / 2, lay.W, {});
      K.drawTaeguk(ctx, lay.cx, lay.cy, lay.D, lay.diag + centerRot);
      NAMES.forEach(function (n) { K.drawGwae(ctx, slots[n].g, lay[n].x, lay[n].y, lay.D, slots[n].rot); });
      ctx.restore();
      // 고른 조각: 반짝이 그림 3개
      if (sel) {
        var px = sel === "center" ? lay.cx : lay[sel].x, py = sel === "center" ? lay.cy : lay[sel].y, r = lay.D * (sel === "center" ? 0.6 : 0.42);
        for (var i = 0; i < 3; i++) {
          var a = T * 2 + i * 2.1;
          K.spr(ctx, SP.sparkle_m, px + Math.cos(a) * r, py + Math.sin(a) * r, lay.D * 0.22, null, { rot: a });
        }
      }
      // 본보기(작은 태극기)
      var mw = miniW();
      K.drawFlag(ctx, 10, 10, mw);
      K.text(ctx, "본보기", 10 + mw / 2, 10 + mw * 2 / 3 + 13, 13);
      fx.draw(ctx);
      ctx.restore();
      if (clearT > 0 && allOk()) K.text(ctx, "대한 독립 만세!", W / 2, lay.cy + lay.H / 2 + 26, Math.round(Math.max(18, W / 22)), { color: "#FFE066" });
      if (K.at(T, 10)) K.text(ctx, "바람이 불어 깃발이 펄럭여요!", W / 2, lay.cy - lay.H / 2 - 18, Math.round(Math.max(15, W / 30)), { color: "#FFB4A8" });
      if (stage >= 1 && sel && sel !== "center" && clearT <= 0) K.text(ctx, KO[sel] + " 고름: 한 번 더 누르면 돌리기, 다른 괘를 누르면 자리 바꿈", W / 2, H - 16, Math.round(Math.max(12, W / 46)));
    }

    newStage();
    if (K.ff()) K.fastForward(update, K.ff());
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, function () {
      over = true;
      api.say("태극기를 " + Math.floor(score / 200) + "번쯤 완성했어요!", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    run.state = function () { return { stage: stage, slots: slots, centerRot: centerRot, ok: allOk() }; };
  }

  /* 난이도 값. k = 1분에 펄럭여 돌아가는 횟수(처음 10초는 0) */
  run.diffAt = function (t) { var g = flutterGap(t); return { k: g === Infinity ? 0 : +(60 / g).toFixed(1), gap: g === Infinity ? "없음" : +g.toFixed(1), stageSec: "20/18/16(되풀이 때 -1, 최소 12)" }; };

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.puzzle = run;
})();
