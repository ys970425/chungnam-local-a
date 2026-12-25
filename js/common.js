/* =========================================================
   공통 도구 (모든 화면에서 씀)
   - U.el()      : 요소 만들기
   - U.img()     : 에셋 ID로 그림 만들기(assets/img/manifest.js 사용)
   - U.shuffle() : 섞기
   - Nick        : 무작위 별명(형용사 + 충남 소재 낱말, 브라우저에 유지)
   ========================================================= */
(function () {
  "use strict";

  var U = {};

  /* 요소 만들기: U.el("div", {class:"a", text:"글"}, [자식...]) */
  U.el = function (tag, attrs, children) {
    var e = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === undefined || v === null || v === false) return;
      if (k === "text") e.textContent = v;
      else if (k === "class") e.className = v;
      else if (k === "style") e.style.cssText = v;
      else if (k.indexOf("on") === 0 && typeof v === "function") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    (children || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return e;
  };

  /* 관리자 켬(이 기기): admin.html 에서 강제 진행을 켜면 localStorage "a_force_next" = "1" (js/settings.js 와 같은 열쇠) */
  U.adminOn = function () {
    try { return window.localStorage.getItem("a_force_next") === "1"; } catch (e) { return false; }
  };

  /* 에셋 ID → 파일 경로. 없으면 null */
  U.assetPath = function (id) {
    var m = window.ASSET_MANIFEST || {};
    id = (U.SKIN && U.SKIN[id]) || id;   // 13차: 판마다 다른 지역 그림으로 바꿔 끼움(round.skin, engine.js)
    // 12-23: "새그림|임시그림" = manifest 에 있는 앞의 것(v13 그림이 오면 저절로 바뀜)
    if (id && id.indexOf("|") > 0) { var ks = id.split("|"); for (var i = 0; i < ks.length; i++) if (m[ks[i]]) return m[ks[i]]; return null; }
    return m[id] || null;
  };

  /* 에셋 ID로 <img>. 파일이 없거나 안 열리면 빈 칸으로(2026-12-19: 아이들에게 파일 이름이 보이지 않게 이름은 title 에만) */
  // 12-26 [38]: 여러 칸이 가로로 이어진 그림(시트)은 첫 칸만 비율대로(통째로 줄이면 납작해짐). 칸 수 = 각 게임 sheets 표(tools/item_sheets.py)
  U.SHEET_FRAMES = { v13_birds_flock: 4, v13_birds_obstacles: 3, v13_birds_player: 4, v13_chestnut_bag: 3, v13_chestnut_guest: 4, v13_chestnut_nut: 6, v13_chestnut_stove: 3,
    v13_dive_life: 5, v13_ferry_boat: 3, v13_ferry_branch: 2, v13_ferry_wake: 2, v13_fish_bobber: 4, v13_fish_rod: 3, v13_fish_species: 5, v13_gate_guard: 6,
    v13_gf_bomb: 3, v13_gf_rabbit: 8, v13_gf_tiles: 4, v13_harvest_cards: 6, v13_harvest_field: 8, v13_harvest_weather: 6, v13_memory_cards: 13, v13_mosi_steps: 9,
    v13_petals_drop: 3, v13_salt_themes: 3, v13_salt_tiles: 5, v13_soko_goal: 4, v13_td_animals: 3, v13_td_towers: 3, v13_watch_chick: 2, v13_watch_cover: 4,
    v13_watch_mother: 3, v13_watch_rabbit: 6, v13_gf_items: 3, v13_td_shots: 3, v13_dive_swim: 4, v13_ns_path_lit: 4 };
  U.img = function (id, alt, cls) {
    var path = U.assetPath(id);
    if (!path) {
      return U.el("span", { class: "asset-missing " + (cls || ""), title: id, "data-asset": id });
    }
    var nf = U.SHEET_FRAMES[id];
    if (nf > 1) {
      var cv = U.el("canvas", { class: "pixel sheet-frame " + (cls || ""), "data-asset": id, role: "img", "aria-label": alt || "", title: alt || "" });
      cv.width = cv.height = 128;
      var src = new Image();
      src.onload = function () {
        var fw = src.width / nf, s = Math.min(128 / fw, 128 / src.height), w = fw * s, h = src.height * s, x = cv.getContext("2d");
        x.imageSmoothingEnabled = fw > 128;
        x.drawImage(src, 1, 0, fw - 2, src.height, (128 - w) / 2, (128 - h) / 2, w, h);
      };
      src.src = path;
      return cv;
    }
    var im = U.el("img", { src: path, alt: alt || "", class: "pixel " + (cls || ""), "data-asset": id, draggable: "false" });
    im.addEventListener("error", function () {
      var s = U.el("span", { class: "asset-missing " + (cls || ""), title: id, "data-asset": id });
      if (im.parentNode) im.parentNode.replaceChild(s, im);
    });
    return im;
  };

  U.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  U.rand = function (min, max) { return min + Math.random() * (max - min); };
  U.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* 주소의 ?region=... 읽기 */
  U.param = function (name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(location.search);
    return m ? decodeURIComponent(m[1]) : "";
  };

  /* 브라우저 저장소(안 되면 메모리에만) */
  var mem = {};
  U.load = function (key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) {
      return key in mem ? mem[key] : fallback;
    }
  };
  U.save = function (key, value) {
    mem[key] = value;
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가: 메모리만 */ }
  };

  /* ---------------- 별명(6차) ----------------
     - 직접 쓰기: 한글·영어·숫자만, 2~8자, 띄어쓰기 없음(db/005_a_nickname.sql 서버 검사와 같은 규칙)
     - 금칙어(js/filter.js)·학교/학년·긴 숫자(전화번호)는 막음
     - 비워 두면 자동 별명: 형용사 + 충남 소재 낱말 + 두 자리 숫자(붙여 씀, 8자 이하). 예) 명랑한사과84
     - 한 번 정하면 이 기기(localStorage)에 기억 */
  var Nick = {};
  Nick.ADJ = ["고소한", "반짝이는", "따뜻한", "씩씩한", "상냥한", "튼튼한", "날쌘", "부지런한",
              "즐거운", "용감한", "포근한", "명랑한", "똑똑한", "든든한", "싱그러운", "느긋한"];
  Nick.NOUN = ["호두", "호두과자", "사과", "황새", "온천", "은행잎", "돌담", "초가집",
               "대하", "새조개", "한우", "새우젓", "김", "옹기", "보따리", "버드나무"];
  Nick.KEY = "a_nickname";
  Nick.MIN = 2;
  Nick.MAX = 8;
  Nick.PATTERN = /^[가-힣A-Za-z0-9]{2,8}$/;
  /* 자동 별명: 8자를 넘는 조합은 다시 뽑음 */
  Nick.make = function () {
    for (var i = 0; i < 50; i++) {
      var a = Nick.ADJ[Math.floor(Math.random() * Nick.ADJ.length)];
      var n = Nick.NOUN[Math.floor(Math.random() * Nick.NOUN.length)];
      var d = String(Math.floor(Math.random() * 90) + 10);
      var s = a + n + d;
      if (s.length <= Nick.MAX) return s;
    }
    return "명랑한사과" + String(Math.floor(Math.random() * 90) + 10);
  };
  /* 별명 검사 → { ok:true } 또는 { ok:false, reason:"아이에게 보여 줄 말" } (tests.html 에서도 씀) */
  Nick.check = function (s) {
    if (typeof s !== "string") return { ok: false, reason: "별명을 써 주세요." };
    s = s.trim();
    if (/\s/.test(s)) return { ok: false, reason: "띄어쓰기 없이 써 주세요." };
    if (s.length < Nick.MIN) return { ok: false, reason: "별명은 2자 이상이에요." };
    if (s.length > Nick.MAX) return { ok: false, reason: "별명은 8자까지예요." };
    if (!Nick.PATTERN.test(s)) return { ok: false, reason: "한글·영어·숫자만 쓸 수 있어요." };
    if (/[0-9]{5,}/.test(s)) return { ok: false, reason: "전화번호 같은 긴 숫자는 쓰지 마세요." };
    if (/학교|학년|초등|중학|[0-9]반/.test(s)) return { ok: false, reason: "학교·학년·반은 쓰지 마세요." };
    if (window.Filter) {
      var f = window.Filter.check(s);
      if (!f.ok) return { ok: false, reason: /고운 말/.test(f.reason) ? "고운 말로 다시 지어 볼까요?" : f.reason };
    }
    return { ok: true };
  };
  Nick.isValid = function (s) { return Nick.check(s).ok; };
  Nick.get = function () {
    var v = U.load(Nick.KEY, null);
    if (!Nick.isValid(v)) {
      v = Nick.make();
      U.save(Nick.KEY, v);
    }
    return v;
  };
  /* 이미 정해 둔 별명이 있는지(첫 화면에서 입력 칸을 미리 채울 때) */
  Nick.saved = function () {
    var v = U.load(Nick.KEY, null);
    return Nick.isValid(v) ? v : "";
  };
  /* 별명 정하기: 비었으면 자동 별명. 결과 { ok, nickname, reason } */
  Nick.set = function (s) {
    s = String(s || "").trim();
    if (!s) s = Nick.make();
    var c = Nick.check(s);
    if (!c.ok) return { ok: false, reason: c.reason };
    U.save(Nick.KEY, s);
    return { ok: true, nickname: s };
  };
  Nick.renew = function () {
    var v = Nick.make();
    U.save(Nick.KEY, v);
    return v;
  };

  /* ---------------- 난이도(8차) ----------------
     beginner(초급) / normal(중급) / hard(고급). 이 기기에 기억. 주소의 level=… 가 있으면 그것이 먼저(확인·스크린샷용).
     판마다 값은 data/missions.js 의 levels 한 곳에서 고침 */
  var Level = { KEY: "a_level", LIST: ["beginner", "normal", "hard"], NAME: { beginner: "초급", normal: "중급", hard: "고급" } };
  Level.valid = function (v) { return Level.LIST.indexOf(v) >= 0; };
  Level.get = function () {
    var m = /[?&#]level=(beginner|normal|hard)\b/.exec(String(location.search) + String(location.hash));
    if (m) return m[1];
    var v = U.load(Level.KEY, "normal");
    return Level.valid(v) ? v : "normal";
  };
  Level.set = function (v) { if (Level.valid(v)) U.save(Level.KEY, v); return Level.get(); };

  window.U = U;
  window.Nick = Nick;
  window.Level = Level;
})();
