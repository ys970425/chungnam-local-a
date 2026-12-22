/* =========================================================
   소리(2026-12-22 밤): WebAudio 로 직접 합성. 외부 파일은 쓰지 않음.
   - Snd.sfx(이름)   : tap hit miss coin jump splash win lose tick whoosh pop level
                      (예전 이름 gold·bad·item·ok·correct·wrong·clear·click … 도 알아서 바꿔 냄)
   - Snd.bgm(지역)   : 지역마다 짧은 배경음(5음 음계, 반복, 작게). Snd.bgm(null) = 멈춤
   - Snd.pause(참/거짓): 일시정지 때 배경음 멈춤·다시
   - Snd.button()    : 화면 오른쪽 위 소리 켜기/끄기 단추(기본 켜짐, 설정은 a_sound 로 기억)
   - LabKit.sfx(이름) 은 이 함수를 부름(코덱스 게임도 같은 이름으로)
   첫 손가락·키 입력 전에는 브라우저가 소리를 막으므로, 그때 소리 장치를 깨움
   ========================================================= */
(function () {
  "use strict";
  var S = window.Snd = {};
  var C = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, fxBus = null, musBus = null;
  function pref() { try { return !(window.U && U.load && U.load("a_sound", true) === false); } catch (e) { return true; } }
  var on = pref(), paused = false, hidden = false;
  S.NAMES = ["tap", "hit", "miss", "coin", "jump", "splash", "win", "lose", "tick", "whoosh", "pop", "level"];
  /* 예전 게임이 쓰던 이름 → 새 이름 */
  var ALIAS = { click: "tap", ok: "win", correct: "level", wrong: "miss", clear: "win", item: "pop", gold: "coin", bad: "miss",
    fall: "lose", bow: "whoosh", ink: "splash", turn: "tick", swap: "pop", boost: "jump", throw: "whoosh", fail: "lose", good: "coin", great: "level", perfect: "level" };

  /* 12-23: 사용자가 화면을 누르기 전에는 소리 장치를 만들지 않음(브라우저 경고 "AudioContext was not allowed to start" 가 콘솔에 남지 않게).
     배경음은 첫 누름에 시작(wake) */
  var woke = false;
  function allowed() { return woke || !!(navigator.userActivation && navigator.userActivation.hasBeenActive); }
  function ac() {
    if (!C) return null;
    if (!ctx && !allowed()) return null;
    if (!ctx) {
      try { ctx = new C(); } catch (e) { C = null; return null; }
      master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination);
      fxBus = ctx.createGain(); fxBus.gain.value = 0.32; fxBus.connect(master);
      musBus = ctx.createGain(); musBus.gain.value = 0.075; musBus.connect(master);
    }
    if (ctx.state === "suspended" && !hidden) { try { ctx.resume(); } catch (e) { /* */ } }
    return ctx;
  }
  function wake() { woke = true; ac(); if (want && !timer) startBgm(); }
  ["pointerdown", "keydown", "touchstart"].forEach(function (t) { window.addEventListener(t, wake, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", function () {
    hidden = document.hidden;
    if (!ctx) return;
    try { if (hidden) ctx.suspend(); else if (!paused) ctx.resume(); } catch (e) { /* */ }
  });

  /* ---------- 소리 재료 ---------- */
  var noiseBuf = null;
  function noise() {
    if (noiseBuf) return noiseBuf;
    var n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0), s = 7;
    for (var i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    return (noiseBuf = b);
  }
  function env(g, t, a, d, v) {   // 빨리 올라갔다 내려가는 소리 크기
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function tone(o) {   // { f, to, type, t, a, d, v, bus }
    var t = o.t, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(o.f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.a || 0.005) + o.d);
    env(g, t, o.a || 0.005, o.d, o.v || 0.5);
    osc.connect(g); g.connect(o.bus || fxBus);
    osc.start(t); osc.stop(t + (o.a || 0.005) + o.d + 0.05);
  }
  function hiss(o) {   // { t, d, v, f, to, q, kind }
    var t = o.t, src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noise(); fl.type = o.kind || "lowpass"; fl.Q.value = o.q || 1;
    fl.frequency.setValueAtTime(o.f || 2000, t);
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
    env(g, t, o.a || 0.005, o.d, o.v || 0.4);
    src.connect(fl); fl.connect(g); g.connect(fxBus);
    src.start(t, Math.random() * 0.5); src.stop(t + o.d + 0.08);
  }
  var R = {
    tap: function (t) { tone({ f: 1250, type: "square", t: t, d: 0.035, v: 0.22 }); },
    tick: function (t) { tone({ f: 1800, type: "sine", t: t, d: 0.03, v: 0.25 }); },
    pop: function (t) { tone({ f: 520, to: 1100, type: "sine", t: t, d: 0.08, v: 0.5 }); },
    coin: function (t) { tone({ f: 988, type: "square", t: t, d: 0.06, v: 0.22 }); tone({ f: 1319, type: "square", t: t + 0.06, d: 0.16, v: 0.22 }); },
    jump: function (t) { tone({ f: 280, to: 720, type: "triangle", t: t, d: 0.16, v: 0.5 }); },
    hit: function (t) { hiss({ t: t, d: 0.09, v: 0.55, f: 1800, to: 400 }); tone({ f: 150, to: 70, type: "sine", t: t, d: 0.12, v: 0.7 }); },
    miss: function (t) { tone({ f: 330, to: 160, type: "sawtooth", t: t, d: 0.22, v: 0.2 }); },
    splash: function (t) { hiss({ t: t, a: 0.01, d: 0.32, v: 0.5, f: 3500, to: 500 }); tone({ f: 700, to: 300, type: "sine", t: t, d: 0.1, v: 0.25 }); },
    whoosh: function (t) { hiss({ t: t, a: 0.06, d: 0.24, v: 0.7, f: 500, to: 3000, kind: "bandpass", q: 2 }); },
    win: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { tone({ f: f, type: "triangle", t: t + i * 0.09, d: i === 3 ? 0.4 : 0.12, v: 0.45 }); }); },
    lose: function (t) { [392, 330, 262].forEach(function (f, i) { tone({ f: f, type: "triangle", t: t + i * 0.14, d: i === 2 ? 0.4 : 0.14, v: 0.4 }); }); },
    level: function (t) { [659, 784, 988, 1319].forEach(function (f, i) { tone({ f: f, type: "square", t: t + i * 0.055, d: 0.09, v: 0.18 }); }); },
    /* 12-23 청양 2판 "천장호 소리 기억" 네 단추: 소리마다 높이도 달라 귀로 구별하기 쉽게(도·미·솔·높은 도 쪽) */
    water: function (t) { [0, 0.09, 0.18].forEach(function (d, i) { tone({ f: 520 + i * 60, to: 900 + i * 80, type: "sine", t: t + d, d: 0.07, v: 0.42 }); }); hiss({ t: t, a: 0.02, d: 0.34, v: 0.16, f: 1400, to: 700 }); },
    bird: function (t) { [0, 0.13].forEach(function (d) { tone({ f: 2100, to: 3100, type: "sine", t: t + d, a: 0.01, d: 0.08, v: 0.3 }); }); tone({ f: 2600, to: 1900, type: "sine", t: t + 0.27, a: 0.01, d: 0.12, v: 0.28 }); },
    creak: function (t) { tone({ f: 140, to: 210, type: "sawtooth", t: t, a: 0.04, d: 0.26, v: 0.22 }); tone({ f: 196, to: 150, type: "square", t: t + 0.24, a: 0.02, d: 0.16, v: 0.12 }); },
    wind: function (t) { hiss({ t: t, a: 0.12, d: 0.42, v: 0.5, f: 380, to: 1300, kind: "bandpass", q: 3 }); tone({ f: 392, to: 440, type: "triangle", t: t + 0.05, a: 0.1, d: 0.32, v: 0.12 }); }
  };
  var last = {};
  S.sfx = function (name) {
    name = ALIAS[name] || name;
    if (!R[name] || !on || paused) return;
    var c = ac(); if (!c || c.state !== "running") return;
    var now = c.currentTime;
    if (last[name] && now - last[name] < 0.05) return;   // 같은 소리가 한꺼번에 쌓이지 않게
    last[name] = now;
    try { R[name](now + 0.005); } catch (e) { /* 소리 없음 */ }
  };

  /* ---------- 지역 배경음: 5음 음계(궁상각치우) 가락 + 낮은 소리. 지역마다 빠르기·음색·가락이 다름 ---------- */
  var PENTA = [0, 2, 4, 7, 9];
  var STYLE = {   // [빠르기(한 박 초), 으뜸음 Hz, 가락 음색, 씨앗]
    home: [0.34, 262, "triangle", 3], cheonan: [0.26, 294, "square", 11], asan: [0.38, 247, "sine", 5], yesan: [0.3, 262, "triangle", 17],
    hongseong: [0.32, 220, "triangle", 23], gongju: [0.36, 233, "sine", 29], boryeong: [0.24, 311, "square", 31], seosan: [0.33, 277, "triangle", 37],
    dangjin: [0.3, 294, "sine", 41], geumsan: [0.31, 247, "triangle", 43], buyeo: [0.4, 220, "sine", 47], seocheon: [0.37, 262, "triangle", 53],
    taean: [0.28, 330, "square", 59], cheongyang: [0.27, 277, "square", 61], nonsan_gyeryong: [0.35, 247, "triangle", 67], lab: [0.3, 262, "triangle", 71]
  };
  var want = null, timer = 0, step = 0, nextT = 0, song = null;
  function makeSong(id) {
    var st = STYLE[id] || STYLE.lab, seed = st[3], notes = [], deg = 2;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 32; i++) {   // 32박: 앞 16박 가락을 뒤에서 조금 바꿔 되풀이
      if (i >= 16 && rnd() < 0.7) { notes.push(notes[i - 16]); continue; }
      if (i % 8 === 7) { notes.push(null); continue; }   // 숨 쉬는 박
      deg = Math.max(0, Math.min(9, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(rnd() * 7)]));
      notes.push(rnd() < 0.18 ? null : deg);
    }
    return { beat: st[0], root: st[1], wave: st[2], notes: notes };
  }
  function freq(root, deg) { var o = Math.floor(deg / 5), k = PENTA[deg % 5] + 12 * o; return root * Math.pow(2, k / 12); }
  function tick() {
    if (!ctx || !song) return;
    while (nextT < ctx.currentTime + 0.25) {
      var i = step % song.notes.length, d = song.notes[i], b = song.beat;
      if (d !== null && d !== undefined) tone({ f: freq(song.root, d), type: song.wave, t: nextT, a: 0.02, d: b * 0.9, v: song.wave === "square" ? 0.18 : 0.42, bus: musBus });
      if (i % 4 === 0) tone({ f: song.root / 2 * (i % 16 < 8 ? 1 : 0.749), type: "sine", t: nextT, a: 0.03, d: b * 3.2, v: 0.5, bus: musBus });
      step++; nextT += b;
    }
  }
  function startBgm() {
    stopBgm();
    if (!want || !on || paused) return;
    var c = ac(); if (!c || c.state !== "running") return;
    song = makeSong(want); step = 0; nextT = c.currentTime + 0.1;
    timer = setInterval(tick, 90); tick();
  }
  function stopBgm() { if (timer) clearInterval(timer); timer = 0; }
  S.bgm = function (id) { want = id || null; if (want) startBgm(); else stopBgm(); };
  S.pause = function (p) { paused = !!p; if (paused) stopBgm(); else if (want) startBgm(); };

  /* 확인용: 지금 나가는 소리 크기(0~1). tools/_peek 검사가 씀 */
  var an = null, buf = null;
  S.level = function () {
    if (!ac()) return -1;
    if (!an) { an = ctx.createAnalyser(); an.fftSize = 2048; master.connect(an); buf = new Float32Array(an.fftSize); }
    an.getFloatTimeDomainData(buf);
    var m = 0; for (var i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i]));
    return m;
  };
  S.state = function () { return ctx ? ctx.state : "none"; };
  /* 확인용: 소리 하나(또는 "bgm:지역")를 화면 밖에서 그려 [가장 큰 값, 평균 크기, 길이(초)]. 헤드리스 크롬은 실제 소리 장치가 없어서 이렇게 잼 */
  S.test = function (name, sec) {
    var O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!O) return Promise.resolve(null);
    sec = sec || 1.2;
    var oc = new O(1, Math.round(44100 * sec), 44100), keep = [ctx, fxBus, musBus, noiseBuf];
    ctx = oc; noiseBuf = null;
    fxBus = oc.createGain(); fxBus.gain.value = 0.32; fxBus.connect(oc.destination);
    musBus = oc.createGain(); musBus.gain.value = 0.075; musBus.connect(oc.destination);
    try {
      if (name.indexOf("bgm:") === 0) {
        var sv = [song, step, nextT]; song = makeSong(name.slice(4)); step = 0; nextT = 0.05;
        while (nextT < sec - 0.3) { var i = step % song.notes.length, d = song.notes[i], b = song.beat;
          if (d !== null && d !== undefined) tone({ f: freq(song.root, d), type: song.wave, t: nextT, a: 0.02, d: b * 0.9, v: song.wave === "square" ? 0.18 : 0.42, bus: musBus });
          if (i % 4 === 0) tone({ f: song.root / 2 * (i % 16 < 8 ? 1 : 0.749), type: "sine", t: nextT, a: 0.03, d: b * 3.2, v: 0.5, bus: musBus });
          step++; nextT += b; }
        song = sv[0]; step = sv[1]; nextT = sv[2];
      } else R[ALIAS[name] || name](0.01);
    } finally { ctx = keep[0]; fxBus = keep[1]; musBus = keep[2]; noiseBuf = keep[3]; }
    return oc.startRendering().then(function (b) {
      var d = b.getChannelData(0), pk = 0, sq = 0, lastI = 0;
      for (var i = 0; i < d.length; i++) { var a = Math.abs(d[i]); if (a > pk) pk = a; sq += d[i] * d[i]; if (a > 0.003) lastI = i; }
      return [Math.round(pk * 1000) / 1000, Math.round(Math.sqrt(sq / d.length) * 1000) / 1000, Math.round(lastI / 44100 * 100) / 100];
    });
  };

  /* ---------- 켜기/끄기 ---------- */
  S.on = function () { return on; };
  S.set = function (v) {
    on = !!v;
    try { if (window.U && U.save) U.save("a_sound", on); } catch (e) { /* */ }
    if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.02);
    if (on) { ac(); if (want) startBgm(); } else stopBgm();
    document.querySelectorAll(".snd-btn").forEach(draw);
    if (on) S.sfx("tap");
  };
  function draw(b) {
    b.replaceChildren();
    var n = on ? "v10_px_ui_sound_on" : "v10_px_ui_sound_off";
    var img = window.U && U.img ? U.img(n, "") : null;
    if (img) { img.setAttribute("aria-hidden", "true"); b.appendChild(img); }
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "소리 끄기" : "소리 켜기");
    b.title = on ? "소리 끄기 (M)" : "소리 켜기 (M)";
  }
  S.button = function () {
    if (document.querySelector(".snd-btn")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "snd-btn";
    b.addEventListener("click", function (e) { e.stopPropagation(); S.set(!on); });
    draw(b); document.body.appendChild(b);
    document.addEventListener("keydown", function (e) { if ((e.key === "m" || e.key === "M" || e.key === "ㅡ") && !/input|textarea/i.test((e.target || {}).tagName || "")) S.set(!on); });
  };
})();
