/* =========================================================
   미션 틀: catch — 떨어지는 것을 바구니로 받기
   cfg.mode === "score"   (예산 1판 사과, 홍성 1판 그물)
     cfg.items = [{ kind:"good"|"bad", weight, score, img?, draw?, gold?, label }]
   cfg.mode === "letters" (예산 3판 농민독본)
     cfg.words = ["농민","독본","글","배움"] → 낱말 순서·글자 순서대로 받기
     cfg.badLetters = [...] → 받으면 안 되는 글자
   공통: cfg.durationSec, cfg.basketImg, cfg.basketLabel, cfg.bg(배경 경로/에셋 ID), cfg.night(밤 느낌)
   호출: window.MissionTemplates.catch(api, cfg) → api.finish(0~1000)
   ========================================================= */
(function () {
  "use strict";
  var el = window.U.el;

  function svgEl(tag, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function svg(children) {
    var s = svgEl("svg", { viewBox: "0 0 40 40", class: "falling-svg" });
    children.forEach(function (c) { s.appendChild(c); });
    return s;
  }

  /* 임시 도트 그림(코드로 그림, 그림 파일 없음) */
  function drawTemp(kind) {
    if (kind === "bug_apple") {
      return svg([
        svgEl("circle", { cx: 20, cy: 22, r: 15, fill: "#8a6b3a", stroke: "#4A3B2E", "stroke-width": 2 }),
        svgEl("circle", { cx: 14, cy: 18, r: 3, fill: "#4a3b2e" }),
        svgEl("circle", { cx: 26, cy: 25, r: 2.4, fill: "#4a3b2e" }),
        svgEl("path", { d: "M24 14 q4 -3 7 0 q-3 3 -7 0", fill: "#9BC46B", stroke: "#4A3B2E", "stroke-width": 1 }),
        svgEl("path", { d: "M19 7 q2 -5 6 -4", stroke: "#4E7D3A", "stroke-width": 3, fill: "none" })
      ]);
    }
    if (kind === "bottle") {
      return svg([
        svgEl("rect", { x: 14, y: 4, width: 12, height: 6, rx: 2, fill: "#3D7EA6" }),
        svgEl("rect", { x: 11, y: 10, width: 18, height: 27, rx: 5, fill: "#CFE8F2", stroke: "#4A3B2E", "stroke-width": 2 }),
        svgEl("rect", { x: 11, y: 19, width: 18, height: 8, fill: "#9aa3b5" })
      ]);
    }
    if (kind === "can") {
      return svg([
        svgEl("rect", { x: 10, y: 7, width: 20, height: 28, rx: 3, fill: "#C0C6CF", stroke: "#4A3B2E", "stroke-width": 2 }),
        svgEl("rect", { x: 10, y: 15, width: 20, height: 10, fill: "#D9534F" }),
        svgEl("path", { d: "M12 33 l4 -4 l4 4 l4 -4 l4 4", stroke: "#4A3B2E", "stroke-width": 1.5, fill: "none" })
      ]);
    }
    return svg([
      svgEl("ellipse", { cx: 20, cy: 24, rx: 16, ry: 12, fill: "#8d8d8d", stroke: "#4A3B2E", "stroke-width": 2 }),
      svgEl("ellipse", { cx: 15, cy: 20, rx: 4, ry: 3, fill: "#b5b5b5" })
    ]);
  }

  function pickWeighted(list) {
    var total = list.reduce(function (s, it) { return s + it.weight; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < list.length; i++) { r -= list[i].weight; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }

  /* 받기 마당(배경·바구니·좌우 단추·끌기·키보드)을 만들어 줌 */
  function field(api, cfg, onHit) {
    var f = el("div", { class: "apple-field catch-field" + (cfg.night ? " night" : "") });
    if (cfg.bg) {
      var p = U.assetPath(cfg.bg) || cfg.bg;
      f.style.backgroundImage = "url(\"" + p + "\")";
      f.classList.add("has-bg");
      if (cfg.night) f.appendChild(el("div", { class: "night-veil", "aria-hidden": "true" }, [el("span", { class: "moon" })]));
    }
    var basket = el("div", { class: "basket" }, [api.img(cfg.basketImg, cfg.basketLabel || "바구니")]);
    var combo = el("span", { class: "combo-badge", hidden: true });
    f.appendChild(basket);
    f.appendChild(combo);
    var left = el("button", { class: "btn move-btn", type: "button", text: "◀ 왼쪽" });
    var right = el("button", { class: "btn move-btn", type: "button", text: "오른쪽 ▶" });

    var st = { W: 300, H: 320, BW: 84, bx: 0, hold: 0, list: [], live: true, el: f, combo: combo };
    function size() { st.W = f.clientWidth || 300; st.H = f.clientHeight || 320; st.bx = U.clamp(st.bx, 0, st.W - st.BW); draw(); }
    function draw() { basket.style.transform = "translateX(" + st.bx + "px)"; }
    function moveTo(cx) { var r = f.getBoundingClientRect(); st.bx = U.clamp(cx - r.left - st.BW / 2, 0, st.W - st.BW); draw(); }
    f.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.buttons) moveTo(e.clientX); });
    f.addEventListener("pointerdown", function (e) { moveTo(e.clientX); });
    function holdBtn(b, d) {
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); st.hold = d; });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, function () { st.hold = 0; }); });
      b.addEventListener("click", function () { st.bx = U.clamp(st.bx + d * 30, 0, st.W - st.BW); draw(); });
    }
    holdBtn(left, -1); holdBtn(right, 1);
    function onKey(e) {
      if (window.MissionKit && MissionKit.paused) return;   // 8차: 일시정지 중 무시
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { e.preventDefault(); st.bx = U.clamp(st.bx - 34, 0, st.W - st.BW); draw(); }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { e.preventDefault(); st.bx = U.clamp(st.bx + 34, 0, st.W - st.BW); draw(); }
    }
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", size);

    st.mount = function (before) {
      if (before) api.area.appendChild(before);
      api.area.appendChild(f);
      api.area.appendChild(el("div", { class: "btn-row center" }, [left, right]));
      size(); st.bx = (st.W - st.BW) / 2; draw();
    };
    st.add = function (node, data, speed) {
      var it = { x: U.rand(0, Math.max(0, st.W - 44)), y: -44, v: speed, el: node, data: data };
      f.appendChild(node);
      st.list.push(it);
    };
    /* 반짝 글자(받은 자리) */
    st.pop = function (text, good) {
      var p = el("span", { class: "catch-pop " + (good ? "good" : "bad"), text: text, style: "left:" + (st.bx + st.BW / 2) + "px" });
      f.appendChild(p);
      setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 700);
    };
    var last = 0;
    function tick(now) {
      if (!st.live) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (st.hold) { st.bx = U.clamp(st.bx + st.hold * 280 * dt, 0, st.W - st.BW); draw(); }
      for (var i = st.list.length - 1; i >= 0; i--) {
        var it = st.list[i];
        it.y += it.v * dt;
        it.el.style.transform = "translate(" + it.x + "px," + it.y + "px)";
        var bottom = st.H - 56;
        if (it.y + 40 >= bottom && it.y + 40 <= bottom + 26 && it.x + 34 >= st.bx && it.x + 10 <= st.bx + st.BW) {
          f.removeChild(it.el); st.list.splice(i, 1); onHit(it.data);
        } else if (it.y > st.H) { f.removeChild(it.el); st.list.splice(i, 1); }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    st.stop = function () {
      st.live = false;
      clearTimeout(st.timer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", size);
    };
    if (api.cleanup) api.cleanup(st.stop);
    return st;
  }

  /* ---------------- score 모드 ---------------- */
  function runScore(api, cfg) {
    var SEC = cfg.durationSec || 60;
    var info = el("p", { class: "center-text catch-score", text: "점수 0" });
    var goodScore = 0, spawnedGood = 0, bad = 0, bonus = 0, comboN = 0, elapsed = 0;
    function current() { return Math.round(goodScore / Math.max(1, spawnedGood) * 900 + bonus - bad * 60); }
    var F = field(api, cfg, function (it) {
      if (it.kind === "good") {
        comboN++;
        var mult = comboN >= 8 ? 1.5 : comboN >= 3 ? 1.2 : 1;
        goodScore += it.score;
        bonus += Math.min(6, it.score * (mult - 1) / 10);
        F.pop("+" + Math.round(it.score * mult), true);
        if (it.gold) api.toast(it.label + "!", true);
        if (comboN >= 3) { F.combo.hidden = false; F.combo.textContent = "콤보 x" + comboN; }
      } else {
        comboN = 0; F.combo.hidden = true; bad++;
        F.pop(it.label + "!", false);
        api.shake();
      }
      info.textContent = "점수 " + U.clamp(current(), 0, 1000);
    });
    F.mount(info);
    api.say(cfg.sayStart || "바구니를 움직여 좋은 것만 받아요!", "point");

    var t0 = performance.now(), timer = null;
    function loop() {
      if (!F.live) return;
      elapsed = (performance.now() - t0) / 1000;
      var it = pickWeighted(cfg.items);
      var node = it.img ? api.img(it.img, it.label || "", "falling" + (it.gold ? " gold" : ""))
        : el("div", { class: "falling" }, [drawTemp(it.draw)]);
      if (it.kind === "good") spawnedGood += it.score;
      F.add(node, it, U.rand(95, 150) + elapsed * 3.2);       // 점점 빨라짐
      F.timer = setTimeout(loop, Math.max(300, 720 - elapsed * 7));
    }
    loop();
    api.timer(SEC, function (left) { if (left === 10) api.say("10초 남았어요! 더 빨라져요!", "point"); }, function () {
      F.stop(); clearTimeout(timer);
      var pts = U.clamp(current(), 0, 1000);
      api.say("잘했어요! 이번 판 " + pts + "점", "cheer");
      api.later(function () { api.finish(pts); }, 900);
    });
  }

  /* ---------------- letters 모드 ---------------- */
  function runLetters(api, cfg) {
    var SEC = cfg.durationSec || 60;
    var words = cfg.words;
    var total = words.join("").length;
    var wi = 0, ci = 0, got = 0, bad = 0, done = false, elapsed = 0;
    var row = el("div", { class: "slot-row" });
    var slots = words.map(function (w) { var b = el("div", { class: "slot word-slot" }); row.appendChild(b); return b; });
    function render() {
      words.forEach(function (w, i) {
        var shown = i < wi ? w : i === wi ? w.slice(0, ci) + "·".repeat(w.length - ci) : "·".repeat(w.length);
        slots[i].textContent = shown;
        slots[i].classList.toggle("filled", i < wi);
        slots[i].classList.toggle("now", i === wi);
      });
    }
    render();
    function target() { return words[wi] ? words[wi].charAt(ci) : ""; }
    var all = []; words.join("").split("").forEach(function (c) { if (all.indexOf(c) < 0) all.push(c); });

    var F = field(api, cfg, function (d) {
      if (done) return;
      if (d.bad) { bad++; F.pop("틀린 글자!", false); api.shake(); return; }
      if (d.ch === target()) {
        got++; ci++;
        F.pop("'" + d.ch + "'", true);
        if (ci >= words[wi].length) {
          api.toast("'" + words[wi] + "' 완성!", true);
          wi++; ci = 0;
        }
        render();
        if (wi >= words.length) finishNow();
      } else {
        F.pop("순서대로!", false);
      }
    });
    F.mount(row);
    api.say("'" + words.join("·") + "' 순서대로 글자를 받아요. 틀린 글자는 피해요!", "point");

    var t0 = performance.now(), timer = null;
    function loop() {
      if (!F.live || done) return;
      elapsed = (performance.now() - t0) / 1000;
      var r = Math.random(), ch, isBad = false;
      if (r < 0.42) ch = target();
      else if (r < 0.68) ch = all[Math.floor(Math.random() * all.length)];
      else { ch = cfg.badLetters[Math.floor(Math.random() * cfg.badLetters.length)]; isBad = true; }
      if (!ch) return;
      F.add(el("div", { class: "falling letter-chip" + (isBad ? " bad" : ""), text: ch }), { ch: ch, bad: isBad }, U.rand(90, 135) + elapsed * 2.6);
      F.timer = setTimeout(loop, Math.max(380, 820 - elapsed * 6));
    }
    loop();

    function finishNow() {
      if (done) return;
      done = true;
      F.stop(); clearTimeout(timer);
      var pts = U.clamp(Math.round(1000 * got / total) - bad * 50, 0, 1000);
      api.say(got >= total ? "낱말을 모두 완성했어요!" : "시간이 다 됐어요! " + got + "글자 모았어요.", "cheer");
      api.later(function () { api.finish(pts); }, 900);
    }
    api.timer(SEC, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, finishNow);
  }

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.catch = function (api, cfg) {
    if (cfg.mode === "letters") runLetters(api, cfg);
    else runScore(api, cfg);
  };
})();
