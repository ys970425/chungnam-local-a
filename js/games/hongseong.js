/* =========================================================
   홍성 — 바다와 토굴 맛 여행
   1판 남당항 나누기: 대하 / 새조개 / 새우젓용 작은 새우를 알맞은 곳에
       (대하와 새우젓용 작은 새우는 다른 것)
   2판 토굴 옮기기: 햇볕에 데워지기 전에 새우젓 항아리를 서늘한 토굴로
       (제안의 "토굴 숙성 온도 맞추기"를 바꿈 — 아산 2판 "물 온도 맞추기"와 겹치지 않게,
        자료 문장 "산속에 만든 서늘한 굴에 보관"을 그대로 놀이로 만듦)
   3판 한우 돌보기: 한우가 바라는 것(건초·물·쓰다듬기)을 골라 주기
   ========================================================= */
(function () {
  "use strict";
  var el = U.el;

  /* ---------------- 1판: 남당항 나누기 ---------------- */
  var KINDS = [
    { id: "daeha", img: "hongseong_daeha", bin: "대하", sub: "가을 남당항" },
    { id: "saejogae", img: "hongseong_saejogae", bin: "새조개", sub: "겨울 남당항" },
    { id: "shrimp", img: "hongseong_small_shrimp", bin: "작은 새우", sub: "새우젓 항아리" }
  ];

  function roundSort(api) {
    var CRATES = 3, PER = 6, c = 0, wrong = 0, picked = null;

    var info = el("p", { class: "center-text" });
    var crate = el("div", { class: "crate-items" });
    var bins = el("div", { class: "choice-row bins" });
    KINDS.forEach(function (k) {
      var b = el("button", { class: "choice bin", type: "button" }, [
        api.img(k.id === "shrimp" ? "hongseong_onggi" : "hongseong_fish_crate", ""),
        el("span", { text: k.bin }), el("small", { text: k.sub })
      ]);
      b.addEventListener("click", function () { drop(k.id, b); });
      bins.appendChild(b);
    });
    api.area.appendChild(info);
    api.area.appendChild(el("div", { class: "crate-box" }, [api.img("hongseong_boat", "배", "deco"), crate]));
    api.area.appendChild(bins);

    function fillCrate() {
      if (c >= CRATES) return api.finish(Math.max(30, 100 - wrong * 5));
      c++;
      crate.innerHTML = "";
      picked = null;
      info.textContent = c + " / " + CRATES + "번째 상자";
      var list = [];
      for (var i = 0; i < PER; i++) list.push(KINDS[i % 3]);
      U.shuffle(list).forEach(function (k) {
        var it = el("button", { class: "choice sea-item", type: "button", "aria-label": k.bin }, [api.img(k.img, k.bin)]);
        it._kind = k.id;
        it.addEventListener("click", function () {
          Array.prototype.forEach.call(crate.children, function (x) { x.classList.remove("selected"); });
          it.classList.add("selected");
          picked = it;
        });
        crate.appendChild(it);
      });
    }
    function drop(id, bin) {
      if (!picked) { api.toast("먼저 상자에서 하나를 골라요", false); return; }
      if (picked._kind === id) {
        crate.removeChild(picked);
        picked = null;
        bin.classList.add("right");
        api.later(function () { bin.classList.remove("right"); }, 300);
        if (!crate.children.length) { api.toast("상자 정리 끝!", true); api.later(fillCrate, 700); }
      } else {
        wrong++;
        api.toast("다른 곳에 넣어 봐요", false);
      }
    }
    api.say("상자에서 하나를 고르고, 알맞은 곳을 눌러요. 대하와 새우젓용 작은 새우는 달라요!", "point");
    fillCrate();
  }

  /* ---------------- 2판: 토굴 옮기기 ---------------- */
  function roundTogul(api) {
    var TOTAL = 8, made = 0, saved = 0, lost = 0;
    var sun = el("div", { class: "sun-yard" });
    var cave = el("div", { class: "togul" }, [api.img("hongseong_togul_door", "토굴 입구", "togul-door"), el("div", { class: "togul-shelf" })]);
    var info = el("p", { class: "center-text", text: "토굴에 넣은 항아리 0" });
    api.area.appendChild(info);
    api.area.appendChild(el("div", { class: "togul-scene" }, [el("div", { class: "yard-wrap" }, [el("p", { class: "yard-label", text: "☀ 햇볕 마당" }), sun]), cave]));

    function newJar() {
      if (made >= TOTAL) return;
      made++;
      var heat = 0;
      var bar = el("span");
      var jar = el("button", { class: "jar", type: "button", "aria-label": "새우젓 항아리" }, [api.img("hongseong_onggi", "항아리"), el("span", { class: "heat" }, [bar])]);
      var t = setInterval(function () {
        heat += 1;
        bar.style.width = (heat * 10) + "%";
        if (heat >= 10) {
          clearInterval(t);
          if (jar.parentNode === sun) {
            sun.removeChild(jar);
            lost++;
            api.toast("너무 따뜻해졌어요", false);
            done();
          }
        }
      }, 700);
      jar.addEventListener("click", function () {
        if (jar.parentNode !== sun) return;
        clearInterval(t);
        sun.removeChild(jar);
        jar.disabled = true;
        jar.classList.add("cool");
        cave.lastChild.appendChild(jar);
        saved++;
        info.textContent = "토굴에 넣은 항아리 " + saved;
        api.toast("서늘한 토굴로 쏙!", true);
        done();
      });
      sun.appendChild(jar);
      // 판이 끝나면 멈추도록
      stops.push(function () { clearInterval(t); });
    }
    var stops = [];
    function done() {
      if (saved + lost >= TOTAL) {
        stops.forEach(function (f) { f(); });
        api.say("광천에서는 산속에 만든 서늘한 굴에 새우젓을 보관해 맛있게 익혀요.", "cheer");
        api.later(function () { api.finish(Math.round(saved / TOTAL * 100)); }, 1600);
      }
    }
    api.say("햇볕 아래 항아리가 데워지기 전에 눌러서 서늘한 토굴로 옮겨요!", "point");
    newJar();
    api.every(newJar, 2600);
  }

  /* ---------------- 3판: 한우 돌보기 ---------------- */
  var NEEDS = [
    { id: "hay", word: "배고파요", tool: "건초 주기", img: "hongseong_hay" },
    { id: "water", word: "목말라요", tool: "물 주기", img: "hongseong_trough" },
    { id: "pet", word: "심심해요", tool: "쓰다듬기", img: "icon_heart" }
  ];

  function roundCows(api) {
    var served = 0, missed = 0, tool = null;
    var cows = [
      { name: "어미 한우", img: "hongseong_hanwoo", need: null, since: 0 },
      { name: "송아지", img: "hongseong_calf", need: null, since: 0 }
    ];
    var info = el("p", { class: "center-text", text: "돌봐 준 횟수 0" });
    var pen = el("div", { class: "pen" });
    cows.forEach(function (c) {
      c.bubble = el("span", { class: "need", hidden: true });
      c.btn = el("button", { class: "cow", type: "button", "aria-label": c.name }, [c.bubble, api.img(c.img, c.name), el("span", { class: "cow-name", text: c.name })]);
      c.btn.addEventListener("click", function () { give(c); });
      pen.appendChild(c.btn);
    });
    var tools = el("div", { class: "choice-row" });
    NEEDS.forEach(function (n) {
      var b = el("button", { class: "choice", type: "button" }, [api.img(n.img, ""), n.tool]);
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(tools.children, function (x) { x.classList.remove("selected"); });
        b.classList.add("selected");
        tool = n.id;
      });
      tools.appendChild(b);
    });
    api.area.appendChild(info);
    api.area.appendChild(pen);
    api.area.appendChild(tools);

    function setNeed(c, n) {
      c.need = n;
      c.since = Date.now();
      c.bubble.hidden = !n;
      c.bubble.textContent = n ? n.word : "";
      c.btn.classList.toggle("wants", !!n);
    }
    function spawn() {
      var free = cows.filter(function (c) { return !c.need; });
      if (!free.length) return;
      var c = free[Math.floor(Math.random() * free.length)];
      setNeed(c, NEEDS[Math.floor(Math.random() * NEEDS.length)]);
    }
    function expire() {
      cows.forEach(function (c) {
        if (c.need && Date.now() - c.since > 7000) { missed++; setNeed(c, null); }
      });
    }
    function give(c) {
      if (!c.need) { api.toast("지금은 괜찮대요", false); return; }
      if (!tool) { api.toast("먼저 아래에서 골라요", false); return; }
      if (tool === c.need.id) {
        served++;
        info.textContent = "돌봐 준 횟수 " + served;
        api.toast("음매~ 고마워요!", true);
        setNeed(c, null);
      } else {
        api.toast("다른 걸 원해요", false);
      }
    }
    api.say("한우가 바라는 것을 아래에서 고르고, 한우를 눌러 주세요.", "point");
    spawn();
    api.every(spawn, 2400);
    api.every(expire, 500);
    api.timer(45, null, function () {
      api.say("홍성에서는 우리나라의 전통 소인 한우를 길러요.", "cheer");
      setTimeout(function () { api.finish(Math.min(100, served * 8)); }, 1200);
    });
  }

  window.GAMES = window.GAMES || {};
  window.GAMES.hongseong = {
    rounds: [
      { title: "남당항 해산물 나누기", howto: "상자에서 하나를 고르고, 대하·새조개·작은 새우 중 알맞은 곳을 눌러요.", start: roundSort },
      { title: "서늘한 토굴로 옮기기", howto: "항아리가 햇볕에 데워지기 전에 눌러서 토굴로 옮겨요.", start: roundTogul },
      { title: "한우 돌보기", howto: "한우가 바라는 것을 고른 다음, 한우를 눌러 주세요.", start: roundCows }
    ]
  };
})();
