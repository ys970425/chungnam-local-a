/* =========================================================
   미션 틀: jump — 온천 김 점프(아산 1판, 세로 화면)
   노을 구름 하늘(bg_asan_steam, 세로로 이어지는 그림)에서 온천 김 발판(steam_big / steam_small)을 밟으면
   토끼가 저절로 튀어 오름. 좌우로만 움직임(방향키/AD, 화면 왼쪽·오른쪽 누르기, 단추). 화면 양옆은 이어짐.
   - 맨 아래는 온천(hotspring)
   - 떨어지면 마지막으로 밟은 높이 아래 발판에서 다시 시작, -50점(끝나지 않음)
   난이도: 처음 10초는 넓은 발판, 움직이지 않음. 그 뒤 40초 동안
           발판 폭 1.0 → 0.5배로 줄고, 움직이는 발판 0 → 70%, 움직이는 속도 0 → 화면 폭 0.35/초, 발판 사이 간격 0.13 → 0.2(화면 높이)
   점수: 오른 높이(1m = 화면 높이 1/10) × 4 - 떨어짐 × 50. 0~1000
   cfg: durationSec(40 — 8차 3분의 2)
   8차:
   - 김 발판 그림 = 돌 테두리(발판) + 김 기둥. 김(그림 윗부분)은 발판 뒤에 작고 흐리게, 돌 테두리(아랫부분)만 앞에 그림
   - 밟는 판정 = 돌 테두리 윗면(그림에서 잰 높이 RIM.top). 떨어지며 윗면을 지날 때만 착지(아래에서 올라갈 때는 통과)
   - 뛰기는 발판·땅에 닿은 순간에만(허공에서 뛰지 않음)
   - 새 발판은 바로 아래 발판에서 닿을 수 있는 거리(점프 높이·좌우 속도로 계산, run.reachable)에만, 다른 발판과 겹치지 않게
   - 토끼 발밑 그림자, 착지 때 발판이 살짝 눌림
   12-23 [2-1] 아이템(두들 점프 방식: 발판 위에 떠 있고, 닿으면 바로):
   - 보호막: 3초 동안 떨어지지 않음(화면 아래 끝에 닿으면 다시 튀어 오름). 토끼 둘레에 금빛 막
   - 높이뛰기(날개 신): 바로 보통 점프의 1.85배로 솟구침
   - 온천 발판(v13_asan_onsen 그림이 manifest 에 있을 때만): 김 발판 사이에 섞여 나옴
   cfg.itemEvery: 발판 몇 개마다 아이템 하나(기본 6, 초급 4, 고급 9)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;

  function D(t) { return t < 10 ? 0 : K.ramp(t, { easy: 15 / (K.LV && K.LV.easyMul || 1), ramp: 40 }); }
  function platW(t) { return K.lerp(1, 0.5, D(t)); }
  function moveP(t) { return K.lerp(0, 0.7, D(t)); }
  function moveV(t) { return K.lerp(0, 0.35, D(t)); }
  function gapY(t) { return K.lerp(0.13, 0.2, D(t)); }

  /* 김 발판 그림에서 잰 비율(tools/sprite_rim.py·눈으로 확인): split = 이 높이 위는 김, 아래는 돌 테두리.
     top = 돌 테두리 윗면(밟는 곳), half = 윗면 반쪽 폭(그림 폭 대비) */
  var RIM = { steam_big: { split: 0.40, top: 0.47, half: 0.42 }, steam_small: { split: 0.40, top: 0.46, half: 0.42 } };
  var GRAV = -2.6, JUMP = 1.55, VX = 0.75;   // 화면 높이/초, 좌우 = 화면 폭/초
  /* 닿을 수 있나: 높이 차 dy(화면 높이, 위 +)·가로 차 dx(화면 폭, 양옆 이어짐 고려)를 점프 한 번에 */
  function reachable(dy, dx) {
    var apex = JUMP * JUMP / (2 * -GRAV);
    if (dy > apex * 0.85) return false;
    var g = -GRAV, disc = JUMP * JUMP - 2 * g * dy;
    if (disc < 0) return false;
    var tAir = (JUMP + Math.sqrt(disc)) / g;          // 올라갔다가 그 높이로 내려올 때까지
    var adx = Math.abs(dx); adx = Math.min(adx, 1.06 - adx);
    return adx <= VX * tAir * 0.8;                     // 여유 20%
  }

  function pk(p) { return p.on ? "v13_asan_onsen" : p.big ? "steam_big" : "steam_small"; }
  function run(api, cfg) {
    var DUR = cfg.durationSec || 60;
    var RIM = cfg.rim ? { steam_big: cfg.rim, steam_small: cfg.rim } : run.RIM;   // 13차: 다른 그림(구름)을 발판으로 쓸 때 밟는 높이
    var s = K.stage6(api, { aspect: 1.25, aspectPhone: 1.5, vh: 0.76 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "h", icon: "steam_big", text: "0m" },
      { id: "fall", icon: "hero_12", text: "떨어짐 0" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var MF = window.ASSET_MANIFEST || {};
    function first(ids) { return ids.filter(function (k) { return MF[k]; })[0] || null; }
    // 새 그림(v13)이 오면 그걸, 아니면 지금 있는 그림(임시)
    var IT = { shield: first(["v13_asan_shield", "v12_fort_shield"]), wing: first(["v13_asan_wing", "v12_gf_item_boots"]) };
    var ONSEN = first(["v13_asan_onsen"]);
    var SP = K.sprites(["bg_asan_steam", "steam_big", "steam_small", "hotspring", "hero_12", "sparkle_s"].concat(K.heroIds(), [IT.shield, IT.wing, ONSEN].filter(Boolean)));
    var fx = K.fx6();
    var keys = { l: 0, r: 0 };
    function hk(k) { return function (on) { keys[k] = on ? 1 : 0; }; }
    var unkey = K.keys({ _hold: true, ArrowLeft: hk("l"), ArrowRight: hk("r"), a: hk("l"), d: hk("r"), A: hk("l"), D: hk("r") });
    api.cleanup(unkey);
    function releaseInput() { keys.l = keys.r = 0; if (P) P.down = false; }
    window.addEventListener("blur", releaseInput);
    document.addEventListener("visibilitychange", releaseInput);
    api.cleanup(function () {
      window.removeEventListener("blur", releaseInput);
      document.removeEventListener("visibilitychange", releaseInput);
    });
    var btns = K.holdButtons(s.controls, [{ id: "l", label: "◀", cls: "wide" }, { id: "r", label: "▶", cls: "wide" }], function (id, on) { keys[id] = on ? 1 : 0; });
    var P = K.pointer(s.canvas, s);

    /* 세계 좌표: y 는 위로 갈수록 + (화면 높이 = 1). x 는 0~1 */
    var plats = [], hero, T = 0, camY = 0, best = 0, falls = 0, over = false, topY = 0, lastP = null;
    var items = [], nPlat = 0, EVERY = cfg.itemEvery || 6, got = { shield: 0, wing: 0 };
    if (ONSEN) RIM.v13_asan_onsen = cfg.onsenRim || { split: 0, top: 0.3, half: 0.44 };   // 그림이 오면 tools/sprite_rim.py 로 재서 고침
    var AR = s.W / s.H;   // 가로/세로(발판 크기를 화면 높이 단위로 바꿀 때)
    /* 발판이 화면에 그려지는 상자(세계 좌표, 화면 높이 단위 y·화면 폭 단위 x) */
    function box(p) {
      var r = RIM[pk(p)], ih = p.on && SP[ONSEN] && SP[ONSEN].ok ? SP[ONSEN].height / SP[ONSEN].width : p.big ? 263 / 274 : 195 / 184;
      var hW = p.w * AR * ih;                       // 그림 높이(화면 높이 단위)
      return { x0: p.x - p.w / 2, x1: p.x + p.w / 2, y1: p.y + (r.top - r.split) * hW, y0: p.y - (1 - r.top) * hW };
    }
    function overlaps(p) {
      var b = box(p);
      return plats.some(function (q) {
        if (q.ground) return false;
        var c = box(q), pad = 0.02;
        return b.x0 < c.x1 + pad && b.x1 > c.x0 - pad && b.y0 < c.y1 + pad && b.y1 > c.y0 - pad;
      });
    }
    function addPlat(y, first) {
      if (first) { var g = { x: 0.5, y: y, w: 1, big: true, mv: false, vx: 0, ground: true, sq: 0 }; plats.push(g); topY = y; lastP = g; return; }
      var w = platW(T) * (0.18 + Math.random() * 0.06);
      var mv = Math.random() < moveP(T), big = Math.random() < 0.5, p = null;
      for (var k = 0; k < 30 && !p; k++) {
        var gy = gapY(T) * (0.8 + Math.random() * 0.4) * (k > 15 ? 1.2 : 1);
        var c = { x: 0.1 + Math.random() * 0.8, y: topY + gy, w: w, big: big, mv: mv, sq: 0, ground: false,
                  vx: mv ? moveV(T) * (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.6) : 0 };
        // 바로 아래 발판에서 닿을 수 있고(움직이는 발판은 끝자리까지 고려해 가운데 쪽으로), 다른 발판과 안 겹침
        var fromX = lastP.x;
        if (lastP.ground && Math.abs(c.x - fromX) > 0.18) continue;
        if (reachable(c.y - lastP.y, c.x - fromX) && !overlaps(c)) p = c;
      }
      if (!p) p = { x: lastP.ground ? 0.5 : U.clamp(lastP.x + (Math.random() - 0.5) * 0.3, 0.1, 0.9), y: topY + 0.14, w: w, big: big, mv: false, vx: 0, sq: 0, ground: false };
      genLog.push({ dy: p.y - lastP.y, dx: lastP.ground ? 0 : p.x - lastP.x, ok: lastP.ground || reachable(p.y - lastP.y, p.x - lastP.x) });
      if (ONSEN && Math.random() < 0.35) p.on = true;
      plats.push(p); topY = p.y; lastP = p;
      // 아이템: 발판 EVERY 개마다 하나, 처음 4초 뒤부터. 보호막과 높이뛰기를 번갈아(높이뛰기가 조금 더 자주)
      nPlat++;
      if (T > 4 && nPlat % EVERY === 0) items.push({ k: (nPlat / EVERY) % 3 === 1 ? "shield" : "wing", x: p.x + (p.mv ? 0 : (Math.random() - 0.5) * p.w * 0.4), y: p.y + 0.07, p: p, ph: Math.random() * 6 });
      run.last = { gen: genLog };
    }
    function fill() { while (topY < camY + 1.4) addPlat(); }
    function reset() {
      plats = []; topY = 0;
      addPlat(0.05, true);
      genLog.length = 0;
      fill();
      hero = { x: 0.5, y: 0.1, vy: 0, face: 1, lastPlat: plats[0], shield: 0, boost: 0 };
    }
    var genLog = [];
    function update(dt) {
      T += dt;
      P.taps.length = 0;
      var vx = keys.r - keys.l;
      if (P.down) vx = P.x < s.W / 2 ? -1 : 1;
      if (vx) hero.face = vx;
      hero.x += vx * VX * dt;
      if (hero.x < -0.03) hero.x += 1.06; if (hero.x > 1.03) hero.x -= 1.06;   // 양옆 이어짐
      var oldY = hero.y;
      hero.vy += GRAV * dt;
      hero.y += hero.vy * dt;
      plats.forEach(function (p) {
        if (p.mv) { p.x += p.vx * dt; if (p.x < p.w / 2 || p.x > 1 - p.w / 2) { p.vx = -p.vx; p.x = U.clamp(p.x, p.w / 2, 1 - p.w / 2); } }
        // 떨어지며 윗면을 지날 때만, 발이 윗면 폭 안일 때만 착지 → 그 순간에만 튀어 오름
        var half = p.ground ? 0.5 : p.w * RIM[pk(p)].half;
        if (hero.vy < 0 && oldY >= p.y && hero.y <= p.y && Math.abs(hero.x - p.x) < half + 0.012) {
          hero.y = p.y; hero.vy = JUMP; hero.lastPlat = p; hero.land = 1;
          p.sq = 1;   // 발판 눌림
          fx.burst(hero.x * s.W, sy(p.y), 3);
          K.sfx("jump");
        }
        if (p.sq > 0) p.sq = Math.max(0, p.sq - dt * 5);
      });
      if (hero.land > 0) hero.land = Math.max(0, hero.land - dt * 6);
      if (hero.hurt > 0) hero.hurt = Math.max(0, hero.hurt - dt);   // 9차 [0]: 떨어진 뒤 잠깐 아픔 그림
      if (hero.shield > 0) hero.shield = Math.max(0, hero.shield - dt);
      if (hero.boost > 0) { hero.boost = Math.max(0, hero.boost - dt); if (Math.random() < dt * 30) fx.burst(hero.x * s.W, sy(hero.y) + 10, 1, "gold"); }
      // 아이템 줍기(움직이는 발판 위 아이템은 발판과 같이 움직임)
      items.forEach(function (it) {
        if (it.p && it.p.mv) it.x = it.p.x;
        if (it.dead || Math.abs(it.x - hero.x) > 0.07 || Math.abs(it.y - (hero.y + 0.05)) > 0.075) return;
        it.dead = true; got[it.k]++;
        if (it.k === "shield") { hero.shield = 3; fx.ring(hero.x * s.W, sy(hero.y) - s.H * 0.05, Math.min(s.W, s.H) * 0.16); fx.judge(hero.x * s.W, sy(hero.y) - 70, "perfect", "보호막 3초!"); K.sfx("level"); }
        else { hero.vy = JUMP * 1.85; hero.boost = 1.1; fx.burst(hero.x * s.W, sy(hero.y), 10, "gold"); fx.judge(hero.x * s.W, sy(hero.y) - 70, "great", "높이뛰기!"); K.sfx("whoosh"); }
      });
      items = items.filter(function (it) { return !it.dead && it.y > camY - 0.2; });
      if (hero.y > best) {
        var m0 = Math.floor(best * 10), m1 = Math.floor(hero.y * 10);
        best = hero.y;
        if (Math.floor(m1 / 25) > Math.floor(m0 / 25)) { fx.judge(hero.x * s.W, sy(hero.y) - 60, "great", (Math.floor(m1 / 25) * 25) + "m"); fx.burst(hero.x * s.W, sy(hero.y), 6, "gold"); }
      }
      camY = Math.max(camY, hero.y - 0.45);
      // 보호막: 화면 아래 끝에 닿으면 떨어지지 않고 다시 튀어 오름
      if (hero.shield > 0 && hero.vy < 0 && hero.y < camY + 0.03) {
        hero.y = camY + 0.03; hero.vy = JUMP; hero.land = 1;
        fx.burst(hero.x * s.W, sy(hero.y), 6, "gold"); K.sfx("pop");
      }
      // 떨어짐: 화면 아래로 사라지면 아래쪽 발판에서 다시
      if (hero.y < camY - 0.08) {
        var previous = score();
        falls++;
        fx.shake(1);
        api.shake();
        K.sfx("fall");
        var below = plats.filter(function (p) { return p.y <= hero.lastPlat.y && p.y >= camY - 0.05; });
        var p0 = below.length ? below[below.length - 1] : plats.filter(function (p) { return p.y >= camY; })[0] || plats[0];
        hero.lastPlat = p0;
        hero.x = p0.x; hero.y = p0.y; hero.vy = JUMP; p0.sq = 1;   // 발판 위에서 다시 뜀(허공 아님)
        hero.hurt = 0.6;
        fx.judge(hero.x * s.W, sy(hero.y) - 50, "miss", score() < previous ? String(score() - previous) : "");
        api.toast("다시 올라가요", false);
      }
      plats = plats.filter(function (p) { return p.y > camY - 0.2; });
      fill();
      fx.update(dt);
      run.state = { hero: hero, items: items, got: got, falls: falls, best: best, T: T, cam: camY, step: update };   // 확인용
      s.hudSet("h", Math.floor(best * 10) + "m");
      s.hudSet("fall", "떨어짐 " + falls);
      s.hudSet("score", score() + "점");
    }
    function score() { return Math.max(0, Math.min(1000, Math.floor(best * 10) * 4 - falls * 50)); }
    function sy(y) { return s.H - (y - camY) * s.H; }

    function draw() {
      var W = s.W, H = s.H;
      ctx.save();
      fx.applyShake(ctx);
      K.tileY(ctx, SP.bg_asan_steam, W, H, camY * H * 0.4);
      // 1) 김 기둥(발판 뒤, 작고 흐리게)
      plats.forEach(function (p) {
        if (p.ground || cfg.rim || p.on) return;
        var y = sy(p.y), im = p.big ? SP.steam_big : SP.steam_small;
        if (y < -80 || y > H + 80 || !im || !im.ok) return;
        var r = RIM[p.big ? "steam_big" : "steam_small"], w = p.w * W * 0.6, h = w * im.height / im.width;
        var sh = im.height * (r.split + 0.08);
        ctx.save(); ctx.globalAlpha = 0.5;
        ctx.drawImage(im, 0, 0, im.width, sh, p.x * W - w / 2, y - h * (r.split + 0.08) + h * 0.05, w, h * (r.split + 0.08));
        ctx.restore();
      });
      // 2) 토끼 그림자: 바로 아래(밟을) 발판 윗면에. 높을수록 작고 옅게
      var under = null;
      plats.forEach(function (p) {
        var half = p.ground ? 0.5 : p.w * RIM[pk(p)].half;
        if (p.y <= hero.y + 0.001 && Math.abs(hero.x - p.x) < half + 0.012 && (!under || p.y > under.y)) under = p;
      });
      if (under) {
        var hgt = Math.max(0, hero.y - under.y), k = Math.max(0.25, 1 - hgt * 2.2);
        ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = "#1a1008";
        ctx.beginPath(); ctx.ellipse(hero.x * W, sy(under.y) + 2, Math.min(W, H) * 0.045 * k, Math.min(W, H) * 0.014 * k, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // 3) 발판(돌 테두리만, 앞에) — 밟힌 발판은 살짝 눌림
      plats.forEach(function (p) {
        var y = sy(p.y);
        if (y < -60 || y > H + 80) return;
        if (p.ground) { K.spr(ctx, SP.hotspring, W / 2, y + H * 0.02, W * 0.5, null, { anchor: "bottom", name: "hotspring" }); return; }
        if (p.on && SP[ONSEN] && SP[ONSEN].ok) {   // 온천 발판: 그림 한 장 통째로(김 기둥 없음)
          var io = SP[ONSEN], ow = p.w * W * 1.1, oh = ow * io.height / io.width, ro = RIM.v13_asan_onsen, oq = 1 - 0.12 * Math.sin(p.sq * Math.PI);
          ctx.save(); ctx.translate(p.x * W, y); ctx.scale(1 + (1 - oq) * 0.5, oq); ctx.drawImage(io, -ow / 2, -ro.top * oh, ow, oh); ctx.restore();
          return;
        }
        var im = p.big ? SP.steam_big : SP.steam_small;
        if (!im || !im.ok) return;
        var r = RIM[p.big ? "steam_big" : "steam_small"], w = p.w * W, h = w * im.height / im.width;
        var sq = 1 - 0.12 * Math.sin(p.sq * Math.PI);   // 눌렸다 돌아옴
        var sy0 = im.height * r.split;
        ctx.save();
        ctx.translate(p.x * W, y);                      // 윗면 = 원점
        ctx.scale(1 + (1 - sq) * 0.5, sq);
        ctx.drawImage(im, 0, sy0, im.width, im.height - sy0, -w / 2, -(r.top - r.split) * h, w, (1 - r.split) * h);
        ctx.restore();
      });
      // 4) 아이템(둥실둥실)
      items.forEach(function (it) {
        var im = SP[IT[it.k]], y = sy(it.y) + Math.sin(T * 3 + it.ph) * 5, z = Math.min(W, H) * 0.085;
        if (!im || !im.ok || y < -60 || y > H + 60) return;
        ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(T * 5 + it.ph); ctx.fillStyle = "#FFF3B0";
        ctx.beginPath(); ctx.arc(it.x * W, y, z * 0.62, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        K.spr(ctx, im, it.x * W, y, K.wAt(im, z), z, { name: IT[it.k] });
      });
      var hh = Math.min(W, H) * 0.16;
      // 9차 [6]: 옆 동작 = 착지·뛰어오름·가장 높은 곳·떨어짐(K.heroSide). 바라보는 방향은 마지막으로 누른 쪽
      var st = hero.hurt > 0 && K.v9("hero_side_hurt") ? "hurt" : hero.land > 0.4 ? "land" : hero.vy > 0.6 ? "rise" : hero.vy < -0.3 ? "fall" : "top";
      var pz = K.heroSide(st, 0, hero.face <= 0);
      var id = pz.id;
      var im2 = SP[id];
      [0, -1, 1].forEach(function (wrap) {
        var x = (hero.x + wrap * 1.06) * W;
        if (x < -hh || x > W + hh) return;
        var ls = Math.sin((hero.land || 0) * Math.PI) * 0.12;   // 착지 찌부
        K.spr(ctx, im2, x, sy(hero.y) - hh * (1 - ls) / 2, K.wAt(im2, hh) * (1 + ls), hh * (1 - ls), { flip: pz.flip, name: id });
      });
      // 보호막: 토끼 둘레 금빛 막(끝나기 1초 전부터 깜빡임)
      if (hero.shield > 0 && (hero.shield > 1 || Math.floor(hero.shield * 8) % 2)) {
        var cx0 = hero.x * W, cy0 = sy(hero.y) - hh * 0.5, rr = hh * (0.68 + 0.04 * Math.sin(T * 10));
        ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = "#FFE27A"; ctx.beginPath(); ctx.arc(cx0, cy0, rr, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.9; ctx.lineWidth = Math.max(3, hh * 0.05); ctx.strokeStyle = "#FFD23F"; ctx.stroke();
        ctx.globalAlpha = 0.6; ctx.lineWidth = Math.max(1.5, hh * 0.02); ctx.strokeStyle = "#FFFBE0"; ctx.beginPath(); ctx.arc(cx0, cy0, rr * 0.86, -2.4, -1.2); ctx.stroke();
        ctx.restore();
        K.text(ctx, "보호막 " + Math.ceil(hero.shield) + "초", cx0, cy0 - rr - 14, Math.round(Math.max(13, W / 34)), { color: "#FFE27A" });
      }
      fx.draw(ctx);
      ctx.restore();
      if (T < 3) K.text(ctx, "김 구름을 밟고 높이높이!", W / 2, H * 0.1, Math.round(Math.max(16, W / 18)));
      if (T >= 4 && T < 7 && got.shield + got.wing === 0 && items.length) K.text(ctx, "반짝이는 아이템을 잡아 봐요!", W / 2, H * 0.1, Math.round(Math.max(15, W / 22)), { color: "#FFF3B0" });
      if (K.at(T, 15)) K.text(ctx, "김 구름이 작아지고 움직여요!", W / 2, H * 0.1, Math.round(Math.max(15, W / 22)), { color: "#FFB4A8" });
    }

    reset();
    if (K.ff()) {
      // 빨리 감기: 다음 발판 쪽으로 자동으로 움직임
      K.fastForward(function (dt) {
        var apex = hero.y + Math.max(0, hero.vy) * Math.max(0, hero.vy) / (2 * -GRAV), cands = plats.filter(function (p) { return p.y < apex - 0.03 && p.y > hero.lastPlat.y + 0.01; }), nxt = cands.length ? cands[cands.length - 1] : hero.lastPlat;
        keys.l = keys.r = 0;
        if (nxt) { if (nxt.x > hero.x + 0.02) keys.r = 1; else if (nxt.x < hero.x - 0.02) keys.l = 1; }
        update(dt);
      }, K.ff());
      keys.l = keys.r = 0;
    }
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요! 더 높이!", "point"); }, function () {
      over = true;
      api.say(Math.floor(best * 10) + "m까지 올라갔어요!", "cheer");
      api.later(function () { api.finish(score()); }, 900);
    });
    api.say("◀ ▶ 로 움직여요. 김 구름을 밟으면 저절로 튀어 올라요!", "jump");
    void btns; void el;
  }

  /* 난이도 값. k = 발판 줄어든 정도 + 움직이는 발판 비율 + 움직이는 속도 (처음 1) */
  run.diffAt = function (t) {
    return { k: +((1 / platW(t)) + moveP(t) + moveV(t)).toFixed(2), width: +platW(t).toFixed(2), moving: +moveP(t).toFixed(2), speed: +moveV(t).toFixed(2), gap: +gapY(t).toFixed(3) };
  };

  window.MissionTemplates = window.MissionTemplates || {};
  /* 확인용(tests.html): 닿을 수 있는 거리 계산 */
  run.reachable = reachable;
  run.RIM = RIM;
  window.MissionTemplates.jump = run;
})();
