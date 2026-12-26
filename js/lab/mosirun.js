/* 서천 2판. 모시 배달 리듬 달리기 — 박자에 맞춰 뛰는 한 버튼 게임(12-26 새로 만듦).
   세 구간(모시 마을 → 갈대밭 → 모시 천을 타고 날기). 부딪히면 그 구간 처음부터 다시.
   가락은 이 파일에서 다섯 음으로 직접 만들어 냄(바깥 노래·파일 없음). 소리가 켜져 있으면 소리의 시계에 화면을 맞춤. */
(function (L, K) {
  "use strict";
  const card = {
    extraGame: true, soft: "seocheon",
    title: "모시 배달 리듬 달리기",
    rule: "박자에 맞춰 눌러서 뛰어넘어요!",
    how: "박자에 맞춰 누르면 점프 / 하늘에서는 누르는 동안 위로 / 부딪히면 그 구간부터 다시",
    fact: "한산모시는 모시째기, 모시삼기, 모시날기, 모시매기를 거쳐 베틀로 짜요.",
    icon: "v14_run_rabbit",
    steps: [["tap", "박자에 맞춰 눌러 점프"], ["tap", "하늘에서는 누르는 동안 위로"], ["tap", "부딪히면 그 구간부터 다시"]],
    items: [["v14_run_rabbit", "모시 배달 토끼"], ["v14_run_obst", "뛰어넘을 것"]]
  };
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(n, b));
  const IMGS = "v14_run_village v14_run_reeds v14_run_rabbit v14_run_obst v14_river_trees v12_cr_dirt v12_cr_grass sparkle_gold";
  const PX = 235, NAMES = ["모시 마을", "신성리 갈대밭", "모시 천을 타고 훨훨"];
  /* [초급, 중급, 고급] 빠르기(1분에 치는 박), 화면 속도, 뜨는 시간, 마디 수 */
  const BPM = [100, 115, 132], SPEED = [370, 430, 490], AIR = [0.54, 0.48, 0.42], BARS = [[6, 7, 6], [7, 8, 7], [8, 9, 8]], LIMIT = 170;
  /* 한 마디(4박) 안에서 누를 박. 사이는 늘 1박 이상 → 항상 넘을 수 있음 */
  const PAT = [[[0, 2], [0, 2], [0, 2, 3], [0, 1, 2]], [[0, 1, 2], [0, 2, 3], [0, 1, 3], [0, 2]], [[0, 1, 2, 3], [0, 1, 2.5], [0, 1.5, 3], [0, 1, 2]]];
  const JUMP = 168, OH = 50, OW = 22, RW = 16;
  let inputForRound = null, musicForRound = null;

  L.playfield("mosirun", card, IMGS, function (lv, rng) {
    const g = { t: 0 }, input = inputForRound, music = musicForRound, beat = 60 / BPM[lv], air = AIR[lv], V = SPEED[lv];
    let H = 660, live = false, sec = 0, tau = -3.4 * beat, crash = 0, crashes = 0, tries = 0, easy = false, state = "run", over = false;
    let jumpAt = null, buffer = 9, alt = 0.35, va = 0, hold = false, lastCount = 9, jitter = 0, note = null, spark = 0, dist = 0;
    let perfect = 0, good = 0, banner = 1.6;
    const sound = (n) => { if (live && L.sfx) L.sfx(n); };
    /* 구간 만들기: 누를 때(press)와 장애물이 지나는 때(at) */
    const S = [0, 1, 2].map((si) => {
      const list = [], bars = BARS[lv][si];
      if (si < 2) for (let b = 0; b < bars; b++) {
        const set = PAT[lv], p = b === 0 ? [0, 2] : set[Math.floor(rng() * set.length)];
        p.forEach((o) => { const press = (b * 4 + o) * beat; list.push({ press, at: press + air / 2, kind: si ? [2, 0, 3][Math.floor(rng() * 3)] : [0, 1, 3][Math.floor(rng() * 3)] }); });
      } else { let low = true; for (let b = 1; b <= bars * 2; b++) { if (b > 2 && rng() < 0.72 || b === 2) low = !low; list.push({ at: b * 2 * beat, low }); } }
      return { list, end: list[list.length - 1].at + 2.2 * beat };
    });
    const whole = S.reduce((a, s) => a + s.end, 0), jumps = S[0].list.length + S[1].list.length;
    const alive = (i) => !easy || i % 2 === 0;
    const progress = () => clamp((S.slice(0, sec).reduce((a, s) => a + s.end, 0) + clamp(tau, 0, S[sec].end)) / whole);
    function begin() { tau = -3.4 * beat; lastCount = 9; jumpAt = null; buffer = 9; alt = 0.35; va = 0; state = "run"; banner = 1.6; S[sec].list.forEach((q) => { q.used = q.ok = false; }); if (music && live) music.play(sec, beat, tau); }
    function finish(win) {
      if (over) return; over = true; if (music) music.stop();
      g.done = true; g.win = win;
      g.points = Math.round(1000 * clamp(win ? 0.6 + 0.25 * Math.min(1, (perfect + good * 0.5) / jumps) + 0.15 * Math.max(0, 1 - crashes / 8) : 0.55 * progress()));
      g.result = (win ? "모시를 잘 배달했어요! 딱 맞은 박자 " + perfect + "번. " : "모시 배달을 " + Math.round(progress() * 100) + "% 했어요. ") + card.fact;
      sound(win ? "win" : "lose");
    }
    function fail() {
      if (music) music.stop(); state = "crash"; crash = 1.0; crashes++; tries++; sound("hit");
      if (tries === 3) easy = true;   // 같은 구간에서 세 번 넘어지면 장애물이 절반
    }
    function jump() {
      jumpAt = tau; buffer = 9;
      let d = 9; S[sec].list.forEach((o, i) => { if (alive(i)) d = Math.min(d, Math.abs(o.press - tau)); });
      if (d < 0.055) { perfect++; note = { text: "딱 좋아요!", color: "#ffe58c", t: g.t }; spark = 0.45; sound("pop"); }
      else if (d < 0.12) { good++; note = { text: "좋아요", color: "#c9f7de", t: g.t }; sound("tap"); }
      else sound("jump");
    }
    g.step = function (dt, k) {
      if (g.done) return;
      if (live && g.t === 0 && music) music.play(sec, beat, tau);
      g.t += dt; banner -= dt; spark -= dt;
      if (g.t > LIMIT) { finish(false); return; }
      const press = k.flap || (input && input.n > 0); if (input) input.n = 0;
      hold = !!(k.hold || (input && input.down));
      if (state === "crash") { if ((crash -= dt) <= 0) { begin(); if (easy && tries === 3) note = { text: "조금 쉬워졌어요!", color: "#ffe58c", t: g.t }; } return; }
      /* 소리의 시계에 천천히 맞춤(튀지 않게 한 번에 최대 8ms) */
      const heard = music ? music.time() : null;
      tau += dt; if (heard !== null) tau += clamp(heard - tau, -0.008, 0.008);
      dist += V * dt;
      const s = S[sec], c = Math.ceil(-tau / beat);
      if (tau < 0 && c !== lastCount && c <= 3) { lastCount = c; if (!music || !music.on()) sound("tick"); }
      if (sec < 2) {
        buffer += dt; if (press) buffer = 0;
        if (jumpAt !== null && tau - jumpAt >= air) jumpAt = null;
        if (buffer < 0.11 && jumpAt === null) jump();
        const h = height();
        for (let i = 0; i < s.list.length; i++) { const o = s.list[i], dx = Math.abs(o.at - tau) * V; if (alive(i) && dx < OW + RW && h < OH) { fail(); return; } }
      } else {
        va = clamp(va + (hold ? 3.6 : -3.2) * dt, -0.95, 0.95); alt += va * dt;
        if (alt < 0.03) { alt = 0.03; va = Math.max(0, va); } if (alt > 0.97) { alt = 0.97; va = Math.min(0, va); }
        for (let i = 0; i < s.list.length; i++) { const o = s.list[i], dx = Math.abs(o.at - tau) * V; if (alive(i) && dx < 44 && (o.low ? alt - 0.04 < 0.4 : alt + 0.04 > 0.6)) { fail(); return; }
          if (!o.ok && tau > o.at + 0.12 && alive(i)) { o.ok = true; sound("coin"); } }
      }
      if (tau > s.end) {
        if (sec === 2) { finish(true); return; }
        sec++; tries = 0; easy = false; sound("level"); begin();
        note = { text: "저장 지점!", color: "#ffe58c", t: g.t };
      }
    };
    const height = () => { if (jumpAt === null) return 0; const q = (tau - jumpAt) / air * 2 - 1; return Math.max(0, JUMP * (1 - q * q)); };
    g.bot = function (noise) {
      if (state !== "run") return {};
      if (sec < 2) { const o = S[sec].list.find((q, i) => alive(i) && q.press + jitter > tau - 0.02 && !q.used); if (o && tau >= o.press + jitter - 0.008 && jumpAt === null) { o.used = true; jitter = noise ? (rng() - 0.5) * 0.19 : 0; return { flap: true }; } return {}; }
      const o = S[2].list.find((q, i) => alive(i) && q.at > tau - 0.12), aim = o ? (o.low ? 0.66 : 0.32) : 0.5;
      return { hold: alt + va * 0.16 < aim + (noise ? jitter * 0.6 : 0) };
    };
    const top = () => 64 * (H > 950 ? 1.35 : 1);
    function cell(v, id, n, i, px, py, h, o) {   // 발(아래)을 py 에 맞춤
      const im = K.image(id); if (!window.ASSET_MANIFEST[id] || !im || !im.ok) return;
      const sw = im.width / n, w = h * sw / im.height, c = v.c;
      c.save(); c.translate(px, py); if (o && o.rot) { c.translate(0, -h / 2); c.rotate(o.rot); c.translate(0, h / 2); }
      c.drawImage(im, i * sw + 1, 0, sw - 2, im.height, -w / 2, o && o.top ? 0 : -h, w, h); c.restore();
    }
    g.draw = function (v) {
      H = v.h; live = true;
      const c = v.c, T = top(), big = H > 950 ? 1.5 : 1, G = H - 92 * big, bg = K.image(sec === 1 ? "v14_run_reeds" : "v14_run_village");
      if (bg && bg.ok) {
        const bh = G - T + 34, bw = Math.ceil(bh * bg.width / bg.height), one = sec === 1, off = one ? Math.max(0, bw - 900) * clamp(tau / S[1].end) : dist * 0.22, first = one ? 0 : Math.floor(off / bw);   // 갈대밭은 해가 하나라 한 장만 천천히 흘림
        for (let i = first; i * bw - off < 900; i++) { const px = Math.round(i * bw - off); c.save(); if (i % 2) { c.translate(px + bw, 0); c.scale(-1, 1); c.drawImage(bg, 0, T, bw + 1, bh); } else c.drawImage(bg, px, T, bw + 1, bh); c.restore(); }
      } else v.box(0, 0, 900, H, "#7db7e8");
      const veil = c.createLinearGradient(0, G - 230 * big, 0, G); veil.addColorStop(0, "rgba(24,16,8,0)"); veil.addColorStop(1, "rgba(24,16,8,.5)"); c.fillStyle = veil; c.fillRect(0, G - 230 * big, 900, 234 * big);   // 뛰어넘을 것이 배경에 묻히지 않게 아래만 살짝 어둡게
      const pulse = tau > 0 || lastCount < 9 ? Math.pow(1 - (((tau / beat) % 1) + 1) % 1, 3) : 0;
      const gr = K.image("v12_cr_grass"), di = K.image("v12_cr_dirt"), ts = 62 * big, sh = dist % (ts * 2);
      for (let px = -sh; px < 900; px += ts * 2) { if (di && di.ok) c.drawImage(di, px, G, ts * 2 + 1, H - G); if (gr && gr.ok) c.drawImage(gr, 0, 0, gr.width, gr.height * 0.22, px, G - 3, ts * 2 + 1, 18 * big); }
      if (!g.done && sec < 2) { c.strokeStyle = "#fff6d8"; c.lineWidth = 4; c.beginPath(); c.ellipse(PX, G + 42 * big, 29 * big, 15 * big, 0, 0, 7); c.stroke(); }   // 노란 점이 이 고리에 들어올 때 누름
      v.box(0, G - 5, 900, 4, "rgba(60,34,10,.75)");
      const s = S[sec], X = (at) => PX + (at - tau) * V, fly = sec === 2, area = G - T;
      s.list.forEach((o, i) => {
        if (!alive(i)) return; const x = X(o.at); if (x < -150 || x > 1050) return;
        if (!fly) {
          const b = X(o.press) ;
          if (o.press > tau && b < 1000) { const q = 1 + 0.35 * pulse; c.fillStyle = "#ffe27a"; c.strokeStyle = "#7a3f12"; c.lineWidth = 3; c.beginPath(); c.ellipse(b, G + 42 * big, 21 * q * big, 10 * q * big, 0, 0, 7); c.fill(); c.stroke(); }   // 누를 자리(박)
          cell(v, "v14_run_obst", 6, o.kind, x, G + 3, (o.kind === 4 ? 112 : 142) * big);
        } else if (o.low) { cell(v, "v14_run_obst", 6, 4, x, G + 3, area * 0.42); cell(v, "v14_run_obst", 6, 4, x + 34, G + 3, area * 0.34); }
        else { c.save(); c.beginPath(); c.rect(0, T, 900, H); c.clip(); cell(v, "v14_river_trees", 6, 0, x, T - 12, area * 0.42 + 12, { top: true }); cell(v, "v14_river_trees", 6, 0, x + 32, T - 12, area * 0.35, { top: true }); c.restore(); }
      });
      const h = height(), py = fly ? G - alt * area + 34 * big : G + 3 - h * big;
      const f = state === "crash" ? 7 : fly ? 6 : jumpAt !== null ? (tau - jumpAt < air / 2 ? 4 : 5) : Math.floor(dist / 42) % 4;
      if (!fly) { c.fillStyle = "rgba(30,18,6,.28)"; c.beginPath(); c.ellipse(PX, G + 4, (40 - h * 0.1) * big, 7 * big, 0, 0, 7); c.fill(); }
      cell(v, "v14_run_rabbit", 8, f, PX, py, 122 * big, { rot: fly && state === "run" ? clamp(-va * 0.28, -0.3, 0.3) : 0 });
      if (spark > 0) for (let i = 0; i < 6; i++) { const a = i * 1.05 + g.t * 2, r = (70 + (0.45 - spark) * 130) * big; v.pic("sparkle_gold", PX + Math.cos(a) * r, py - 60 * big + Math.sin(a) * r * 0.7, 26 * big, 0, clamp(spark * 3)); }
      v.hud((sec + 1) + "구간  " + NAMES[sec] + "    ·    딱 " + perfect + "번    ·    다시 " + crashes + "번", 0);
      const p = progress(); v.box(0, T - 8, 900, 8, "#0b1a26"); v.box(0, T - 8, 900 * p, 8, "#78efd7");
      let mark = 0; S.slice(0, 2).forEach((q) => { mark += q.end; v.box(900 * mark / whole - 2, T - 12, 4, 12, "#ffe58c"); });
      if (note && g.t - note.t < 0.8) v.label(note.text, PX + 20, Math.max(T + 54, py - 150 * big - 30 * (g.t - note.t)), 34 * big, note.color);
      if (state === "crash") v.label("다시 해 봐요!", 450, H * 0.34, 46 * big, "#ffd3bc");
      else if (tau < 0) { const n = Math.ceil(-tau / beat); v.label(n > 3 ? NAMES[sec] : String(n), 450, H * 0.36, (n > 3 ? 40 : 64) * big, "#fff1b0"); v.label(fly ? "누르는 동안 위로, 떼면 아래로" : "노란 점이 고리에 들어올 때 눌러요!", 450, H * 0.36 + 62 * big, 27 * big); }
    };
    return g;
  });

  /* ---------- 가락: 다섯 음으로 만든 짧은 곡 ---------- */
  const _ = null, PENTA = [0, 2, 4, 7, 9];
  const TUNE = [[4, _, 5, 4, 2, _, 0, _, 2, _, 4, 2, 1, _, _, _], [4, _, 5, 7, 5, _, 4, _, 2, 4, 2, 1, 0, _, _, _], [7, _, 7, 5, 4, _, 5, _, 7, 5, 4, 2, 4, _, _, _], [5, 4, 2, 4, 1, _, 2, _, 0, _, 1, 2, 0, _, _, _]];
  const ORDER = [[0, 1, 0, 3], [2, 1, 2, 3], [2, 3, 0, 1]], ROOT = [294, 330, 294], BASS = [0, 0, -5, -5, -3, -3, -5, 0];
  function Music() {
    const AC = window.AudioContext || window.webkitAudioContext; let ctx = null, out = null, bus = null, t0 = 0, next = 0, sec = 0, beat = 0.5, playing = false, noise = null, timer = 0;
    try { if (AC && !(window.Snd && Snd.on && !Snd.on())) ctx = new AC(); } catch (e) { ctx = null; }
    if (ctx) {
      out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
      const n = ctx.sampleRate / 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noise = b;
    }
    function env(t, a, d, v) { const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(0.0001, t + a + d); e.connect(bus); return e; }
    function tone(t, f, type, d, v, to) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); o.connect(env(t, 0.008, d, v)); o.start(t); o.stop(t + d + 0.05); }
    function hiss(t, d, v, f) { const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(); s.buffer = noise; q.type = "bandpass"; q.frequency.value = f; s.connect(q); q.connect(env(t, 0.003, d, v)); s.start(t); s.stop(t + d + 0.05); }
    const hz = (deg) => ROOT[sec] * Math.pow(2, (PENTA[deg % 5] + 12 * Math.floor(deg / 5)) / 12);
    function pump() {
      if (!playing || !ctx) return;
      if (K.paused || document.hidden) { if (ctx.state === "running") ctx.suspend(); return; }
      if (ctx.state === "suspended") ctx.resume();
      out.gain.value = window.Snd && Snd.on && !Snd.on() ? 0 : 0.5;
      while (t0 + next * beat / 2 < ctx.currentTime + 0.3) {
        const t = Math.max(ctx.currentTime + 0.002, t0 + next * beat / 2), i = next++;
        if (i < 0) { if (i % 2 === 0) { tone(t, 880, "square", 0.06, 0.16); } continue; }
        const d = TUNE[ORDER[sec][Math.floor(i / 16) % 4]][i % 16];
        if (d !== null) { tone(t, hz(d), "triangle", beat * 0.62, 0.42); tone(t, hz(d) * 2, "sine", beat * 0.25, 0.1); }
        if (i % 2 === 0) { tone(t, 128, "sine", 0.17, 0.75, 52); if (i % 4 === 0) tone(t, ROOT[sec] / 2 * Math.pow(2, BASS[Math.floor(i / 4) % 8] / 12), "triangle", beat * 1.5, 0.3); }
        else hiss(t, 0.05, i % 4 === 3 ? 0.3 : 0.14, 2600);
      }
    }
    return {
      play(s, b, tau) { sec = s; beat = b; if (!ctx) return; this.stop(); if (ctx.state === "suspended") ctx.resume(); bus = ctx.createGain(); bus.connect(out); t0 = ctx.currentTime - tau + 0.03; next = -6; playing = true; timer = setInterval(pump, 40); pump(); },
      stop() { playing = false; clearInterval(timer); if (bus) { try { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.03); } catch (e) { /* */ } const b = bus; setTimeout(() => b.disconnect(), 250); bus = null; } },
      time() { return playing && ctx && ctx.state === "running" ? ctx.currentTime - t0 - Math.min(0.12, ctx.outputLatency || ctx.baseLatency || 0) : null; },
      on() { return !!(playing && ctx && ctx.state === "running"); },
      close() { this.stop(); if (ctx) { const c = ctx; ctx = null; setTimeout(() => { try { c.close(); } catch (e) { /* */ } }, 300); } }
    };
  }

  const start = MissionTemplates.lab_mosirun;
  MissionTemplates.lab_mosirun = function (api, cfg) {
    const input = { n: 0, down: false }, music = Music(), region = (/region=(\w+)/.exec(location.search) || [])[1] || "lab";
    if (window.Snd && Snd.bgm) Snd.bgm(null);   // 지역 배경음은 잠시 끄고 이 판의 가락만
    inputForRound = input; musicForRound = music;
    try { start(api, cfg); } finally { inputForRound = musicForRound = null; }
    const canvas = api.area.querySelector("canvas.kit-canvas"), ok = () => !K.paused && !document.hidden;
    let owner = null, keyDown = false;
    const press = () => { input.n = 1; input.down = true; }, release = () => { input.down = owner !== null || keyDown; };
    canvas.onpointerdown = function (e) { if (!ok() || e.button !== 0 || owner !== null) return; e.preventDefault(); owner = e.pointerId; try { canvas.setPointerCapture(owner); } catch (x) { /* */ } press(); };
    canvas.onpointermove = null;
    const up = (e) => { if (e.pointerId === owner) { owner = null; release(); } };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => canvas.addEventListener(n, up));
    const key = (on) => { if (on === false) { keyDown = false; release(); } else if (ok()) { keyDown = true; press(); } };
    api.cleanup(K.keys({ _hold: true, " ": key, ArrowUp: key, Enter: key, w: key, "ㅈ": key }));
    const reset = () => { owner = null; keyDown = false; input.n = 0; input.down = false; };
    const watch = setInterval(() => { if (!ok()) reset(); }, 60);
    window.addEventListener("blur", reset);
    api.cleanup(() => { clearInterval(watch); window.removeEventListener("blur", reset); reset(); music.close(); if (window.Snd && Snd.bgm) Snd.bgm(region); });
  };
})(LabKit, MissionKit);
