/* =========================================================
   천안 — 삼거리 호두 여행
   1판 천안삼거리: 여행자가 삼거리에 닿기 전에 알맞은 길(서울·경상도·전라도) 고르기
   2판 호두과자: 만드는 순서대로 카드 누르기
   3판 태극기: 괘 조각을 제자리에 맞추기 → 유관순 소개로 연결
   ========================================================= */
(function () {
  "use strict";
  var el = U.el;

  /* ---------------- 1판: 삼거리 길 안내 ---------------- */
  var ROADS = [
    { id: "seoul", name: "서울 길" },
    { id: "gyeongsang", name: "경상도 길" },
    { id: "jeolla", name: "전라도 길" }
  ];
  var TALK = {
    seoul: "서울로 가요!",
    gyeongsang: "경상도로 가요!",
    jeolla: "전라도로 가요!"
  };

  function roundRoads(api) {
    var TOTAL = 10;
    var n = 0, good = 0, current = null, walkTimer = null;

    var signs = el("div", { class: "choice-row" });
    var walker = el("div", { class: "walker" }, [
      api.img("cheonan_traveler", "여행자", "walker-pic"),
      api.img("cheonan_bundle", "보따리", "walker-bundle")
    ]);
    var talk = el("p", { class: "walker-talk", "aria-live": "polite" });
    var road = el("div", { class: "road-strip" }, [walker]);
    var count = el("p", { class: "center-text muted" });

    ROADS.forEach(function (r) {
      signs.appendChild(el("button", {
        class: "choice", type: "button", "data-road": r.id,
        onclick: function () { choose(r.id); }
      }, [api.img("cheonan_signpost", ""), r.name]));
    });

    api.area.appendChild(el("div", { class: "junction" }, [
      el("div", { class: "junction-top" }, [api.img("cheonan_willow", "버드나무", "deco"), el("strong", { text: "천안삼거리" }), api.img("cheonan_willow", "", "deco")]),
      signs, talk, road, count
    ]));

    function next() {
      if (n >= TOTAL) return api.finish(good * 10);
      n++;
      count.textContent = n + " / " + TOTAL + "번째 여행자";
      current = ROADS[Math.floor(Math.random() * 3)].id;
      talk.textContent = "“" + TALK[current] + "”";
      walker.style.transition = "none";
      walker.style.bottom = "0%";
      void walker.offsetWidth;
      var sec = Math.max(2.2, 4 - n * 0.18);   // 갈수록 조금 빨라짐
      walker.style.transition = "bottom " + sec + "s linear";
      walker.style.bottom = "70%";
      walkTimer = api.later(function () { miss(); }, sec * 1000);
    }

    function choose(id) {
      if (!current) return;
      clearTimeout(walkTimer);
      var ok = id === current;
      current = null;
      if (ok) { good++; api.toast("잘 보냈어요!", true); }
      else api.toast("앗, 다른 길이에요", false);
      api.later(next, 700);
    }

    function miss() {
      if (!current) return;
      current = null;
      api.toast("삼거리를 지나쳤어요", false);
      api.later(next, 700);
    }

    api.say("여행자가 가려는 고장의 길을 눌러 주세요!", "point");
    api.later(next, 600);
  }

  /* ---------------- 2판: 호두과자 순서 ---------------- */
  var BATCHES = [
    [
      { text: "틀에 반죽 붓기", img: "cheonan_dough" },
      { text: "호두와 팥소 넣기", img: "cheonan_redbean" },
      { text: "틀을 닫고 굽기", img: "cheonan_hodugwaja_mold" },
      { text: "호두과자 완성", img: "cheonan_hodugwaja" }
    ],
    [
      { text: "호두 깨기", img: "cheonan_walnut_cracked" },
      { text: "틀에 반죽 붓기", img: "cheonan_dough" },
      { text: "호두와 팥소 넣기", img: "cheonan_walnut_kernel" },
      { text: "틀을 닫고 굽기", img: "cheonan_hodugwaja_mold" },
      { text: "호두과자 완성", img: "cheonan_hodugwaja" }
    ]
  ];

  function roundBake(api) {
    var b = 0, mistakes = 0;

    function batch() {
      if (b >= BATCHES.length) return api.finish(Math.max(30, 100 - mistakes * 10));
      var steps = BATCHES[b];
      var nextIdx = 0;
      api.area.innerHTML = "";
      api.say((b + 1) + "번째 호두과자! 만드는 순서대로 눌러요.", "point");

      var slots = el("div", { class: "slot-row" });
      steps.forEach(function (s, i) { slots.appendChild(el("div", { class: "slot" }, [el("span", { class: "num", text: (i + 1) + "." })])); });
      var pool = el("div", { class: "choice-row" });
      U.shuffle(steps.map(function (s, i) { return i; })).forEach(function (i) {
        var s = steps[i];
        var btn = el("button", { class: "choice", type: "button" }, [api.img(s.img, ""), s.text]);
        btn.addEventListener("click", function () {
          if (btn.disabled) return;
          if (i === nextIdx) {
            btn.disabled = true;
            btn.classList.add("right");
            var slot = slots.children[nextIdx];
            slot.classList.add("filled");
            slot.appendChild(document.createTextNode(s.text));
            nextIdx++;
            if (nextIdx === steps.length) {
              api.toast("고소한 호두과자 완성!", true);
              b++;
              api.later(batch, 1000);
            }
          } else {
            mistakes++;
            btn.classList.add("wrong");
            api.later(function () { btn.classList.remove("wrong"); }, 400);
            api.toast("순서를 다시 생각해 봐요", false);
          }
        });
        pool.appendChild(btn);
      });
      api.area.appendChild(slots);
      api.area.appendChild(pool);
    }
    batch();
  }

  /* ---------------- 3판: 태극기 조각 ---------------- */
  var SLOTS = [
    { id: "geon", x: 24.6, y: 24.6 },
    { id: "gam", x: 75.4, y: 24.6 },
    { id: "ri", x: 24.6, y: 75.4 },
    { id: "gon", x: 75.4, y: 75.4 }
  ];

  function roundFlag(api) {
    var picked = null, wrong = 0, done = 0;

    var flag = el("div", { class: "flag-board" }, [api.img("common_taegukgi_blank", "괘가 빠진 태극기", "flag-base")]);
    SLOTS.forEach(function (s) {
      var b = el("button", {
        class: "flag-slot", type: "button", "aria-label": "빈 자리",
        style: "left:" + s.x + "%;top:" + s.y + "%"
      });
      b.addEventListener("click", function () { place(s, b); });
      flag.appendChild(b);
    });

    var pieces = el("div", { class: "choice-row" });
    U.shuffle(SLOTS).forEach(function (s) {
      var p = el("button", { class: "choice gwae", type: "button", "aria-label": "괘 조각" }, [api.img("common_gwae_" + s.id + "_icon", "괘 조각")]);
      p.addEventListener("click", function () {
        if (p.disabled) return;
        Array.prototype.forEach.call(pieces.children, function (c) { c.classList.remove("selected"); });
        p.classList.add("selected");
        picked = { id: s.id, btn: p };
        api.say("이제 태극기의 알맞은 빈 자리를 눌러요.", "point");
      });
      pieces.appendChild(p);
    });

    var ref = el("details", { class: "hint-box" }, [
      el("summary", { text: "힌트: 완성된 태극기 보기" }),
      api.img("common_taegukgi", "완성된 태극기", "flag-ref")
    ]);

    api.area.appendChild(flag);
    api.area.appendChild(pieces);
    api.area.appendChild(ref);
    api.say("조각을 먼저 고르고, 태극기의 빈 자리를 눌러요.", "point");

    function place(slot, btn) {
      if (!picked) { api.toast("먼저 아래 조각을 골라요", false); return; }
      if (btn.disabled) return;
      if (picked.id === slot.id) {
        btn.disabled = true;
        btn.classList.add("filled");
        flag.appendChild(api.img("common_gwae_" + slot.id, "", "flag-piece"));
        picked.btn.disabled = true;
        picked.btn.classList.remove("selected");
        picked = null;
        done++;
        api.toast("딱 맞아요!", true);
        if (done === 4) finishFlag();
      } else {
        wrong++;
        api.toast("다른 자리에 맞춰 봐요", false);
      }
    }

    function finishFlag() {
      api.say("태극기 완성! 천안에서 태어난 유관순 열사는 고향 사람들과 함께 독립 만세 운동을 이끈 독립운동가예요.", "cheer");
      api.area.appendChild(el("div", { class: "btn-row center" }, [
        el("button", { class: "btn primary big", type: "button", text: "다 했어요", onclick: function () { api.finish(Math.max(40, 100 - wrong * 15)); } })
      ]));
    }
  }

  window.GAMES = window.GAMES || {};
  window.GAMES.cheonan = {
    rounds: [
      { title: "천안삼거리 길 안내", howto: "여행자가 가려는 고장의 길을 삼거리에 닿기 전에 눌러요.", start: roundRoads },
      { title: "호두과자 만들기", howto: "호두과자를 만드는 순서대로 카드를 눌러요.", start: roundBake },
      { title: "태극기 완성하기", howto: "괘 조각을 골라 태극기의 알맞은 자리에 놓아요.", start: roundFlag }
    ]
  };
})();
