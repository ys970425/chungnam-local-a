/* =========================================================
   미션 틀 공통 도구(MissionKit) — 캔버스 게임들이 함께 씀
   - stage(api, opt)  : 반응형 캔버스 + 위 정보줄 + 아래 단추줄
   - loop(fn)         : dt(초)를 넘겨 주는 반복. 돌려받은 것.stop()
   - keys(map)        : 키보드. 돌려받은 함수를 부르면 해제
   - swipe(el, fn)    : 손가락 밀기 → fn("left"|"right"|"up"|"down")
   - holdButtons(row, defs, onChange) : 누르고 있는 동안 켜지는 단추
   - label(ctx, ...)  : 그림 위 글자에 반투명 바탕을 깔아 읽히게
   - fx()             : 반짝 입자·떠오르는 점수 글자
   - (6차: 코드로 그린 안내 토끼 K.rabbit 은 지움 → 토끼는 v6 그림 hero_*)
   - image(idOrPath)  : 에셋 ID(manifest) 또는 경로로 Image
   ========================================================= */
(function () {
  "use strict";
  var el = window.U.el;
  var K = {};

  /* 7차: 같은 그림은 한 번만 불러오고(캐시), decode()까지 끝나야 ok. 불러오는 중인 수는 K.waiting
     → K.loop 가 첫 프레임 전에 기다려 줌(놀이 중 그림이 늦게 나타나거나 첫 그리기에서 끊기지 않게) */
  var imgCache = {};
  K.waiting = 0;
  K.image = function (idOrPath) {
    var path = (window.ASSET_MANIFEST || {})[idOrPath] || idOrPath;
    if (imgCache[path]) return imgCache[path];
    var im = new Image();
    im.ok = false;
    K.waiting++;
    var done = false;
    function ready() {
      if (done) return;
      done = true; K.waiting--;
      im.ok = !!im.naturalWidth;
      // 배경은 흐린 판(K.soft)을 미리 만들어 둠
      if (im.ok && K.soft && /^(bg_|tex_)/.test(im.id6 || idOrPath)) { try { (K.SOFTS || [K.SOFT]).forEach(function (o) { K.soft(im, o); }); } catch (e) { /* 그냥 둠 */ } }
    }
    im.onload = function () {
      // decode() 가 끝나지 않는 환경(헤드리스 가상 시간 등)이 있어 0.3초 안에 안 끝나면 그냥 진행
      setTimeout(ready, 300);
      if (im.decode) im.decode().then(ready, ready); else ready();
    };
    im.onerror = ready;
    im.src = path;
    imgCache[path] = im;
    return im;
  };

  /* 반응형 캔버스. opt.aspect = 높이/폭, opt.maxW = 최대 폭(CSS px) */
  K.stage = function (api, opt) {
    opt = opt || {};
    var wrap = el("div", { class: "kit-wrap" });
    var info = el("div", { class: "kit-info" });
    var canvas = el("canvas", { class: "kit-canvas" });
    var controls = el("div", { class: "kit-controls" });
    wrap.appendChild(info);
    wrap.appendChild(canvas);
    wrap.appendChild(controls);
    api.area.appendChild(wrap);
    var ctx = canvas.getContext("2d");
    var s = { wrap: wrap, info: info, canvas: canvas, ctx: ctx, controls: controls, W: 360, H: 480, dpr: 1 };
    function resize() {
      var maxW = opt.maxW || 520;
      var avail = Math.max(260, (api.area.clientWidth || 360));
      s.W = Math.min(avail, maxW);
      s.H = Math.round(s.W * (opt.aspect || 1.25));
      var maxH = Math.max(320, window.innerHeight - (opt.reserve || 250));   // reserve: 위 제목·아래 단추 몫
      if (s.H > maxH && opt.fitHeight !== false) { s.H = maxH; s.W = Math.round(s.H / (opt.aspect || 1.25)); }
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(s.W * s.dpr);
      canvas.height = Math.round(s.H * s.dpr);
      canvas.style.width = s.W + "px";
      canvas.style.height = s.H + "px";
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      if (s.onResize) s.onResize();
    }
    s.resize = resize;
    window.addEventListener("resize", resize);
    s.destroy = function () { window.removeEventListener("resize", resize); };
    resize();
    s.setInfo = function (parts) {
      info.innerHTML = "";
      parts.forEach(function (p) { info.appendChild(el("span", { class: "kit-chip", text: p })); });
    };
    /* 캔버스 좌표(논리 px)로 바꾸기 */
    s.toLocal = function (e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * s.W / r.width, y: (e.clientY - r.top) * s.H / r.height };
    };
    return s;
  };

  /* 7차: 프레임마다 처리 시간(update+draw, ms) 기록 — tests/perf.html · tools/perf.py 가 읽음 */
  K.perf = { n: 0, sum: 0, max: 0, over16: 0, list: [] };
  K.perfReset = function () { K.perf = { n: 0, sum: 0, max: 0, over16: 0, list: [] }; };
  var now = (window.performance && performance.now) ? function () { return performance.now(); } : function () { return Date.now(); };
  K.loop = function (fn) {
    var live = true, last = 0, t0w = 0, drawn = false;
    K._fn = fn;   // 프레임 시간 재기(perf)용
    function f(t) {
      if (!live) return;
      // 8차: 일시정지 중에는 아무것도 하지 않고(그림도 그대로), 풀리면 dt 가 튀지 않게 시간을 새로 잼
      // 9차 [14]: 단, 아직 한 번도 안 그렸으면(READY 동안) 그림이 다 오면 시간 0 으로 첫 장면을 한 번 그림 — 빈 판 대신 판이 보이게
      if (K.paused) {
        last = 0;
        if (!drawn) { if (!t0w) t0w = t; if (!(K.waiting > 0) || t - t0w >= 2000) { drawn = true; fn(0); } }
        requestAnimationFrame(f); return;
      }
      // 그림을 다 불러올 때까지(최대 2초) 첫 프레임을 미룸
      if (!last && K.waiting > 0) { if (!t0w) t0w = t; if (t - t0w < 2000) { requestAnimationFrame(f); return; } }
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      var t0 = now();
      drawn = true;
      fn(dt);
      var ms = now() - t0, P = K.perf;
      P.n++; P.sum += ms; if (ms > P.max) P.max = ms; if (ms > 16) P.over16++;
      if (P.list.length < 2000) P.list.push(ms);
      if (live) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
    return { stop: function () { live = false; } };
  };
  /* #...&perf=초 : 그림을 다 불러온 뒤, 그 판의 프레임 함수(update+draw)를 초×60번 바로 불러(1/60초씩)
     한 번에 걸린 시간을 잼 → 부모 창에 결과를 알림. 헤드리스에서는 requestAnimationFrame 이 돌지 않아 직접 부름 */
  (function () {
    var m = /[#&]perf=(\d+(\.\d+)?)/.exec(location.hash || "");
    if (!m || !window.parent || window.parent === window) return;
    var frames = Math.round(parseFloat(m[1]) * 60), tries = 0;
    function bench() {
      if ((K.waiting > 0 || !K._fn) && tries++ < 40) { setTimeout(bench, 100); return; }
      var fn = K._fn, L = [];
      // 가상 시간(헤드리스)에서는 JS 시계가 멈춰 있으므로, 실제 시계로 찍히는 Chrome 기록(trace)에 표시를 남김:
      // console.timeStamp("pf0|주소") … ("pf1") — tools/perf.py 가 trace 파일에서 프레임마다 시간을 계산
      var ts = (window.console && console.timeStamp) ? function (s) { console.timeStamp(s); } : function () {};
      if (fn) {
        for (var w = 0; w < 10; w++) fn(1 / 60);   // 캐시 만들기(준비) 몫은 뺌
        var tag = (/region=(\w+)/.exec(location.search) || [])[1] + "|" + (/m=round(\d)/.exec(location.hash) || [])[1];
        for (var i = 0; i < frames; i++) { var t0 = now(); ts("pf0|" + tag); fn(1 / 60); ts("pf1|" + tag); L.push(now() - t0); }
      }
      var sum = L.reduce(function (a, b) { return a + b; }, 0), S = L.slice().sort(function (a, b) { return a - b; });
      window.parent.postMessage({ kind: "perf", url: location.href, n: L.length, avg: L.length ? sum / L.length : 0,
        max: S.length ? S[S.length - 1] : 0, p95: S.length ? S[Math.floor(S.length * 0.95)] : 0,
        over16: L.filter(function (x) { return x > 16; }).length }, "*");
    }
    setTimeout(bench, 800);
  })();

  K.keys = function (map) {
    function down(e) {
      if (K.paused) return;   // 8차: 일시정지 중에는 게임 키 무시
      var fn = map[e.key];
      if (fn) { e.preventDefault(); if (!e.repeat || map._repeat) fn(true, e); }
    }
    function up(e) {
      var fn = map[e.key];
      if (fn && map._hold) fn(false, e);
    }
    document.addEventListener("keydown", down);
    document.addEventListener("keyup", up);
    return function () { document.removeEventListener("keydown", down); document.removeEventListener("keyup", up); };
  };

  K.swipe = function (target, fn) {
    var sx = 0, sy = 0, on = false;
    target.addEventListener("pointerdown", function (e) { on = true; sx = e.clientX; sy = e.clientY; });
    target.addEventListener("pointerup", function (e) {
      if (!on) return;
      on = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { fn("tap", e); return; }
      if (Math.abs(dx) > Math.abs(dy)) fn(dx > 0 ? "right" : "left", e);
      else fn(dy > 0 ? "down" : "up", e);
    });
  };

  /* defs: [{id, label, cls}] — 누르고 있으면 onChange(id, true), 떼면 false */
  K.holdButtons = function (row, defs, onChange) {
    var btns = {};
    defs.forEach(function (d) {
      var b = el("button", { class: "btn kit-btn " + (d.cls || ""), type: "button", text: d.label, "aria-label": d.aria || d.label });
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); b.classList.add("on"); onChange(d.id, true); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
        b.addEventListener(ev, function () { if (b.classList.contains("on")) { b.classList.remove("on"); onChange(d.id, false); } });
      });
      b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChange(d.id, true); setTimeout(function () { onChange(d.id, false); }, 120); } });
      row.appendChild(b);
      btns[d.id] = b;
    });
    return btns;
  };

  K.font = function (size, bold) {
    return (bold === false ? "400 " : "700 ") + size + "px Galmuri11, Pretendard, sans-serif";
  };

  /* 그림 위 글자: 반투명 바탕 + 진한 글자 */
  K.label = function (ctx, text, x, y, o) {
    o = o || {};
    var size = o.size || 18;
    ctx.save();
    ctx.font = K.font(size, o.bold);
    ctx.textBaseline = "middle";
    var w = ctx.measureText(text).width;
    var pad = Math.round(size * 0.45);
    var bx = o.align === "left" ? x : o.align === "right" ? x - w : x - w / 2;
    ctx.fillStyle = o.bg || "rgba(255,255,255,.82)";
    K.rrect(ctx, bx - pad, y - size * 0.75, w + pad * 2, size * 1.5, Math.min(10, size * 0.5));
    ctx.fill();
    if (o.border !== false) { ctx.strokeStyle = "rgba(74,59,46,.55)"; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.fillStyle = o.color || "#4A3B2E";
    ctx.textAlign = "left";
    ctx.fillText(text, bx, y + 1);
    ctx.restore();
  };

  K.rrect = function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  /* 그림을 칸에 꽉 채워 그리기(넘치는 곳은 잘림) */
  K.cover = function (ctx, im, W, H, dim) {
    if (!im || !im.ok) { ctx.fillStyle = "#EAF5FA"; ctx.fillRect(0, 0, W, H); return; }
    var s = Math.max(W / im.width, H / im.height);
    ctx.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s);
    if (dim) { ctx.fillStyle = dim; ctx.fillRect(0, 0, W, H); }
  };

  /* 반짝 입자 + 떠오르는 글자 */
  K.fx = function () {
    var parts = [], texts = [];
    return {
      burst: function (x, y, color, n) {
        for (var i = 0; i < (n || 10); i++) {
          var a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 140;
          parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, life: 0.5 + Math.random() * 0.3, c: color || "#F2C14E" });
        }
      },
      text: function (x, y, s, color) { texts.push({ x: x, y: y, s: s, t: 0, c: color || "#2f8a4a" }); },
      update: function (dt) {
        parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; });
        parts = parts.filter(function (p) { return p.t < p.life; });
        texts.forEach(function (t) { t.t += dt; t.y -= 50 * dt; });
        texts = texts.filter(function (t) { return t.t < 0.8; });
      },
      draw: function (ctx) {
        parts.forEach(function (p) {
          ctx.globalAlpha = 1 - p.t / p.life;
          ctx.fillStyle = p.c;
          ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
        });
        ctx.globalAlpha = 1;
        texts.forEach(function (t) {
          ctx.globalAlpha = 1 - t.t / 0.8;
          K.label(ctx, t.s, t.x, t.y, { size: 16, color: t.c });
        });
        ctx.globalAlpha = 1;
      }
    };
  };

  /* 태극기: 깃면 3:2, 태극 지름 = 세로의 1/2, 괘 길이 = 지름의 1/2, 효 두께 = 지름의 1/12,
     효 사이·끊긴 틈 = 지름의 1/24, 태극과 괘 사이 = 지름의 1/4 (대한민국국기법 시행령 별표) */
  K.FLAG = { red: "#CD2E3A", blue: "#0047A0", black: "#000000", white: "#FFFFFF" };
  /* 괘 이름 → 효(안쪽부터 바깥쪽, true=이어짐) */
  K.GWAE = { geon: [true, true, true], gon: [false, false, false], gam: [false, true, false], ri: [true, false, true] };

  K.drawTaeguk = function (ctx, cx, cy, D, angle, flip) {
    var R = D / 2;
    var A = flip ? K.FLAG.blue : K.FLAG.red, B = flip ? K.FLAG.red : K.FLAG.blue;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = B; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = A; ctx.beginPath(); ctx.arc(0, 0, R, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = A; ctx.beginPath(); ctx.arc(-R / 2, 0, R / 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = B; ctx.beginPath(); ctx.arc(R / 2, 0, R / 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  /* 괘 하나: (cx,cy) 가운데, angle = 깃면 가운데에서 이 괘 쪽을 향하는 각도 */
  K.drawGwae = function (ctx, name, cx, cy, D, angle, color) {
    var lines = K.GWAE[name] || name;
    var len = D / 2, th = D / 12, gap = D / 24;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = color || K.FLAG.black;
    var total = th * 3 + gap * 2;
    for (var i = 0; i < lines.length; i++) {
      var x = -total / 2 + i * (th + gap);
      if (lines[i]) ctx.fillRect(x, -len / 2, th, len);
      else {
        var half = (len - gap) / 2;
        ctx.fillRect(x, -len / 2, th, half);
        ctx.fillRect(x, gap / 2, th, half);
      }
    }
    ctx.restore();
  };

  /* 깃면 전체(가로 W): 조각 자리(slots)도 함께 돌려줌 */
  K.flagLayout = function (x0, y0, W) {
    var H = W * 2 / 3, D = H / 2, cx = x0 + W / 2, cy = y0 + H / 2;
    var diag = Math.atan2(H, W);         // 왼쪽 위 → 오른쪽 아래 대각선 각도
    var dist = D / 2 + D / 4 + (D / 12 * 3 + D / 24 * 2) / 2;
    function at(a) { return { x: cx + Math.cos(a) * dist, y: cy + Math.sin(a) * dist, a: a }; }
    return {
      W: W, H: H, D: D, cx: cx, cy: cy, diag: diag,
      geon: at(Math.PI + diag),          // 왼쪽 위
      gon: at(diag),                     // 오른쪽 아래
      gam: at(-diag),                    // 오른쪽 위
      ri: at(Math.PI - diag)             // 왼쪽 아래
    };
  };

  K.drawFlag = function (ctx, x0, y0, W, only) {
    var L = K.flagLayout(x0, y0, W);
    ctx.fillStyle = K.FLAG.white; ctx.fillRect(x0, y0, L.W, L.H);
    ctx.strokeStyle = "#bbb"; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, L.W, L.H);
    if (!only || only.taeguk) K.drawTaeguk(ctx, L.cx, L.cy, L.D, L.diag);
    ["geon", "gon", "gam", "ri"].forEach(function (g) {
      if (!only || only[g]) K.drawGwae(ctx, g, L[g].x, L[g].y, L.D, L[g].a);
    });
    return L;
  };

  window.MissionKit = K;
})();
