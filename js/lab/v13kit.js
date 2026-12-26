/* =========================================================
   12-23 청양·논산계룡 새 게임 6개가 같이 쓰는 작은 도구(V13). Claude Code 담당.
   - 그림은 그리지 않음: v13_cy_* / v13_ns_* 그림이 manifest 에 아직 없으면 "이름 글자만 적힌 자리표시"(점선 상자 + 이름)
   - 판 위 단추·판넬은 둥근 상자 + 글자(화면 조작용 UI)
   - 소리: LabKit.sfx(이름), 청양 소리 기억은 Snd.sfx("water"|"bird"|"creak"|"wind")
   ========================================================= */
(function () {
  "use strict";
  var V = window.V13 = {};
  V.has = function (id) { return !!(window.ASSET_MANIFEST || {})[id]; };
  V.rr = function (c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  /* 둥근 판넬: fill, 테두리 색(없으면 안 그림), 테두리 굵기 */
  V.panel = function (v, x, y, w, h, fill, line, lw, r) {
    var c = v.c; c.save(); V.rr(c, x, y, w, h, r === undefined ? 14 : r); c.fillStyle = fill; c.fill();
    if (line) { c.lineWidth = lw || 3; c.strokeStyle = line; c.stroke(); } c.restore();
  };
  /* 그림 또는 자리표시. 가운데 (x,y), 크기 w×h. label = 자리표시에 보일 이름(없으면 ID) */
  V.pic = function (v, id, x, y, w, h, label, alpha) {
    h = h || w;
    if (V.has(id)) { v.pic(id, x, y, w, h, alpha); return true; }
    var c = v.c; c.save(); c.globalAlpha = alpha === undefined ? 1 : alpha;
    V.rr(c, x - w / 2, y - h / 2, w, h, Math.min(12, w / 6)); c.fillStyle = "rgba(255,246,224,.92)"; c.fill();
    c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = "#A9825A"; c.stroke(); c.setLineDash([]);
    var t = label || id, longest = Math.max.apply(null, String(t).split(" ").map(function (s) { return s.length; })),
      fs = Math.max(11, Math.min((w - 12) / Math.max(2, longest) / 1.05, h * 0.3, 30));
    c.fillStyle = "#6B4A2A"; c.font = "800 " + fs + "px Pretendard, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    V.wrap(c, t, x, y, w - 8, fs * 1.15);
    c.restore(); return false;
  };
  /* 글자 줄바꿈(가운데 정렬) */
  V.wrap = function (c, t, x, y, maxW, lh) {
    var words = String(t).split(" "), lines = [], cur = "";
    words.forEach(function (w) { var n = cur ? cur + " " + w : w; if (c.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; });
    if (cur) lines.push(cur);
    lines = lines.reduce(function (a, l) {   // 한 낱말이 너무 길면 글자 단위로 자름
      while (c.measureText(l).width > maxW && l.length > 1) { var k = l.length - 1; while (k > 1 && c.measureText(l.slice(0, k)).width > maxW) k--; a.push(l.slice(0, k)); l = l.slice(k); }
      a.push(l); return a;
    }, []);
    lines.forEach(function (l, i) { c.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh); });
  };
  V.text = function (v, t, x, y, size, color, weight, align, maxW) {
    var c = v.c; c.save(); c.font = (weight || 800) + " " + size + "px Pretendard, sans-serif";
    /* maxW 를 주면 그 폭 안에 들도록 글자를 줄임(영어처럼 긴 글) */
    if (maxW) { var tw = c.measureText(t).width; if (tw > maxW) { size = Math.max(size * 0.55, size * maxW / tw); c.font = (weight || 800) + " " + size + "px Pretendard, sans-serif"; } } c.textAlign = align || "center"; c.textBaseline = "middle";
    c.lineWidth = Math.max(3, size / 6); c.strokeStyle = "rgba(30,18,8,.75)"; c.lineJoin = "round"; c.strokeText(t, x, y);
    c.fillStyle = color || "#FFF7E2"; c.fillText(t, x, y); c.restore();
  };
  /* 밝은 판 위 글자(테두리 없음) */
  V.label = function (v, t, x, y, size, color, weight, align) {
    var c = v.c; c.save(); c.font = (weight || 800) + " " + size + "px Pretendard, sans-serif"; c.textAlign = align || "center"; c.textBaseline = "middle";
    c.fillStyle = color || "#4A2C12"; c.fillText(t, x, y); c.restore();
  };
  /* 단추: 상자 {x,y,w,h} + 글자. on = 눌린 듯(밝게), off = 흐리게 */
  V.button = function (v, b, label, o) {
    o = o || {};
    var dy = o.on ? 3 : 0;
    V.panel(v, b.x, b.y + 5, b.w, b.h, "rgba(70,36,12,.55)", null, 0, 16);
    V.panel(v, b.x, b.y + dy, b.w, b.h, o.off ? "#BBA88A" : (o.fill || "#F4C454"), "#6B3A14", 3, 16);
    V.text(v, label, b.x + b.w / 2, b.y + b.h / 2 + dy, o.size || Math.min(30, b.h * 0.42), o.off ? "#F1E6D2" : "#FFFDF4");
  };
  V.inside = function (p, b, pad) { pad = pad || 0; return !!p && p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad; };
  V.sfx = function (n) { if (window.LabKit && LabKit.sfx) LabKit.sfx(n); };
  V.shuffle = function (a, rng) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  /* 배경: 그림이 있으면 꽉 채우고, 없으면 지역 색 바탕 + 자리표시 이름(구석에 작게) */
  V.back = function (v, id, color, label) {
    if (V.has(id)) { v.back(id); return; }
    v.box(0, 0, 900, v.h, color || "#3B4A3A");
    var c = v.c; c.save(); c.fillStyle = "rgba(255,255,255,.07)";
    for (var y = 0; y < v.h; y += 60) for (var x = (y / 60) % 2 ? 30 : 0; x < 900; x += 60) c.fillRect(x, y, 30, 30);
    c.restore();
    V.text(v, "[그림 자리] " + (label || id), 450, v.h - 20, 15, "rgba(255,240,210,.75)", 700);
  };
  /* 단계 안내 띠(가운데) */
  V.banner = function (v, t, sub, k) {
    var a = Math.min(1, k * 3), y = v.h * 0.42, z = v.h > 950 ? 1.5 : 1;
    v.c.save(); v.c.globalAlpha = a; v.box(0, y - 58 * z, 900, (sub ? 124 : 100) * z, "rgba(24,14,6,.78)");
    /* 긴 제목(영어 등)은 판 폭(860) 안에 들도록 글자를 줄임 — measureText 도 번역된 글로 잼 */
    var fs = 44 * z; v.c.font = "800 " + fs + "px Pretendard, sans-serif"; var tw = v.c.measureText(t).width; if (tw > 860) fs = Math.max(24 * z, fs * 860 / tw);
    V.text(v, t, 450, y - (sub ? 12 : -2) * z, fs, "#FFE27A"); if (sub) V.text(v, sub, 450, y + 38 * z, 24 * z, "#FFF3D6", 700);
    v.c.restore();
  };
})();
