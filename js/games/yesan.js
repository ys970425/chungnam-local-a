/* =========================================================
   예산 — 사과 들판 황새 친구
   1판 사과 받기: 떨어지는 사과를 바구니로 받기
   2판 황새 둥지 찾기: 논 칸을 눌러 "가까워요/멀어요" 힌트로 둥지 찾기
   3판 『농민독본』 낱말: 글자 순서 맞추기 + 윤봉길 문장 빈칸 채우기
   황새는 학·두루미처럼 그리지 않음(머리 붉은 점 없음)
   ========================================================= */
(function () {
  "use strict";
  var el = U.el;

  /* ---------------- 1판: 사과 받기 ---------------- */
  function roundApples(api) {
    var SEC = 35;
    var field = el("div", { class: "apple-field" });
    var basket = el("div", { class: "basket" }, [api.img("yesan_apple_basket", "바구니")]);
    var info = el("p", { class: "center-text", text: "받은 사과 0" });
    field.appendChild(basket);

    var left = el("button", { class: "btn move-btn", type: "button", text: "◀ 왼쪽", "aria-label": "왼쪽" });
    var right = el("button", { class: "btn move-btn", type: "button", text: "오른쪽 ▶", "aria-label": "오른쪽" });
    api.area.appendChild(info);
    api.area.appendChild(field);
    api.area.appendChild(el("div", { class: "btn-row center" }, [left, right]));

    var W = 300, H = 320, BW = 84, bx = 0, apples = [], caught = 0, spawned = 0, live = true, hold = 0;

    function size() {
      W = field.clientWidth || 300;
      H = field.clientHeight || 320;
      bx = U.clamp(bx, 0, W - BW);
      draw();
    }
    function draw() { basket.style.transform = "translateX(" + bx + "px)"; }

    function moveTo(clientX) {
      var r = field.getBoundingClientRect();
      bx = U.clamp(clientX - r.left - BW / 2, 0, W - BW);
      draw();
    }
    // 마우스: 움직이면 따라옴 / 터치: 끌거나 누른 곳으로
    field.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.buttons) moveTo(e.clientX); });
    field.addEventListener("pointerdown", function (e) { moveTo(e.clientX); });
    function holdBtn(b, d) {
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); hold = d; });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, function () { hold = 0; }); });
      b.addEventListener("click", function () { bx = U.clamp(bx + d * 30, 0, W - BW); draw(); });
    }
    holdBtn(left, -1);
    holdBtn(right, 1);
    function onKey(e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); bx = U.clamp(bx - 30, 0, W - BW); draw(); }
      if (e.key === "ArrowRight") { e.preventDefault(); bx = U.clamp(bx + 30, 0, W - BW); draw(); }
    }
    document.addEventListener("keydown", onKey);

    function spawn() {
      if (!live) return;
      var a = { x: U.rand(0, W - 40), y: -40, v: U.rand(90, 140) + spawned * 3 };
      a.el = api.img("yesan_apple", "사과", "falling");
      field.appendChild(a.el);
      apples.push(a);
      spawned++;
    }

    var last = 0;
    function tick(t) {
      if (!live) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      if (hold) { bx = U.clamp(bx + hold * 260 * dt, 0, W - BW); draw(); }
      for (var i = apples.length - 1; i >= 0; i--) {
        var a = apples[i];
        a.y += a.v * dt;
        a.el.style.transform = "translate(" + a.x + "px," + a.y + "px)";
        var bottom = H - 56;
        if (a.y + 40 >= bottom && a.y + 40 <= bottom + 24 && a.x + 30 >= bx && a.x + 10 <= bx + BW) {
          caught++;
          info.textContent = "받은 사과 " + caught;
          field.removeChild(a.el);
          apples.splice(i, 1);
        } else if (a.y > H) {
          field.removeChild(a.el);
          apples.splice(i, 1);
        }
      }
      requestAnimationFrame(tick);
    }

    window.addEventListener("resize", size);
    size();
    bx = (W - BW) / 2; draw();
    api.say("바구니를 움직여 빨간 사과를 받아요!", "point");
    api.every(spawn, 800);
    requestAnimationFrame(tick);
    api.timer(SEC, null, function () {
      live = false;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", size);
      var pts = spawned ? Math.round(caught / spawned * 100) : 0;
      api.say("사과 " + caught + "개를 받았어요!", "cheer");
      setTimeout(function () { api.finish(pts); }, 900);
    });
  }

  /* ---------------- 2판: 황새 둥지 찾기 ---------------- */
  function roundNest(api) {
    var N = 4, NESTS = 3, found = 0, pts = 0, taps = 0, nest = null;
    var info = el("p", { class: "center-text" });
    var board = el("div", { class: "paddy", style: "grid-template-columns:repeat(" + N + ",1fr)" });
    var tiles = [];
    for (var i = 0; i < N * N; i++) {
      (function (i) {
        var t = el("button", { class: "paddy-tile", type: "button", "aria-label": "논 " + (i + 1) }, [api.img("yesan_paddy", "")]);
        t.addEventListener("click", function () { dig(i, t); });
        tiles.push(t);
        board.appendChild(t);
      })(i);
    }
    api.area.appendChild(el("div", { class: "center-text" }, [api.img("yesan_stork_fly", "날아가는 황새", "stork-fly")]));
    api.area.appendChild(info);
    api.area.appendChild(board);

    function reset() {
      if (found >= NESTS) return api.finish(Math.min(100, pts + 1));
      taps = 0;
      nest = Math.floor(Math.random() * N * N);
      tiles.forEach(function (t) {
        t.disabled = false;
        t.className = "paddy-tile";
        t.innerHTML = "";
        t.appendChild(api.img("yesan_paddy", ""));
      });
      info.textContent = "둥지 " + (found + 1) + " / " + NESTS + " — 논을 눌러 찾아요";
    }
    function dig(i, t) {
      if (t.disabled) return;
      taps++;
      t.disabled = true;
      var dx = Math.abs(i % N - nest % N), dy = Math.abs(Math.floor(i / N) - Math.floor(nest / N));
      var d = dx + dy;
      t.innerHTML = "";
      if (d === 0) {
        t.className = "paddy-tile nest";
        t.appendChild(api.img("yesan_stork_nest", "황새 둥지"));
        t.appendChild(api.img("yesan_stork_stand", "황새", "on-nest"));
        var p = Math.max(13, 33 - (taps - 1) * 4);
        pts += p;
        found++;
        api.toast("황새 둥지를 찾았어요! +" + p, true);
        api.say("황새가 다시 자연에서 살아갈 수 있도록 예산에서 돕고 있어요.", "cheer");
        tiles.forEach(function (x) { x.disabled = true; });
        api.later(reset, 1300);
      } else {
        var word = d === 1 ? "가까워요!" : d === 2 ? "조금 멀어요" : "멀어요";
        t.className = "paddy-tile " + (d === 1 ? "hot" : d === 2 ? "warm" : "cold");
        t.appendChild(el("span", { class: "tile-word", text: word }));
      }
    }
    api.say("황새가 둥지를 찾고 있어요. 논을 눌러 보면 둥지와 얼마나 가까운지 알려 줘요.", "point");
    reset();
  }

  /* ---------------- 3판: 『농민독본』 낱말 ---------------- */
  var BLANKS = [
    { pre: "윤봉길 선생은 ", post: "에서 태어났어요.", answer: "예산", choices: ["예산", "천안", "홍성"] },
    { pre: "윤봉길 선생은 농촌 사람들에게 ", post: "을 가르쳤어요.", answer: "글", choices: ["글", "노래", "춤"] },
    { pre: "윤봉길 선생은 우리나라가 일제의 지배에서 벗어날 수 있도록 힘쓴 ", post: "예요.", answer: "독립운동가", choices: ["독립운동가", "화가", "요리사"] }
  ];

  function roundWords(api) {
    var pts = 0, wrongA = 0;

    function partA() {
      var WORD = ["농", "민", "독", "본"];
      var idx = 0;
      api.area.innerHTML = "";
      api.say("윤봉길 선생이 만든 책 이름을 글자 순서대로 눌러요.", "point");
      var slots = el("div", { class: "slot-row" });
      WORD.forEach(function () { slots.appendChild(el("div", { class: "slot word-slot" })); });
      var pool = el("div", { class: "choice-row" });
      U.shuffle(WORD.concat(["책", "글"])).forEach(function (ch) {
        var b = el("button", { class: "choice syl", type: "button", text: ch });
        b.addEventListener("click", function () {
          if (b.disabled) return;
          if (ch === WORD[idx]) {
            b.disabled = true;
            b.classList.add("right");
            slots.children[idx].textContent = ch;
            slots.children[idx].classList.add("filled");
            idx++;
            if (idx === WORD.length) {
              pts += Math.max(10, 40 - wrongA * 10);
              api.toast("『농민독본』 완성!", true);
              api.later(partB, 1000);
            }
          } else {
            wrongA++;
            b.classList.add("wrong");
            api.later(function () { b.classList.remove("wrong"); }, 400);
          }
        });
        pool.appendChild(b);
      });
      api.area.appendChild(el("div", { class: "desk-deco" }, [api.img("yesan_desk", "책상", "deco"), api.img("yesan_dokbon", "책", "deco"), api.img("yesan_pencil", "연필", "deco")]));
      api.area.appendChild(slots);
      api.area.appendChild(pool);
    }

    function partB() {
      var q = 0;
      function ask() {
        if (q >= BLANKS.length) return outro();
        var it = BLANKS[q], tries = 0;
        api.area.innerHTML = "";
        api.say("빈칸에 알맞은 낱말을 골라요. (" + (q + 1) + " / " + BLANKS.length + ")", "point");
        var blank = el("span", { class: "blank", text: "?" });
        api.area.appendChild(el("p", { class: "sentence" }, [it.pre, blank, it.post]));
        var row = el("div", { class: "choice-row" });
        U.shuffle(it.choices).forEach(function (c) {
          var b = el("button", { class: "choice", type: "button", text: c });
          b.addEventListener("click", function () {
            if (b.disabled) return;
            tries++;
            if (c === it.answer) {
              blank.textContent = c;
              blank.classList.add("ok");
              b.classList.add("right");
              Array.prototype.forEach.call(row.children, function (x) { x.disabled = true; });
              pts += tries === 1 ? 20 : 10;
              q++;
              api.later(ask, 1100);
            } else {
              b.classList.add("wrong");
              b.disabled = true;
            }
          });
          row.appendChild(b);
        });
        api.area.appendChild(row);
      }
      ask();
    }

    function outro() {
      api.area.innerHTML = "";
      api.say("잘했어요! 윤봉길 선생은 농촌 사람들에게 글을 가르치고 『농민독본』이라는 책을 만들었어요.", "cheer");
      api.area.appendChild(el("div", { class: "center-text" }, [api.img("yesan_dokbon", "『농민독본』", "big-pic")]));
      api.area.appendChild(el("div", { class: "btn-row center" }, [
        el("button", { class: "btn primary big", type: "button", text: "다 했어요", onclick: function () { api.finish(pts); } })
      ]));
    }

    partA();
  }

  window.GAMES = window.GAMES || {};
  window.GAMES.yesan = {
    rounds: [
      { title: "사과 받기", howto: "바구니를 움직여 떨어지는 사과를 받아요. 손가락으로 끌거나 단추를 눌러요.", start: roundApples },
      { title: "황새 둥지 찾기", howto: "논을 눌러 황새 둥지를 찾아요. \"가까워요\" 힌트를 잘 봐요.", start: roundNest },
      { title: "『농민독본』 낱말 맞추기", howto: "책 이름을 글자 순서대로 누르고, 빈칸 낱말을 골라요.", start: roundWords }
    ]
  };
})();
