/* =========================================================
   공통 게임 틀 — game.html?region=지역ID
   흐름: 시작 화면 → 방법 안내 → 게임(3판) → 결과 화면

   지역 게임 파일(js/games/지역ID.js)은 아래 모양으로 등록합니다.
     window.GAMES = window.GAMES || {};
     window.GAMES.yesan = {
       rounds: [
         { title: "판 이름", howto: "한 줄 방법", start: function (api) { ... api.finish(점수0~100); } },
         ...
       ]
     };
   api 로 쓸 수 있는 것
     api.area        : 이 판을 그릴 칸(요소)
     api.img(id,alt) : 에셋 그림
     api.say(글, 자세): 안내 캐릭터 말풍선(자세: idle / wave / point / cheer)
     api.toast(글, 좋음?) : 잠깐 뜨는 알림
     api.timer(초, 매초함수, 끝함수) : 남은 시간 막대. 돌려받은 것.stop()
     api.later(함수, ms) / api.every(함수, ms) : 판이 끝나면 자동으로 멈춤
     api.finish(점수) : 판 끝(0~100)
   ========================================================= */
(function () {
  "use strict";

  var el = U.el;
  var stage = document.getElementById("stage");
  var regionId = U.param("region");
  var region = (window.REGIONS || []).filter(function (r) { return r.id === regionId; })[0];

  var state = { scores: [], nickname: Nick.get() };

  /* ---------- 안내 캐릭터 ---------- */
  function guide(pose, text) {
    return el("div", { class: "guide" }, [
      el("div", { class: "guide-pic" }, [U.img("guide_" + (pose || "idle"), "안내 캐릭터")]),
      el("p", { class: "bubble", text: text || "" })
    ]);
  }

  function clear() { stage.innerHTML = ""; window.scrollTo(0, 0); }

  /* ---------- 열리지 않은 지역 ----------
     6차 8단계: 잠긴 지역이라도 초안 미션(draft)이 있고 ?preview=1 또는 관리자 켬이면 회색 상자 시제품을 열어 봄 */
  var draftOk = !!(region && window.MISSIONS && window.MISSIONS[regionId] && window.MISSIONS[regionId].draft &&
    (/[?&#]preview=1(?:[&#]|$)/.test(location.search + location.hash) || U.adminOn()));
  if (!region || (!region.active && !draftOk)) {
    clear();
    stage.appendChild(el("section", { class: "panel" }, [
      el("h1", { text: region ? region.name : "고장을 찾을 수 없어요" }),
      el("p", { text: region ? "아직 준비 중인 고장이에요." : "지도에서 색칠된 고장을 골라 주세요." }),
      el("div", { class: "btn-row" }, [el("a", { class: "btn primary", href: "index.html", text: "지도로" })])
    ]));
    return;
  }

  document.documentElement.style.setProperty("--region", region.color);
  document.title = region.name + " — " + region.gameName;

  /* 3차: 스토리 미션 자료(data/missions.js)가 있는 지역은 새 미션 틀로 넘김.
     기존 '지역별 게임 1개' 지역(아직 미션으로 안 바꾼 곳)은 아래 옛 흐름 그대로 */
  if (window.MISSIONS && window.MISSIONS[regionId] && window.MissionEngine) {
    window.MissionEngine.start(region, window.MISSIONS[regionId]);
    return;
  }

  /* ---------- 지역 배경 그림(모든 게임 화면 뒤에 옅게) ---------- */
  var bgPath = U.assetPath("bg_" + regionId);
  if (bgPath) {
    document.body.classList.add("has-bg");
    // CSS 변수 안의 url 은 브라우저마다 기준 경로가 달라서 요소에 바로 넣음
    document.body.insertBefore(el("div", { class: "page-bg", "aria-hidden": "true", style: "background-image:url(\"" + bgPath + "\")" }), document.body.firstChild);
  }

  /* 소재(topics) 중 n판에 나오는 것: inGame 이 "n판: ..." 으로 시작 */
  function topicOfRound(n) {
    return (region.topics || []).filter(function (t) { return new RegExp("^" + n + "판").test(t.inGame || ""); })[0] || null;
  }

  /* ---------- 지역 게임 불러오기(일반 script 태그) ---------- */
  function loadGame(cb) {
    window.GAMES = window.GAMES || {};
    if (window.GAMES[regionId]) return cb(window.GAMES[regionId]);
    var s = document.createElement("script");
    s.src = "js/games/" + regionId + ".js";
    s.onload = function () { cb(window.GAMES[regionId] || demoGame()); };
    s.onerror = function () { cb(demoGame()); };
    document.body.appendChild(s);
  }

  /* 게임 파일이 없을 때 틀 확인용 연습판 */
  function demoGame() {
    function demoRound(n) {
      return {
        title: "연습판 " + n,
        howto: "단추를 누르면 점수를 받아요.",
        start: function (api) {
          api.area.appendChild(el("button", {
            class: "btn primary", text: "점수 받기",
            onclick: function () { api.finish(80); }
          }));
        }
      };
    }
    return { rounds: [demoRound(1), demoRound(2), demoRound(3)] };
  }

  /* ---------- 1. 시작 화면 ---------- */
  function showStart() {
    clear();
    var nickSpan = el("strong", { text: state.nickname });

    // 이번 게임에 나오는 것: 소재 3개를 그림으로 미리 보기
    var preview = el("ul", { class: "preview-row" });
    (region.topics || []).forEach(function (t) {
      var m = /^(\d)판/.exec(t.inGame || "");
      preview.appendChild(el("li", { class: "preview-item" }, [
        t.icon ? U.img(t.icon, "", "preview-icon") : null,
        el("strong", { text: t.title }),
        m ? el("span", { class: "preview-round", text: m[1] + "판" }) : null
      ]));
    });

    stage.appendChild(el("section", { class: "panel start" }, [
      el("div", { class: "start-hero", style: bgPath ? "background-image:url(\"" + bgPath + "\")" : "" }, [
        el("div", { class: "start-guide" }, [U.img("guide_wave", "안내 토끼")]),
        el("div", { class: "start-title" }, [
          U.img("badge_" + regionId, region.name + " 배지", "badge"),
          el("div", {}, [
            el("p", { class: "region-name", text: region.name }),
            el("h1", { text: region.gameName })
          ])
        ])
      ]),
      el("div", { class: "start-body" }, [
        el("p", { class: "bubble up", text: region.intro }),
        el("h2", { class: "sub-title", text: "이번 게임에 나오는 것" }),
        preview,
        el("div", { class: "nick-card" }, [
          el("p", { class: "nick-row" }, [
            "내 별명: ", nickSpan, " ",
            el("button", {
              class: "btn small", type: "button", text: "별명 바꾸기",
              onclick: function () { state.nickname = Nick.renew(); nickSpan.textContent = state.nickname; }
            })
          ]),
          el("p", { class: "muted", text: "진짜 이름은 어디에도 쓰지 않아요." })
        ]),
        el("div", { class: "btn-row" }, [
          el("button", { class: "btn primary big", type: "button", text: "시작하기", onclick: showHowto }),
          el("a", { class: "btn", href: "index.html", text: "지도로" })
        ])
      ])
    ]));
  }

  /* ---------- 2. 방법 안내 ---------- */
  function showHowto() {
    clear();
    var list = el("ol", { class: "howto-list" });
    GAME.rounds.forEach(function (r, k) {
      var t = topicOfRound(k + 1);
      list.appendChild(el("li", {}, [
        t && t.icon ? U.img(t.icon, "", "howto-icon") : null,
        el("span", {}, [el("strong", { text: r.title }), el("br"), r.howto])
      ]));
    });
    stage.appendChild(el("section", { class: "panel" }, [
      el("h1", { text: "이렇게 놀아요" }),
      guide("point", "세 판을 차례로 해요. 한 판마다 100점까지 받을 수 있어요!"),
      list,
      el("p", { class: "muted", text: "마우스로 누르거나, 손가락으로 톡 누르면 돼요." }),
      el("div", { class: "btn-row" }, [
        el("button", { class: "btn primary big", type: "button", text: "게임 시작", onclick: function () { state.scores = []; playRound(0); } }),
        el("button", { class: "btn", type: "button", text: "처음으로", onclick: showStart })
      ])
    ]));
  }

  /* ---------- 3. 게임 ---------- */
  function playRound(i) {
    var round = GAME.rounds[i];
    if (!round) return showResult();
    clear();

    var timers = [];
    var finished = false;
    var total = state.scores.reduce(function (a, b) { return a + b; }, 0);

    var bubble = el("p", { class: "bubble", text: round.howto });
    var guidePic = el("div", { class: "guide-pic small" }, [U.img("guide_idle", "안내 캐릭터")]);
    var area = el("div", { class: "round-area", id: "round-area" });
    var timeBar = el("div", { class: "time-bar", hidden: true }, [el("span")]);
    var toastBox = el("div", { class: "toast", "aria-live": "polite" });

    stage.appendChild(el("section", { class: "panel play" }, [
      el("div", { class: "play-top" }, [
        el("span", { class: "round-no", text: (i + 1) + " / " + GAME.rounds.length + "판" }),
        el("h2", { text: round.title }),
        el("span", { class: "score-now", text: "점수 " + total })
      ]),
      el("div", { class: "guide guide-line" }, [guidePic, bubble]),
      timeBar,
      area,
      toastBox
    ]));

    var api = {
      area: area,
      region: region,
      img: U.img,
      el: el,
      say: function (text, pose) {
        bubble.textContent = text;
        if (pose) { guidePic.innerHTML = ""; guidePic.appendChild(U.img("guide_" + pose, "안내 캐릭터")); }
      },
      toast: function (text, good) {
        toastBox.textContent = text;
        toastBox.className = "toast show " + (good === false ? "bad" : "good");
        clearTimeout(toastBox._t);
        toastBox._t = setTimeout(function () { toastBox.className = "toast"; }, 1100);
      },
      later: function (fn, ms) {
        var t = setTimeout(function () { if (!finished) fn(); }, ms);
        timers.push(function () { clearTimeout(t); });
        return t;
      },
      every: function (fn, ms) {
        var t = setInterval(function () { if (!finished) fn(); }, ms);
        timers.push(function () { clearInterval(t); });
        return t;
      },
      timer: function (sec, onTick, onEnd) {
        var left = sec;
        timeBar.hidden = false;
        var bar = timeBar.firstChild;
        bar.style.width = "100%";
        var t = setInterval(function () {
          if (finished) return clearInterval(t);
          left -= 1;
          bar.style.width = Math.max(0, left / sec * 100) + "%";
          if (onTick) onTick(left);
          if (left <= 0) { clearInterval(t); if (onEnd) onEnd(); }
        }, 1000);
        timers.push(function () { clearInterval(t); });
        return { stop: function () { clearInterval(t); }, left: function () { return left; } };
      },
      finish: function (points) {
        if (finished) return;
        finished = true;
        timers.forEach(function (f) { f(); });
        points = Math.round(U.clamp(Number(points) || 0, 0, 100));
        state.scores[i] = points;
        betweenRounds(i, points);
      }
    };

    try {
      round.start(api);
    } catch (e) {
      // 판에 문제가 생겨도 멈추지 않고 다음 판으로
      area.appendChild(el("p", { text: "이 판을 여는 중에 문제가 생겼어요. 다음 판으로 넘어가요." }));
      area.appendChild(el("button", { class: "btn", text: "다음", onclick: function () { api.finish(0); } }));
      if (window.console) console.error(e);
    }
  }

  function betweenRounds(i, points) {
    clear();
    var last = (i === GAME.rounds.length - 1);
    var msg = points >= 80 ? "아주 잘했어요!" : points >= 50 ? "잘했어요!" : "괜찮아요, 끝까지 해 봐요!";
    stage.appendChild(el("section", { class: "panel center" }, [
      el("h2", { text: (i + 1) + "판 끝!" }),
      guide("cheer", msg),
      el("p", { class: "big-score", text: "+" + points + "점" }),
      el("div", { class: "btn-row center" }, [
        el("button", {
          class: "btn primary big", type: "button", text: last ? "결과 보기" : "다음 판",
          onclick: function () { playRound(i + 1); }
        })
      ])
    ]));
    var b = stage.querySelector(".btn.primary");
    if (b) b.focus();
  }

  /* ---------- 4. 결과 화면 ---------- */
  function showResult(forced) {
    clear();
    var total = forced !== undefined ? forced : state.scores.reduce(function (a, b) { return a + (b || 0); }, 0);
    var max = GAME.rounds.length * 100;
    var stars = total >= max * 0.8 ? 3 : total >= max * 0.5 ? 2 : 1;

    var starRow = el("div", { class: "stars", "aria-label": "별 " + stars + "개" });
    for (var s = 1; s <= 3; s++) {
      starRow.appendChild(U.img(s <= stars ? "icon_star_full" : "icon_star_empty", s <= stars ? "별" : "빈 별", "star"));
    }

    // 게임 속 그것은 실제로 이래요
    var real = el("div", { class: "real-list" });
    (region.topics || []).forEach(function (t) {
      real.appendChild(el("article", { class: "real-item" }, [
        el("h3", {}, [t.icon ? U.img(t.icon, "", "topic-icon") : null, t.title]),
        el("p", { class: "in-game" }, [el("span", { class: "tag", text: "게임 속" }), " " + t.inGame]),
        t.note ? el("p", { class: "note muted", text: "※ " + t.note }) : null,
        el("p", { class: "fact" }, [el("span", { class: "tag real", text: "실제로" }), " " + t.fact])
      ]));
    });

    // 더 알아보기
    var more = el("ul", { class: "more-list" });
    (region.more || []).forEach(function (m) {
      more.appendChild(el("li", {}, [el("strong", { text: m.title }), m.text ? " — " + m.text : ""]));
    });
    var links = el("ul", { class: "link-list" });
    (region.links || []).forEach(function (l) {
      links.appendChild(el("li", {}, [el("a", { href: l.url, target: "_blank", rel: "noopener", text: l.label })]));
    });

    var board = el("ol", { class: "board" }, [el("li", { class: "muted", text: "불러오는 중…" })]);
    var boardNote = el("p", { class: "muted board-note" });
    var saveNote = el("p", { class: "muted" });

    var official = (region.links || [])[0];

    stage.appendChild(el("section", { class: "panel result" }, [
      el("h1", { text: region.name + " 탐험 결과" }),
      el("div", { class: "result-top" }, [
        el("div", {}, [
          el("p", { class: "big-score", text: total + "점" }),
          el("p", { class: "muted", text: max + "점 만점 · " + state.nickname }),
          starRow
        ]),
        guide("cheer", stars === 3 ? "최고예요! " + region.name + " 탐험 대장!" : "수고했어요! 이제 진짜 " + region.name + " 이야기를 볼까요?")
      ]),
      saveNote,

      el("h2", { text: "게임 속 그것은 실제로 이래요" }),
      real,

      el("div", { class: "oh-box" }, [el("strong", { class: "oh", text: "오!" }), " " + (region.oh || "")]),

      el("h2", { text: "더 알아보기" }),
      el("p", { class: "muted", text: "게임에는 안 나왔지만, " + region.name + "에는 이런 것도 있어요." }),
      more,
      links,

      el("h2", { text: "순위판" }),
      boardNote,
      board,

      el("div", { class: "btn-row" }, [
        official ? el("a", { class: "btn", href: official.url, target: "_blank", rel: "noopener", text: "공식 누리집" }) : null,
        el("button", { class: "btn primary", type: "button", text: "다시 하기", onclick: showStart }),
        el("a", { class: "btn", href: "index.html", text: "지도로" })
      ])
    ]));

    function fillBoard() {
      var LV9 = window.Level ? Level.get() : "normal";   // 9차 [13]: 순위도 난이도별(칸이 없으면 store.js 가 전체 순위로)
      Store.topScores(regionId, 5, LV9).then(function (res) {
        board.innerHTML = "";
        if (!res.ok || res.where === "down") {
          boardNote.textContent = "";
          board.appendChild(el("li", { class: "down", text: "잠시 점검 중" }));
          // 점검 중일 때는 이 기기 기록만 보여 줌
          var mine = Store.localTop ? Store.localTop(regionId, 3, LV9) : [];
          if (mine.length) {
            board.appendChild(el("li", { class: "down muted", text: "이 기기에서 한 기록:" }));
            mine.forEach(function (r) { board.appendChild(el("li", { class: "down muted", text: r.nickname + " — " + r.score + "점" })); });
          }
          return;
        }
        boardNote.textContent = res.where === "online" ? "우리 반 전체 순위예요." : "이 기기에서 한 기록이에요.";
        if (!res.rows.length) board.appendChild(el("li", { class: "down", text: "아직 기록이 없어요." }));
        res.rows.forEach(function (r) {
          var me = r.nickname === state.nickname;
          board.appendChild(el("li", { class: me ? "me" : "" }, [r.nickname + " — " + r.score + "점" + (me ? " (나)" : "")]));
        });
      });
    }

    if (forced === undefined) {
      // 9차 [13]: 이 틀로 저장되는 점수에도 고른 난이도(level)를 넘김(a_scores.level, SQL 007)
      Store.saveScore({ region: regionId, nickname: state.nickname, score: total, level: window.Level ? Level.get() : "normal" }).then(function (r) {
        saveNote.textContent = r && r.ok ? "" : "점수를 저장하지 못했어요. 게임은 계속할 수 있어요.";
        fillBoard();
      });
    } else {
      fillBoard();
    }

    if (window.Reviews && typeof window.Reviews.mount === "function") {
      window.Reviews.mount(stage.querySelector(".panel.result"), regionId, state.nickname);
    }
  }

  /* ---------- 시작 ---------- */
  var GAME = null;
  loadGame(function (g) {
    GAME = g;
    // 확인용 주소: game.html?region=yesan#screen=howto  /  #screen=result&score=240  /  #screen=round2
    var h = location.hash;
    var m;
    if (/screen=howto/.test(h)) showHowto();
    else if ((m = /screen=result(?:&score=(\d+))?/.exec(h))) showResult(m[1] ? Number(m[1]) : 240);
    else if ((m = /screen=round(\d)/.exec(h))) { state.scores = []; playRound(Number(m[1]) - 1); }
    else showStart();
  });
})();
