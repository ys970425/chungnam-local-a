/* 공주 1판. 공산성 수문장 깃발 놀이 — 헷갈리는 구령 듣고 청기·백기 들기(12-26 새로 만듦).
   갑옷은 공산성에서 나온 백제 옻칠 비늘 갑옷, 깃발 무늬는 진묘수와 불꽃·덩굴무늬를 따름. 지역 판과 실험실이 같은 시뮬레이션을 쓴다. */
(function (L, K) {
  "use strict";
  const card = {
    extraGame: true, soft: "gongju",
    title: "공산성 수문장 깃발 놀이",
    rule: "구령을 끝까지 듣고 알맞은 깃발만 움직여요!",
    how: "← 청기 올리고 내리기 / → 백기 올리고 내리기 / ‘말고’와 ‘마!’를 조심하기",
    fact: "공산성은 금강 가에 있는 백제 왕성이고 성벽이 2.6km 이어져요.",
    icon: "v14_gate_guard",
    steps: [["tap", "← 청기 올리고 내리기"], ["tap", "→ 백기 올리고 내리기"], ["tap", "‘말고’와 ‘마!’ 조심하기"]],
    items: [["v14_gate_guard", "백제 수문장"], ["v14_gate_soldiers", "병사"], ["v14_gate_crowd", "백성"]]
  };
  const IMGS = "v13_gate_bg v14_gate_guard v14_gate_soldiers v14_gate_crowd v14_gate_deco v9_heart";
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(n, b));
  /* [초급, 중급, 고급] 구령 수, 생각할 시간(처음→끝), 헷갈리는 구령이 나올 정도, 틀린 팔을 드는 병사 */
  const ROUNDS = [20, 28, 36], FROM = [2.5, 1.85, 1.4], TO = [1.55, 1.05, 0.78], TRICK = [0.45, 0.65, 0.8], FOOL = [0, 0.3, 0.55], REST = 0.42;
  const NAME = ["청기", "백기"];
  let inputForRound = null;

  /* 구령 만들기. now = 지금 깃발(1 청기 올라감, 2 백기 올라감). 돌려주는 값: 글, 정답 깃발. 정답은 늘 하나 */
  function order(rng, now, k, lv) {
    const up = (f) => !!(now & (1 << f)), act = (f) => up(f) ? "내려" : "올려", f = rng() < 0.5 ? 0 : 1, o = 1 - f, r = rng();
    const list = [{ text: NAME[f] + " " + act(f) + "!", want: now ^ (1 << f), hard: 0 }];
    if (k > 0.1) list.push({ text: NAME[f] + " " + (up(f) ? "내리지" : "올리지") + " 마!", want: now, hard: 0 });
    if (k > 0.18) list.push({ text: NAME[o] + " 말고 " + NAME[f] + " " + act(f) + "!", want: now ^ (1 << f), hard: 0.25 });
    if (k > 0.32) list.push({ text: up(0) === up(1) ? "둘 다 " + act(0) + "!" : "청기 " + (up(0) ? "내리고" : "올리고") + " 백기 " + act(1) + "!", want: now ^ 3, hard: 0.3 });
    if (k > 0.42) list.push({ text: NAME[o] + " " + (up(o) ? "내리지" : "올리지") + " 말고 " + NAME[f] + " " + act(f) + "!", want: now ^ (1 << f), hard: 0.4 });
    if (k > 0.6) list.push({ text: NAME[f] + " " + (up(f) ? "내리고" : "올리고") + ", " + NAME[o] + " " + (up(o) ? "내리지" : "올리지") + " 마!", want: now ^ (1 << f), hard: 0.45 });
    if (k > 0.75 && lv > 0) list.push({ text: "둘 다 가만히!", want: now, hard: 0 });
    const tricky = list.slice(1); return tricky.length && r < TRICK[lv] + 0.15 * k ? tricky[Math.floor(rng() * tricky.length)] : list[0];
  }
  L.gateOrder = order;   // 검사용

  L.playfield("gateflag", card, IMGS, function (lv, rng) {
    const g = { t: 0 }, input = inputForRound, total = ROUNDS[lv];
    let H = 660, live = false, flags = 0, round = 0, right = 0, streak = 0, best = 0, hp = 3, points = 0, cmd = null, time = 1.4, span = 1.4, rest = 0, mood = 0, reply = "준비!", over = false, first = 0, wrongMen = [], cheer = 0, plan = null;
    const sound = (n) => { if (live && L.sfx) L.sfx(n); };
    function finish(win) {
      if (over) return; over = true; g.done = true; g.win = win; const most = total * 1.6;
      g.points = Math.round(1000 * clamp(win ? 0.55 + 0.3 * right / total + 0.15 * Math.min(1, points / most) : 0.55 * right / total));
      g.result = "구령 " + right + "번을 맞혔어요. 가장 길게 " + best + "연속! " + card.fact; sound(win ? "win" : "lose");
    }
    function next() {
      const k = round / (total - 1); cmd = order(rng, flags, k, lv); cmd.from = flags; g.last = cmd;
      span = time = (FROM[lv] + (TO[lv] - FROM[lv]) * k) * (1 + cmd.hard) * (cmd.want === flags ? 0.8 : 1); first = 0; plan = null;
      wrongMen = [0, 1, 2, 3].map(() => k > 0.25 && rng() < FOOL[lv] ? 1 + Math.floor(rng() * 2) : 0); sound("tick");
    }
    rest = 1.5;
    g.step = function (dt, k) {
      if (g.done) return; g.t += dt; cheer -= dt;
      const L1 = k.left || (input && input.l), R1 = k.right || (input && input.r); if (input) input.l = input.r = 0;
      if (rest > 0) { if ((rest -= dt) <= 0) { if (round >= total) { finish(true); return; } mood = 0; next(); } return; }
      if (L1) { flags ^= 1; sound("whoosh"); } if (R1) { flags ^= 2; sound("whoosh"); }
      first += dt; time -= dt;
      /* 움직이면 안 되는 깃발을 움직이면 바로 틀림. 맞게 들었으면 바로 다음으로(빠를수록 점수가 큼) */
      if ((flags ^ cmd.from) & ~(cmd.from ^ cmd.want)) { bad(); return; }
      if (cmd.want !== cmd.from && flags === cmd.want) { good(clamp(time / span)); return; }
      if (time <= 0) { if (flags === cmd.want) good(0.4); else bad(); }
    };
    function good(q) { round++; right++; streak++; best = Math.max(best, streak); points += 1 + 0.4 * q + Math.min(0.5, streak * 0.05); mood = 1; cheer = 0.8; rest = REST; reply = streak >= 3 ? streak + "연속!" : q > 0.55 ? "빠르다!" : "좋아요!"; sound(streak % 5 === 0 ? "level" : "coin"); }
    function bad() { round++; streak = 0; hp--; mood = 2; rest = 1.05; flags = cmd.want; reply = "정답: 청기 " + (flags & 1 ? "↑" : "↓") + "  백기 " + (flags & 2 ? "↑" : "↓"); sound("miss"); if (hp <= 0) finish(false); }
    g.bot = function (noise) {
      if (rest > 0 || !cmd) return {};
      if (!plan) { plan = { at: noise ? 0.55 + rng() * 0.55 + cmd.hard * 0.4 : 0.35, wrong: noise && rng() < 0.03 + cmd.hard * 0.08 }; }
      if (first < plan.at) return {}; const m = flags ^ cmd.want ^ (plan.wrong ? 1 : 0); plan.at += 0.4; return m ? { left: !!(m & 1), right: !!(m & 2) } : {};
    };
    function cell(v, id, count, i, x, foot, h, o) {
      const im = K.image(id); if (!window.ASSET_MANIFEST[id] || !im || !im.ok) return; const sw = im.width / count, w = h * sw / im.height, c = v.c;
      c.save(); c.translate(x, foot); if (o && o.flip) c.scale(-1, 1); c.drawImage(im, i * sw + 1, 0, sw - 2, im.height, -w / 2, -h, w, h); c.restore();
    }
    g.draw = function (v) {
      H = v.h; live = true; const tall = H > 950, z = tall ? 1.4 : 1, c = v.c, T = 64 * (tall ? 1.35 : 1);
      v.back("v13_gate_bg");
      const hop = (i) => cheer > 0 ? Math.abs(Math.sin(g.t * 10 + i * 1.3)) * 13 * z : mood === 2 && rest > 0 ? 0 : Math.sin(g.t * 2 + i) * 1.6, base = H * 0.615;
      /* 뒤: 백성 두 줄(가운데 문은 비움) → 깃발·북·진묘수 → 병사 → 수문장 */
      const ch = H * (tall ? 0.12 : 0.165);
      for (let i = 0; i < 12; i++) { const s = i < 6 ? 0 : 1, x = s ? 900 - (28 + (i - 6) * 56) : 28 + i * 56; cell(v, "v14_gate_crowd", 8, (i * 3 + 5) % 8 === 4 ? 1 : (i * 3 + 5) % 8, x, base - H * 0.05 - hop(i), ch * 0.88, { flip: s }); }
      for (let i = 0; i < 10; i++) { const s = i < 5 ? 0 : 1, x = s ? 900 - (56 + (i - 5) * 60) : 56 + i * 60; cell(v, "v14_gate_crowd", 8, (i * 5 + 2) % 8 === 4 ? 7 : (i * 5 + 2) % 8, x, base + H * 0.012 - hop(i + 7), ch, { flip: s }); }
      const bh = H * (tall ? 0.24 : 0.34); cell(v, "v14_gate_deco", 4, 0, 338, base + H * 0.03, bh); cell(v, "v14_gate_deco", 4, 1, 562, base + H * 0.03, bh);
      const sh = H * (tall ? 0.165 : 0.235), show = rest <= 0 && cmd && first > 0.22;
      [92, 228, 672, 808].forEach((x, i) => { const w = wrongMen[i], f = mood === 1 && rest > 0 ? 3 : show && w ? w : 0; cell(v, "v14_gate_soldiers", 4, f, x, base + H * 0.115 - (cheer > 0 ? hop(i) : 0), sh); });
      cell(v, "v14_gate_deco", 4, 2, 340, base + H * 0.155, sh * 0.62); cell(v, "v14_gate_deco", 4, 3, 566, base + H * 0.155, sh * 0.62, { flip: true });
      const gh = H * (tall ? 0.27 : 0.39), frame = rest > 0 && round ? (mood === 1 ? 5 : mood === 2 ? 4 : flags) : flags;
      c.fillStyle = "rgba(40,20,5,.3)"; c.beginPath(); c.ellipse(450, H * 0.79, 92 * z, 13 * z, 0, 0, 7); c.fill();
      cell(v, "v14_gate_guard", 6, frame, 450 + (mood === 2 && rest > 0.7 ? Math.sin(g.t * 50) * 6 : 0), H * 0.795 - (cheer > 0 && mood === 1 ? hop(0) : 0), gh);
      /* 구령판 */
      const by = T + H * 0.075, bhh = H * 0.115, on = rest > 0;
      v.box(64, by, 772, bhh, on ? (mood === 1 ? "#0b6b4c" : mood === 2 ? "#8c2f22" : "#2b1a10") : "#2b1a10"); c.lineWidth = 5; c.strokeStyle = "#e8bb62"; c.strokeRect(64, by, 772, bhh);
      const text = on ? reply : cmd ? cmd.text : ""; v.label(text, 450, by + bhh / 2 + 1, Math.min(44 * z, 740 / (text.length * 0.82 + 1)), "#fff3d0");
      if (!on) { const p = clamp(time / span); v.box(64, by + bhh + 7, 772, 13 * z, "#2b1a10"); v.box(64, by + bhh + 7, 772 * p, 13 * z, p < 0.3 ? "#ff7d55" : "#7fe3c0"); }
      [[0, 26, "#1f4fa8", "#fff"], [1, 460, "#f4f1e4", "#fff"]].forEach(([i, x, color]) => {
        const upNow = !!(flags & (1 << i)), y = H * 0.83, h = H * 0.145; v.box(x, y, 414, h, color); c.lineWidth = 5; c.strokeStyle = upNow ? "#ffd45e" : "#5b3a1c"; c.strokeRect(x, y, 414, h);
        c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = i ? "#3a2412" : "#ffffff";   // 흰 단추는 진한 글자(흰 글자는 휴대폰에서 안 보임)
        c.font = "800 " + 34 * z + "px Pretendard, sans-serif"; c.fillText(i ? "백기 →" : "← 청기", x + 207, y + h * 0.36);
        c.font = "800 " + 22 * z + "px Pretendard, sans-serif"; c.fillText(upNow ? "눌러서 내리기" : "눌러서 올리기", x + 207, y + h * 0.75);
      });
      v.hud("구령 " + Math.min(round + (rest > 0 ? 0 : 1), total) + " / " + total + "    ·    " + streak + "연속", hp);
    };
    return g;
  });
  const start = MissionTemplates.lab_gateflag;
  MissionTemplates.lab_gateflag = function (api, cfg) {
    const input = { l: 0, r: 0 }; inputForRound = input;
    try { start(api, cfg); } finally { inputForRound = null; }
    const canvas = api.area.querySelector("canvas.kit-canvas"), ok = () => !K.paused && !document.hidden;
    canvas.onpointerdown = function (e) { if (!ok() || e.button !== 0) return; e.preventDefault(); const r = canvas.getBoundingClientRect(); if ((e.clientX - r.left) / r.width < 0.5) input.l = 1; else input.r = 1; };
    canvas.onpointermove = null;
    const l = () => { if (ok()) input.l = 1; }, r = () => { if (ok()) input.r = 1; };
    api.cleanup(K.keys({ ArrowLeft: l, a: l, "ㅁ": l, ArrowRight: r, d: r, "ㅇ": r }));
    const reset = () => { input.l = input.r = 0; }; window.addEventListener("blur", reset); document.addEventListener("visibilitychange", reset);
    api.cleanup(() => { window.removeEventListener("blur", reset); document.removeEventListener("visibilitychange", reset); reset(); });
  };
})(LabKit, MissionKit);
