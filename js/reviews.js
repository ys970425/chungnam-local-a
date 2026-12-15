/* =========================================================
   후기(결과 화면 아래) — 별점 1~5 + 100자
   - "이름·학교·전화번호는 쓰지 마세요" 안내
   - 금칙어·전화번호·학교/반 거르기(js/filter.js) — 서버도 같은 검사(db/003)
   - 같은 기기 1분에 1개
   - 다른 후기에 [신고] (같은 기기에서 같은 후기는 한 번만)
   - 서버가 없거나 5초 안에 답이 없으면 "잠시 점검 중"
   ========================================================= */
(function () {
  "use strict";
  var el = U.el;
  var LAST_KEY = "a_last_review_at";
  var REPORTED_KEY = "a_reported_reviews";
  var WAIT_MS = 60 * 1000;

  function mount(panel, region, nickname) {
    if (!panel) return;
    var stars = 0;
    var starBtns = [];
    var starRow = el("div", { class: "star-pick", role: "group", "aria-label": "별점" });
    for (var i = 1; i <= 5; i++) {
      (function (n) {
        var b = el("button", { class: "star-btn", type: "button", "aria-label": "별 " + n + "개" }, [U.img("icon_star_empty", "")]);
        b.addEventListener("click", function () { setStars(n); });
        starBtns.push(b);
        starRow.appendChild(b);
      })(i);
    }
    function setStars(n) {
      stars = n;
      starBtns.forEach(function (b, k) {
        b.innerHTML = "";
        b.appendChild(U.img(k < n ? "icon_star_full" : "icon_star_empty", ""));
        b.setAttribute("aria-pressed", k < n ? "true" : "false");
      });
    }

    var box = el("textarea", { class: "review-text", maxlength: String(Filter.MAX), rows: "3", "aria-label": "후기", placeholder: "재미있었던 점을 짧게 써 주세요." });
    var counter = el("span", { class: "muted", text: "0 / " + Filter.MAX });
    box.addEventListener("input", function () { counter.textContent = box.value.length + " / " + Filter.MAX; });
    var msg = el("p", { class: "review-msg", "aria-live": "polite" });
    var send = el("button", { class: "btn primary", type: "button", text: "후기 남기기" });
    var list = el("ul", { class: "review-list" });

    send.addEventListener("click", function () {
      msg.className = "review-msg";
      if (!stars) { msg.textContent = "별을 먼저 골라 주세요."; return; }
      var c = Filter.check(box.value);
      if (!c.ok) { msg.textContent = c.reason; return; }
      var last = U.load(LAST_KEY, 0);
      if (Date.now() - last < WAIT_MS) {
        msg.textContent = "후기는 1분에 하나만 쓸 수 있어요. " + Math.ceil((WAIT_MS - (Date.now() - last)) / 1000) + "초 뒤에 다시 써 주세요.";
        return;
      }
      send.disabled = true;
      msg.textContent = "보내는 중…";
      Store.addReview({ region: region, nickname: nickname, stars: stars, body: box.value }).then(function (r) {
        send.disabled = false;
        if (r.ok) {
          U.save(LAST_KEY, Date.now());
          msg.textContent = "고마워요! 후기가 올라갔어요.";
          msg.className = "review-msg good";
          box.value = "";
          counter.textContent = "0 / " + Filter.MAX;
          setStars(0);
          load();
        } else {
          msg.textContent = r.error || "잠시 점검 중이에요.";
        }
      });
    });

    function load() {
      list.innerHTML = "";
      list.appendChild(el("li", { class: "muted", text: "불러오는 중…" }));
      Store.listReviews(region, 10).then(function (r) {
        list.innerHTML = "";
        if (!r.ok) { list.appendChild(el("li", { class: "down", text: "잠시 점검 중" })); return; }
        if (!r.rows.length) { list.appendChild(el("li", { class: "muted", text: "아직 후기가 없어요. 첫 후기를 남겨 볼까요?" })); return; }
        var reported = U.load(REPORTED_KEY, []);
        r.rows.forEach(function (rv) {
          var rep = el("button", { class: "btn small report", type: "button", text: "신고" });
          if (reported.indexOf(rv.id) >= 0) { rep.disabled = true; rep.textContent = "신고함"; }
          rep.addEventListener("click", function () {
            if (!window.confirm("이 후기를 신고할까요? 나쁜 말이나 개인 정보가 있을 때 눌러요.")) return;
            rep.disabled = true;
            Store.report(rv.id).then(function (x) {
              if (x.ok) {
                var arr = U.load(REPORTED_KEY, []);
                arr.push(rv.id);
                U.save(REPORTED_KEY, arr.slice(-200));
                rep.textContent = "신고함";
              } else {
                rep.disabled = false;
                rep.textContent = "다시 신고";
              }
            });
          });
          var starText = "★★★★★".slice(0, rv.stars) + "☆☆☆☆☆".slice(0, 5 - rv.stars);
          list.appendChild(el("li", { class: "review-item" }, [
            el("div", { class: "review-head" }, [el("strong", { text: rv.nickname }), " ", el("span", { class: "review-stars", "aria-label": "별 " + rv.stars + "개", text: starText })]),
            el("p", { text: rv.body }),
            rep
          ]));
        });
      });
    }

    var section = el("section", { class: "reviews" }, [
      el("h2", { text: "후기" }),
      el("p", { class: "warn", text: "⚠ 이름·학교·전화번호는 쓰지 마세요." }),
      starRow,
      box,
      el("div", { class: "review-foot" }, [counter, send]),
      msg,
      el("h3", { text: "친구들의 후기" }),
      list
    ]);

    // 결과 화면 맨 아래 단추 줄(다시 하기/지도로) 바로 위에 넣음
    var lastRow = panel.lastElementChild;
    if (!lastRow || !lastRow.classList.contains("btn-row")) lastRow = null;
    panel.insertBefore(section, lastRow);
    load();
  }

  window.Reviews = { mount: mount };
})();
