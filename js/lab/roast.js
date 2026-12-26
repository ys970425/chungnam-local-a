/* 공주 2판. 군밤 장인 — 굽기 → 뒤집기 → 바구니 → 맛 → 포장 → 손님(12-26 새로 만듦).
   밤 크기마다 익는 시간이 다르다. 지역 판과 실험실이 같은 시뮬레이션을 쓴다. */
(function (L, K) {
  "use strict";
  const card = {
    extraGame: true, soft: "gongju",
    title: "군밤 장인",
    rule: "밤을 알맞게 굽고 주문대로 맛과 포장을 골라 줘요!",
    how: "초록 칸에서 화로를 눌러 뒤집기·담기 / 손님 주문대로 맛과 포장 고르기 / 손님을 눌러 건네기",
    fact: "공주에서는 겨울에 군밤축제가 열려요.",
    icon: "v14_chest_flavor",
    steps: [["tap", "초록 칸에서 눌러 뒤집고 담기"], ["tap", "주문대로 맛과 포장 고르기"], ["tap", "손님을 눌러 건네기"]],
    items: [["v13_chestnut_nut", "밤"], ["v14_chest_flavor", "맛"], ["v14_chest_pack", "포장"], ["v14_chest_guests", "손님"]]
  };
  const IMGS = "v13_chestnut_bg v13_chestnut_stove v13_chestnut_nut v14_chest_flavor v14_chest_pack v14_chest_guests";
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(n, b));
  /* 밤 크기 [익는 시간(초), 그림 크기] */
  const NUT = [[1.3, 0.62], [2.0, 0.82], [2.9, 1.04]];
  /* [초급, 중급, 고급] 화로 수, 알맞은 시간, 손님 자리, 목표, 기다리는 시간, 맛 수, 포장 수 */
  const STOVES = [3, 4, 4], WINDOW = [1.2, 0.85, 0.6], SEATS = [1, 2, 3], GOAL = [7, 11, 15], WAIT = [27, 25, 24], FLAV = [2, 3, 3], PACK = [1, 2, 2], TIME = 90, MISSES = [6, 7, 8], MAX = 8;
  const FNAME = ["그냥", "꿀", "콩고물"], PNAME = ["봉지", "선물 상자"];
  let inputForRound = null;

  L.playfield("roast", card, IMGS, function (lv, rng) {
    const g = { t: 0 }, input = inputForRound, n = STOVES[lv], win = WINDOW[lv], goal = GOAL[lv], MISS = MISSES[lv];
    let H = 660, live = false, stock = 0, flavor = 0, pack = 0, served = 0, mistakes = 0, perfect = 0, turned = 0, streak = 0, think = 0.5, group = false, over = false, note = null;
    const stoves = Array.from({ length: n }, () => ({ s: 0, t: 0, size: 1, cook: 2, pop: 0, shake: 0 }));   // s: 0 빔 1 앞면 2 뒷면 3 탐
    const seats = Array.from({ length: SEATS[lv] }, (_, i) => ({ c: null, next: 0.2 + i * 2.2, last: -1 }));
    const sound = (q) => { if (live && L.sfx) L.sfx(q); };
    const say = (text, color, x, y) => { note = { text, color, x, y, t: g.t }; };
    function finish(ok) {
      if (over) return; over = true; g.done = true; g.win = ok;
      g.points = Math.round(1000 * clamp(ok ? 0.6 + 0.25 * (turned ? perfect / turned : 0) + 0.15 * (1 - mistakes / MISS) : 0.55 * served / goal));
      g.result = "손님 " + served + "명에게 군밤을 팔았어요. 노릇노릇 " + perfect + "번! " + card.fact; sound(ok ? "win" : "lose");
    }
    function bad() { mistakes++; streak = 0; sound("miss"); }
    function guest(seat) {
      const big = !group && g.t > 45; let face; do { face = Math.floor(rng() * 6); } while (seats.some((q) => q.c && q.c.face === face) || face === seat.last);
      if (big) group = true;
      const count = big ? 4 + (lv > 0 ? 1 : 0) : 1 + Math.floor(rng() * (lv ? 3 : 2)), wait = WAIT[lv] + count * 3 + (g.t < 5 ? 6 : 0) + (big ? 8 : 0);
      seat.last = face; seat.c = { face, count, flavor: Math.floor(rng() * FLAV[lv]), pack: Math.floor(rng() * PACK[lv]), wait, left: wait, big, shake: 0, happy: 0 };
      sound("pop"); if (big) say("단체 손님이 왔어요!", "#ffe58c", 450, H * 0.2);
    }
    /* ---------- 자리(그리기와 누르기가 같은 곳을 씀) ---------- */
    const tall = () => H > 950;
    const stoveBox = (i) => { const w = Math.min(tall() ? 205 : 176, 868 / n - 12), gap = 880 / n; return { x: 10 + gap * (i + 0.5) - w / 2, y: H * 0.47, w, h: H * 0.275 }; };
    const seatBox = (i) => { const w = 880 / seats.length; return { x: 10 + w * i, y: 64, w, h: H * 0.47 - 64 }; };
    const choices = () => {
      const list = []; for (let i = 0; i < FLAV[lv]; i++) list.push({ kind: "f", i }); if (PACK[lv] > 1) for (let i = 0; i < PACK[lv]; i++) list.push({ kind: "p", i });
      const x0 = 208, gap = 10, split = PACK[lv] > 1 ? 18 : 0, w = (880 - x0 - split - gap * (list.length - 1)) / list.length;
      list.forEach((b, j) => { b.x = x0 + j * (w + gap) + (b.kind === "p" ? split : 0); b.y = H * 0.775; b.w = w; b.h = H * 0.205; }); return list;
    };
    const inside = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
    function tapStove(i) {
      const o = stoves[i], b = stoveBox(i), cx = b.x + b.w / 2;
      if (o.s === 0) { o.s = 1; o.t = 0; o.size = Math.floor(rng() * 3); o.cook = NUT[o.size][0] * (0.9 + rng() * 0.2); sound("tap"); return; }
      if (o.s === 3) { o.s = 0; sound("whoosh"); return; }
      if (o.t < o.cook) { o.shake = 0.3; streak = 0; say("아직 덜 익었어요", "#ffd3bc", cx, b.y); sound("tick"); return; }
      const fine = o.t - o.cook < win * 0.5; turned++;
      if (fine) { perfect++; streak++; say("노릇노릇!", "#ffe58c", cx, b.y); }
      if (o.s === 1) { o.s = 2; o.t = 0; o.cook = NUT[o.size][0] * (0.75 + rng() * 0.45); sound(fine ? "pop" : "whoosh"); }
      else { o.s = 0; o.pop = 0.5; if (stock < MAX) stock++; sound("coin"); }
    }
    function give(i) {
      const seat = seats[i], c = seat.c, b = seatBox(i); if (!c || c.happy) return;
      if (stock < c.count) { say("밤이 " + (c.count - stock) + "개 더 필요해요", "#ffd3bc", b.x + b.w / 2, H * 0.42); sound("tick"); return; }
      if (flavor !== c.flavor || pack !== c.pack) { c.shake = 0.5; c.left -= 4; streak = 0; say(flavor !== c.flavor ? "맛이 달라요" : "포장이 달라요", "#ffd3bc", b.x + b.w / 2, H * 0.42); sound("miss"); return; }
      stock -= c.count; served++; c.happy = 0.9; flavor = 0; pack = 0; sound("level"); say(c.big ? "단체 손님 성공!" : "고마워요!", "#a6f5d2", b.x + b.w / 2, H * 0.42);
    }
    function tap(p) {
      const s = stoves.findIndex((o, i) => inside(p, stoveBox(i))); if (s >= 0) return tapStove(s);
      const b = choices().find((q) => inside(p, q)); if (b) { if (b.kind === "f") flavor = b.i; else pack = b.i; sound("tap"); return; }
      const q = seats.findIndex((o, i) => inside(p, seatBox(i))); if (q >= 0) give(q);
    }
    g.step = function (dt, k) {
      if (g.done) return;
      g.t += dt;
      if (k.tap) tap(k.tap);
      if (input) { input.h = H; input.list.splice(0).forEach((q) => { if (q.key) press(q.key); else tap(q); }); }
      for (const o of stoves) {
        o.pop -= dt; o.shake -= dt; if (o.s !== 1 && o.s !== 2) continue;
        const was = o.t < o.cook; o.t += dt; if (was && o.t >= o.cook) sound("tick");
        if (o.t > o.cook + win) { o.s = 3; bad(); const b = stoveBox(stoves.indexOf(o)); say("탔어요! 눌러서 치워요", "#ffb59a", b.x + b.w / 2, b.y); }
      }
      for (const q of seats) {
        if (!q.c) { if ((q.next -= dt) <= 0) guest(q); continue; }
        q.c.shake -= dt;
        if (q.c.happy) { if ((q.c.happy -= dt) <= 0) { q.c = null; q.next = 0.5; } continue; }
        if ((q.c.left -= dt) <= 0) { q.c = null; q.next = 0.8; bad(); say("손님이 떠났어요", "#ffb59a", 450, H * 0.3); }
      }
      if (served >= goal && !seats.some((q) => q.c && q.c.happy)) finish(true); else if (mistakes >= MISS || g.t >= TIME) finish(served >= goal);
    };
    function press(key) { const s = "1234".indexOf(key); if (s >= 0 && s < n) return tapStove(s); const f = "qwe".indexOf(key); if (f >= 0 && f < FLAV[lv]) { flavor = f; return sound("tap"); } const p = "as".indexOf(key); if (p >= 0 && p < PACK[lv]) { pack = p; return sound("tap"); } const c = "zxc".indexOf(key); if (c >= 0 && c < seats.length) give(c); }
    const mid = (b) => ({ tap: { x: b.x + b.w / 2, y: b.y + b.h / 2 } });
    g.bot = function (noise) {
      if ((think -= 1 / 60) > 0) return {}; think = noise ? 0.28 + rng() * 0.42 : 0.17;
      let i = stoves.findIndex((o) => (o.s === 1 || o.s === 2) && o.t >= o.cook); if (i >= 0) return mid(stoveBox(i));
      const order = seats.map((q, j) => [q.c, j]).filter((q) => q[0] && !q[0].happy).sort((a, b) => a[0].left - b[0].left), ready = order.find((q) => q[0].count <= stock);
      if (ready) { const c = ready[0], bs = choices(); if (flavor !== c.flavor) return mid(bs.find((b) => b.kind === "f" && b.i === c.flavor)); if (pack !== c.pack) return mid(bs.find((b) => b.kind === "p" && b.i === c.pack)); return mid(seatBox(ready[1])); }
      i = stoves.findIndex((o) => o.s === 3); if (i >= 0) return mid(stoveBox(i));
      const need = order.reduce((a, q) => a + q[0].count, 0) + 1, on = stoves.filter((o) => o.s === 1 || o.s === 2).length;
      i = stoves.findIndex((o) => o.s === 0); return i >= 0 && stock + on < Math.min(MAX, need) ? mid(stoveBox(i)) : {};
    };
    function cell(v, id, count, i, x, y, h, o) {   // 가운데(x,y), 높이 h
      const im = K.image(id); if (!window.ASSET_MANIFEST[id] || !im || !im.ok) return; const sw = im.width / count, w = h * sw / im.height, c = v.c;
      c.save(); if (o && o.alpha !== undefined) c.globalAlpha = o.alpha; c.drawImage(im, i * sw + 1, 0, sw - 2, im.height, x - w / 2, y - h / 2, w, h); c.restore();
    }
    function panel(v, b, fill, line, lw) { const c = v.c, r = 14; c.save(); c.beginPath(); c.moveTo(b.x + r, b.y); c.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, r); c.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, r); c.arcTo(b.x, b.y + b.h, b.x, b.y, r); c.arcTo(b.x, b.y, b.x + b.w, b.y, r); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw || 3; c.strokeStyle = line; c.stroke(); c.restore(); }
    g.draw = function (v) {
      H = v.h; live = true; const z = tall() ? 1.45 : 1, T = 64 * (tall() ? 1.35 : 1);
      v.back("v13_chestnut_bg"); v.box(0, H * 0.46, 900, H * 0.54, "rgba(48,24,8,.42)");
      seats.forEach((q, i) => {
        const b = seatBox(i), c = q.c; if (!c) return; const gh = Math.min(H * 0.33, 250 * z), sx = c.shake > 0 ? Math.sin(g.t * 45) * 6 : 0, up = c.happy ? Math.abs(Math.sin(g.t * 9)) * 14 : 0;
        const one = seats.length === 1, gx = one ? b.x + b.w * 0.36 : b.x + b.w * (seats.length === 2 ? 0.27 : 0.24), foot = H * 0.468;
        cell(v, "v14_chest_guests", 6, c.face, gx + sx, foot - gh / 2 - up, gh);
        const bw = Math.min(b.w * 0.56, 230 * z), bb = { x: gx + gh * 0.24, y: T + H * 0.045, w: bw, h: H * 0.215 }; bb.w = Math.min(bb.w, b.x + b.w - bb.x - 2);
        panel(v, bb, c.happy ? "#dff5d6" : "#fff6e0", c.big ? "#d9421f" : "#8a5a2c", c.big ? 5 : 3);
        const two = PACK[lv] > 1, ih = Math.min(bb.h * 0.62, bb.w * (two ? 0.36 : 0.5)), iy = bb.y + bb.h * 0.36;
        cell(v, "v14_chest_flavor", 6, c.flavor, bb.x + bb.w * (two ? 0.27 : 0.4), iy, ih); if (two) cell(v, "v14_chest_pack", 6, c.pack ? 4 : 1, bb.x + bb.w * 0.74, iy, ih);
        v.label("×" + c.count + (c.big ? " 단체" : ""), bb.x + bb.w * (two ? 0.3 : 0.76), two ? bb.y + bb.h * 0.76 : iy, 27 * z, "#fff1b0");
        if (two) v.label(PNAME[c.pack], bb.x + bb.w * 0.74, bb.y + bb.h * 0.76, (bb.w < 200 ? 15 : 18) * z);
        const p = clamp(c.left / c.wait); v.box(bb.x + 8, bb.y + bb.h - 14, bb.w - 16, 8, "#d9c39c"); v.box(bb.x + 8, bb.y + bb.h - 14, (bb.w - 16) * p, 8, p < 0.3 ? "#e2502f" : "#3aa66b");
      });
      stoves.forEach((o, i) => {
        const b = stoveBox(i), cx = b.x + b.w / 2 + (o.shake > 0 ? Math.sin(g.t * 60) * 4 : 0), sh = Math.min(b.w * 1.02, b.h * 0.8), cy = b.y + sh / 2, cooking = o.s === 1 || o.s === 2, ready = cooking && o.t >= o.cook;
        cell(v, "v13_chestnut_stove", 3, cooking ? 1 : o.s === 3 ? 2 : 0, cx, cy, sh);
        if (o.s) cell(v, "v13_chestnut_nut", 6, o.s === 3 ? 5 : o.s === 1 ? (ready ? 2 : 0) : ready ? 4 : 3, cx, cy - sh * 0.2, sh * 0.46 * NUT[o.size][1] * (ready ? 1.06 + Math.sin(g.t * 14) * 0.05 : 1));
        const by = b.y + b.h * 0.84, bh = 22 * z;
        if (cooking) { const cycle = o.cook + win, sp = o.cook / cycle; v.box(b.x, by, b.w, bh, "#4a3226"); v.box(b.x + b.w * sp, by, b.w * (1 - sp), bh, "#1cc387"); v.box(b.x + b.w * sp, by, b.w * (1 - sp) * 0.5, bh, "#ffe27a"); v.box(b.x + clamp(b.w * o.t / cycle - 4, 0, b.w - 8), by - 6, 8, bh + 12, "#fff"); if (ready) v.label(o.s === 1 ? "뒤집기!" : "담기!", cx, b.y + 4, 28 * z, "#fff1b0"); }
        else v.label(o.s === 3 ? "치우기" : "밤 올리기", cx, by + bh / 2, 22 * z, o.s === 3 ? "#ffb59a" : "#fff");
        if (o.pop > 0) v.label("+1", cx, b.y + 20 - 40 * (0.5 - o.pop), 34 * z, "#ffe58c");
      });
      const st = { x: 14, y: H * 0.775, w: 180, h: H * 0.205 }; panel(v, st, "#6b3d1c", "#f1c97d");
      for (let i = 0; i < MAX; i++) cell(v, "v13_chestnut_nut", 6, 4, st.x + 28 + (i % 4) * 41, st.y + st.h * (i < 4 ? 0.26 : 0.55), Math.min(37, st.h * 0.3), { alpha: i < stock ? 1 : 0.16 });
      v.label("구운 밤 " + stock + "개", st.x + st.w / 2, st.y + st.h * 0.86, 20 * Math.min(z, 1.2));
      choices().forEach((b) => {
        const on = b.kind === "f" ? flavor === b.i : pack === b.i; panel(v, b, on ? "#ffe9a8" : "#b98a55", on ? "#d9421f" : "#5e3817", on ? 6 : 3);
        const ih = Math.min(b.h * 0.6, b.w * 0.78); if (b.kind === "f") cell(v, "v14_chest_flavor", 6, b.i ? b.i + 2 : 0, b.x + b.w / 2, b.y + b.h * 0.38, ih); else cell(v, "v14_chest_pack", 6, b.i ? 3 : 0, b.x + b.w / 2, b.y + b.h * 0.38, ih);
        const name = b.kind === "f" ? FNAME[b.i] : PNAME[b.i]; v.label(name, b.x + b.w / 2, b.y + b.h * 0.84, Math.min(24 * z, b.w / (name.length + 0.6)), on ? "#fff1b0" : "#fff");
      });
      v.hud("손님 " + served + " / " + goal + "    ·    실수 " + mistakes + " / " + MISS + "    ·    " + Math.ceil(Math.max(0, TIME - g.t)) + "초", 0);
      if (note && g.t - note.t < 1) { const w = note.text.length * 15 * z; v.label(note.text, clamp(note.x, w + 10, 890 - w), note.y - 22 * (g.t - note.t), 31 * z, note.color); }
    };
    return g;
  });
  const start = MissionTemplates.lab_roast;
  MissionTemplates.lab_roast = function (api, cfg) {
    const input = { list: [], h: 660 }; inputForRound = input;
    try { start(api, cfg); } finally { inputForRound = null; }
    const canvas = api.area.querySelector("canvas.kit-canvas"), ok = () => !K.paused && !document.hidden;
    canvas.onpointerdown = function (e) { if (!ok() || e.button !== 0) return; e.preventDefault(); const r = canvas.getBoundingClientRect(); input.list.push({ x: (e.clientX - r.left) / r.width * 900, y: (e.clientY - r.top) / r.height * input.h }); };
    canvas.onpointermove = null;
    const map = {}; "1234qweaszxc".split("").forEach((q) => { map[q] = () => { if (ok()) input.list.push({ key: q }); }; });
    Object.entries({ "ㅂ": "q", "ㅈ": "w", "ㄷ": "e", "ㅁ": "a", "ㄴ": "s", "ㅋ": "z", "ㅌ": "x", "ㅊ": "c" }).forEach(([a, b]) => { map[a] = map[b]; });
    api.cleanup(K.keys(map));
    const reset = () => { input.list.length = 0; }; window.addEventListener("blur", reset); document.addEventListener("visibilitychange", reset);
    api.cleanup(() => { window.removeEventListener("blur", reset); document.removeEventListener("visibilitychange", reset); reset(); });
  };
})(LabKit, MissionKit);
