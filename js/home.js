/* =========================================================
   첫 화면 꾸미기: 제목 영역 안내 토끼 + 열린 고장 4곳 소개 카드
   - 카드 내용은 data/regions.js 에서 가져옴(지역 배지, 게임 이름, 소재 3개)
   - 카드에 마우스를 올리거나 Tab 으로 오면 지도에서 그 고장이 떠오름
   ========================================================= */
(function () {
  "use strict";
  if (!window.U) return;
  var el = U.el;

  // 제목 영역: 안내 토끼(GPT 그림이 오면 manifest 가 그쪽을 가리킴), 배경 그림
  var guideBox = document.getElementById("hero-guide");
  if (guideBox) guideBox.appendChild(U.img("guide_wave", ""));
  var hero = document.getElementById("hero");
  // 제목 뒤에 열린 4곳의 배경 그림을 띠로 이어 붙임
  // (CSS 변수 안의 url 은 브라우저마다 기준 경로가 달라서, 그림 주소는 요소에 바로 넣음)
  if (hero) {
    var strip = el("div", { class: "hero-strip", "aria-hidden": "true" });
    (window.REGIONS || []).filter(function (r) { return r.active; }).forEach(function (r) {
      var p = U.assetPath("bg_" + r.id);
      strip.appendChild(el("span", { style: p ? "background-image:url(\"" + p + "\")" : "background:" + r.color }));
    });
    hero.insertBefore(strip, hero.firstChild);
  }

  // 열린 고장 소개 카드
  var box = document.getElementById("region-cards");
  if (!box) return;
  (window.REGIONS || []).filter(function (r) { return r.active; }).forEach(function (r) {
    var bg = U.assetPath("bg_" + r.id);
    var icons = el("span", { class: "rc-icons" });
    (r.topics || []).forEach(function (t) {
      if (t.icon) icons.appendChild(U.img(t.icon, "", "rc-icon"));
    });
    var a = el("a", {
      class: "region-card",
      href: "game.html?region=" + encodeURIComponent(r.id),
      "aria-label": r.name + ", " + r.gameName + " 게임 시작",
      style: "--c:" + r.color
    }, [
      el("span", { class: "rc-top", style: bg ? "background-image:url(\"" + bg + "\")" : "" }, [U.img("badge_" + r.id, "", "rc-badge")]),
      el("span", { class: "rc-body" }, [
        el("span", { class: "rc-name", text: r.name }),
        el("span", { class: "rc-game", text: r.gameName }),
        el("span", { class: "rc-line", text: (r.topics || []).map(function (t) { return t.title; }).join(" · ") }),
        icons
      ])
    ]);
    function hi() { if (window.MapUI) window.MapUI.show(r.id); }
    a.addEventListener("mouseenter", hi);
    a.addEventListener("focus", hi);
    box.appendChild(a);
  });
})();
