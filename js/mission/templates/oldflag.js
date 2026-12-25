/* =========================================================
   미션 틀: oldflag — 옛 태극기 따라 그리기(천안 3판, 10차 [5])
   한지 책상(v10_hanji_desk) 위에서 본보기 옛 태극기를 보고 붓으로 따라 그림. 한 판에 2장, 바로 전 판에 나온 깃발은 안 나옴
   - 초급: 흐린 밑그림 + 본보기, 시간 제한 없음 / 중급: 본보기만 옆에 / 고급: 본보기를 10초 보고 나면 가려짐
   - 붓: 빨강·파랑·검정·지우개(책상 위 물감 접시·벼루를 눌러도 됨), 굵기 3, 되돌리기, 전체 지우기
   - 채점: 본보기와 내 그림을 같은 크기 칸으로 나눠 칸마다 색 비교. 태극 55%·네 괘 45%, 빈 곳에 칠한 칸은 조금 깎음(scoreCells)
   - 결과: 본보기와 나란히 + "닮은 정도 ○○%", 내가 그린 태극기가 펄럭이고 꽃잎이 날림
   cfg: durationSec, timeLimit(false = 시간 제한 없음), outline(밑그림 진하기 0~1), lookSec(본보기를 보는 시간, 0 = 계속), flagSec(한 장 시간)
   확인(test) 모드: &fl=이름 깃발 고정, &paint=0~100 자동으로 그린 그림, &res=1 바로 결과
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit, U = window.U, el = U.el;
  var COL = { r: "#C9242E", b: "#1E54A6", k: "#1C1A1E" };
  var WID = { s: 0.026, m: 0.058, l: 0.115 };          // 붓 굵기(깃면 세로에 대한 비율)
  var GW = 96;                                          // 채점 칸 수(가로)
  var DISH = { r: [166, 586, 70], b: [119, 692, 70], k: [133, 420, 108] };   // 책상 그림 속 물감 접시·벼루 [x, y, 반지름]
  var PAPER = [262, 158, 1130, 676], SRC = [1672, 941];
  var FLAGS = K.OLD_FLAGS || {};

  /* 작은 캔버스에 색 구분을 그려 칸마다 종류를 읽음 → 0 빈 곳, "r" 빨강, "e" 파랑 쪽, "g" 괘, "x" 채점 안 함(글자) */
  function targetCells(id) {
    var f = FLAGS[id], H = Math.round(GW / f.asp), k = 4, c = document.createElement("canvas");
    c.width = GW * k; c.height = H * k;
    var x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    K.drawOldFlag(x, id, 0, 0, GW * k, { cloth: false, red: "#f00", eum: "#00f", gwae: "#000", letters: false });
    var d = x.getImageData(0, 0, c.width, c.height).data, out = [];
    for (var j = 0; j < H; j++) for (var i = 0; i < GW; i++) {
      var n = { 0: 0, r: 0, e: 0, g: 0 };
      for (var v = 0; v < k; v++) for (var u = 0; u < k; u++) {
        var q = ((j * k + v) * c.width + i * k + u) * 4, R = d[q], B = d[q + 2];
        n[R > 128 && B > 128 ? 0 : R > 128 ? "r" : B > 128 ? "e" : "g"]++;
      }
      var best = 0; ["r", "e", "g"].forEach(function (t) { if (n[t] > n[best]) best = t; });
      if (f.letters && j / H < 0.2 && i / GW > 0.3 && i / GW < 0.68 && !best) best = "x";
      out.push(best);
    }
    return { W: GW, H: H, cells: out };
  }
  /* 내 그림 캔버스 → 칸마다 0·r·b·k */
  function paintCells(cv, H) {
    var c = document.createElement("canvas"); c.width = GW; c.height = H;
    var x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(cv, 0, 0, GW, H);
    var d = x.getImageData(0, 0, GW, H).data, out = [];
    for (var i = 0; i < GW * H; i++) {
      var r = d[i * 4], b = d[i * 4 + 2], a = d[i * 4 + 3];
      out.push(a < 110 ? 0 : r > b + 45 && r > 100 ? "r" : b > r + 45 && b > 90 ? "b" : "k");
    }
    return out;
  }
  /* 닮은 정도 0~100. 바로 옆 칸에 맞는 색이 있으면 0.6 만 맞은 것으로 봄(손 떨림) */
  function scoreCells(id, T, P) {
    var f = FLAGS[id], W = T.W, H = T.H, hit = { r: 0, e: 0, g: 0 }, all = { r: 0, e: 0, g: 0 }, spill = 0, ink = 0;
    var ok = { r: "r", e: f.eumOk, g: f.gwaeOk };
    function has(arr, i, j, test) {
      for (var v = -1; v <= 1; v++) for (var u = -1; u <= 1; u++) {
        var x = i + u, y = j + v; if (x < 0 || y < 0 || x >= W || y >= H) continue;
        if (test(arr[y * W + x])) return true;
      }
      return false;
    }
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      var t = T.cells[j * W + i], p = P[j * W + i];
      if (t === "x") continue;
      if (t) {
        all[t]++; ink++;
        if (p && ok[t].indexOf(p) >= 0) hit[t]++;
        else if (has(P, i, j, function (q) { return q && ok[t].indexOf(q) >= 0; })) hit[t] += 0.6;
      } else if (p) spill += has(T.cells, i, j, function (q) { return !!q; }) ? 0.3 : 1;   // 막대 사이 틈을 메우면 조금, 멀리 벗어나면 많이
    }
    var tg = (hit.r / (all.r || 1) + hit.e / (all.e || 1)) / 2, gw = hit.g / (all.g || 1);
    var pct = 100 * (0.55 * tg + 0.45 * gw) - 45 * Math.min(1, spill / (ink || 1));
    return Math.round(Math.max(0, Math.min(100, pct)));
  }
  function grade(p) { return p >= 90 ? "perfect" : p >= 70 ? "great" : "good"; }
  /* 바로 전 판에 나온 깃발을 빼고 n장 */
  function pickFlags(n, last) {
    var all = Object.keys(FLAGS), pool = all.filter(function (k) { return (last || []).indexOf(k) < 0; });
    if (pool.length < n) pool = all;
    return U.shuffle(pool).slice(0, n);
  }

  function run(api, cfg) {
    var TIMED = cfg.timeLimit !== false, SEC = cfg.flagSec || 90, OUT = cfg.outline || 0, LK = cfg.lookSec || 0;
    var s = K.stage6(api, { aspect: SRC[1] / SRC[0], aspectPhone: 1.32, flexPhone: 1.1, flex: 1 }), ctx = s.ctx;
    s.controls.classList.add("wrap2", "oldflag-tools");
    s.hudDefs([
      { id: "n", icon: "puzzle_piece", text: "1장째 / 2" },
      { id: "left", icon: K.v9("hourglass") || "ui_heart", text: TIMED ? SEC + "초" : "시간 넉넉" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var SP = K.sprites(["v10_hanji_desk", "v10_fx_petals", "sparkle_s", "sparkle_m", "sparkle_gold"]);
    var fx = K.fx6(), hash = (window.Store && Store.testMode) ? location.hash : "";
    var photos = {};
    Object.keys(FLAGS).forEach(function (k) { if (FLAGS[k].photo) { var im = new Image(); im.onload = function () { im.ready = true; }; im.src = FLAGS[k].photo; photos[k] = im; } });

    var forced = /fl=(\w+)/.exec(hash);
    var list = pickFlags(2, U.load("a_flag_last", []));
    if (forced && FLAGS[forced[1]]) { list = list.filter(function (k) { return k !== forced[1]; }); list.unshift(forced[1]); list = list.slice(0, 2); }
    U.save("a_flag_last", list); K.lastFlags = list.slice();
    var idx = 0, left = SEC, look = LK, T = 0, score = 0, over = false, res = null, color = "r", wid = "l", strokes = [], cur = null, petals = [];
    var cells = null, mouse = null;
    var paint = document.createElement("canvas"), pctx = paint.getContext("2d");
    var PW = 960, ver = 0;                              // PW = 화면에 보이는 깃면 폭(start 에서 맞춤: 매번 줄여 그리지 않게), ver = 그림이 바뀐 횟수

    /* ---------- 도구 단추 ---------- */
    var btn = {};
    function mk(id, text, label, fn, cls) {
      var b = el("button", { class: "btn kit-btn" + (cls ? " " + cls : ""), type: "button", "aria-label": label, title: label, text: text });
      b.addEventListener("click", fn); btn[id] = b; s.controls.appendChild(b); return b;
    }
    function dot(b, c, px) { var i = el("i", { class: "tool-dot" }); i.style.background = c; i.style.width = i.style.height = px + "px"; b.insertBefore(i, b.firstChild); }
    dot(mk("r", "빨강", "빨강 붓 (1)", function () { setC("r"); }), COL.r, 16);
    dot(mk("b", "파랑", "파랑 붓 (2)", function () { setC("b"); }), COL.b, 16);
    dot(mk("k", "검정", "검정 붓 (3)", function () { setC("k"); }), COL.k, 16);
    mk("e", "지우개", "지우개 (E)", function () { setC("e"); });
    dot(mk("s", "가늘게", "가는 붓 (Q)", function () { setW("s"); }), "#4A2E18", 6);
    dot(mk("m", "보통", "보통 붓 (W)", function () { setW("m"); }), "#4A2E18", 11);
    dot(mk("l", "굵게", "굵은 붓 (R)", function () { setW("l"); }), "#4A2E18", 16);
    mk("undo", "되돌리기", "되돌리기 (Z)", undo);
    mk("clear", "전체 지우기", "전체 지우기", clearAll);
    mk("done", "다 그렸어요", "다 그렸어요 (Enter)", submit, "primary");
    function setC(c) { color = c; ["r", "b", "k", "e"].forEach(function (k) { btn[k].setAttribute("aria-pressed", String(k === c)); }); }
    function setW(w) { wid = w; ["s", "m", "l"].forEach(function (k) { btn[k].setAttribute("aria-pressed", String(k === w)); }); }
    setC("r"); setW("l");
    s.resize();

    /* ---------- 자리 ---------- */
    function L() {
      var f = FLAGS[list[idx]], o = {};
      if (K.isPhone()) {
        var m = s.W * 0.035;
        o.paper = { x: 0, y: 0, w: s.W, h: s.H };
        var gw = Math.min(s.W * 0.56, s.H * 0.27 * f.asp);
        o.sample = { w: gw, h: gw / f.asp, x: (s.W - gw) / 2, y: s.H * 0.1 };
        var top = o.sample.y + o.sample.h + s.H * 0.085, fw = Math.min(s.W - m * 2, (s.H - top - m * 1.4) * f.asp);
        o.flag = { w: fw, h: fw / f.asp, x: (s.W - fw) / 2, y: top + (s.H - top - m - fw / f.asp) / 2 };
      } else {
        var kx = s.W / SRC[0], ky = s.H / SRC[1], P = { x: PAPER[0] * kx, y: PAPER[1] * ky, w: PAPER[2] * kx, h: PAPER[3] * ky };
        o.paper = P;
        var sw = Math.min(P.w * 0.3, P.h * 0.4 * f.asp), bw = Math.min(P.w * 0.6, P.h * 0.76 * f.asp);
        o.sample = { w: sw, h: sw / f.asp, x: P.x + P.w * 0.185 - sw / 2, y: P.y + P.h * 0.5 - sw / f.asp / 2 };
        o.flag = { w: bw, h: bw / f.asp, x: P.x + P.w * 0.665 - bw / 2, y: P.y + P.h * 0.5 - bw / f.asp / 2 };
      }
      ["x", "y", "w", "h"].forEach(function (k) { o.flag[k] = Math.round(o.flag[k] * s.dpr) / s.dpr; });   // 기기 픽셀에 딱 맞춤
      return o;
    }

    /* ---------- 붓 ---------- */
    function rnd(seed) { var v = Math.sin(seed * 127.1) * 43758.5453; return v - Math.floor(v); }
    /* 한 토막: 바탕 색 선 + 붓털 결(조금 밝고 어두운 가는 선). 채점 색이 흐려지지 않게 결은 옅게 */
    function seg(c, st, a, b) {
      ver++;
      var w = WID[st.w] * paint.height, dx = b[0] - a[0], dy = b[1] - a[1], L2 = Math.hypot(dx, dy) || 1;
      c.save(); c.lineCap = "round"; c.lineJoin = "round";
      if (st.c === "e") c.globalCompositeOperation = "destination-out";
      c.strokeStyle = st.c === "e" ? "#000" : COL[st.c]; c.lineWidth = st.c === "e" ? w * 1.15 : w;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + 0.01, b[1]); c.stroke();
      if (st.c !== "e" && L2 > 1) {
        var nx = -dy / L2, ny = dx / L2, n = Math.max(3, Math.round(w / 6));
        for (var i = 0; i < n; i++) {
          var k = ((i + 0.5) / n - 0.5) * w * 0.92, r = rnd(st.seed + i);
          c.strokeStyle = r > 0.5 ? "rgba(255,255,255," + (0.05 + r * 0.07) + ")" : "rgba(0,0,0," + (0.05 + r * 0.12) + ")";
          c.lineWidth = 1 + r * 2; c.beginPath();
          c.moveTo(a[0] + nx * k, a[1] + ny * k); c.lineTo(b[0] + nx * k, b[1] + ny * k); c.stroke();
        }
      }
      c.restore();
    }
    function replay() {
      ver++;
      pctx.clearRect(0, 0, paint.width, paint.height);
      strokes.forEach(function (st) {
        seg(pctx, st, st.p[0], st.p[0]);
        for (var i = 1; i < st.p.length; i++) seg(pctx, st, st.p[i - 1], st.p[i]);
      });
    }
    function looking() { return LK > 0 && look > 0; }
    function busy() { return over || !!res || K.paused || looking(); }
    function undo() { if (busy() || !strokes.length) return; cur = null; strokes.pop(); replay(); }
    function clearAll() { if (busy() || !strokes.length) return; cur = null; strokes = []; replay(); }
    function toPaint(p) { var f = L().flag; return [(p.x - f.x) / f.w * paint.width, (p.y - f.y) / f.h * paint.height]; }

    s.canvas.style.touchAction = "none";
    s.canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      var p = s.toLocal(e);
      if (K.paused || cur || !e.isPrimary) return;
      if (res) { if (res.t > 1.2) next(); return; }
      if (looking() && !over) { look = 0; startDraw(); return; }
      if (busy()) return;
      if (!K.isPhone()) {
        var k = s.W / SRC[0], hit = null;
        Object.keys(DISH).forEach(function (c) { if (Math.hypot(p.x / k - DISH[c][0], p.y / k - DISH[c][1]) < DISH[c][2]) hit = c; });
        if (hit) { setC(hit); K.sfx("coin"); return; }
      }
      var f = L().flag, m = f.h * 0.04;
      if (p.x < f.x - m || p.y < f.y - m || p.x > f.x + f.w + m || p.y > f.y + f.h + m) return;
      try { s.canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
      cur = { pointer: e.pointerId, c: color, w: wid, seed: strokes.length * 31 + 7, p: [toPaint(p)] };
      strokes.push(cur); seg(pctx, cur, cur.p[0], cur.p[0]);
    });
    s.canvas.addEventListener("pointermove", function (e) {
      mouse = e.pointerType === "touch" ? null : s.toLocal(e);
      if (!cur || e.pointerId !== cur.pointer || busy()) return;
      var ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!ev.length) ev = [e];
      ev.forEach(function (x) {
        var q = toPaint(s.toLocal(x)), b = cur.p[cur.p.length - 1];
        if (Math.hypot(q[0] - b[0], q[1] - b[1]) < 1.5) return;
        cur.p.push(q); seg(pctx, cur, b, q);
      });
    });
    function release(e) {
      if (cur && (!e || e.type === "blur" || e.pointerId === cur.pointer)) cur = null;
    }
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { s.canvas.addEventListener(n, release); });
    window.addEventListener("blur", release);
    api.cleanup(function () { window.removeEventListener("blur", release); });
    s.canvas.addEventListener("pointerleave", function () { mouse = null; });
    function key(f) { return function (on) { if (on) f(); }; }
    var map = {
      _hold: true, "1": key(function () { setC("r"); }), "2": key(function () { setC("b"); }), "3": key(function () { setC("k"); }),
      Enter: key(function () { if (res) { if (res.t > 1.2) next(); } else submit(); })
    };
    [["e", function () { setC("e"); }], ["q", function () { setW("s"); }], ["w", function () { setW("m"); }], ["r", function () { setW("l"); }], ["z", undo]].forEach(function (a) { map[a[0]] = map[a[0].toUpperCase()] = key(a[1]); });
    api.cleanup(K.keys(map));

    /* ---------- 진행 ---------- */
    function startDraw() { api.say(OUT ? "흐린 선을 따라 천천히 그려요. 다 그리면 ‘다 그렸어요’!" : "이제 그려요! 다 그리면 ‘다 그렸어요’를 눌러요.", "point"); }
    function start() {
      var f = FLAGS[list[idx]];
      var fl = L().flag; PW = Math.max(480, Math.min(1600, Math.round(fl.w * s.dpr)));
      paint.width = PW; paint.height = Math.round(PW / f.asp); ver++; strokes = []; cur = null; res = null; left = SEC; look = LK; petals = [];
      cells = targetCells(list[idx]);
      s.hudSet("n", (idx + 1) + "장째 / " + list.length);
      api.say(f.tip, "point");
      var pm = /paint=(\d+)/.exec(hash); if (pm) autoPaint(Number(pm[1]));
      if (/res=1/.test(hash)) { look = 0; submit(); }
    }
    /* 확인용: 왼쪽부터 비율만큼 본보기 모양을 칠한 그림 */
    function autoPaint(p) {
      look = 0; ver++;
      pctx.save(); pctx.beginPath(); pctx.rect(0, 0, paint.width * p / 100, paint.height); pctx.clip();
      var f = FLAGS[list[idx]];
      K.drawOldFlag(pctx, list[idx], 0, 0, paint.width, { cloth: false, letters: false, red: COL.r, eum: COL[f.eumOk[0]], gwae: COL[f.gwaeOk[0]] });
      pctx.restore();
    }
    function submit() {
      if (busy()) return;
      var pct = scoreCells(list[idx], cells, paintCells(paint, cells.H)), add = Math.round(pct * 5);
      score += add; s.hudSet("score", score + "점", add ? "good" : ""); cur = null;
      res = { t: 0, pct: pct, g: grade(pct) };
      for (var i = 0; i < 26; i++) petals.push({ x: Math.random(), y: -0.1 + Math.random() * 1.1, v: 0.1 + Math.random() * 0.12, k: i % 5 === 0 ? 2 : i % 2, r: Math.random() * 6, s: 0.7 + Math.random() * 0.7 });
      K.sfx(pct >= 70 ? "gold" : "good");
      api.say(pct >= 90 ? "정말 똑같아요! 내가 그린 태극기가 펄럭여요!" : pct >= 70 ? "아주 비슷해요! 내가 그린 태극기가 펄럭여요!" : "잘 그렸어요! 본보기와 다른 곳을 찾아봐요.", "cheer");
    }
    function next() {
      if (!res || over) return;
      if (idx + 1 < list.length) { idx++; start(); return; }
      over = true; api.later(function () { api.finish(Math.min(1000, score)); }, 300);
    }
    function update(dt) {
      T += dt; fx.update(dt);
      if (res) {
        res.t += dt;
        petals.forEach(function (p) { p.y += p.v * dt; p.x += Math.sin(T * 1.6 + p.r) * 0.03 * dt; p.r += dt * 0.8; if (p.y > 1.1) p.y = -0.1; });
        if (res.t > 8 && !/res=1/.test(hash)) next();
        return;
      }
      if (over) return;
      if (looking()) { look -= dt; s.hudSet("left", "보기 " + Math.max(0, Math.ceil(look)) + "초", "warn"); if (look <= 0) startDraw(); return; }
      if (TIMED) { left -= dt; s.hudSet("left", Math.max(0, Math.ceil(left)) + "초", left < 10 ? "warn" : ""); if (left <= 0) submit(); }
    }

    /* ---------- 그리기 ---------- */
    function cloth(x, y, w, h, c) {
      ctx.fillStyle = "rgba(70,42,20,.28)"; ctx.fillRect(x + 4, y + 5, w, h);
      ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(90,60,30,.45)"; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }
    function sample(x, y, w) {
      var f = FLAGS[list[idx]], im = photos[list[idx]];
      cloth(x, y, w, w / f.asp, f.cloth);
      if (im && im.ready) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, x, y, w, w / f.asp); ctx.imageSmoothingEnabled = false; }
      else K.drawOldFlag(ctx, list[idx], x, y, w);
    }
    function txt(t, x, y, size, o) { K.text(ctx, t, x, y, size, Object.assign({ color: "#4A2A14", stroke: "#FFF6E2", weight: "700" }, o || {})); }
    function under(f) { return f.photo ? "사진: " + f.photoBy + ", 공공누리 제1유형" : f.note || ""; }
    var mine = document.createElement("canvas"), mctx = mine.getContext("2d"), mineOf = null;
    function wave(x, y, w, h) {   // 내 그림을 세로 띠로 잘라 물결치게(왼쪽 깃대에 묶인 쪽은 덜 움직임)
      var iw = Math.round(w * s.dpr), ih = Math.round(h * s.dpr);
      if (mineOf !== res || mine.width !== iw || mine.height !== ih) {
        mineOf = res; mine.width = iw; mine.height = ih; mctx.fillStyle = "#FBF8EF"; mctx.fillRect(0, 0, iw, ih); mctx.imageSmoothingQuality = "high"; mctx.drawImage(paint, 0, 0, iw, ih);
      }
      /* 6픽셀 띠를 기기 픽셀에 맞춰 1:1 로 옮김(늘이고 부드럽게 하는 계산이 없어 빠름) */
      var on = Math.min(1, res.t * 1.5), d = s.dpr, st = Math.max(4, Math.round(6 * d)), amp = h * 0.035 * on * d, X = Math.round(x * d), Y = Math.round(y * d);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      for (var i = 0; i < iw; i += st) {
        var k = i / iw, a = k * 8 - T * 6, dy = Math.round(Math.sin(a) * amp * (0.25 + 0.75 * k)), sh = Math.cos(a) * 0.13 * on, sw = Math.min(st, iw - i);
        ctx.drawImage(mine, i, 0, sw, ih, X + i, Y + dy, sw, ih);
        if (Math.abs(sh) > 0.02) ctx.fillStyle = sh > 0 ? "rgba(40,25,10," + sh + ")" : "rgba(255,255,255," + (-sh) + ")", ctx.fillRect(X + i, Y + dy, sw, ih);
      }
      ctx.restore();
    }
    var PT = [[222, 98, 66, 66], [62, 246, 76, 64], [156, 176, 138, 128]];
    /* 11차: 안 변하는 것(책상·본보기·글자)은 '바탕' 캔버스에 한 번만 그려 둠(무엇이 바뀌었는지는 key 글자로 앎).
       매 프레임은 바탕을 옮기고 내 그림만 얹음. 그리는 중에는 바뀐 때(붓질·마우스)에 깃면 자리만 다시 그림 */
    var base = document.createElement("canvas"), bctx = base.getContext("2d", { alpha: false }), desk = document.createElement("canvas"), baseKey = "", shown = "";
    s.onResize = function () { baseKey = ""; };
    function onto(c, fn) { var old = ctx; ctx = c; try { fn(); } finally { ctx = old; } }
    function drawDesk(p) {   // 큰 책상 그림 줄이기는 화면 크기가 바뀔 때만
      var d = SP.v10_hanji_desk, w = s.canvas.width, h = s.canvas.height, ok = d && d.width && d.ok !== false, k = w + "x" + h + p + !!ok;
      if (desk._k !== k) {
        desk._k = k; desk.width = w; desk.height = h;
        var x = desk.getContext("2d", { alpha: false }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
        if (!ok) { x.fillStyle = "#EBD9BD"; x.fillRect(0, 0, w, h); }
        else if (p) { var sh = 600, sw = Math.min(1040, sh * s.W / s.H); x.drawImage(d, 500, 200, sw, sh, 0, 0, w, h); }
        else x.drawImage(d, 0, 0, w, h);
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(desk, 0, 0); ctx.restore();
    }
    function drawBase(f, o, p, u) {
      drawDesk(p);
      ctx.imageSmoothingEnabled = false;
      var dk = DISH[color], k = s.W / SRC[0];
      if (!p && dk && !res) {   // 고른 물감에 고리
        ctx.save(); ctx.strokeStyle = "#FFE066"; ctx.lineWidth = Math.max(3, 5 * k); ctx.shadowColor = "#7A4A12"; ctx.shadowBlur = 4;
        ctx.beginPath(); ctx.arc(dk[0] * k, dk[1] * k, dk[2] * k * 1.02, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (res) { resultBase(f, o, p, u); return; }
      if (looking()) {   // 고급: 본보기를 크게 보여 줌
        var P = o.paper, w = Math.min(P.w * (p ? 0.92 : 0.66), P.h * 0.74 * f.asp), h = w / f.asp, x = P.x + (P.w - w) / 2, y = P.y + (P.h - h) / 2 + (p ? 0 : 8 * u);
        sample(x, y, w); txt("잘 봐 둬요! " + Math.ceil(look) + "초", P.x + P.w / 2, y - 18 * u, 20 * u);
        if (under(f)) txt(under(f), P.x + P.w / 2, y + h + 16 * u, 12.5 * u);
        return;
      }
      var a = o.sample, b = o.flag;
      if (LK) {   // 본보기 가림: 접은 한지
        cloth(a.x, a.y, a.w, a.h, "#DCC7A2"); txt("?", a.x + a.w / 2, a.y + a.h / 2, a.h * 0.42, { color: "#8A5A2C" });
        txt("기억해서 그려요", a.x + a.w / 2, a.y - 14 * u, 15 * u);
      } else {
        sample(a.x, a.y, a.w); txt("본보기", a.x + a.w / 2, a.y - 14 * u, 16 * u);
        if (under(f)) txt(under(f), a.x + a.w / 2, a.y + a.h + 15 * u, (p ? 11.5 : 12) * u);
      }
      cloth(b.x, b.y, b.w, b.h, "#FBF8EF");
      if (OUT) K.drawOldFlag(ctx, list[idx], b.x, b.y, b.w, { cloth: false, line: "rgba(90,60,30," + OUT + ")" });
      txt("내 그림", b.x + b.w / 2, b.y - 14 * u, 16 * u);
      if (!p) txt(f.tip, o.paper.x + o.paper.w / 2, o.paper.y + o.paper.h * 0.945, 14 * u);
    }
    function draw() {
      var f = FLAGS[list[idx]], o = L(), p = K.isPhone(), u = p ? s.W / 390 : s.W / 1100, lk = looking(), im = photos[list[idx]], d = SP.v10_hanji_desk;
      var key = [s.canvas.width, s.canvas.height, s.dpr, p, idx, res ? "res" : color, lk ? Math.ceil(look) : "", !!(im && im.ready), !!(d && d.ok !== false && d.width), document.fonts ? document.fonts.status : ""].join("|");
      if (key !== baseKey) {
        baseKey = key; shown = "";
        base.width = s.canvas.width; base.height = s.canvas.height; bctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
        onto(bctx, function () { drawBase(f, o, p, u); });
      }
      var b = o.flag, on = !res && !lk && mouse && mouse.x > b.x && mouse.x < b.x + b.w && mouse.y > b.y && mouse.y < b.y + b.h;
      var now = res ? "" : [ver, on ? Math.round(mouse.x) + "," + Math.round(mouse.y) + color + wid : ""].join("|");
      if (!res && now === shown) return;                    // 바뀐 것이 없으면 그대로 둠
      var m = 4, D = s.dpr, x0 = 0, y0 = 0, w0 = base.width, h0 = base.height;
      if (!res && shown) { x0 = Math.max(0, Math.floor((b.x - m) * D)); y0 = Math.max(0, Math.floor((b.y - m) * D)); w0 = Math.min(base.width - x0, Math.ceil((b.w + m * 2) * D)); h0 = Math.min(base.height - y0, Math.ceil((b.h + m * 2) * D)); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(base, x0, y0, w0, h0, x0, y0, w0, h0);
      ctx.beginPath(); ctx.rect(x0, y0, w0, h0); ctx.clip(); ctx.setTransform(D, 0, 0, D, 0, 0);
      shown = now;
      if (!res && !lk) {
        ctx.imageSmoothingEnabled = Math.abs(paint.width - b.w * D) > 1; ctx.drawImage(paint, b.x, b.y, b.w, b.h);
        if (on) {   // 붓 크기 동그라미
          ctx.strokeStyle = color === "e" ? "#8A5A2C" : COL[color]; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(mouse.x, mouse.y, WID[wid] * b.h / 2 * (color === "e" ? 1.15 : 1), 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
      if (res) drawResult(f, o, p, u);
    }
    function resAt(f, o, p) {
      var P = o.paper, w, h, x1, y1, x2, y2;
      if (p) { w = Math.min(P.w * 0.74, P.h * 0.29 * f.asp); h = w / f.asp; x1 = x2 = (P.w - w) / 2; y1 = P.h * 0.1; y2 = y1 + h + P.h * 0.09; }
      else { w = Math.min(P.w * 0.43, P.h * 0.56 * f.asp); h = w / f.asp; x1 = P.x + P.w * 0.26 - w / 2; x2 = P.x + P.w * 0.74 - w / 2; y1 = y2 = P.y + P.h * 0.17; }
      return { P: P, w: w, h: h, x1: x1, y1: y1, x2: x2, y2: y2 };
    }
    function resultBase(f, o, p, u) {
      var q = resAt(f, o, p), w = q.w, h = q.h, x2 = q.x2, y2 = q.y2;
      sample(q.x1, q.y1, w); txt("본보기", q.x1 + w / 2, q.y1 - 14 * u, 16 * u);
      ctx.fillStyle = "rgba(70,42,20,.25)"; ctx.fillRect(x2 + 5, y2 + 7, w, h);
      ctx.fillStyle = "#7A4A22"; ctx.fillRect(x2 - 6 * u, y2 - 8 * u, 6 * u, h + 22 * u);   // 깃대
    }
    function drawResult(f, o, p, u) {
      var q = resAt(f, o, p), P = q.P, w = q.w, h = q.h, x2 = q.x2, y2 = q.y2;
      wave(x2, y2, w, h); txt("내가 그린 태극기", x2 + w / 2, y2 - 16 * u, 16 * u);
      var im = SP.v10_fx_petals;
      if (im && im.width) petals.forEach(function (q) {
        var r = PT[q.k], z = (q.k === 2 ? 26 : 16) * u * q.s;
        ctx.save(); ctx.translate(q.x * s.W, q.y * s.H); ctx.rotate(q.r); ctx.drawImage(im, r[0], r[1], r[2], r[3], -z / 2, -z / 2, z, z * r[3] / r[2]); ctx.restore();
      });
      var cy = p ? y2 + h + P.h * 0.085 : P.y + P.h * 0.845, cx = P.x + P.w / 2, sc = K.judgeScale(Math.min(0.5, Math.max(0, res.t - 0.9) / 1.2));
      if (res.t > 0.9) K.text(ctx, K.JUDGE_TEXT[res.g], cx, cy - (p ? 0 : 6 * u), (p ? 26 : 32) * u * sc, { color: K.JUDGE_COLOR[res.g], weight: "800", stroke: "#5A3418" });
      txt("닮은 정도 " + Math.round(res.pct * Math.min(1, res.t / 0.9)) + "%", cx, cy + (p ? 30 : 28) * u, (p ? 19 : 22) * u);
      if (res.t > 1.2) txt(idx + 1 < list.length ? "눌러서 다음 태극기" : "눌러서 마치기", p ? cx : P.x + P.w * 0.84, p ? cy + 56 * u : cy + 28 * u, 14 * u);
      fx.draw(ctx);
    }

    start();
    var loop = K.loop(function (dt) { update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
  }

  run.diffAt = function (t, cfg) {
    cfg = cfg || {};
    return { k: (cfg.timeLimit === false ? 0 : 0.4) + (cfg.lookSec ? 0.4 : 0), outline: cfg.outline || 0, flagSec: cfg.timeLimit === false ? "제한 없음" : cfg.flagSec, lookSec: cfg.lookSec || 0 };
  };
  run.targetCells = targetCells; run.paintCells = paintCells; run.scoreCells = scoreCells; run.grade = grade; run.pickFlags = pickFlags; run.COL = COL;
  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.oldflag = run;
})();
