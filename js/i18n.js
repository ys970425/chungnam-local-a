/* 한국어 / English 바꾸기 (2026-12-25)
 * data/i18n_en.js(window.I18N_EN, 코덱스 PR #49 목록)의 ko → en 을 써서 화면 글자를 바꿈.
 * - DOM 글자·속성(title·aria-label·placeholder·alt)·문서 제목, 그리고 캔버스에 그리는 글자(fillText)까지.
 * - {token} 이 든 format.* 문장은 틀로 맞춰 바꿈(안의 값도 다시 번역).
 * - 고른 말은 localStorage "lang" 에 기억. 주소에 ?lang=en / ?lang=ko 를 붙여도 됨(검사용).
 * - 게임 규칙·저장 값은 바꾸지 않음. 원래 한국어는 기억해 두었다가 되돌릴 때 그대로 돌려놓음. */
(function () {
  "use strict";
  var CAT = window.I18N_EN || {};
  var KEY = "lang";
  var norm = function (s) { return String(s).replace(/\s+/g, " ").trim(); };
  var dict = Object.create(null), forms = [];
  Object.keys(CAT).forEach(function (k) {
    var r = CAT[k]; if (!r || !r.ko || !r.en) return;
    var ko = norm(r.ko);
    if (/\{[a-zA-Z]+\}/.test(ko)) {
      var names = [];
      var re = ko.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{([a-zA-Z]+)\\?\}/g, function (_, n) { names.push(n); return /^(n|a|b|round|total|points|seconds|max)$/.test(n) ? "(\\d+)" : "(.+?)"; });   // 숫자 자리는 숫자만
      try { forms.push({ re: new RegExp("^" + re + "$"), names: names, en: r.en }); } catch (e) { /* 틀이 안 맞는 줄은 건너뜀 */ }
    } else if (!(ko in dict)) dict[ko] = r.en;
  });
  forms.sort(function (a, b) { return b.re.source.length - a.re.source.length; });

  var cache = new Map(), misses = new Set();   // misses: 영어가 없던 한국어(검사용, I18N.misses())
  function tr(s, depth) {
    if (s == null) return s;
    var raw = String(s), key = norm(raw);
    if (!key || !/[가-힣]/.test(key)) return raw;
    if (cache.has(key)) return cache.get(key);
    var out = dict[key];
    if (out == null && (depth || 0) < 3) {
      for (var i = 0; i < forms.length && out == null; i++) {
        var m = forms[i].re.exec(key); if (!m) continue;
        var f = forms[i], val = {};
        f.names.forEach(function (n, j) { val[n] = tr(m[j + 1], (depth || 0) + 1); });
        out = f.en.replace(/\{([a-zA-Z]+)\}/g, function (_, n) { return n in val ? val[n] : _; });
      }
      // 이어 붙인 글("A · B", "A — B", 줄바꿈)은 토막마다 바꿈
      if (out == null && /( · | — |\n| \/ )/.test(raw)) {
        var parts = raw.split(/( · | — |\n| \/ )/), hit = false;
        parts = parts.map(function (p, j) { if (j % 2) return p; var t = tr(p, (depth || 0) + 1); if (t !== p) hit = true; return t; });
        if (hit) out = parts.join("");
      }
      // 여러 문장을 이은 글(엔딩 이야기 = 끝말 + 판마다 사실)은 문장마다 바꿈
      if (out == null && /[.!?]\s+\S/.test(key)) {
        var ss = key.split(/(?<=[.!?])\s+/), hit2 = false;
        ss = ss.map(function (p) { var t = tr(p, (depth || 0) + 1); if (t !== p) hit2 = true; return t; });
        if (hit2) out = ss.join(" ");
      }
    }
    if (out == null) { out = raw; if (!depth && misses.size < 2000) misses.add(key); }
    else { var lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0]; out = lead + out + tail; }
    if (cache.size > 5000) cache.clear();
    cache.set(key, out);
    return out;
  }

  var qs = /[?&]lang=(en|ko)\b/.exec(location.search || "");
  var lang = "ko";
  try { lang = qs ? qs[1] : (localStorage.getItem(KEY) || "ko"); if (qs) localStorage.setItem(KEY, lang); } catch (e) { lang = qs ? qs[1] : "ko"; }
  var on = function () { return lang === "en"; };

  // 캔버스 글자: 그릴 때 바꿈(재기도 같은 글로 재야 칸이 맞음)
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P && !P.__i18n) {
    P.__i18n = true;
    ["fillText", "strokeText", "measureText"].forEach(function (name) {
      var orig = P[name];
      P[name] = function (text) {
        if (on() && typeof text === "string") { var a = Array.prototype.slice.call(arguments); a[0] = tr(text); return orig.apply(this, a); }
        return orig.apply(this, arguments);
      };
    });
  }

  // DOM: 원래 한국어를 기억해 두고 바꿈/되돌림
  var mem = new WeakMap(), ATTRS = ["title", "aria-label", "placeholder", "alt"];
  function skip(n) { var e = n.nodeType === 1 ? n : n.parentNode; return !e || (e.closest && e.closest("script,style,textarea,[data-i18n-skip],[contenteditable=true]")); }
  function doText(n) {
    if (skip(n)) return;
    var m = mem.get(n), v = n.nodeValue;
    if (on()) {
      if (m && v === m.en) return;
      if (!/[가-힣]/.test(v)) return;
      var en = tr(v); if (en === v) return;
      mem.set(n, { ko: v, en: en }); n.nodeValue = en;
    } else if (m && v === m.en) { n.nodeValue = m.ko; mem.delete(n); }
  }
  function doAttrs(e) {
    if (skip(e)) return;
    var m = mem.get(e) || {};
    ATTRS.forEach(function (a) {
      if (!e.hasAttribute(a)) return;
      var v = e.getAttribute(a), s = m[a];
      if (on()) {
        if (s && v === s.en) return;
        if (!/[가-힣]/.test(v)) return;
        var en = tr(v); if (en === v) return;
        m[a] = { ko: v, en: en }; e.setAttribute(a, en);
      } else if (s && v === s.en) { e.setAttribute(a, s.ko); delete m[a]; }
    });
    mem.set(e, m);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) doAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  var titleKo = null;
  function doTitle() {
    if (titleKo == null) titleKo = document.title;
    document.title = on() ? tr(titleKo) : titleKo;
  }
  // 글 길이가 바뀌면 화면의 글 맞추기(engine.js fitTitle·fitBody 는 resize 때 다시 잼)를 한 번 다시 부름
  var refitT = 0;
  function refit() { clearTimeout(refitT); refitT = setTimeout(function () { try { window.dispatchEvent(new Event("resize")); } catch (e) { /* 옛 브라우저 */ } }, 60); }
  var obs = window.MutationObserver && new MutationObserver(function (list) {
    if (!on()) return;
    var changed = false;
    // 제목 띠(.win-title)의 글이 바뀔 때만 다시 맞춤(시간·점수처럼 자주 바뀌는 글로 resize 를 자꾸 부르지 않게)
    var inTitle = function (n) { var e = n.nodeType === 1 ? n : n.parentNode; return !!(e && e.closest && (e.closest(".win-title") || (e.querySelector && e.querySelector(".win-title")))); };
    list.forEach(function (r) {
      if (r.type === "characterData") { doText(r.target); if (inTitle(r.target)) changed = true; }
      else if (r.type === "attributes") doAttrs(r.target);
      else r.addedNodes.forEach(function (n) { if (n.nodeType === 1 || n.nodeType === 3) { walk(n); if (inTitle(n)) changed = true; } });
    });
    if (changed) refit();
  });

  function button() {
    var inner = false; try { inner = window.self !== window.top && !!(window.parent.I18N); } catch (e) { inner = false; }
    if (inner) return;   // 바깥 화면에 이미 단추가 있으면(틀 안 게임) 바깥 단추만
    var b = document.createElement("button");
    b.type = "button"; b.className = "lang-btn"; b.setAttribute("data-i18n-skip", "");
    b.setAttribute("aria-label", "언어 바꾸기 / Change language");
    b.innerHTML = '<span data-l="ko">한국어</span> / <span data-l="en">English</span>';
    b.addEventListener("click", function () { set(on() ? "ko" : "en"); });
    document.body.appendChild(b);
    paint(b);
  }
  function paint(b) {
    b = b || document.querySelector(".lang-btn"); if (!b) return;
    b.setAttribute("aria-pressed", on() ? "true" : "false");
    Array.prototype.forEach.call(b.querySelectorAll("span"), function (s) { s.classList.toggle("on", s.getAttribute("data-l") === lang); });
  }
  function frames(fn) { Array.prototype.forEach.call(document.querySelectorAll("iframe"), function (f) { try { fn(f.contentWindow); } catch (e) { /* 다른 출처 틀 */ } }); }
  function set(l) {
    lang = l === "en" ? "en" : "ko";
    try { localStorage.setItem(KEY, lang); } catch (e) { /* 저장 안 되면 이번 화면만 */ }
    document.documentElement.lang = lang;
    walk(document.body); doTitle(); paint(); refit();
    frames(function (w) { if (w.I18N && w.I18N.set) w.I18N.set(lang); });
  }
  window.I18N = { tr: tr, set: set, lang: function () { return lang; }, misses: function () { return Array.from(misses); } };

  var css = ".lang-btn{position:fixed;z-index:9999;top:8px;right:8px;padding:6px 10px;border:2px solid #f6e7b8;border-radius:10px;"
    + "background:#1f2f4bdd;color:#c9d6ea;font:700 14px/1.1 'Galmuri11',sans-serif;cursor:pointer;letter-spacing:0}"
    + ".lang-btn .on{color:#fff6b8;text-decoration:underline}.lang-btn:focus-visible{outline:3px solid #fff}"
    + "@media(max-width:520px){.lang-btn{top:6px;right:6px;padding:5px 8px;font-size:12px}}"
    // 게임 화면: 오른쪽 위에 전체화면(right 8)·소리(right 62) 단추가 있음 → 그 왼쪽
    + "body.i18n-game .lang-btn{top:12px;right:118px}"
    + "body.i18n-game:has(.demo-next) .lang-btn{top:62px;right:8px}"   // 검사(test=1) 때 보이는 '다음 게임' 단추와 겹치지 않게
    // 12-25 [27]: 게임을 하는 동안(일시정지 단추가 있을 때)은 숨김 → 위쪽 줄(하트·점수)을 가리지 않음. 언어는 일시정지 메뉴에서 바꿈
    + "body.i18n-game:has(.pause-btn) .lang-btn{display:none}"
    + ".pause-lang{display:block;margin:14px auto 0;min-width:10em}"
    // 홈 좁은 화면: 제목이 가운데 위에 있어 단추와 겹침 → 제목을 조금 내림
    + "@media(max-width:899px){body.home .title-ribbon{padding-top:30px}}";
  function boot() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    document.documentElement.lang = lang;
    if (document.querySelector(".game-page") || /game\.html$|lab\.html$/.test(location.pathname)) document.body.classList.add("i18n-game");
    button();
    if (on()) { walk(document.body); doTitle(); refit(); }
    if (obs) obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
