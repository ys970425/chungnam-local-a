/* =========================================================
   6차 미션 공통 도구 — MissionKit 에 덧붙임(kit.js 다음에 불러옴)
   ※ 그림은 모두 GPT 그림 파일(assets/img/v6). 코드로 그림을 그리지 않음.
     그림이 없으면 회색 상자 + "그림 필요: 이름" (K.need)
   - K.stage6(api, opt)   : 큰 캔버스(PC: 화면 높이 76%, 폰: 가로 꽉) + UI 판넬 HUD + 아래 단추줄
   - K.sprites([...ids])  : 그림 묶음 불러오기 → { id: Image }
   - K.spr(ctx, im, cx, cy, w, h, o) : 가운데 기준으로 그림 그리기(o.flip, o.rot, o.alpha). 없으면 회색 상자
   - K.hAt(im, w) / K.wAt(im, h) : 비율 맞춘 높이/폭
   - K.fx6(sprites)       : 반짝이(sparkle 그림) + 떠오르는 점수 글자 + 화면 흔들림
   - K.ramp(t, o)         : 난이도 0~1 (처음 o.easy초(기본 10)는 0, 그 뒤 o.ramp초 동안 1까지)
   - K.tileY / K.tileX    : 이어지는 배경 그림을 세로/가로로 흘리기
   - K.sfx(name)          : assets/sfx/<name>.mp3 가 있으면 재생, 없으면 조용히(소리를 만들지 않음)
   - K.text(ctx, ...)     : 테두리 있는 글자(판넬·상자를 코드로 그리지 않음)
   - K.pointer(canvas, s) : 누르고 있는 곳(논리 좌표) 추적
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;
  if (!K) return;

  var isPhone = function () { return (window.innerWidth || 1024) < 720; };
  K.isPhone = isPhone;

  /* 9차 [0]: v9 그림이 있으면(manifest 에 v9_ 이름이 있으면) 그것을, 없으면 v6 그림을 씀 */
  K.v9 = function (id) { return (window.ASSET_MANIFEST || {})["v9_" + id] ? "v9_" + id : null; };

  /* 큰 캔버스. opt.aspect(높이/폭, PC), opt.aspectPhone(폰)
     9차 [1]: 판(테두리 포함)이 PC 화면 높이의 85% 이상 — 위 줄(판 이름·일시정지)과 아래 단추줄만 빼고 남은 높이를 모두 씀.
              HUD 는 판 위쪽 테두리에 얹고, 시간 막대는 아래 테두리에 얹음(판 크기를 잡아먹지 않음). 폰은 가로 꽉.
              opt.flex(기본 1.15): PC 에서 가로를 이 배수까지 넓혀 화면을 더 채움(틀은 모두 W·H 비율 좌표라 괜찮음) */
  K.FRAME = { pc: 14, phone: 6 };
  K.stage6 = function (api, opt) {
    opt = opt || {};
    K.FRAME = K.v9("frame_game") ? { pc: 22, phone: 10 } : { pc: 14, phone: 6 };   // 9차 [0]: v9 테두리는 장식이 있어 조금 두껍게(css 와 같은 값)
    var wrap = el("div", { class: "kit-wrap v6" });
    var frame = el("div", { class: "kit-frame" + (K.v9("frame_game") ? " v9-frame" : "") });
    var hud = el("div", { class: "hud6" });
    var canvas = el("canvas", { class: "kit-canvas v6" });
    var controls = el("div", { class: "kit-controls v6" });
    frame.appendChild(canvas);
    frame.appendChild(hud);
    wrap.appendChild(frame);
    wrap.appendChild(controls);
    api.area.appendChild(wrap);
    var panel = api.area.closest ? api.area.closest(".panel") : null;
    if (panel) panel.classList.add("v6-play");
    // 시간 막대(engine 의 .time-bar)를 판 아래 테두리로 옮김
    var tb = panel && panel.querySelector(".time-bar");
    if (tb) frame.appendChild(tb);
    K.D = 0;
    document.body.classList.add("v6-playing");
    if (api.cleanup) api.cleanup(function () { document.body.classList.remove("v6-playing"); });
    var ctx = canvas.getContext("2d", { alpha: false });   // 11차: 판은 늘 꽉 차게 그리므로 불투명 — 브라우저가 뒤의 흐린 배경·노을빛을 매 프레임 다시 합치지 않음(약한 기기에서 큰 차이)
    var s = { wrap: wrap, frame: frame, hud: hud, canvas: canvas, ctx: ctx, controls: controls, W: 360, H: 480, dpr: 1, chips: {} };
    function usedAbove() {   // 판 위에 놓인 것(판 이름 줄 등)의 높이
      var top = panel ? panel.querySelector(".play-top") : null;
      var gl = panel ? panel.querySelector(".guide-line") : null;
      return (top ? top.offsetHeight : 40) + (gl && gl.offsetParent !== null ? gl.offsetHeight : 0);
    }
    function resize() {
      var phone = isPhone();
      var fb = phone ? K.FRAME.phone : K.FRAME.pc;
      var avail = Math.max(260, (api.area.clientWidth || 360) - fb * 2);
      var vh = window.innerHeight || 700;
      var ctlH = controls.children.length ? controls.offsetHeight + 6 : 0;
      var hAvail = vh - usedAbove() - ctlH - fb * 2 - (phone ? 10 : 6);   // 9차 [14]: PC 여유 18 → 6(단추가 있는 판도 판+테두리 85% 이상)
      /* 10차 [1]: PC 는 판(테두리 포함)이 화면 높이 92% 이상 — 위 줄(판 이름·점수·일시정지)은 판 위에 반투명으로 얹고(css),
         단추줄은 판 옆(남는 폭이 있으면) 또는 판 아래쪽 위에 반투명으로. 판 높이에서 빼는 것은 HUD 걸침(위 18)·시간 막대 걸침(아래 10)뿐 */
      if (!phone) {
        avail = Math.max(260, (window.innerWidth || 1024) - fb * 2 - 16);
        hAvail = vh - fb * 2 - 28;
      }
      if (phone) {
        var ap = opt.aspectPhone || opt.aspect || 1.25;
        s.W = avail;
        s.H = Math.round(Math.min(s.W * ap * (opt.flexPhone || 1.3), hAvail));   // 9차: 남는 세로도 채움(가로 꽉)
        s.H = Math.max(s.H, 300);
      } else {
        var a = opt.aspect || 1.25;
        s.H = Math.round(Math.max(hAvail, vh * 0.6));
        s.W = Math.round(Math.min(avail, s.H / a * (opt.flex || 1.15)));
        if (s.H / a > avail) { s.W = avail; s.H = Math.round(Math.min(s.H, Math.max(s.W * a, s.W * 1.6))); }
        if (opt.maxW && s.W > opt.maxW) s.W = opt.maxW;
      }
      if (!phone) {   // 10차 [1]: 단추줄 자리 — 판 옆 폭이 150px 이상이면 옆(세로), 아니면 판 아래쪽 위에 반투명
        var side = ((window.innerWidth || 1024) - (s.W + fb * 2)) / 2;
        var onSide = controls.children.length && side >= 150;
        controls.classList.toggle("ctl-side", !!onSide);
        var below = api.labGame && !onSide && controls.children.length && !controls.classList.contains("kart-steer");
        controls.classList.toggle("ctl-over", !below && !onSide && !!controls.children.length);
        controls.style.width = onSide ? Math.min(240, Math.round(side - 28)) + "px" : "";
        // 가로로 넓은 실험 게임의 단추는 판 아래에 자리를 따로 둔다.
        if (below) {
          s.H = Math.max(260, s.H - controls.offsetHeight - 8);
          s.W = Math.min(s.W, Math.round(s.H / a * (opt.flex || 1.15)));
        }
      } else { controls.classList.remove("ctl-side", "ctl-over"); controls.style.width = ""; }
      s.dpr = Math.min(window.devicePixelRatio || 1, 3);   // 10차 [1]: 캔버스 속 해상도 = 화면 × 기기 픽셀 비율(3배까지)
      canvas.width = Math.round(s.W * s.dpr);
      canvas.height = Math.round(s.H * s.dpr);
      canvas.style.width = s.W + "px";
      canvas.style.height = s.H + "px";
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      s.scale = Math.min(s.W, s.H) / 600;     // 그림 크기 기준(짧은 변 600 = 1)
      // 10차 [6]: 판 왼쪽이 넓게 비면(세로로 긴 판) 판 이름·안내 말·점수를 그 자리에 세로로 쌓음(안내 말이 … 으로 안 잘림)
      if (!phone && panel) {
        var free = ((window.innerWidth || 1024) - (s.W + fb * 2)) / 2 - 18;
        panel.classList.toggle("top-stack", free >= 190);
        panel.style.setProperty("--topw", Math.round(Math.min(free, 380)) + "px");
      }
      // 10차 [3]: 왼쪽 위 막대(판 이름·일시정지)와 HUD 칩이 겹치면 HUD 를 그만큼 오른쪽으로
      if (!phone) {
        var pt = panel && panel.querySelector(".play-top"), fr = frame.getBoundingClientRect();
        hud.style.left = "50%";
        if (pt && fr.width) {
          var hw = hud.getBoundingClientRect(), need = pt.getBoundingClientRect().right + 8 - hw.left;
          if (need > 0) hud.style.left = (fr.width / 2 + Math.min(need, Math.max(0, fr.right - 56 - hw.right))) + "px";
        }
      } else hud.style.left = "";
      if (s.onResize) s.onResize();
    }
    s.resize = resize;
    window.addEventListener("resize", resize);
    s.destroy = function () { window.removeEventListener("resize", resize); };
    if (api.cleanup) api.cleanup(s.destroy);
    resize();
    /* HUD: defs = [{id, icon, text}] — UI 판넬(ui_panel9) 칩. 게임 화면(캔버스) 밖, 위쪽에 놓여 안 겹침 */
    s.hudDefs = function (defs) {
      hud.innerHTML = "";
      s.chips = {};
      defs.forEach(function (d) {
        var t = el("span", { class: "hud-text", text: K.sub(d.text || "") });
        // 회색 상자 시제품이면 다른 지역 그림 대신 빈 회색 칸
        var ic = !d.icon ? null : (K.GRAY && !/^(hero_|ui_)/.test(d.icon)) ? el("span", { class: "hud-icon gray-icon", title: "그림 필요: " + (K.GRAY[d.icon] || d.icon) }) : U.img(d.icon, "", "hud-icon");
        var chip = el("span", { class: "hud-chip" + (d.cls ? " " + d.cls : "") }, [ic, t]);
        hud.appendChild(chip);
        s.chips[d.id] = { chip: chip, text: t };
      });
    };
    s.hudSet = function (id, text, cls) {
      var c = s.chips[id];
      if (!c) return;
      text = K.sub(String(text));
      if (c.text.textContent !== text) {
        c.text.textContent = text;
        var nw = Date.now(), fast = nw - (c.at || 0) < 350; c.at = nw;   // 거리처럼 쉴 새 없이 바뀌는 숫자는 톡 튀는 움직임을 매번 다시 시작하지 않음(끊김 막기)
        if (!fast) { c.chip.classList.remove("pop"); void c.chip.offsetWidth; c.chip.classList.add("pop"); }
      }
      if (cls !== undefined) c.chip.className = "hud-chip " + cls;
    };
    /* 9차 [7]: 하트(기회) 줄 — v9 하트(v9_heart·v9_heart_empty)가 있으면 그것, 없으면 ui_heart·ui_heart_empty */
    s.hearts = function (max) {
      // v9 하트만 있고 빈 하트 그림이 없으면 같은 그림을 흐리게(css .hud-heart.lost.v9h)
      var full = K.v9("heart") || "ui_heart", empty = K.v9("heart_empty") || (K.v9("heart") ? full : "ui_heart_empty");
      var chip = el("span", { class: "hud-chip hud-hearts", "aria-label": "하트 " + max + "개" });
      var ims = [];
      for (var i = 0; i < max; i++) { var im = U.img(full, "", "hud-heart" + (empty === full ? " v9h" : "")); ims.push(im); chip.appendChild(im); }
      hud.insertBefore(chip, hud.firstChild);
      return {
        chip: chip,
        set: function (n) {
          ims.forEach(function (im, k) { var id = k < n ? full : empty; var p = U.assetPath(id); if (im.getAttribute("src") !== p) im.setAttribute("src", p); im.classList.toggle("lost", k >= n); });
          chip.setAttribute("aria-label", "하트 " + n + "개");
          chip.classList.remove("pop"); void chip.offsetWidth; chip.classList.add("pop");
        }
      };
    };
    /* 글자 칸 줄(모은 글자): ui_square 그림 위에 글자 */
    s.letterRow = function (letters) {
      var row = el("span", { class: "hud-letters" });
      var tiles = letters.map(function (ch) {
        var t = el("span", { class: "hud-letter", text: "" , "data-ch": ch });
        row.appendChild(t);
        return t;
      });
      hud.appendChild(row);
      return {
        row: row, tiles: tiles,
        fill: function (i) { tiles[i].textContent = letters[i]; tiles[i].classList.add("on"); },
        reset: function (newLetters) {
          row.innerHTML = ""; tiles.length = 0; letters = newLetters;
          newLetters.forEach(function (ch) { var t = el("span", { class: "hud-letter", "data-ch": ch }); row.appendChild(t); tiles.push(t); });
        }
      };
    };
    s.toLocal = function (e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * s.W / r.width, y: (e.clientY - r.top) * s.H / r.height };
    };
    /* 9차: 틀이 단추줄을 채운 뒤 크기를 한 번 더 맞추고, 판 위쪽이 화면 맨 위에 오게 */
    setTimeout(function () {
      resize();
      try { (panel || wrap).scrollIntoView({ block: "start" }); } catch (e) { /* 옛 브라우저 */ }
    }, 0);
    return s;
  };

  /* ---------- 그림 ---------- */
  /* 12차: 아직 없는 그림의 자리. 왼쪽 이름으로 부르고, 그림 목록에 없으면 오른쪽 그림을 대신 씀.
     그림이 오면 assets/img/v12/<이름>.png 로 넣고 python tools/build_manifest_v6.py 만 돌리면 저절로 바뀜 */
  K.ALT = { v12_sam_seoul: "v9_oeam_tile_house" };
  K.has = function (id) { return !!(window.ASSET_MANIFEST || {})[id]; };
  K.sprites = function (ids) {
    var out = {};
    ids.forEach(function (id) {
      var ask = id; id = (window.U && U.SKIN && U.SKIN[id]) || id; if (!K.has(id) && K.ALT[id]) id = K.ALT[id];
      var path = (window.ASSET_MANIFEST || {})[id];
      // 회색 상자 시제품(초안 지역): 토끼(hero_*)·UI(ui_*) 말고는 그림을 쓰지 않음
      if (K.GRAY && !/^(hero_|ui_|sparkle|star_burst|beat_ring)/.test(id)) { out[ask] = null; return; }
      if (!path) { out[ask] = null; return; }
      var im = K.image(id);
      im.id6 = id;
      out[ask] = im;
    });
    return out;
  };
  K.hAt = function (im, w) { return im && im.ok ? w * im.height / im.width : w; };
  K.wAt = function (im, h) { return im && im.ok ? h * im.width / im.height : h; };

  /* 회색 상자 + "그림 필요: 이름" (그릴 그림이 없을 때만) */
  K.missing = {};   // 8차: 그림이 없어 빠진 요소 이름(보고서·테스트용)
  K.need = function (ctx, x, y, w, h, name) {
    // 8차: 회색 상자는 10개 시군 시제품(K.GRAY)에서만. 활성 지역 놀이 화면에서는 아무것도 그리지 않고 이름만 기록
    if (!K.GRAY) { K.missing[name || "?"] = (K.missing[name || "?"] || 0) + 1; return; }
    ctx.save();
    ctx.fillStyle = "#9a9a9a";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#555"; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = "#222";
    ctx.font = "700 " + Math.max(10, Math.min(16, w / 8)) + "px Pretendard, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("그림 필요: " + ((K.GRAY && K.GRAY[name]) || name), x + w / 2, y + h / 2, w - 6);
    ctx.restore();
  };

  /* 가운데 (cx, cy) 기준. h 를 생략하면 비율대로. o: flip, rot, alpha, name(없을 때 상자 이름), anchor("bottom") */
  K.spr = function (ctx, im, cx, cy, w, h, o) {
    o = o || {};
    if (!im) { K.need(ctx, cx - w / 2, cy - (h || w) / 2, w, h || w, o.name || "?"); return; }
    if (!im.ok) return;   // 아직 불러오는 중
    if (!h) h = w * im.height / im.width;
    if (o.outline) {   // 7차: 외곽선 입힌 그림(캐시)으로 바꿔 그림 — 둘레만큼 크기도 늘림
      var oi = K.outlined(im, o.outline);
      w = w * oi.width / im.width; h = h * oi.height / im.height; im = oi;
    }
    ctx.save();
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    ctx.translate(cx, o.anchor === "bottom" ? cy - h / 2 : cy);
    if (o.rot) ctx.rotate(o.rot);
    if (o.flip) ctx.scale(-1, 1);
    if (o.sy) ctx.scale(1, o.sy);
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
  };

  /* 7차: 외곽선 그림(한 번 만들어 캐시). 둘레 두께는 그림 짧은 변의 4%(최소 2px) */
  K.outlined = function (im, col) {
    var key = "_ol_" + col;
    if (im[key]) return im[key];
    var p = Math.max(2, Math.round(Math.min(im.width, im.height) * 0.04));
    var c = document.createElement("canvas");
    c.width = im.width + p * 2; c.height = im.height + p * 2;
    var x = c.getContext("2d");
    for (var a = 0; a < 16; a++) {
      var r = a / 16 * Math.PI * 2;
      x.drawImage(im, p + Math.cos(r) * p, p + Math.sin(r) * p);
    }
    x.globalCompositeOperation = "source-in";
    x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = "source-over";
    x.drawImage(im, p, p);
    c.ok = true;
    im[key] = c;
    return c;
  };

  /* 7차: 배경 그림을 한 번만 '어둡게 + 약하게 흐리게' 만든 캔버스(캐시). 매 프레임 필터를 쓰지 않아 빠름.
     o: { bright(0.78), blur(이미지 px, 2), sat(0.85) } — 캐릭터·물건·길이 도드라지게 */
  K.SOFT = { bright: 0.94, blur: 1.5, sat: 0.96 };   // 9차 [2]: 어둡게 말고 살짝 흐림만(전에는 밝기 0.78)
  K.soft = function (im, o) {
    if (!im || !im.ok || !im.width) return im;
    o = o || K.SOFT;
    var key = "_soft_" + o.bright + "_" + o.blur + "_" + o.sat;
    if (im[key]) return im[key];
    var s = Math.min(1, 1600 / Math.max(im.width, im.height));
    var c = document.createElement("canvas");
    c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
    var x = c.getContext("2d");
    x.filter = "blur(" + o.blur + "px) brightness(" + o.bright + ") saturate(" + o.sat + ")";
    // 8차: 가장자리가 투명해지지 않고 이어 붙일 때(tileX·tileY) 이음매가 안 보이게, 둘레에 같은 그림을 이어 놓고 흐림
    for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) x.drawImage(im, ox * c.width, oy * c.height, c.width, c.height);
    if (x.filter === "none" || x.filter === undefined) {   // filter 를 모르는 브라우저: 반투명 어두운 막만
      x.drawImage(im, 0, 0, c.width, c.height);
      x.fillStyle = "rgba(20,14,8," + (1 - o.bright) + ")"; x.fillRect(0, 0, c.width, c.height);
    }
    c.ok = true;
    im[key] = c;
    return c;
  };
  /* 9차 [5]: "빨라질수록 배경 어둡게"(8차)를 없앰 — 배경 밝기·흐림은 판 내내 같음(K.D 와 상관없음).
     눈 피로 줄이기는 배경이 실제보다 느리게 흐르는 것(K.par)만 남김 */
  K.D = 0;
  K.SOFTS = [K.SOFT];
  K.softD = function () { return K.SOFT; };
  /* 배경이 흐르는 빠르기 배수: 실제보다 느리게, 빨라질수록 더 느리게(먼 배경 = far 일수록 더) */
  K.par = function (far) { return (0.75 - 0.3 * K.D) * (far ? 0.6 : 1); };
  /* 번쩍임·흔들림 세기 — 9차 [5]: 판 내내 같게(눈 피로 줄이기는 배경 느리게 흐르기만 남김) */
  K.fxK = function () { return 1; };
  /* 배경 한 장(덮기) — 7차부터 흐린 판 사용 */
  K.cover = function (ctx, im, W, H, dim) {
    if (!im || !im.ok) { ctx.fillStyle = "#EAF5FA"; ctx.fillRect(0, 0, W, H); return; }
    var sm = K.soft(im, K.softD());
    var s = Math.max(W / sm.width, H / sm.height);
    ctx.drawImage(sm, (W - sm.width * s) / 2, (H - sm.height * s) / 2, sm.width * s, sm.height * s);
    if (dim) { ctx.fillStyle = dim; ctx.fillRect(0, 0, W, H); }
  };

  /* 세로로 이어지는 배경: 폭에 맞춰 늘리고 off(px, 아래로 흐를수록 +)만큼 밀어 되풀이 */
  K.tileY = function (ctx, im, W, H, off) {
    if (!im || !im.ok) { ctx.fillStyle = "#3a4a5a"; ctx.fillRect(0, 0, W, H); return; }
    im = K.soft(im, K.softD());
    off *= K.par(false);
    var th = W * im.height / im.width;
    var y = ((off % th) + th) % th - th;
    for (; y < H; y += th) ctx.drawImage(im, 0, Math.floor(y), W, Math.ceil(th) + 1);
  };
  /* 가로로 이어지는 배경: 높이에 맞춰 늘리고 off(px, 오른쪽으로 갈수록 +)만큼 왼쪽으로 흘림 */
  K.tileX = function (ctx, im, W, H, off, y0, h0) {
    y0 = y0 || 0; h0 = h0 || H;
    if (!im || !im.ok) { ctx.fillStyle = "#7aa860"; ctx.fillRect(0, y0, W, h0); return; }
    im = K.soft(im, K.softD());
    off *= K.par(true);
    var tw = h0 * im.width / im.height;
    var x = -(((off % tw) + tw) % tw);
    for (; x < W; x += tw) ctx.drawImage(im, Math.floor(x), y0, Math.ceil(tw) + 1, h0);
  };

  /* 10차: 그림의 한 부분(c = {x,y,w,h})을 좌우로 뒤집어 이은 띠(이음매 없음, 한 번 만들어 캐시)를 가로로 흘림.
     fade = 위쪽 몇 비율을 서서히 나타나게(뒤 그림과 이어지게) */
  K.mirrorX = function (ctx, im, c, W, off, y0, h0, fade) {
    if (!im || !im.ok) return;
    var key = "_mir_" + [c.x, c.y, c.w, c.h, fade || 0].join("_");
    var m = im[key];
    if (!m) {
      m = im[key] = document.createElement("canvas"); m.width = c.w * 2; m.height = c.h;
      var x = m.getContext("2d");
      x.drawImage(im, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h);
      x.translate(c.w * 2, 0); x.scale(-1, 1);
      x.drawImage(im, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h);
      if (fade) {
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "destination-in";
        var g = x.createLinearGradient(0, 0, 0, c.h * fade); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000");
        x.fillStyle = g; x.fillRect(0, 0, m.width, m.height);
      }
    }
    /* 화면 크기로 한 번만 늘려 두고(캐시) 매 프레임은 1:1 로 옮겨 그리기만 함 — 큰 화면에서 느려지지 않게 */
    var tw = Math.max(1, Math.round(h0 * m.width / m.height)), hh = Math.max(1, Math.ceil(h0));
    var z = im[key + "_z"];
    if (!z || z.width !== tw || z.height !== hh) {
      z = im[key + "_z"] = document.createElement("canvas"); z.width = tw; z.height = hh;
      var zx = z.getContext("2d", { alpha: !!fade }); zx.imageSmoothingEnabled = true; zx.imageSmoothingQuality = "high";
      zx.drawImage(m, 0, 0, tw, hh);
    }
    for (var px = -Math.round(((off % tw) + tw) % tw); px < W; px += tw) ctx.drawImage(z, px, Math.round(y0));
  };

  /* 테두리 있는 글자 */
  /* 회색 상자 시제품(초안 지역): 틀에 박힌 다른 지역 낱말(사과·호두과자·토굴…)을 그 지역 낱말로 바꿔 보여 줌.
     K.GRAYW = { "바꿀 낱말": "새 낱말" } (engine.js 가 판마다 넣음). 초안이 아니면 그대로 */
  K.sub = function (s) {
    if (!K.GRAYW || typeof s !== "string") return s;
    Object.keys(K.GRAYW).sort(function (a, b) { return b.length - a.length; }).forEach(function (k) {
      s = s.split(k).join("\u0000" + Object.keys(K.GRAYW).indexOf(k) + "\u0001");
    });
    return s.replace(/\u0000(\d+)\u0001/g, function (_, i) { return K.GRAYW[Object.keys(K.GRAYW)[+i]]; });
  };
  K.text = function (ctx, text, x, y, size, o) {
    o = o || {};
    text = K.sub(text);
    ctx.save();
    // 배율이 고정된 정수 좌표에서만 도트 글꼴을 쓴다.
    var pixel = size % 11 === 0 && ctx.getTransform().isIdentity;
    if (pixel) { x = Math.round(x); y = Math.round(y); }
    ctx.font = (o.weight || "700") + " " + size + "px " + (o.family || (pixel ? "Galmuri11, " : "") + "Pretendard, sans-serif");
    ctx.textAlign = o.align || "center";
    ctx.textBaseline = o.base || "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(3, size / 5);
    ctx.strokeStyle = o.stroke || "#3B2414";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = o.color || "#FFF4D6";
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  /* 난이도: 처음 easy 초는 0, 그 뒤 ramp 초 동안 0→1 */
  /* 8차: 판 시간이 3분의 2가 되어 곡선도 K.TS(1.5)배 빨리 진행. 난이도(K.LV: start·cap·easyMul, engine.js 가 넣음)로
     결과를 start~cap 사이로 옮김(초급은 덜 어려워지고, 고급은 처음부터 조금 어렵고 끝은 더 어려움) */
  K.TS = 1.5;
  /* 판 안의 알림 글: 원래 sec 초(3분의 2로 당김)에 1초 동안만 */
  K.at = function (T, sec) { var a = sec / K.TS; return T >= a && T < a + 1; };   // 8차: 1초만
  K.ramp = function (t, o) {
    o = o || {};
    var L = K.LV || { start: 0, cap: 1, easyMul: 1 };
    var easy = (o.easy === undefined ? 10 : o.easy) * (L.easyMul || 1) / K.TS, ramp = (o.ramp || 40) / K.TS;
    var d = Math.max(0, Math.min(1, (t - easy) / ramp));
    var v = (L.start || 0) + ((L.cap === undefined ? 1 : L.cap) - (L.start || 0)) * d;
    if (!K.inDiff) K.D = Math.max(0, Math.min(1, v));   // 화면 효과용(난이도 표 계산 중에는 안 바꿈)
    return (L.start || 0) + ((L.cap === undefined ? 1 : L.cap) - (L.start || 0)) * d;
  };
  K.lerp = function (a, b, k) { return a + (b - a) * k; };

  /* 효과: 반짝이 그림 입자, 점수 글자, 흔들림 */
  K.fx6 = function () {
    var sp = K.sprites(["sparkle_s", "sparkle_m", "sparkle_gold", "star_burst", "ink_splat"]);
    // 9차 [4]: 판정 글자 그림(v9_judge_*). 없으면 같은 영어 낱말을 Galmuri 굵은 글씨로
    var JIDS = K.JUDGE.map(function (k) { return K.v9("judge_" + k); }).filter(Boolean);
    var jsp = JIDS.length ? K.sprites(JIDS) : {};
    var parts = [], pops = [], judges = [], shake = 0;
    return {
      /* 판정 글자: kind = perfect | great | good | miss | combo | clear. 튀어 오르며 커졌다가 작아지고 사라짐(0.8초) */
      judge: function (x, y, kind, extra) {
        K.lastJudge = kind;
        judges = judges.filter(function (j) { return Math.abs(j.y - y) > 30 || Math.abs(j.x - x) > 80; });
        judges.push({ x: x, y: y, k: kind, t: 0, extra: extra ? K.sub(String(extra)) : "" });
      },
      burst: function (x, y, n, kind) {
        n = Math.max(2, Math.round((n || 6) * K.fxK()));
        var im = kind === "gold" ? sp.sparkle_gold : kind === "ink" ? sp.ink_splat : (Math.random() < 0.5 ? sp.sparkle_s : sp.sparkle_m);
        for (var i = 0; i < n; i++) {
          var a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 120;
          parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: 0, life: 0.45 + Math.random() * 0.35,
                       s: (kind === "ink" ? 34 : 18) + Math.random() * 16, im: kind === "gold" && i % 2 ? sp.sparkle_s : im, rot: Math.random() * 6 });
        }
      },
      ring: function (x, y, size) { parts.push({ x: x, y: y, vx: 0, vy: 0, t: 0, life: 0.4, s: size || 70, im: sp.star_burst, grow: true, rot: 0 }); },
      pop: function (x, y, text, color) { pops.push({ x: x, y: y, s: K.sub(text), t: 0, c: color || "#FFE066" }); },
      shake: function (a) { shake = Math.max(shake, (a || 1) * K.fxK()); },
      update: function (dt) {
        parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.rot += dt * 3; });
        parts = parts.filter(function (p) { return p.t < p.life; });
        pops.forEach(function (t) { t.t += dt; t.y -= 46 * dt; });
        pops = pops.filter(function (t) { return t.t < 0.9; });
        judges.forEach(function (j) { j.t += dt; j.y -= 30 * dt; });
        judges = judges.filter(function (j) { return j.t < 0.8; });
        shake = Math.max(0, shake - dt * 3.5);
      },
      /* 그리기 전에 부르면 흔들림 적용(ctx.save 는 부른 쪽에서) */
      applyShake: function (ctx) { if (shake > 0) ctx.translate((Math.random() - 0.5) * 14 * shake, (Math.random() - 0.5) * 14 * shake); },
      draw: function (ctx) {
        parts.forEach(function (p) {
          var k = 1 - p.t / p.life;
          var size = p.grow ? p.s * (0.5 + p.t / p.life) : p.s * (0.6 + 0.4 * k);
          if (p.im) K.spr(ctx, p.im, p.x, p.y, size, null, { alpha: Math.max(0, k) * (p.grow ? K.fxK() : 1), rot: p.rot });
        });
        pops.forEach(function (t) {
          var k = t.t / 0.9;
          var size = 22 * (k < 0.15 ? 0.7 + k * 2 : 1);
          ctx.globalAlpha = 1 - Math.max(0, k - 0.5) * 2;
          K.text(ctx, t.s, t.x, t.y, size, { color: t.c, weight: "800", stroke: "#5A3418" });   // 9차: 점수 숫자 = Galmuri 굵게 + 갈색 테두리
          ctx.globalAlpha = 1;
        });
        judges.forEach(function (j) {
          var k = j.t / 0.8, sc = K.judgeScale(k);
          ctx.save();
          ctx.globalAlpha = k > 0.6 ? Math.max(0, 1 - (k - 0.6) / 0.4) : 1;
          var im = jsp[K.v9("judge_" + j.k)];
          var base = Math.max(26, Math.min(48, (ctx.canvas.clientWidth || 400) / 14));
          // 9차 [14]: 판 가장자리에서 글자가 잘리지 않게 화면 안으로(카메라 이동이 있어도 실제 화면 좌표로 계산)
          var cwid = ctx.canvas.clientWidth || 0;
          if (cwid && ctx.getTransform) {
            var m = ctx.getTransform(), dpr = ctx.canvas.width / cwid, txt = K.JUDGE_TEXT[j.k] || j.k;
            var hw = Math.max(txt.length, String(j.extra || "").length * 0.6) * base * sc * 0.36 + 6;
            if (m.a) {
              var scx = (m.a * j.x + m.e) / dpr, lim = Math.max(hw, Math.min(cwid - hw, scx));
              if (hw * 2 < cwid && lim !== scx) j.x = (lim * dpr - m.e) / m.a;
            }
          }
          if (im && im.ok) K.spr(ctx, im, j.x, j.y, K.wAt(im, base * 1.3) * sc, base * 1.3 * sc);
          else K.text(ctx, K.JUDGE_TEXT[j.k] || j.k, j.x, j.y, Math.round(base * sc), { color: K.JUDGE_COLOR[j.k] || "#FFE066", weight: "800", stroke: "#5A3418" });
          if (j.extra) K.text(ctx, j.extra, j.x, j.y + base * 0.95, Math.round(base * 0.6), { color: "#FFF4D6", weight: "800", stroke: "#5A3418" });
          ctx.restore();
        });
      }
    };
  };
  /* 9차 [4]: 판정 글자 */
  K.JUDGE = ["perfect", "great", "good", "miss", "combo", "clear", "ready", "go"];
  K.JUDGE_TEXT = { perfect: "PERFECT!", great: "GREAT!", good: "GOOD", miss: "MISS", combo: "COMBO", clear: "CLEAR!", ready: "READY", go: "GO!" };
  K.JUDGE_COLOR = { perfect: "#FFE066", great: "#FFC14D", good: "#C8F0A8", miss: "#FF9C8C", combo: "#8FD3FF", clear: "#FFE066", ready: "#FFF4D6", go: "#FFE066" };
  /* 크기 곡선(0~1): 0.45 에서 튀어 1.25 까지 커졌다가 1 로, 끝에서 조금 작아짐 */
  K.judgeScale = function (k) {
    if (k < 0.15) return 0.45 + (1.25 - 0.45) * (k / 0.15);
    if (k < 0.3) return 1.25 - 0.25 * ((k - 0.15) / 0.15);
    if (k < 0.7) return 1;
    return 1 - 0.2 * ((k - 0.7) / 0.3);
  };

  /* 효과음: 파일이 있을 때만(assets/sfx/이름.mp3). 한 번 실패한 이름은 다시 시도하지 않음 */
  /* 12차: 넣은 파일 이름을 여기에 적어야 부름(예: ["coin", "gold"]). 없는 파일을 찾느라 404 가 쌓이지 않게 */
  K.SFX = [];
  var sfxDead = {}, sfxCache = {};
  K.audios = function () { return Object.keys(sfxCache).map(function (k) { return sfxCache[k]; }); };   // 8차: 일시정지 때 멈출 소리
  K.sfx = function (name) {
    if (K.paused) return;
    if (window.Snd) { Snd.sfx(name); return; }   // 12-22 밤 [1-5]: js/sound.js 가 직접 합성(파일 없음)
    if (K.SFX.indexOf(name) < 0 || sfxDead[name] || !window.Audio) return;
    if (U.load("a_sound", true) === false) return;
    try {
      var a = sfxCache[name];
      if (!a) {
        a = new Audio("assets/sfx/" + name + ".mp3");
        a.addEventListener("error", function () { sfxDead[name] = true; });
        sfxCache[name] = a;
      }
      a.currentTime = 0;
      var p = a.play();
      if (p && p.catch) p.catch(function () { /* 파일 없음·막힘 */ });
    } catch (e) { sfxDead[name] = true; }
  };

  /* 누르고 있는 곳 추적(캔버스 논리 좌표) */
  K.pointer = function (canvas, s) {
    var P = { down: false, x: 0, y: 0, taps: [] };
    function at(e) { var p = s.toLocal(e); P.x = p.x; P.y = p.y; }
    canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); P.down = true; at(e); P.taps.push({ x: P.x, y: P.y }); try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } });
    canvas.addEventListener("pointermove", function (e) { if (P.down) at(e); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { canvas.addEventListener(ev, function () { P.down = false; }); });
    return P;
  };

  /* 확인(test) 모드 시간 빨리 감기: 주소에 ff=30 → 판을 시작하자마자 30초를 미리 돌림(스크린샷·난이도 확인용) */
  K.ff = function () {
    if (!window.Store || !Store.testMode) return 0;
    var m = /[#&?]ff=(\d+)/.exec(location.hash + location.search);
    return m ? Math.min(600, Number(m[1])) : 0;
  };
  K.fastForward = function (update, sec) {
    for (var i = 0; i < sec * 20; i++) update(0.05);
  };

  /* ---------- 9차 [6]: 토끼 걷기 ----------
     전의 두리번거림 원인: (1) 옆 걷기 4장 중 hero_05·06 은 왼쪽, hero_07·08 은 오른쪽을 보는 그림인데 4장을 차례로 돌려 써서
     걸음마다 좌우가 바뀜, (2) 대각선으로 갈 때 |dx|≥|dy| 비교가 프레임마다 뒤집혀 옆모습↔앞뒤모습이 깜빡임,
     (3) 멈추면 언제나 앞모습(hero_01), (4) 화면을 눌러 걸을 때 목표 근처에서 방향이 흔들림.
     고침: 방향을 기억하고(축을 바꾸려면 다른 축이 1.3배 이상 커야 함), 멈추면 그 방향 서 있기, 걸음 그림은 움직인 거리만큼 넘김. */
  // 위에서 보는 판: v9 위 걷기 시트(v9_hero_top_<dir>_1~4)가 있으면 그것, 없으면 v6 그림
  var TOP_V6 = {
    down: { walk: [["hero_02", false], ["hero_01", false], ["hero_02", false], ["hero_01", false]], stand: ["hero_01", false] },
    up: { walk: [["hero_04", false], ["hero_03", false], ["hero_04", false], ["hero_03", false]], stand: ["hero_03", false] },
    left: { walk: [["hero_05", false], ["hero_06", false], ["hero_07", true], ["hero_08", true]], stand: ["hero_09", false] },   // 07·08 은 오른쪽을 보므로 뒤집어 왼쪽
    right: { walk: [["hero_07", false], ["hero_08", false], ["hero_05", true], ["hero_06", true]], stand: ["hero_09", true] }
  };
  K.TOP_IDS = ["hero_01", "hero_02", "hero_03", "hero_04", "hero_05", "hero_06", "hero_07", "hero_08", "hero_09", "hero_10"];
  /* 걷기·옆 동작에 쓰는 그림 이름 모두(v9 가 있으면 v9 이름도) — K.sprites 에 넘김 */
  K.heroIds = function () {
    var out = K.TOP_IDS.slice();
    var M = window.ASSET_MANIFEST || {};
    Object.keys(M).forEach(function (k) { if (/^v9_hero_(top|side)_/.test(k)) out.push(k); });
    return out;
  };
  K.heroWalker = function (o) {
    o = o || {};
    var w = { dir: o.dir || "down", phase: 0, moving: false, fps: o.fps || 9 };
    /* 매 프레임: (vx, vy) = 가려는 방향(크기 상관없음), moving, dt, speedK = 지금 속도 / 보통 속도(기본 1) */
    w.update = function (vx, vy, moving, dt, speedK) {
      w.moving = !!moving && (vx || vy);
      if (!w.moving) { w.phase = 0; return w; }
      var ax = Math.abs(vx), ay = Math.abs(vy);
      var horiz = w.dir === "left" || w.dir === "right";
      if (horiz ? ay > ax * 1.3 : ax > ay * 1.3) horiz = !horiz;   // 축 바꾸기는 다른 축이 확실히 클 때만
      if (horiz && ax > 0.001) w.dir = vx < 0 ? "left" : "right";
      else if (!horiz && ay > 0.001) w.dir = vy < 0 ? "up" : "down";
      w.phase += dt * w.fps * Math.max(0.6, Math.min(1.4, speedK || 1));   // 초당 약 9장(속도에 맞춤)
      return w;
    };
    w.pose = function () {
      var v9 = K.v9("hero_top_" + w.dir + "_1");
      if (v9) return { id: w.moving ? "v9_hero_top_" + w.dir + "_" + (1 + Math.floor(w.phase) % 4) : v9, flip: false };
      var d = TOP_V6[w.dir];
      var p = w.moving ? d.walk[Math.floor(w.phase) % 4] : d.stand;
      return { id: p[0], flip: p[1] };
    };
    return w;
  };
  /* 예전 이름(다른 곳에서 부를 수 있게): 한 번 부를 때마다 새로 판단 — 새 코드는 heroWalker 를 씀 */
  K.heroWalk = function (dx, dy, t, moving) {
    var w = K.heroWalker({ dir: Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down") });
    w.update(dx, dy, moving, 0); w.phase = t * 9;
    return w.pose();
  };
  /* 옆에서 보는 판: 상태 → 그림. state = stand | walk | prep(점프 준비) | rise(뛰어오름) | top(가장 높은 곳) | fall(떨어짐) | land(착지)
     faceLeft = 왼쪽을 보는지. v9 옆 동작 시트(v9_hero_side_<state>[_n])가 있으면 그것(오른쪽을 보는 그림으로 보고, 왼쪽은 뒤집음),
     없으면 v6: 05·06(왼쪽 봄)·07·08(오른쪽 봄) 걷기, 09 서기(왼쪽 봄), 10 점프(왼쪽 봄) */
  /* 9차 [0]: v9 옆 동작 시트에서 늘어난 상태 — run(달리기 2장)·cheer(만세 2장)·hurt(아픔)·ready(준비 서기). v9 가 없으면 v6 로 대신 */
  var SIDE_N = { walk: 4, run: 2, cheer: 2 };
  K.heroSide = function (state, phase, faceLeft) {
    var n = 1 + Math.floor(phase || 0) % 4;
    var cnt = SIDE_N[state];
    var v9 = K.v9("hero_side_" + state + (cnt ? "_" + (1 + Math.floor(phase || 0) % cnt) : ""));
    if (v9) return { id: v9, flip: !!faceLeft };
    if (state === "run") state = "walk";
    if (state === "cheer") return { id: "hero_11", flip: false };
    if (state === "hurt") return { id: "hero_12", flip: false };
    if (state === "walk") {
      var L = [["hero_05", false], ["hero_06", false], ["hero_07", true], ["hero_08", true]];
      var R = [["hero_07", false], ["hero_08", false], ["hero_05", true], ["hero_06", true]];
      var p = (faceLeft ? L : R)[n - 1];
      return { id: p[0], flip: p[1] };
    }
    if (state === "rise" || state === "top" || state === "fall") return { id: "hero_10", flip: !faceLeft };
    return { id: "hero_09", flip: !faceLeft };   // stand · prep · land
  };
  K.HERO = ["hero_01", "hero_02", "hero_03", "hero_04", "hero_05", "hero_06", "hero_07", "hero_08", "hero_09", "hero_10", "hero_11", "hero_12", "hero_13", "hero_14", "hero_15", "hero_16"];
})();
