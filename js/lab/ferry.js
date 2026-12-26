/* 공주 3판. 고마나루 나룻배 — 위아래 나무 사이를 지나 나루에 닿기(12-26 새로 만듦).
   가만히 있으면 물살에 밀려 아래로 내려가고, 누를 때마다 노를 저어 위로 올라간다. 지역 판과 실험실이 같은 시뮬레이션을 쓴다. */
(function (L, K) {
  "use strict";
  const card = {
    extraGame: true, soft: "gongju",
    title: "고마나루 나룻배 사공",
    rule: "눌러서 노를 저어 나무 사이로 지나가요!",
    how: "누르면 위로 · 가만히 있으면 아래로 / 위아래 나무 사이로 지나기 / 알밤 5개 = 하트 1개",
    fact: "고마나루는 금강가에 소나무 숲이 있는 옛 강나루예요.",
    icon: "v14_river_boat",
    steps: [["tap", "눌러서 위로 올라가기"], ["tap", "가만히 있으면 아래로"], ["tap", "나무 사이로 지나기"]],
    items: [["v14_river_boat", "나룻배"], ["v14_river_trees", "나무"], ["v14_chest_flavor", "알밤"]]
  };
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(n, b));
  const IMGS = "v14_river_bg v14_river_boat v14_river_trees v14_chest_flavor v13_ferry_dock v9_heart";
  const BX = 235, BW = 128, HITX = 34, HITY = 20, TREEW = 104, TREEHIT = 32;
  /* [초급, 중급, 고급] */
  const PAIRS = [16, 24, 32], GAP = [0.43, 0.35, 0.285], SPEED = [205, 245, 285], SPACE = [400, 385, 370], HP = [4, 3, 3], SWAY = [0, 0.045, 0.07];
  let inputForRound = null;

  L.playfield("ferry", card, IMGS, function (lv, rng) {
    const g = { t: 0 }, input = inputForRound, total = PAIRS[lv], maxHp = HP[lv];
    let H = 660, live = false;
    let y = 0.5, vy = 0, x = 0, hp = maxHp, inv = 0, guide = null, passed = 0, combo = 0, best = 0, nuts = 0, allNuts = 0, stroke = 9, begun = false, arrive = 0, bias = 0;
    let note = null, over = false;
    const sound = (n) => { if (live && L.sfx) L.sfx(n); };
    const say = (text, color, py) => { note = { text, color, t: g.t, y: py }; };
    /* 나무 짝: 앞의 두 짝은 넓고 가운데. 틈 높이는 앞 짝에서 너무 멀지 않게(꼭 지나갈 수 있게) */
    const trees = []; let mid = 0.5;
    for (let i = 0; i < total; i++) {
      const k = i / (total - 1), gap = GAP[lv] + (i < 2 ? 0.1 : i < 5 ? 0.04 : 0) - 0.02 * k;
      const reach = i < 2 ? 0.05 : 0.2 + 0.09 * k, lo = gap / 2 + 0.09, hi = 1 - gap / 2 - 0.09;
      let next = mid + (rng() * 2 - 1) * reach;
      if (i > 2 && Math.abs(next - mid) < 0.07) next = mid + (mid > 0.5 ? -1 : 1) * (0.1 + rng() * 0.1);
      mid = clamp(next, lo, hi);
      trees.push({ x: 860 + i * SPACE[lv], mid, gap, top: Math.floor(rng() * 3), bot: 3 + Math.floor(rng() * 3), sway: k > 0.55 && i % 2 ? SWAY[lv] : 0, ph: rng() * 6,
        nut: i > 0 && rng() < 0.62 ? (rng() - 0.5) * gap * 0.45 : null });
    }
    const goalX = trees[total - 1].x + 520;
    const center = (o) => clamp(o.mid + o.sway * Math.sin(g.t * 1.7 + o.ph), o.gap / 2 + 0.03, 1 - o.gap / 2 - 0.03);
    function finish(win) {
      if (over) return; over = true;
      g.done = true; g.win = win;
      const a = passed / total, n = trees.filter((o) => o.nut !== null).length || 1;
      g.points = Math.round(1000 * clamp(win ? 0.62 + 0.18 * hp / maxHp + 0.1 * allNuts / n + 0.1 * Math.min(1, best / total) : 0.6 * a));
      g.result = (win ? "고마나루에 도착했어요! " : "나무 " + passed + "곳을 지났어요. ") + card.fact;
      sound(win ? "win" : "lose");
    }
    function hit() {
      hp--; combo = 0; inv = 1.5; sound("hit"); g.hitAt = g.t;
      say("−1 ♥", "#ffd3bc", y);
      if (hp <= 0) { finish(false); return; }
      const near = trees.find((o) => o.x - x > BX - 70);
      guide = near ? center(near) : 0.5; vy = 0;
    }
    g.step = function (dt, k) {
      if (g.done) return;
      g.t += dt; inv -= dt; stroke += dt;
      const flap = k.flap || k.click || (input && input.n > 0);
      if (input) input.n = 0;
      if (flap) { begun = true; if (!arrive) { vy = -0.5; stroke = 0; guide = null; sound("splash"); } }
      if (!begun && g.t > 2.6) begun = true;
      const speed = SPEED[lv] * (1 + 0.24 * clamp(x / goalX));
      if (arrive) { arrive += dt; y += (0.5 - y) * Math.min(1, dt * 3); x += speed * 0.55 * Math.max(0, 1 - arrive / 1.5) * dt; if (arrive > 1.7) finish(true); return; }
      x += speed * dt;
      if (guide !== null) { y += (guide - y) * Math.min(1, dt * 7); vy = 0; if (inv < 0.75) guide = null; }
      else if (begun) { vy = Math.min(0.68, vy + 1.42 * dt); y += vy * dt; }
      else y = 0.5 + Math.sin(g.t * 3) * 0.012;
      if (y < 0.07) { y = 0.07; vy = Math.max(vy, 0); }
      if (y > 0.93) { y = 0.93; if (inv <= 0) { hit(); if (g.done) return; } }
      const area = H - top(), hy = HITY / area;
      for (const o of trees) {
        const sx = o.x - x; if (sx < -200 || o.done && o.nut === null) continue; if (sx > 700) break;
        const c = center(o);
        if (o.nut !== null && !o.got && Math.abs(sx - BX) < 46 && Math.abs(c + o.nut - y) * area < 48) {
          o.got = true; nuts++; allNuts++; sound("coin");
          if (nuts >= 5) { nuts = 0; if (hp < maxHp) { hp++; say("+1 ♥", "#ffe58c", y); sound("level"); } else say("알밤 5개!", "#ffe58c", y); } else say("+1", "#ffe58c", y);
        }
        if (o.done) continue;
        if (Math.abs(sx - BX) < TREEHIT + HITX && inv <= 0 && (y - hy < c - o.gap / 2 || y + hy > c + o.gap / 2)) { hit(); if (g.done) return; }
        if (sx < BX - TREEHIT - HITX) {
          o.done = true; passed++; bias = (rng() - 0.5) * 0.12;
          if (inv <= 0) { combo++; best = Math.max(best, combo); if (combo % 5 === 0) { say(combo + "번 연속!", "#a6f5d2", y); sound("level"); } else sound("tick"); }
        }
      }
      if (x + BX > goalX - 60) { arrive = 0.001; sound("level"); }
    };
    g.bot = function (noise) {
      const o = trees.find((q) => q.x - x > BX - TREEHIT - HITX - 6), aim = o ? center(o) + 0.045 : 0.5;
      return { flap: y + vy * 0.05 > aim + (noise ? bias : 0) && vy > -0.12 };
    };
    const top = () => 64 * (H > 950 ? 1.35 : 1);
    function cell(v, id, n, i, px, py, w, h, o) {
      const im = K.image(id); if (!window.ASSET_MANIFEST[id] || !im || !im.ok) return;
      const sw = im.width / n, c = v.c; h = h || w * im.height / sw;
      c.save(); c.translate(px, py); if (o && o.rot) c.rotate(o.rot); if (o && o.alpha !== undefined) c.globalAlpha = o.alpha;
      c.drawImage(im, i * sw + 1, 0, sw - 2, im.height, -w / 2, o && o.bottom ? -h : o && o.top ? 0 : -h / 2, w, h); c.restore();
    }
    g.draw = function (v) {
      H = v.h; live = true;
      const c = v.c, T = top(), area = H - T, Y = (p) => T + p * area, big = H > 950 ? 1.3 : 1;
      const bg = K.image("v14_river_bg");
      if (bg && bg.ok) {   // 한 장씩 좌우를 뒤집어 이어 붙임(이음매가 보이지 않게)
        const bw = Math.ceil(area * bg.width / bg.height), off = x * 0.92, first = Math.floor(off / bw);
        for (let i = first; i * bw - off < 900; i++) { const px = Math.round(i * bw - off); c.save(); if (i % 2) { c.translate(px + bw, 0); c.scale(-1, 1); c.drawImage(bg, 0, T, bw + 1, area); } else c.drawImage(bg, px, T, bw + 1, area); c.restore(); }
      } else v.box(0, 0, 900, H, "#1b7f9c");
      if (goalX - x < 1100) { const d = K.image("v13_ferry_dock"); if (d && d.ok) { const w = 300 * big, h = w * d.height / d.width; c.drawImage(d, goalX - x + 40, Y(0.5) - h / 2, w, h); } if (!arrive) v.label("고마나루", goalX - x + 40 + 150 * big, Y(0.5) - 120 * big, 30 * big, "#fff1b0"); }
      for (const o of trees) {
        const sx = o.x - x; if (sx < -120 || sx > 1020) continue;
        const cy = center(o), a = Y(cy - o.gap / 2), b = Y(cy + o.gap / 2), im = K.image("v14_river_trees"), r = im && im.ok ? im.height / (im.width / 6) : 2.8;
        const up = Math.max(TREEW * r, a - T + 14), dn = Math.max(TREEW * r, H - b + 14);
        c.save(); c.beginPath(); c.rect(0, T, 900, H - T); c.clip();
        cell(v, "v14_river_trees", 6, o.top, sx, a, TREEW, up, { bottom: true }); cell(v, "v14_river_trees", 6, o.bot, sx, b, TREEW, dn, { top: true }); c.restore();
        if (o.nut !== null && !o.got) cell(v, "v14_chest_flavor", 6, 0, sx, Y(cy + o.nut) + Math.sin(g.t * 4 + o.ph) * 3, 50 * big);
      }
      const f = inv > 0.9 ? 3 : stroke < 0.12 ? 1 : stroke < 0.32 ? 2 : 0;
      if (!(inv > 0 && Math.floor(inv * 10) % 2)) cell(v, "v14_river_boat", 4, f, BX, Y(y) - 14 * big, BW * big, 0, { rot: clamp(vy * 0.42, -0.22, 0.26) });
      if (g.hitAt !== undefined && g.t - g.hitAt < 0.18) v.box(0, T, 900, area, "rgba(255,90,60,.22)");
      if (note && g.t - note.t < 0.95) v.label(note.text, BX, clamp(Y(note.y) - 66 * big - 40 * (g.t - note.t), T + 60, H - 30), 34 * big, note.color);
      v.hud("나무 " + passed + " / " + total + "    ·    알밤 " + nuts + " / 5    ·    연속 " + combo, hp);
      const p = clamp((x + BX) / goalX); v.box(0, T - 7, 900, 7, "#0b1a26"); v.box(0, T - 7, 900 * p, 7, "#78efd7");   // 나루까지 온 거리
      if (!begun) v.label("누르면 노를 저어 위로 올라가요", 450, H * 0.8, 32 * big, "#fff1b0");
      else if (arrive) v.label("고마나루 도착!", 450, H * 0.3, 46 * big, "#fff1b0");
    };
    return g;
  });
  /* 손가락·키를 빠르게 눌러도 놓치지 않게 따로 받음. 멈춤·창 이동 때는 비움 */
  const start = MissionTemplates.lab_ferry;
  MissionTemplates.lab_ferry = function (api, cfg) {
    const input = { n: 0 }; inputForRound = input;
    try { start(api, cfg); } finally { inputForRound = null; }
    const canvas = api.area.querySelector("canvas.kit-canvas");
    const ok = () => !K.paused && !document.hidden;
    canvas.onpointerdown = function (e) { if (ok() && e.button === 0) { e.preventDefault(); input.n = 1; } };
    canvas.onpointermove = null;
    const reset = () => { input.n = 0; };
    api.cleanup(K.keys({ " ": () => { if (ok()) input.n = 1; }, ArrowUp: () => { if (ok()) input.n = 1; }, Enter: () => { if (ok()) input.n = 1; }, w: () => { if (ok()) input.n = 1; }, "ㅈ": () => { if (ok()) input.n = 1; } }));
    window.addEventListener("blur", reset); document.addEventListener("visibilitychange", reset);
    api.cleanup(() => { window.removeEventListener("blur", reset); document.removeEventListener("visibilitychange", reset); reset(); });
  };
})(LabKit, MissionKit);
