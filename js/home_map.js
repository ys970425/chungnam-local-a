/* =========================================================
   6차 첫 화면 — 책상 위 충남 지도
   - 실제 충남 시군 경계(assets/map/chungnam_map.js)로 땅 무늬(tex_land)를 오려 냄, 바깥은 바다 무늬(tex_sea)
   - 시군 경계선: 얇은 한지색 선
   - 열린 4곳: 실제 시군 자리에 미니어처(mini_*) + 깃발 핀(통통 튐) / 마우스·누르기 → 반짝이며 커짐
   - 나머지 10곳: 안개 그림(fog_*)으로 덮고 자물쇠 핀(pin_lock)
   - 구름(cloud_*)·안개가 천천히 흐름
   - 고장 누르기 → 고장 문(gate_*) → 토끼 안내 → 별명 → 출발(game.html)
   - 소리: assets/bgm/ 의 mp3 가 있으면 첫 클릭 뒤 재생, 없으면 조용히 넘어감(소리를 만들지 않음)
   - 확인용 주소: #gate=yesan (문 화면), #nick=yesan (별명 화면)
   ※ 그림은 모두 GPT 그림 파일. 코드로 그린 그림 없음
   ========================================================= */
(function () {
  "use strict";
  var SVGNS = "http://www.w3.org/2000/svg";
  var MAP = window.CHUNGNAM_MAP;
  var REGIONS = window.REGIONS || [];
  var MISSIONS = window.MISSIONS || {};
  var el = U.el;
  var board = document.getElementById("map-board");
  if (!MAP || !board) return;

  var vb = MAP.viewBox.split(" ").map(Number);
  var W = vb[2], H = vb[3];
  board.style.aspectRatio = W + " / " + H;

  function P(id) { return U.assetPath(id) || ""; }

  /* ---------- 10차 [2]: 픽셀 맞춤 그림(tools/pixel_snap.py → assets/img/v10/px_*.png, 크기표 px_sizes.js) ----------
     PC: 그림 1px = 화면 정수 px(기기 픽셀 기준). 배율 = round(k × 지도너비 × DPR / 1170) — 1920 에서 k(대부분 3, 미니어처·깃발·도장 2)
     휴대폰(지도 600px 미만): 미니어처는 v9 처럼 지도 비율(16%)로, 나머지는 같은 규칙(최소 1/2) */
  var PXS = window.PX_SIZES || {};
  var MANI = window.ASSET_MANIFEST || {};
  var DPR = Math.min(window.devicePixelRatio || 1, 3);
  function hasPx(n) { return !!(PXS[n] && MANI["v10_px_" + n]); }
  function pxId(n, fb) { return hasPx(n) ? "v10_px_" + n : fb; }
  function scaleFor(k) {   // CSS px / 그림 px
    var bw = board.clientWidth || 1000;
    var x = k * bw * DPR / 1170;
    var s = x >= 1 ? Math.max(1, Math.round(k === 2 ? x - 0.25 : x)) : 1 / Math.round(1 / x);   // 미니어처·깃발(k=2)은 4:3 화면에서 갑자기 2배로 커져 겹치지 않게 조금 늦게 커짐
    return s / DPR;
  }
  function kOf(n) { return (PXS[n] && PXS[n][2]) || 3; }
  function fitPx(img, n, k) {
    var z = PXS[n];
    if (!z || !img) return 0;
    var s = scaleFor(k || kOf(n));
    img.style.width = (z[0] * s) + "px";
    img.style.height = (z[1] * s) + "px";
    return s;
  }
  function isPhone() { return (board.clientWidth || 1000) < 600; }
  var V10 = hasPx("sea_deep") && hasPx("hanji_tile");
  if (V10) document.body.classList.add("v10home");
  function svgEl(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function pct(x, total) { return (x / total * 100) + "%"; }

  /* 미리보기(8단계): ?preview=1 이거나 관리자 켬(이 기기 a_force_next=1)이면 잠긴 고장 중 초안(data/regions_draft.js)이 있는 곳의 문을 열 수 있음 */
  var preview = /[?&#]preview=1(?:[&#]|$)/.test(location.search + location.hash) || U.adminOn();

  /* 미니어처 자리 미세 조정(지도 좌표, 가로 1000 기준) — 이웃 미니어처와 덜 겹치게 */
  var NUDGE = { hongseong: [-16, 10], yesan: [6, -4], asan: [-6, -6], cheonan: [10, -4], taean: [-22, 14], seosan: [16, 6], dangjin: [10, -8], gongju: [8, 0], boryeong: [-6, 4], buyeo: [6, 2], seocheon: [-4, 6], geumsan: [4, 0] };

  /* ---------- SVG: 바다·땅·안개·경계선 ---------- */
  var svg = svgEl("svg", { viewBox: MAP.viewBox, class: "map-svg", "aria-hidden": "true", focusable: "false" });
  var defs = svgEl("defs");
  // 9차 [12]: v9 픽셀 바다 타일(v9_sea_tile)이 있으면 그것 — 점이 화면에서 약 4px 로 보이게 360 단위, 픽셀은 뭉개지 않게
  var seaId = (window.ASSET_MANIFEST || {}).v9_sea_tile ? "v9_sea_tile" : "tex_sea", seaS = seaId === "tex_sea" ? 240 : 360;
  var sea = svgEl("pattern", { id: "pSea", patternUnits: "userSpaceOnUse", width: seaS, height: seaS });
  sea.appendChild(svgEl("image", { href: P(seaId), width: seaS, height: seaS, preserveAspectRatio: "none", style: "image-rendering:pixelated", "image-rendering": "pixelated" }));
  var land = svgEl("pattern", { id: "pLand", patternUnits: "userSpaceOnUse", width: 260, height: 260 });
  var landImg = svgEl("image", { href: P(pxId("tex_land", "tex_land")), width: 260, height: 260, preserveAspectRatio: "none", style: "image-rendering:pixelated" });
  land.appendChild(landImg);
  var dim = svgEl("filter", { id: "fDim" });
  dim.appendChild(svgEl("feColorMatrix", { type: "saturate", values: "0.35" }));
  var hanji = svgEl("pattern", { id: "pHanji", patternUnits: "userSpaceOnUse", width: 260, height: 260 });
  var hanjiImg = svgEl("image", { href: P("v10_px_hanji_tile"), width: 260, height: 260, preserveAspectRatio: "none", style: "image-rendering:pixelated" });
  if (V10) { hanji.appendChild(hanjiImg); defs.appendChild(hanji); }
  defs.appendChild(sea); defs.appendChild(land); defs.appendChild(dim);
  svg.appendChild(defs);
  if (!V10) svg.appendChild(svgEl("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#pSea)", class: "sea" }));
  /* 10차: 바다는 캔버스(해안선에서 떨어진 거리로 깊은 바다·얕은 바다·거품 3단계) + 바다 장식 층. SVG 는 땅만 */
  var seaCv = null, seaDeco = null;
  if (V10) {
    seaCv = el("canvas", { class: "sea-cv", "aria-hidden": "true" });
    seaDeco = el("div", { class: "sea-deco", "aria-hidden": "true" });
    board.appendChild(seaCv);
    board.appendChild(seaDeco);
  }

  var gLand = svgEl("g", { class: "land" });
  var gFog = svgEl("g", { class: "fogs" });
  var gLine = svgEl("g", { class: "borders" });
  svg.appendChild(gLand); svg.appendChild(gFog); svg.appendChild(gLine);
  board.appendChild(svg);

  var layer = el("div", { class: "map-layer" });
  board.appendChild(layer);
  /* 7차: 이름표는 미니어처 위 별도 층(이웃 미니어처·안개에 가려지지 않게) */
  var nameLayer = el("div", { class: "name-layer", "aria-hidden": "true" });
  board.appendChild(nameLayer);
  var clouds = el("div", { class: "cloud-layer", "aria-hidden": "true" });
  board.appendChild(clouds);

  var items = {};
  var fogN = 0;

  REGIONS.forEach(function (r) {
    var geo = MAP.regions[r.id];
    if (!geo) return;
    var shape = svgEl("path", { d: geo.d, fill: "url(#pLand)", class: "cty " + (r.active ? "on" : "off"), "data-region": r.id });
    if (!r.active) shape.setAttribute("filter", "url(#fDim)");
    gLand.appendChild(shape);
    gLine.appendChild(svgEl("path", { d: geo.d, class: "cty-line" }));

    var nd = NUDGE[r.id] || [0, 0];
    var cx = geo.labelX + nd[0], cy = geo.labelY + nd[1];

    if (r.active) {
      var flag = U.img(pxId("flag_" + r.id, "flag_" + r.id), "", "town-flag");
      var mini = U.img(pxId("mini_" + r.id, "mini_" + r.id), "", "town-mini");
      var sp = el("span", { class: "town-sparkles", "aria-hidden": "true" }, [
        U.img(pxId("sparkle_s", "sparkle_s"), "", "sp sp1"), U.img(pxId("sparkle_m", "sparkle_m"), "", "sp sp2"), U.img(pxId("sparkle_s", "sparkle_s"), "", "sp sp3")
      ]);
      var name = el("span", { class: "town-name", "data-region": r.id, text: r.name,
        style: "left:" + pct(cx, W) + ";top:" + pct(cy, H) });
      nameLayer.appendChild(name);
      var btn = el("button", {
        type: "button", class: "town", "data-region": r.id,
        style: "left:" + pct(cx, W) + ";top:" + pct(cy, H),
        "aria-label": r.name + " 탐험하기, " + ((MISSIONS[r.id] && MISSIONS[r.id].storyTitle) || r.gameName || "")
      }, [mini, sp, flag]);
      btn.addEventListener("click", function () { openGate(r.id); });
      btn.addEventListener("mouseenter", function () { name.classList.add("is-hot"); });
      btn.addEventListener("mouseleave", function () { name.classList.remove("is-hot"); });
      layer.appendChild(btn);
      items[r.id] = { region: r, btn: btn, shape: shape, name: name, mini: mini, flag: flag, cx: cx, cy: cy };
    } else {
      /* 안개: 시군 모양으로 오린 안개 그림 2장(천천히 흔들림) */
      var clipId = "clip-" + r.id;
      var cp = svgEl("clipPath", { id: clipId });
      cp.appendChild(svgEl("path", { d: geo.d }));
      defs.appendChild(cp);
      var g = svgEl("g", { "clip-path": "url(#" + clipId + ")", class: "fog-g" });
      gFog.appendChild(g);
      items[r.id] = { region: r, shape: shape, fogG: g, cx: cx, cy: cy };
      var pin = el("button", {
        type: "button", class: "lock" + (preview ? " preview" : ""), "data-region": r.id,
        style: "left:" + pct(cx, W) + ";top:" + pct(cy, H),
        "aria-label": r.name + ", 아직 한지로 덮여 있음(준비 중)"
      }, [U.img(pxId("seal_red", "pin_lock"), "", "lock-pin"), el("span", { class: "lock-name", text: r.name })]);
      pin.addEventListener("click", function () {
        if (preview && MISSIONS[r.id]) { openGate(r.id); return; }
        toast(r.name + ((r.name.charCodeAt(r.name.length - 1) - 0xAC00) % 28 ? "은" : "는") + " 아직 한지로 덮여 있어요. 곧 열려요!");
      });
      layer.appendChild(pin);
      items[r.id].btn = pin;
    }
  });

  /* 안개 그림은 시군 크기(getBBox)를 알아야 놓을 수 있어 그린 뒤에 붙임 */
  function placeFog() {
    if (V10) return;   // 10차: 안개 대신 한지 덮개(layoutV10)
    Object.keys(items).forEach(function (id) {
      var it = items[id];
      if (!it.fogG || it.fogG.childNodes.length) return;
      var b;
      try { b = it.shape.getBBox(); } catch (e) { return; }
      if (!b || !b.width) return;
      for (var k = 0; k < 2; k++) {
        var n = (fogN++ % 4) + 1;
        var w = b.width * 1.25, h = w * 0.45;
        var x = b.x - b.width * 0.12 + (k ? b.width * 0.08 : -b.width * 0.05);
        var y = b.y + (k ? b.height * 0.5 : b.height * 0.12) - h * 0.25;
        it.fogG.appendChild(svgEl("image", {
          href: P("fog_" + n), x: x.toFixed(1), y: y.toFixed(1), width: w.toFixed(1), height: (h * 1.4).toFixed(1),
          preserveAspectRatio: "none", class: "fog-img f" + ((k + n) % 2)
        }));
      }
    });
  }
  placeFog();
  requestAnimationFrame(placeFog);

  /* 구름 4장: 지도 위를 천천히 가로질러 흐름 */
  [1, 2, 3, 4].forEach(function (n) {
    var c = V10 ? U.img(pxId("cloud_" + (2 - n % 2), "cloud_" + n), "", "cloud c" + n) : U.img("cloud_" + n, "", "cloud c" + n);
    if (V10) c.setAttribute("data-px", "cloud_" + (2 - n % 2));
    clouds.appendChild(c);
  });

  /* ---------- 아래쪽 열린 고장 단추(작은 화면·키보드용) ---------- */
  var list = document.getElementById("open-btns");
  REGIONS.filter(function (r) { return r.active; }).forEach(function (r) {
    var m = MISSIONS[r.id] || {};
    var b = el("button", { type: "button", class: "open-btn", "data-region": r.id }, [
      U.img(pxId("mini_" + r.id, "mini_" + r.id), "", "ob-mini"),
      el("span", { class: "ob-text" }, [
        el("strong", { text: r.name }),
        el("span", { text: m.storyTitle || r.gameName || "" })
      ])
    ]);
    b.addEventListener("click", function () { openGate(r.id); });
    b.addEventListener("mouseenter", function () { hot(r.id, true); });
    b.addEventListener("mouseleave", function () { hot(r.id, false); });
    b.addEventListener("focus", function () { hot(r.id, true); });
    b.addEventListener("blur", function () { hot(r.id, false); });
    list.appendChild(b);
  });
  function hot(id, on) {
    var it = items[id];
    if (it && it.btn) it.btn.classList.toggle("is-hot", on);
    if (it && it.name) it.name.classList.toggle("is-hot", on);
  }

  /* =========================================================
     10차 [2]: 바다 3단계·바다 장식·한지 덮개·도장·처음 열릴 때 걷히는 연출·정수배 크기
     ========================================================= */
  var seaImgs = {}, seaDist = null, seaGrid = null;
  function loadImg(id) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = P(id);
    });
  }
  /* 땅 칸 표(cols×rows) → 해안선에서 떨어진 칸 수(8방향, 최대 40) */
  function seaDistance(cols, rows, cellUnits) {
    var mk = document.createElement("canvas");
    mk.width = cols; mk.height = rows;
    var c = mk.getContext("2d");
    c.setTransform(1 / cellUnits, 0, 0, 1 / cellUnits, 0, 0);
    c.fillStyle = "#000";
    Object.keys(MAP.regions).forEach(function (id) {
      try { c.fill(new Path2D(MAP.regions[id].d)); } catch (e) { /* 경로 못 그림: 건너뜀 */ }
    });
    var data = c.getImageData(0, 0, cols, rows).data;
    // 두 번 훑는 거리(옆 1, 대각선 1.41) — 둥글게 퍼짐
    var D = new Float32Array(cols * rows), i, x, y;
    for (i = 0; i < cols * rows; i++) D[i] = data[i * 4 + 3] > 40 ? 0 : 99;
    function at(xx, yy) { return xx < 0 || yy < 0 || xx >= cols || yy >= rows ? 99 : D[yy * cols + xx]; }
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      i = y * cols + x;
      D[i] = Math.min(D[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41);
    }
    for (y = rows - 1; y >= 0; y--) for (x = cols - 1; x >= 0; x--) {
      i = y * cols + x;
      D[i] = Math.min(D[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41);
    }
    return D;
  }
  function drawSea() {
    if (!seaCv || !seaImgs.deep) return;
    var bw = board.clientWidth, bh = board.clientHeight;
    if (!bw || !bh) return;
    var dw = Math.round(bw * DPR), dh = Math.round(bh * DPR);
    seaCv.width = dw; seaCv.height = dh;
    seaCv.style.width = bw + "px"; seaCv.style.height = bh + "px";
    var s = Math.max(1, Math.round(scaleFor(3) * DPR));     // 기기 px / 그림 px
    var cell = 2 * s;                                         // 칸 = 그림 2px
    var cols = Math.ceil(dw / cell), rows = Math.ceil(dh / cell);
    var unitsPerDev = W / dw;                                 // 지도 단위 / 기기 px
    seaDist = seaDistance(cols, rows, cell * unitsPerDev);
    seaGrid = { cols: cols, rows: rows, cell: cell, dw: dw, dh: dh };
    var c = seaCv.getContext("2d");
    c.imageSmoothingEnabled = false;
    function pat(im) {
      var p = c.createPattern(im, "repeat");
      if (p && p.setTransform && window.DOMMatrix) p.setTransform(new DOMMatrix().scale(s));
      return p;
    }
    c.fillStyle = pat(seaImgs.deep);
    c.fillRect(0, 0, dw, dh);
    var lv = [null, seaImgs.foam ? pat(seaImgs.foam) : null, pat(seaImgs.shallow)];
    for (var y = 0; y < rows; y++) {
      var run = -1, kind = 0;
      for (var x = 0; x <= cols; x++) {
        var d = x < cols ? seaDist[y * cols + x] : 99;
        // 경계를 물결처럼 흔들고(사인), 마지막 3칸은 점점이 섞음(바둑판 디더) — 자로 그은 듯한 선 없애기
        var wob = Math.sin(x * 0.21 + y * 0.07) * 1.6 + Math.sin(y * 0.19 - x * 0.05) * 1.4;
        var edge = 12 + wob + [0, 2, 3, 1][(x & 1) + (y & 1) * 2];
        var k = d > 0 && d <= 1.5 + (wob > 1.2 ? 1 : 0) ? 1 : (d <= edge ? 2 : 0);   // 땅 밑(0)도 얕은 바다(해안선 틈 메움)
        if (k !== kind) {
          if (kind && run >= 0 && lv[kind]) { c.fillStyle = lv[kind]; c.fillRect(run * cell, y * cell, (x - run) * cell, cell); }
          kind = k; run = x;
        }
      }
    }
    placeSeaDeco();
  }
  /* 장식 자리: 해안에서 먼 칸을 고르고, 고른 자리 둘레는 빼고 다음 자리(늘 같은 결과) */
  function pickSpots(n, minD, sep) {
    var g = seaGrid, out = [], taken = [];
    var cand = [];
    for (var i = 0; i < g.cols * g.rows; i++) {
      var d = seaDist[i];
      if (d >= minD && d < 99) cand.push(i);
    }
    cand.sort(function (a, b) { return seaDist[b] - seaDist[a] || a - b; });
    for (var j = 0; j < cand.length && out.length < n; j++) {
      var x = cand[j] % g.cols, y = (cand[j] / g.cols) | 0, ok = true;
      for (var t = 0; t < taken.length; t++) {
        if (Math.abs(taken[t][0] - x) < sep && Math.abs(taken[t][1] - y) < sep) { ok = false; break; }
      }
      // 화면 가장자리·오른쪽 아래(소리 단추) 피함
      if (x < 12 || y < 10 || x > g.cols - 13 || y > g.rows - 11) ok = false;
      if (x > g.cols * 0.86 && y > g.rows * 0.86) ok = false;
      if (ok) { taken.push([x, y]); out.push({ x: (x + 0.5) / g.cols * 100, y: (y + 0.5) / g.rows * 100 }); }
    }
    return out;
  }
  var DECO = [
    { n: "sea_islet_pine", cls: "bob" }, { n: "sea_sailboat", cls: "drift" }, { n: "sea_islet_lamp", cls: "bob" },
    { n: "sea_fishboat", cls: "drift d2" }, { n: "sea_glitter", cls: "glint" }, { n: "sea_glitter", cls: "glint g2" },
    { n: "sea_fish", cls: "hop" }, { n: "sea_glitter", cls: "glint g3" }
  ];
  function placeSeaDeco() {
    if (!seaDeco || !seaGrid) return;
    seaDeco.innerHTML = "";
    var spots = pickSpots(DECO.length, 14, 22);
    DECO.forEach(function (dc, i) {
      if (!spots[i] || !hasPx(dc.n)) return;
      var im = U.img("v10_px_" + dc.n, "", "deco " + dc.cls);
      im.style.left = spots[i].x + "%"; im.style.top = spots[i].y + "%";
      fitPx(im, dc.n, 3);
      seaDeco.appendChild(im);
    });
    // 갈매기 2마리: 지도 위를 천천히 가로질러 날아감(땅 위도 지나감)
    clouds.querySelectorAll(".gull").forEach(function (g) { g.parentNode.removeChild(g); });
    ["sea_gull_1", "sea_gull_2"].forEach(function (n, i) {
      if (!hasPx(n)) return;
      var im = U.img("v10_px_" + n, "", "gull gl" + (i + 1));
      fitPx(im, n, 3);
      clouds.appendChild(im);
    });
  }

  /* 한지 덮개: 잠긴 시군을 한지 구름 그림으로 덮음(시군 모양으로 오림). 그림 1px = 화면 정수 px */
  function hanjiTiles(g, b) {
    g.appendChild(svgEl("rect", { x: b.x - 2, y: b.y - 2, width: b.width + 4, height: b.height + 4, fill: "url(#pHanji)", class: "hanji-img" }));
  }
  function coverRegions() {
    var f = board.clientWidth / W;
    var seed = 0;
    Object.keys(items).forEach(function (id) {
      var it = items[id];
      if (!it.fogG) return;
      while (it.fogG.firstChild) it.fogG.removeChild(it.fogG.firstChild);
      var b;
      try { b = it.shape.getBBox(); } catch (e) { return; }
      if (!b || !b.width) return;
      hanjiTiles(it.fogG, b, f, seed++);
    });
  }

  /* 처음 열린 고장: 한 번만 한지가 걷히는 연출(이 기기에서 본 고장은 a_seen_v10 에 적어 둠). #reveal=yesan(또는 all) 로 다시 보기 */
  function revealOpened() {
    var seen = U.load("a_seen_v10", []) || [];
    var force = /#reveal=([a-z_]+)/.exec(location.hash);
    var f = board.clientWidth / W, seed = 1;
    Object.keys(items).forEach(function (id) {
      var it = items[id];
      if (!it.region.active) return;
      if (seen.indexOf(id) >= 0 && !(force && (force[1] === id || force[1] === "all"))) return;
      var cpId = "clip-rv-" + id;
      if (!document.getElementById(cpId)) {
        var cp = svgEl("clipPath", { id: cpId });
        cp.appendChild(svgEl("path", { d: MAP.regions[id].d }));
        defs.appendChild(cp);
      }
      var g = svgEl("g", { "clip-path": "url(#" + cpId + ")", class: "reveal-g" });
      var b;
      try { b = it.shape.getBBox(); } catch (e) { return; }
      hanjiTiles(g, b, f, seed++);
      gFog.appendChild(g);
      var fx = el("span", { class: "reveal-fx", "aria-hidden": "true", style: "left:" + pct(it.cx, W) + ";top:" + pct(it.cy, H) });
      var seal = U.img("v10_px_seal_red", "", "rv-seal"); fitPx(seal, "seal_red", 2);
      fx.appendChild(seal);
      [0, 1, 2].forEach(function (k) {
        var spk = U.img("v10_px_fx_sparkle_gold", "", "rv-spark s" + k); fitPx(spk, "fx_sparkle_gold", 3);
        fx.appendChild(spk);
      });
      layer.appendChild(fx);
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); if (fx.parentNode) fx.parentNode.removeChild(fx); }, 3200);
      if (seen.indexOf(id) < 0) seen.push(id);
    });
    U.save("a_seen_v10", seen);
  }

  /* 크기 맞춤: 창 크기가 바뀔 때마다 */
  function layoutV10() {
    if (!V10) return;
    var bw = board.clientWidth;
    var f = bw / W, phone = isPhone();
    // 땅 무늬: 그림 1px = 화면 정수 px
    var tz = PXS.tex_land;
    if (tz) {
      var tw = tz[0] * scaleFor(3) / f, th = tz[1] * scaleFor(3) / f;
      land.setAttribute("width", tw); land.setAttribute("height", th);
      landImg.setAttribute("width", tw); landImg.setAttribute("height", th);
    }
    var hz = PXS.hanji_tile;
    if (hz) {
      [hanji, hanjiImg].forEach(function (e) { e.setAttribute("width", hz[0] * scaleFor(3) / f); e.setAttribute("height", hz[1] * scaleFor(3) / f); });
    }
    Object.keys(items).forEach(function (id) {
      var it = items[id];
      if (it.region.active) {
        if (phone) { it.btn.style.width = ""; it.mini.style.width = it.mini.style.height = ""; it.flag.style.width = it.flag.style.height = ""; return; }
        var s = fitPx(it.mini, "mini_" + id, 2);
        it.btn.style.width = it.mini.style.width;
        fitPx(it.flag, "flag_" + id, 2);
        it.btn.querySelectorAll(".sp").forEach(function (sp, i) { fitPx(sp, i === 1 ? "sparkle_m" : "sparkle_s", 3); });
        void s;
      } else if (it.btn) {
        var pin = it.btn.querySelector(".lock-pin");
        if (pin && hasPx("seal_red")) fitPx(pin, "seal_red", 2);
        it.btn.style.width = "auto";
      }
    });
    clouds.querySelectorAll(".cloud").forEach(function (c) { fitPx(c, c.getAttribute("data-px"), 3); });
    clouds.querySelectorAll(".gull").forEach(function (c) { fitPx(c, c.classList.contains("gl1") ? "sea_gull_1" : "sea_gull_2", 3); });
    list.querySelectorAll(".ob-mini").forEach(function (m) {
      var id = m.parentNode.getAttribute("data-region");
      fitPx(m, "mini_" + id, 2);
    });
    // 나무 단추 판(px_btn_wood_plain 110×46, 모서리 9·26·15·26): 테두리 두께 = 그림 px × 배율
    var bs = scaleFor(3);
    document.documentElement.style.setProperty("--plq-t", (9 * bs) + "px");
    document.documentElement.style.setProperty("--plq-s", (26 * bs) + "px");
    document.documentElement.style.setProperty("--plq-b", (15 * bs) + "px");
    var snd = soundBtnImg();
    if (snd) fitPx(snd, soundOn ? "ui_sound_on" : "ui_sound_off", 2);
    if (snd && board.parentNode) {   // 넓은 화면: 지도가 칸보다 낮을 때(4:3)도 소리 단추를 지도 오른쪽 아래 모서리에
      var dk = board.parentNode, low = dk.getBoundingClientRect().bottom - parseFloat(getComputedStyle(dk).paddingBottom) - board.getBoundingClientRect().bottom;
      snd.parentNode.style.marginBottom = innerWidth >= 900 ? Math.max(0, low) + 20 + "px" : "";
    }
    // 책상 배경: 정수배로 화면을 덮는 가장 작은 배율
    var dz = PXS.map_desk;
    if (dz) {
      var ds = Math.max(1, Math.ceil(Math.max(innerWidth * DPR / dz[0], innerHeight * DPR / dz[1]))) / DPR;
      document.body.style.backgroundImage = "url(\"" + P("v10_px_map_desk") + "\")";
      document.body.style.backgroundSize = (dz[0] * ds) + "px " + (dz[1] * ds) + "px";
    }
    coverRegions();
    drawSea();
  }
  function soundBtnImg() { return document.querySelector("#sound-btn img"); }
  if (V10) {
    Promise.all([loadImg("v10_px_sea_deep"), loadImg("v10_px_sea_shallow"), loadImg("v10_px_sea_foamband")]).then(function (a) {
      seaImgs = { deep: a[0], shallow: a[1], foam: a[2] };
      drawSea();
    });
    var rzT = null;
    var rzW = 0, again = function () { clearTimeout(rzT); rzT = setTimeout(function () { rzW = board.clientWidth; layoutV10(); }, 120); };
    window.addEventListener("resize", again);
    if (window.ResizeObserver) new ResizeObserver(function () { if (board.clientWidth !== rzW) again(); }).observe(board);   // 창은 그대로인데 지도만 커지는 때(글꼴 늦게 읽힘 등)도 바다를 다시 그림
  }

  /* ---------- 알림 ---------- */
  var toastEl = document.getElementById("toast");
  var toastT = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ---------- 소리(배경 음악 파일이 있을 때만) ---------- */
  var BGM_FILES = [];   // 12차: 음악을 넣으면 길을 적음(assets/bgm/home.mp3 처럼). 비어 있으면 파일을 찾지 않음
  var soundBtn = document.getElementById("sound-btn");
  var soundOn = U.load("a_sound", true) !== false;
  var audio = null, bgmIdx = 0, bgmDead = !BGM_FILES.length, started = false;
  function soundIcon() {
    soundBtn.innerHTML = "";
    var sn = soundOn ? "ui_sound_on" : "ui_sound_off";
    var si = U.img(pxId(sn, sn), soundOn ? "소리 켜짐" : "소리 꺼짐");
    soundBtn.appendChild(si);
    if (V10) fitPx(si, sn, 2);
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.setAttribute("aria-label", soundOn ? "배경 음악 끄기" : "배경 음악 켜기");
  }
  function tryBgm() {
    if (bgmDead || !window.Audio) return;
    if (!audio) {
      audio = new Audio();
      audio.loop = true;
      audio.volume = 0.5;
      audio.addEventListener("error", function () {
        bgmIdx++;
        if (bgmIdx >= BGM_FILES.length) { bgmDead = true; audio = null; return; }  // 파일 없음: 조용히 넘어감
        audio.src = BGM_FILES[bgmIdx];
        if (soundOn) { var p2 = audio.play(); if (p2 && p2.catch) p2.catch(function () {}); }
      });
      audio.src = BGM_FILES[bgmIdx];
    }
    var p = audio.play();
    if (p && p.catch) p.catch(function () { /* 파일 없음·재생 막힘: 조용히 */ });
  }
  function stopBgm() { if (audio) audio.pause(); }
  soundIcon();
  soundBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    soundOn = !soundOn;
    U.save("a_sound", soundOn);
    soundIcon();
    started = true;
    if (soundOn) tryBgm(); else stopBgm();
  });
  document.addEventListener("pointerdown", function () {
    if (started) return;
    started = true;
    if (soundOn) tryBgm();
  }, { once: true });

  /* ---------- 고장 문 → 토끼 안내 → 별명 → 출발 ---------- */
  var gate = document.getElementById("gate");
  var gateBg = document.getElementById("gate-bg");
  var gateTitle = document.getElementById("gate-title");
  var talk = document.getElementById("gate-talk");
  var nickStep = document.getElementById("nick-step");
  var nickInput = document.getElementById("nick-input");
  var nickMsg = document.getElementById("nick-msg");
  var levelStep = document.getElementById("level-step");
  var levelBtns = Array.prototype.slice.call(document.querySelectorAll(".level-btn"));
  var nextBtn = document.getElementById("gate-next");
  var backBtn = document.getElementById("gate-back");
  var cur = null, lines = [], step = 0, lastFocus = null;

  function setTalk(text, pose) {
    talk.innerHTML = "";
    talk.appendChild(U.img(pose || "hero_13", "안내 토끼", "talk-hero"));
    talk.appendChild(el("p", { class: "talk-bubble", text: text }));
  }

  function openGate(id, toNick) {
    var r = REGIONS.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var m = MISSIONS[id] || {};
    cur = r;
    lastFocus = document.activeElement;
    var gp = P("gate_" + id);
    gateBg.style.backgroundImage = gp ? "url(\"" + gp + "\")" : "";
    gateBg.classList.toggle("gray-need", !gp);
    gateBg.textContent = gp ? "" : "그림 필요: gate_" + id;
    gateTitle.textContent = r.name + (m.storyTitle ? " · " + m.storyTitle : "");
    lines = [
      { t: "여기는 " + r.name + "! 문이 열렸어요. 같이 들어가 볼까요?", pose: "hero_13" },
      { t: m.intro || r.intro || "", pose: "hero_14" }
    ].filter(function (x) { return x.t; });
    step = 0;
    gate.hidden = false;
    document.body.classList.add("gate-open");
    levelStep.hidden = true;
    if (toNick) { step = lines.length; showNick(); }
    else { nickStep.hidden = true; setTalk(lines[0].t, lines[0].pose); nextBtn.textContent = "다음 ▶"; nextBtn.focus(); }
  }

  function showNick() {
    setTalk("탐험가 별명을 정해 줘요! 비워 두면 내가 지어 줄게요.", "hero_11");
    nickStep.hidden = false;
    nickInput.value = Nick.saved();
    nickMsg.textContent = "";
    nickMsg.classList.remove("bad");
    levelStep.hidden = true;
    nextBtn.textContent = "다음 ▶";
    nickInput.focus();
  }

  /* 8차: 별명 다음 — 난이도 고르기 */
  function pickLevel(v) {
    levelBtns.forEach(function (b) { b.setAttribute("aria-checked", b.getAttribute("data-level") === v ? "true" : "false"); });
  }
  function curLevel() {
    var on = levelBtns.filter(function (b) { return b.getAttribute("aria-checked") === "true"; })[0];
    return on ? on.getAttribute("data-level") : "normal";
  }
  function showLevel(name) {
    setTalk("반가워요, " + name + "! 난이도를 골라요. 처음이면 초급이 좋아요.", "hero_13");
    nickStep.hidden = true;
    levelStep.hidden = false;
    pickLevel(Level.get());
    nextBtn.textContent = "출발! ▶";
    var on = levelBtns.filter(function (b) { return b.getAttribute("aria-checked") === "true"; })[0];
    if (on) on.focus();
  }
  levelBtns.forEach(function (b) {
    b.addEventListener("click", function () { pickLevel(b.getAttribute("data-level")); });
  });

  function closeGate() {
    gate.hidden = true;
    document.body.classList.remove("gate-open");
    cur = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function nickDone() {
    var res = Nick.set(nickInput.value);
    if (!res.ok) {
      nickMsg.textContent = res.reason;
      nickMsg.classList.add("bad");
      nickInput.focus();
      return;
    }
    nickInput.value = res.nickname;
    nickMsg.classList.remove("bad");
    nickMsg.textContent = "";
    showLevel(res.nickname);
  }

  function startGame() {
    var lv = Level.set(curLevel());
    var keep = ["level=" + lv];
    if (/[?&#]test=1(?:[&#]|$)/.test(location.search + location.hash)) keep.push("test=1");
    if (/[?&#]demo=1(?:[&#]|$)/.test(location.search + location.hash)) keep.push("demo=1");
    if (preview) keep.push("preview=1");
    var url = "game.html?region=" + encodeURIComponent(cur.id) + (keep.length ? "&" + keep.join("&") : "");
    setTimeout(function () { location.href = url; }, 350);
  }

  nextBtn.addEventListener("click", function () {
    if (!cur) return;
    if (step < lines.length - 1) { step++; setTalk(lines[step].t, lines[step].pose); return; }
    if (!levelStep.hidden) { startGame(); return; }
    if (nickStep.hidden) { step = lines.length; showNick(); return; }
    nickDone();
  });
  backBtn.addEventListener("click", closeGate);
  nickInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); nickDone(); } });
  nickInput.addEventListener("input", function () {
    var v = nickInput.value.trim();
    if (!v) { nickMsg.textContent = ""; return; }
    var c = Nick.check(v);
    nickMsg.textContent = c.ok ? "좋은 별명이에요!" : c.reason;
    nickMsg.classList.toggle("bad", !c.ok);
  });
  document.getElementById("nick-auto").addEventListener("click", function () {
    nickInput.value = Nick.make();
    nickMsg.textContent = "자동 별명을 지었어요. 마음에 안 들면 한 번 더 눌러요.";
    nickMsg.classList.remove("bad");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !gate.hidden) closeGate(); });

  /* 확인용 주소 */
  var gm = /#(gate|nick|level)=([a-z_]+)/.exec(location.hash);
  if (gm) openGate(gm[2], gm[1] !== "gate");
  if (gm && gm[1] === "level") nickDone();
  var hm = /#hot=([a-z_]+)/.exec(location.hash);
  if (hm) hot(hm[1], true);

  if (V10) {
    layoutV10();
    requestAnimationFrame(function () { layoutV10(); revealOpened(); });
  }

  window.HomeMap = { open: openGate, close: closeGate, hot: hot, toast: toast, preview: preview };

  var src = document.getElementById("map-source");
  if (src && window.MAP_SOURCE) src.textContent = window.MAP_SOURCE;
})();
