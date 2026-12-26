/* 청양 1판 — 청양 특산물 그림자 맞추기 (12-23, Claude Code)
   모양 끼우기 장난감처럼: 아래 쟁반의 특산물을 누르고, 위 판에서 같은 모양 그림자를 눌러 끼움. 단계마다 개수가 늘어남.
   초급 3단계(3·3·4개, 시간 제한 없음, 틀리면 맞는 그림자가 반짝) · 중급 3단계(4·5·5개, 90초) · 고급 3단계(5·6·6개, 60초, 그림자가 천천히 돎)
   12-26 선생님 의견: 쟁반에 그림자가 없는 다른 과일(딸기·사과·단감·대추·포도·귤·배·복숭아)을 초급 1·중급 2·고급 3개 섞음. 어느 그림자에 넣어도 틀림("청양 특산물이 아니에요"). 그림자를 다 채우면 남은 과일이 있어도 다음 단계
   특산물 = 헬피 7차 소재(청양군 문화관광 특산품 페이지)에 이름이 나온 것만: 청양고추·구기자·밤·표고버섯·토마토·맥문동 */
(function () {
  "use strict";
  var V = window.V13;
  var ITEMS = [
    { id: "v13_cy_pepper", name: "청양고추" }, { id: "v13_cy_gugija", name: "구기자" }, { id: "v13_cy_chestnut_nut", name: "밤" },
    { id: "v13_cy_shiitake", name: "표고버섯" }, { id: "v13_cy_tomato", name: "토마토" }, { id: "v13_cy_maekmundong", name: "맥문동" }
  ];
  var DECOYS = [
    { id: "v13_ns_strawberry", name: "딸기" }, { id: "v9_icon_apple", name: "사과" }, { id: "v16_fruit_persimmon", name: "단감" }, { id: "v13_ns_jujube", name: "대추" },
    { id: "v16_fruit_grape", name: "포도" }, { id: "v16_fruit_tangerine", name: "귤" }, { id: "v16_fruit_pear", name: "배" }, { id: "v16_fruit_peach", name: "복숭아" }   // 12-26 v16 과일 더함, 고구마 뺌
  ];
  var card = {
    title: "청양 특산물 그림자 맞추기", extraGame: true, soft: "cheongyang", icon: "v13_cy_pepper",
    rule: "특산물을 누르고, 같은 모양 그림자를 눌러요!",
    how: "아래 쟁반에서 특산물을 하나 누른 다음, 위 판에서 같은 모양의 그림자를 눌러 끼워요. 단계가 올라가면 개수가 늘어나요. 쟁반에는 그림자가 없는 다른 과일도 섞여 있어요. 고급은 그림자가 천천히 돌아요.",
    fact: "청양고추와 구기자는 청양의 특산물이에요. 청양은 전국에서 구기자를 가장 많이 생산해요.",
    steps: [["tap", "특산물 고르기"], ["tap", "같은 그림자 누르기"], ["tap", "모두 끼우면 다음 단계"]],
    items: [["v13_cy_pepper", "청양고추"], ["v13_cy_gugija", "구기자"], ["v13_cy_chestnut_nut", "밤"]]
  };
  var IMGS = ITEMS.concat(DECOYS).map(function (o) { return o.id; }).concat(["v13_cy_bg_table"]).join(" ");
  var LV = [{ stages: [3, 3, 4], time: 0, spin: 0, decoy: 1 }, { stages: [4, 5, 5], time: 90, spin: 0, decoy: 2 }, { stages: [5, 6, 6], time: 60, spin: 0.55, decoy: 3 }];

  LabKit.playfield("cy_shadow", card, IMGS, function (lv, rng) {
    var L = window.LabKit, stageClear = 0, P = LV[lv], g = { t: 0 }, stage = -1, slots = [], tray = [], sel = null, placed = 0, total = 0, wrong = 0, combo = 0, best = 0,
      banner = 0, z = 1, msg = "", msgT = 0, flash = null, endT = 0, think = 0, h = 660, sil = {};
    P.stages.forEach(function (n) { total += n; });
    function next() {
      stage++; sel = null;
      if (stage >= P.stages.length) { endT = 0.01; return; }
      var n = P.stages[stage], pick = V.shuffle(ITEMS.slice(), rng).slice(0, n);
      slots = V.shuffle(pick.map(function (o, i) { return { it: o, done: false, a0: rng() * 6.28, pop: 0 }; }), rng);
      var fake = V.shuffle(DECOYS.slice(), rng).slice(0, P.decoy).map(function (o) { return { it: o, used: false, decoy: true }; });
      tray = V.shuffle(pick.map(function (o) { return { it: o, used: false }; }).concat(fake), rng);
      banner = 1.4; msg = ""; L.sfx("level");
    }
    next();
    function layout() {
      var P2 = h > 950, n = slots.length; z = P2 ? 1.45 : 1;
      var cols = P2 ? (n <= 4 ? 2 : 3) : (n <= 3 ? n : n === 4 ? 4 : 3), rows = Math.ceil(n / cols), top = P2 ? 150 : 118, bot = h * 0.6 - 12,
        cw = Math.min(P2 ? 300 : 210, 820 / cols), ch = (bot - top) / rows, s = Math.min(cw, ch, P2 ? 260 : 200) * 0.8;
      slots.forEach(function (o, i) { var r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
        o.x = 450 + (c - (inRow - 1) / 2) * cw; o.y = top + (r + 0.5) * ch; o.s = s; });
      var live = tray.filter(function (o) { return !o.used; }), m = live.length, tr = P2 && m > 3 ? 2 : 1, per = Math.ceil(m / tr), area = h * 0.4 - 56 * z - 30,
        tw = Math.min(P2 ? 280 : 170, 840 / per), bs = Math.min(tw, area / tr) * 0.86;
      live.forEach(function (o, i) { var r = Math.floor(i / per), c = i % per, inRow = Math.min(per, m - r * per),
        cx = 450 + (c - (inRow - 1) / 2) * tw, cy = h * 0.6 + 56 * z + (r + 0.5) * area / tr;
        o.b = { x: cx - bs / 2, y: cy - bs / 2, w: bs, h: bs }; });
    }
    function silhouette(id) {
      if (sil[id] !== undefined) return sil[id];
      var im = V.has(id) && window.MissionKit && MissionKit.image ? MissionKit.image(id) : null;
      if (!im || !im.ok) return null;
      var cv = document.createElement("canvas"); cv.width = cv.height = 160; var x = cv.getContext("2d");
      var k = Math.min(160 / im.width, 160 / im.height); x.drawImage(im, (160 - im.width * k) / 2, (160 - im.height * k) / 2, im.width * k, im.height * k);
      x.globalCompositeOperation = "source-in"; x.fillStyle = "#22182A"; x.fillRect(0, 0, 160, 160);
      return (sil[id] = cv);
    }
    function say(t) { msg = t; msgT = 1.6; }
    function points() {
      var tb = P.time ? Math.max(0, 1 - g.t / P.time) : (endT ? 1 : 0);
      return Math.max(0, Math.min(1000, Math.round(650 * placed / total + (endT && placed === total ? 200 * (P.time ? 0.4 + 0.6 * tb : 1) : 0) + Math.min(150, best * 25) - wrong * 15)));
    }
    g.step = function (dt, k) {
      g.t += dt; if (banner > 0) banner -= dt; if (msgT > 0) msgT -= dt; if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; }
      slots.forEach(function (o) { if (o.pop > 0) o.pop = Math.max(0, o.pop - dt * 2.5); });
      if (endT) { endT += dt; if (endT > 1.6) { g.done = true; g.win = placed === total; g.points = points(); g.result = (g.win ? "모든 그림자를 맞췄어요! " : placed + "개를 맞췄어요. ") + card.fact; } return; }
      if (P.time && g.t >= P.time) { endT = 0.01; say("시간이 다 됐어요!"); return; }
      if (banner > 0.6 || !k.click) return;
      layout();
      var p = k.click, hitT = tray.filter(function (o) { return !o.used && V.inside(p, o.b, 6); })[0];
      if (hitT) { sel = hitT; L.sfx("tap"); return; }
      var hitS = slots.filter(function (o) { return !o.done && Math.hypot(p.x - o.x, p.y - o.y) < o.s * 0.55; })[0];
      if (!hitS) return;
      if (!sel) { say("먼저 아래 쟁반에서 특산물을 골라요"); L.sfx("tick"); return; }
      if (sel.decoy) {   // 그림자가 없는 과일: 어느 그림자에 넣어도 틀림
        wrong++; combo = 0; L.sfx("miss"); var lc = sel.it.name.charCodeAt(sel.it.name.length - 1) - 0xAC00; say(sel.it.name + (lc >= 0 && lc % 28 ? "은" : "는") + " 청양 특산물이 아니에요"); sel = null; return;
      }
      if (hitS.it === sel.it) {
        hitS.done = true; hitS.pop = 1; sel.used = true; sel = null; placed++; combo++; best = Math.max(best, combo);
        L.sfx(combo >= 3 ? "level" : "coin"); say(combo >= 3 ? combo + "번 연속! 척척이에요" : "딱 맞았어요!");
        if (slots.every(function (o) { return o.done; })) { L.sfx("win"); banner = 0; stageClear = 1.0; }
      } else {
        wrong++; combo = 0; L.sfx("miss"); say("모양이 달라요. 다시 골라 봐요!");
        if (lv === 0) { var right = slots.filter(function (o) { return o.it === sel.it; })[0]; flash = { o: right, t: 1.2 }; }
      }
    };
    var baseStep = g.step;
    g.step = function (dt, k) { if (stageClear > 0) { stageClear -= dt; g.t += dt; if (stageClear <= 0) next(); return; } baseStep(dt, k); };
    g.bot = function (noise) {
      if (endT || banner > 0.6 || stageClear > 0 || (think -= 1 / 60) > 0) return {};
      think = noise ? 0.5 + rng() * 0.9 : 0.35; layout();
      if (!sel) { var t = tray.filter(function (o) { return !o.used && !o.decoy; })[0]; return t ? { click: { x: t.b.x + t.b.w / 2, y: t.b.y + t.b.h / 2 } } : {}; }
      var open = slots.filter(function (o) { return !o.done; }), s = open.filter(function (o) { return o.it === sel.it; })[0];
      if (noise && rng() < 0.15) s = open[Math.floor(rng() * open.length)];
      return s ? { click: { x: s.x, y: s.y } } : {};
    };
    g.draw = function (v) {
      h = v.h; layout();
      V.back(v, "v13_cy_bg_table", "#6A4426", "장터 나무 책상");
      // 그림자 판
      V.panel(v, 30, h > 950 ? 96 : 72, 840, h * 0.6 - (h > 950 ? 104 : 80), "rgba(244,226,190,.94)", "#7A4A22", 4, 18);
      var c = v.c;
      slots.forEach(function (o) {
        var ang = P.spin && !o.done ? o.a0 + g.t * P.spin : 0, glow = flash && flash.o === o && Math.floor(flash.t * 8) % 2;
        c.save(); c.translate(o.x, o.y);
        if (glow) { c.fillStyle = "rgba(255,226,90,.55)"; c.beginPath(); c.arc(0, 0, o.s * 0.62, 0, 7); c.fill(); }
        if (o.done) { var z = 1 + 0.25 * Math.sin(o.pop * Math.PI); V.pic(v, o.it.id, 0, 0, o.s * z, o.s * z, o.it.name); }
        else {
          c.rotate(ang);
          var sv = silhouette(o.it.id);
          if (sv) c.drawImage(sv, -o.s / 2, -o.s / 2, o.s, o.s);
          else { V.panel(v, -o.s / 2, -o.s / 2, o.s, o.s, "#2A2030", null, 0, 16); c.rotate(-ang); V.text(v, o.it.name + " 그림자", 0, 0, Math.min(26 * z, o.s / 4.6), "#A497B8", 800); }
        }
        c.restore();
      });
      // 쟁반
      v.box(0, h * 0.6, 900, h * 0.4, "rgba(60,34,14,.82)");
      V.text(v, sel ? "이제 위에서 「" + sel.it.name + "」 그림자를 눌러요" : "쟁반에서 특산물을 하나 골라요", 450, h * 0.6 + 26 * z, 22 * z, "#FFE9B0", 700);
      tray.forEach(function (o) {
        if (o.used) return;
        var b = o.b, on = o === sel, lift = on ? -10 : 0;
        V.panel(v, b.x, b.y + lift, b.w, b.h, on ? "#FFF1B8" : "#F7E8C8", on ? "#E0A020" : "#8A5A2A", on ? 5 : 3, 16);
        if (V.has(o.it.id)) { V.pic(v, o.it.id, b.x + b.w / 2, b.y + b.h / 2 + lift - 10 * z, b.w * 0.7, b.h * 0.62);
          V.text(v, o.it.name, b.x + b.w / 2, b.y + b.h - 15 * z + lift, Math.min(20 * z, b.w / 5), "#FFFDF4", 800); }
        else V.pic(v, o.it.id, b.x + b.w / 2, b.y + b.h / 2 + lift, b.w * 0.8, b.h * 0.8, o.it.name);
      });
      v.hud((stage + 1 > P.stages.length ? P.stages.length : stage + 1) + "단계 / " + P.stages.length + "    ·    맞춘 것 " + placed + " / " + total + (P.time ? "    ·    " + Math.max(0, Math.ceil(P.time - g.t)) + "초" : ""));
      if (msgT > 0 && msg) V.text(v, msg, 450, h > 950 ? 122 : 95, 26 * z, "#FFF3B0");
      if (banner > 0 && stage < P.stages.length) V.banner(v, (stage + 1) + "단계", P.stages[stage] + "개의 그림자를 찾아요" + (P.spin ? " · 그림자가 돌아요!" : ""), banner);
      if (stageClear > 0) V.banner(v, "잘했어요!", stage + 1 < P.stages.length ? "다음 단계로 가요" : "모두 맞췄어요", 1);
    };
    return g;
  });
})();
