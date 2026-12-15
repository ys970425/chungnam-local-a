/* =========================================================
   강제 진행(시연용) 설정 — 6차
   켜지는 경우(하나라도):
     1) 주소에 ?demo=1 (또는 #demo=1)
     2) 서버 설정 a_settings.force_next = true (db/006, 관리자가 admin.html 에서 바꿈)
     3) 서버에서 못 읽으면(표 없음·점검 중·확인 모드) 이 기기 설정 localStorage "a_force_next" = true
   켜져 있으면 <body class="force-on"> → 게임 화면의 "다음 판 ▶", "건너뛰기" 단추가 보임
   쓰는 법: ForceNext.load().then(function (on) { ... }); ForceNext.on; ForceNext.setLocal(true)
   ========================================================= */
(function () {
  "use strict";
  var KEY = "a_force_next";

  function demoInUrl() {
    return /[?&#]demo=1(?:[&#]|$)/.test(String(location.search) + String(location.hash));
  }
  function localOn() {
    try { return window.localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function apply(on, source) {
    F.on = !!on;
    F.source = source;
    if (document.body) document.body.classList.toggle("force-on", F.on);
    return F.on;
  }

  var F = {
    on: false,
    source: "none",
    load: function () {
      if (demoInUrl()) return Promise.resolve(apply(true, "demo"));
      apply(localOn(), "local");          // 먼저 이 기기 설정으로 바로 보여 줌
      if (!window.Store || !Store.getSetting) return Promise.resolve(F.on);
      return Store.getSetting("force_next").then(function (r) {
        if (r && r.ok) return apply(r.value === true || r.value === "true", "server");
        return F.on;
      });
    },
    setLocal: function (on) {
      try { window.localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { /* 저장 불가 */ }
      if (!demoInUrl()) apply(on, "local");
    },
    localOn: localOn,
    demoInUrl: demoInUrl
  };
  window.ForceNext = F;
})();
