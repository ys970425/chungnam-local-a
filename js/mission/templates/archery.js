/* =========================================================
   미션 틀: archery — 국궁 과녁(아산 3판). 대상은 과녁(target)뿐. 사람·동물을 겨누지 않음
   8차: 4차(v4) 방식을 되살림 + 그림만 6차 것(활터 배경 bg_asan_archery, 과녁 target, 활 bow)
   - 겨눔 표시는 저절로 조금씩 흔들림(손 떨림). ◀ ▶ 로 겨눔을 옮겨 바람만큼 반대로 겨누고 "활 놓기"
   - 화살 15발. 5발마다 단계가 올라 과녁이 멀어지고(작아짐) 바람이 세짐
   - 바람: 화면 위 큰 글씨 "← 바람 2" + 화살표(깃발 그림 없음). 쏠 때마다 새 바람
   - 화살(코드로 그림): 아래 가운데에서 포물선으로 날아가며 멀어질수록 작아지고, 꽂히면 부르르 떨림
   - 손맛(참고 아케이드에서 배운 것): 날아가는 시간 0.55초로 일정, 맞는 순간 잠깐 멈춤(0.07초), 점수 튀어나옴,
     가운데면 고리·흔들림, 빗나가면 화면 흔들림과 안내
   - 과녁 그림은 1단계에서 정수 배율(1·2·3배)로 또렷하게, 멀어지는 2·3단계는 흐림 없이(가장 가까운 픽셀) 작게
   조작: ←→ / A D(누르고 있기), 스페이스·Enter·화면 누르기 = 활 놓기, 아래 단추
   점수: 과녁 점수(10·8·6·4·2) 합 × 6 + 연속 8점 이상 보너스(최대 100), 0~1000
   난이도(diffAt): 바람 최대(1 → 4) + 손 떨림(과녁 반지름의 0.2 → 0.5배)가 K.ramp 곡선을 따라 커짐
   cfg: durationSec(40), arrows(15)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;

  function D(t) { return K.ramp(t, { easy: 15 / (K.LV && K.LV.easyMul || 1), ramp: 35 }); }
  function windMax(t) { return K.lerp(1, 4, D(t)); }
  function swayK(t) { return K.lerp(0.2, 0.5, D(t)); }
  // 과녁 그림(232×266) 안의 가운데와 띠 반지름(그림 폭 비율) → 10·8·6·4·2점
  var TC = { x: 0.463, y: 0.395 }, RINGS = [[0.06, 10], [0.15, 8], [0.25, 6], [0.36, 4], [0.45, 2]];
  var IMW = 232, IMH = 266, FLY = 0.55, STOP = 0.07;

  function run(api, cfg) {
    var DUR = cfg.durationSec || 40, ARROWS = cfg.arrows || 15;
    var s = K.stage6(api, { aspect: 0.72, aspectPhone: 1.4, vh: 0.74 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "arrows", icon: "arrow", text: "화살 " + ARROWS },
      { id: "sum", icon: "target", text: "과녁 0" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var SP = K.sprites(["bg_asan_archery", "target", "bow"]);
    var fx = K.fx6();
    var held = { l: 0, r: 0 };
    K.holdButtons(s.controls, [{ id: "l", label: "◀" }], function (id, on) { held.l = on ? 1 : 0; });
    var bFire = el("button", { class: "btn kit-btn wide primary", type: "button", text: "활 놓기 ➶" });
    s.controls.appendChild(bFire);
    K.holdButtons(s.controls, [{ id: "r", label: "▶" }], function (id, on) { held.r = on ? 1 : 0; });
    bFire.addEventListener("pointerdown", function (e) { e.preventDefault(); fire(); });
    bFire.addEventListener("click", function (e) { if (!e.detail) fire(); });
    var unkey = K.keys({ _hold: true,
      ArrowLeft: function (on) { held.l = on ? 1 : 0; }, a: function (on) { held.l = on ? 1 : 0; }, A: function (on) { held.l = on ? 1 : 0; },
      ArrowRight: function (on) { held.r = on ? 1 : 0; }, d: function (on) { held.r = on ? 1 : 0; }, D: function (on) { held.r = on ? 1 : 0; },
      " ": function (on) { if (on) fire(); }, Enter: function (on) { if (on) fire(); } });
    api.cleanup(unkey);
    function releaseInput() { held.l = held.r = 0; }
    window.addEventListener("blur", releaseInput);
    document.addEventListener("visibilitychange", releaseInput);
    api.cleanup(function () {
      window.removeEventListener("blur", releaseInput);
      document.removeEventListener("visibilitychange", releaseInput);
    });
    s.canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); fire(); });

    var T = 0, shot = 0, sum = 0, streak = 0, bestStreak = 0, level = 1, wind = 0, aim = 0, over = false, freeze = 0, recoil = 0;
    var flying = null, stuck = [], last = null;

    /* 과녁 자리: 1단계는 정수 배율, 단계마다 0.8배씩 작아짐(멀어짐) */
    function TG() {
      var want = s.H * 0.5 / IMH, base = Math.max(1, Math.floor(want * s.dpr)) / s.dpr;   // 기기 픽셀 기준 정수 배율
      if (base * IMH > s.H * 0.62) base = Math.max(1 / s.dpr, base - 1 / s.dpr);
      var sc = base * Math.pow(0.8, level - 1);
      var w = Math.round(IMW * sc), h = Math.round(IMH * sc);
      var x = Math.round(s.W / 2 - w / 2), y = Math.round(s.H * 0.14 + (level - 1) * s.H * 0.03);
      return { x: x, y: y, w: w, h: h, cx: x + TC.x * w, cy: y + TC.y * h, R: w };
    }
    function newWind() {
      var m = Math.min(5, Math.round(windMax(T) * (0.5 + 0.25 * level)));
      wind = Math.round((Math.random() * 2 - 1) * m);
    }
    newWind();
    function sway() {
      var g = TG(), a = swayK(T) * g.R * 0.45 * (0.8 + level * 0.2);
      return { x: Math.sin(T * 1.6) * a, y: Math.sin(T * 2.7) * a * 0.6 };
    }
    function aimPt() { var g = TG(), so = sway(); return { x: g.cx + aim * g.R + so.x, y: g.cy + so.y }; }

    function fire() {
      if (K.paused || over || flying || shot >= ARROWS || freeze > 0) return;
      var g = TG(), a = aimPt();
      var drift = wind * g.R * 0.09;   // 바람 1마다 과녁 폭의 9%만큼 밀림
      flying = { t: 0, sx: s.W / 2, sy: s.H + 10, tx: a.x + drift, ty: a.y };
      shot++;
      recoil = 1;
      K.sfx("bow");
      hud();
    }
    function land(f) {
      var g = TG();
      var r = Math.hypot(f.tx - g.cx, f.ty - g.cy) / g.R, pts = 0;
      for (var i = 0; i < RINGS.length; i++) if (r <= RINGS[i][0]) { pts = RINGS[i][1]; break; }
      sum += pts;
      if (pts >= 8) { streak++; bestStreak = Math.max(bestStreak, streak); } else streak = 0;
      last = { pts: pts, t: 0 };
      if (pts > 0) {
        stuck.push({ dx: (f.tx - g.cx) / g.R, dy: (f.ty - g.cy) / g.R, lvl: level, wob: 1 });
        freeze = STOP;   // 맞는 순간 잠깐 멈춤
        if (pts === 10) { fx.ring(f.tx, f.ty, g.R * 0.7); fx.burst(f.tx, f.ty, 14, "gold"); fx.shake(0.5); K.sfx("gold"); }
        else { fx.burst(f.tx, f.ty, 6); K.sfx("hit"); }
        // 9차 [4]: 판정 글자(10점 PERFECT · 8점 GREAT · 그 밖 GOOD, 3연속부터 COMBO)
        fx.judge(U.clamp(f.tx, 76, s.W - 76), f.ty - 30, pts === 10 ? "perfect" : pts >= 8 ? "great" : "good", "+" + pts);
        if (streak >= 3) fx.judge(s.W / 2, s.H * 0.72, "combo", "× " + streak);
      } else {
        fx.shake(0.6); api.shake(); K.sfx("bad");
        fx.judge(U.clamp(f.tx, 76, s.W - 76), f.ty - 24, "miss");
        if (shot <= 3) api.say("과녁 밖이에요. 위의 바람 글씨를 보고 반대쪽을 겨눠요!", "point");   // 알림 상자는 과녁을 가려 쓰지 않음
      }
      if (shot % 5 === 0 && shot < ARROWS) {
        level++; stuck = [];
        api.say(level + "단계! 과녁이 멀어지고 바람이 세져요.", "point");
      }
      newWind();
      hud();
      if (shot >= ARROWS) api.later(function () { end("화살을 다 쐈어요!"); }, 800);
    }
    function score() { return Math.max(0, Math.min(1000, sum * 6 + Math.min(100, bestStreak * 20))); }
    function hud() {
      s.hudSet("arrows", "화살 " + (ARROWS - shot) + " · " + level + "단계");
      s.hudSet("sum", "과녁 " + sum + (streak >= 2 ? " · 연속 " + streak : ""));
      s.hudSet("score", score() + "점");
    }

    function update(dt) {
      if (freeze > 0) { freeze -= dt; return; }   // 히트 스톱: 모든 움직임이 잠깐 멈춤
      T += dt;
      if (recoil > 0) recoil = Math.max(0, recoil - dt * 4);
      aim = U.clamp(aim + (held.r - held.l) * dt * 0.9, -0.9, 0.9);
      if (flying) { flying.t += dt; if (flying.t >= FLY) { var f = flying; flying = null; land(f); } }
      stuck.forEach(function (a) { if (a.wob > 0) a.wob = Math.max(0, a.wob - dt * 2.2); });
      if (last) last.t += dt;
      fx.update(dt);
    }

    /* 화살(코드로 그림, v4): 머리가 (0,0), 꼬리 쪽으로 len */
    function arrowShape(x, y, ang, len, lw) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.lineCap = "round";
      ctx.strokeStyle = "#3B2414"; ctx.lineWidth = lw + 2;
      ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.strokeStyle = "#C89A5B"; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = "#3B2414";
      ctx.beginPath(); ctx.moveTo(lw * 2.2, 0); ctx.lineTo(-lw * 1.6, -lw * 1.4); ctx.lineTo(-lw * 1.6, lw * 1.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#D9534F";   // 깃
      ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(-len - lw * 2, -lw * 1.8); ctx.lineTo(-len + lw * 3, 0); ctx.lineTo(-len - lw * 2, lw * 1.8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    function drawTarget(g) {
      var im = SP.target;
      if (!im || !im.ok) return;
      var sm = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;   // 픽셀 흐림 없이
      ctx.drawImage(im, g.x, g.y, g.w, g.h);
      ctx.imageSmoothingEnabled = sm;
    }
    function draw() {
      var W = s.W, H = s.H, g = TG();
      ctx.save();
      fx.applyShake(ctx);
      K.cover(ctx, SP.bg_asan_archery && SP.bg_asan_archery.ok ? SP.bg_asan_archery : null, W, H);
      drawTarget(g);
      // 꽂힌 화살: 과녁 쪽에서 보면 짧게(꼬리가 앞으로), 꽂힐 때 부르르
      stuck.forEach(function (a) {
        var x = g.cx + a.dx * g.R, y = g.cy + a.dy * g.R, wob = Math.sin(a.wob * 40) * a.wob * 0.25;
        arrowShape(x, y, -Math.PI / 2 + 0.5 + wob, g.R * 0.14, Math.max(2, g.R * 0.012));
      });
      // 겨눔 표시
      if (!flying && shot < ARROWS) {
        var p = aimPt(), r = Math.max(10, g.R * 0.06);
        ctx.strokeStyle = "#1b2246"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x - r * 1.8, p.y); ctx.lineTo(p.x - r * 0.5, p.y); ctx.moveTo(p.x + r * 0.5, p.y); ctx.lineTo(p.x + r * 1.8, p.y);
        ctx.moveTo(p.x, p.y - r * 1.8); ctx.lineTo(p.x, p.y - r * 0.5); ctx.moveTo(p.x, p.y + r * 0.5); ctx.lineTo(p.x, p.y + r * 1.8);
        ctx.stroke();
        ctx.strokeStyle = "#FFF4D6"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
        // 1단계에서만: 바람에 밀려 떨어질 곳 점선
        if (level === 1 && wind) {
          ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(255,244,214,.85)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + wind * g.R * 0.09, p.y); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      // 날아가는 화살: 포물선으로 멀어지며 작아짐
      if (flying) {
        var k = Math.min(1, flying.t / FLY), e = 1 - Math.pow(1 - k, 1.6);
        var x = K.lerp(flying.sx, flying.tx, e), y = K.lerp(flying.sy, flying.ty, e) - Math.sin(k * Math.PI) * H * 0.16;
        var k2 = Math.min(1, k + 0.03), e2 = 1 - Math.pow(1 - k2, 1.6);
        var x2 = K.lerp(flying.sx, flying.tx, e2), y2 = K.lerp(flying.sy, flying.ty, e2) - Math.sin(k2 * Math.PI) * H * 0.16;
        arrowShape(x, y, Math.atan2(y2 - y, x2 - x), K.lerp(H * 0.16, g.R * 0.14, k), K.lerp(5, Math.max(2, g.R * 0.012), k));
      }
      // 활(아래 가운데): 놓을 때 살짝 튕김
      var bh = H * 0.3, bw = K.wAt(SP.bow, bh);
      K.spr(ctx, SP.bow, W / 2 + bw * 0.1, H - bh * 0.38 + recoil * 8, bw, bh, { rot: -0.12 - recoil * 0.08, name: "bow" });
      // 남은 화살(왼쪽 아래)
      for (var i = 0; i < ARROWS - shot; i++) arrowShape(14 + i * 9, H - 10, -Math.PI / 2, 30, 2);
      fx.draw(ctx);
      ctx.restore();
      // 바람: 화면 위 큰 글씨 + 화살표
      var fs = Math.round(Math.max(22, Math.min(40, W / 16)));
      var wtxt = wind === 0 ? "바람 없음" : (wind < 0 ? "← 바람 " : "바람 ") + Math.abs(wind) + (wind > 0 ? " →" : "");
      K.text(ctx, wtxt, W / 2, fs * 0.9 + 16, fs, { color: wind === 0 ? "#FFF4D6" : Math.abs(wind) >= 3 ? "#FFB4A8" : "#FFE066" });
      if (wind) {   // 바람 세기만큼 긴 화살표
        var ay = fs * 1.65 + 29, len = Math.min(W * 0.4, W * 0.07 * Math.abs(wind)), dir = wind > 0 ? 1 : -1;
        ctx.save(); ctx.strokeStyle = "#FFF4D6"; ctx.fillStyle = "#FFF4D6"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(W / 2 - dir * len / 2, ay); ctx.lineTo(W / 2 + dir * len / 2, ay); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W / 2 + dir * (len / 2 + 12), ay); ctx.lineTo(W / 2 + dir * (len / 2 - 4), ay - 9); ctx.lineTo(W / 2 + dir * (len / 2 - 4), ay + 9); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      // 9차 [0]: 판정(MISS 등)은 fx.judge 가 v9 판정 그림으로 보여 주므로 여기는 점수 숫자만
      if (last && last.t < 1.1 && last.pts) K.text(ctx, "+" + last.pts, W / 2, H * 0.62, Math.round(Math.max(22, W / 18)), { color: last.pts >= 8 ? "#FFE066" : last.pts ? "#C8F0A8" : "#FF9C8C" });
      if (T < 3 && !shot) K.text(ctx, "◀ ▶ 로 바람 반대쪽을 겨누고 활 놓기!", W / 2, H * 0.55, Math.round(Math.max(15, W / 30)));
    }

    function end(msg) {
      if (over) return;
      over = true;
      var pts = score();
      api.say(msg + " 과녁 점수 " + sum + ", 이번 판 " + pts + "점! 멋진 국궁 솜씨!", "cheer");
      api.later(function () { api.finish(pts); }, 900);
    }

    hud();
    if (K.ff()) {
      K.fastForward(function (dt) {
        var g = TG();
        aim = U.clamp(-wind * 0.09 + (Math.random() - 0.5) * 0.1, -0.9, 0.9);
        update(dt);
        if (!flying && Math.random() < 0.08) fire();
        void g;
      }, K.ff());
      aim = 0;
    }
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요! 남은 화살을 쏘아요.", "point"); }, function () {
      // Count an arrow released before the deadline, exactly once.
      if (flying) { var finalShot = flying; flying = null; land(finalShot); }
      end("시간 끝!");
    });
    api.say("위의 바람 글씨를 보고, ◀ ▶ 로 바람 반대쪽을 겨눈 뒤 활 놓기!", "point");
  }

  /* 난이도 값. k = 바람 최대 + 손 떨림 */
  run.diffAt = function (t) { return { k: +(windMax(t) + swayK(t)).toFixed(2), wind: +windMax(t).toFixed(2), sway: +swayK(t).toFixed(2) }; };

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.archery = run;
})();
