/* =========================================================
   스토리 미션 틀 — game.html?region=지역ID (data/missions.js 에 그 지역이 있을 때)
   흐름: 인트로 → [판 게임 → 파노라마 → 사실 카드 → 퀴즈] × 3 → 엔딩
   기존 game-frame.js(지역별 게임 1개 구조)와 나란히 있고, 서로 건드리지 않음.

   점수: 판마다 0~1000 + 퀴즈 정답 보너스 100 → 지역 최대 3300
   퀴즈는 틀려도 다음으로 진행(막지 않음). 정답/설명을 보여 줌.
   ========================================================= */
(function () {
  "use strict";
  var el = U.el;
  /* 6차: 안내 토끼는 v6 토끼 그림(hero_*)으로 */
  var POSE = { idle: "hero_01", wave: "hero_13", point: "hero_14", cheer: "hero_11", sad: "hero_12", jump: "hero_10", basket: "hero_15", run: "hero_16" };
  // 9차 [0]: v9 옆 동작 그림이 있으면 그것(만세 = cheer, 아픔 = sad, 달리기 = run, 점프 = jump, 서기 = idle). 손 흔들기·가리키기·바구니는 v9 에 없어 v6 그대로
  var POSE9 = { idle: "v9_hero_side_stand", cheer: "v9_hero_side_cheer_1", sad: "v9_hero_side_hurt", jump: "v9_hero_side_rise", run: "v9_hero_side_run_1" };
  function heroPose(p) {
    if (POSE9[p] && (window.ASSET_MANIFEST || {})[POSE9[p]]) return POSE9[p];
    return POSE[p] || (/^hero_\d\d$/.test(p || "") ? p : "hero_01");
  }

  function start(region, mission) {
    var stage = document.getElementById("stage");
    var regionId = region.id;
    var state = { scores: [], quizBonus: [], nickname: Nick.get(), forced: false, saveTried: false };
    if (window.ForceNext) ForceNext.load();
    /* 6차 8단계: 초안(data/regions_draft.js) 지역은 회색 상자 시제품 — 판 안의 그림을 모두 "그림 필요: 이름" 상자로.
       grayNames 로 틀의 그림 ID를 그 지역 그림 이름으로 바꿔 보여 줌. 점수는 저장하지 않음 */
    if (window.MissionKit) MissionKit.GRAY = mission.draft ? (mission.grayNames || {}) : null;
    if (mission.draft) document.body.classList.add("draft-on");
    /* 12-22 밤 [1-5]: 소리(js/sound.js) — 지역 배경음 + 오른쪽 위 소리 켜기/끄기 */
    if (window.Snd) { Snd.button(); Snd.bgm(mission.lab ? "lab" : regionId); }

    /* 6차: 강제 진행(시연용) 단추. body.force-on 일 때만 보임(css/mission.css). 한 번이라도 쓰면 점수 저장 안 함 */
    /* 12-25 밤 [30]: 건너뛰는 단추를 "다음 게임으로 ▶" 하나로 통일 — 이름·모양(노란 단추 .demo-next)·자리(오른쪽 위 고정)가 판 화면의 단추와 같음.
       label 은 마지막 판이면 "엔딩으로 ▶" 처럼 바꿀 때만 씀 */
    function forceBtn(label, fn, cls) {
      return el("button", { class: "demo-next " + (cls || ""), type: "button", text: label || "다음 게임으로 ▶",
        title: "시연용 건너뛰기 · 점수는 저장되지 않아요",
        onclick: function (e) { if (!this.isConnected || e.detail > 1) return; state.forced = true; fn(); } });
    }

    /* 9차 [2]: 모든 화면(설명·판·판 끝·퀴즈·엔딩)에 그 지역 입구 그림을 화면 가득 깔고(흰 바탕 없앰), 화면마다 흐림만 다르게.
       body.v9 + data-scr = intro | howto | play | panorama | fact | quiz | end (css/mission.css 맨 아래) */
    document.body.classList.add("v9");
    document.documentElement.classList.add("v9-root");
    var gatePath = mission.panoramaBg ? U.assetPath(mission.panoramaBg) : null;
    // CSS 변수 속 url() 은 css 폴더 기준으로 풀리므로 절대 주소로
    // 10차 [6]: 판 화면 배경은 미리 흐리게 해 둔 그림(매 프레임 blur 필터를 다시 계산하지 않게)
    var softId = mission.lab ? mission.soft : regionId;
    if (/^(cheonan|asan|yesan|hongseong|seosan|geumsan|boryeong|dangjin|taean|buyeo|gongju|seocheon)$/.test(softId)) document.body.style.setProperty("--gate-soft", "url('" + new URL("assets/img/v10/gate_soft_" + softId + ".jpg", location.href).href + "')");
    if (gatePath) document.body.style.setProperty("--gate", "url('" + new URL(gatePath, location.href).href + "')");
    // 9차 [0]: v9 게임 테두리·설명 판넬(있을 때만) — css 의 .v9-frame · .howto9.v9-panel 이 씀
    [["--v9-frame", "v9_frame_game"], ["--v9-howto", "v9_howto_panel"]].forEach(function (v) {
      if ((window.ASSET_MANIFEST || {})[v[1]]) document.body.style.setProperty(v[0], "url('" + new URL(U.assetPath(v[1]), location.href).href + "')");
    });
    function scr(name) { document.body.setAttribute("data-scr", name); measureLater(name); }
    function clear() { stage.innerHTML = ""; window.scrollTo(0, 0); }

    /* 10차 [1]: 모든 창(인트로·설명·파노라마·사실·퀴즈·엔딩) = v9 설명 판넬 한 장(기와 지붕·빨간 리본·두루마리).
       PC(폭 720 이상): 너비 88%(최대 1720px)·높이 85% 이상, 세로 가운데. 제목은 리본 위, 내용은 한지 안(.win-body).
       폰: 판넬 테두리만 얇게(css/mission.css "10차 [1]") */
    document.body.classList.add("v10");
    function win(cls, title, kids) {
      var h1 = el("h1", { text: title });
      var box = el("section", { class: "panel win10 " + (cls || "") }, [
        el("div", { class: "win-title" }, [h1]),
        el("div", { class: "win-body" }, kids)
      ]);
      setTimeout(function () { fitTitle(h1); fitBody(box); }, 0);
      [250, 900].forEach(function (ms) { setTimeout(function () { fitBody(box); }, ms); });   // 그림이 늦게 와도 한 번 더
      box.addEventListener("click", function () { setTimeout(function () { fitBody(box); }, 60); });   // 퀴즈 풀이·자세히 펼침
      return box;
    }
    /* 10차 [5]: 판넬 속 내용이 종이보다 길면(위아래가 잘리면) 내용을 함께 조금 줄여 다 보이게(PC. 폰은 판넬이 길어짐) */
    function fitBody(box) {
      var body = box && box.querySelector(".win-body");
      if (!body || !body.isConnected) return;
      var kids = Array.prototype.slice.call(body.children), z = 1;
      // 12-26: 줄인 비율을 CSS 에도 알려 줌(--qz) → 힌트 단추는 줄어도 화면에서 높이 48px·글자 크기를 지킴(mission.css)
      function set(v) { kids.forEach(function (k) { k.style.zoom = v === 1 ? "" : v; if (v === 1) k.style.removeProperty("--qz"); else k.style.setProperty("--qz", v); }); }
      set(1);
      if ((window.innerWidth || 0) < 720 || false) return;
      if (box.classList.contains("result")) return;   // 12-22 밤 [1-4]: 엔딩은 줄이지 않고 안쪽을 스크롤(단추 줄은 아래에 붙어 있음)
      // 12-25 밤: 입구 화면은 종이 판넬 없이 그림 크기를 CSS(--iw)가 정함 → 줄이지 않음(14개 지역 같은 크기)
      if (box.classList.contains("mission-intro")) return;
      function tall() {
        var r = body.getBoundingClientRect(), h = 0, top = 1e9, bot = -1e9;
        kids.forEach(function (k) { var q = k.getBoundingClientRect(); if (q.height) { top = Math.min(top, q.top); bot = Math.max(bot, q.bottom); } });
        h = bot - top; return h > body.clientHeight + 1 || body.scrollHeight > body.clientHeight + 2 || top < r.top - 1;
      }
      while (z > 0.6 && tall()) { z = Math.round((z - 0.04) * 100) / 100; set(z); }
    }
    /* 리본 글자가 리본보다 길면 글자 크기를 줄여 맞춤(… 으로 자르지 않음) */
    function fitTitle(h1) {
      if (!h1 || !h1.parentNode) return;
      h1.style.fontSize = "";
      var fs = parseFloat(getComputedStyle(h1).fontSize) || 28, box = h1.parentNode.clientWidth;
      while (box && h1.scrollWidth > box && fs > 12) { fs -= 1; h1.style.fontSize = fs + "px"; }
    }
    window.addEventListener("resize", function () { fitTitle(stage.querySelector(".win-title h1")); fitBody(stage.querySelector(".win10")); });
    /* 10차 [1]: 전체화면 단추(오른쪽 위). 전체화면을 못 쓰는 브라우저(아이폰 사파리 등)에서는 숨김 */
    (function () {
      var de = document.documentElement;
      var req = de.requestFullscreen || de.webkitRequestFullscreen;
      if (!req || document.querySelector(".fs-btn")) return;
      var fsb = el("button", { class: "fs-btn", type: "button", "aria-label": "전체화면", title: "전체화면 (F)" }, [el("span", { class: "fs-ico", "aria-hidden": "true" })]);
      function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
      function toggle() {
        if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else { var p = req.call(de); if (p && p.catch) p.catch(function () { /* 막힘 */ }); }
      }
      fsb.addEventListener("click", toggle);
      document.addEventListener("fullscreenchange", function () { fsb.classList.toggle("on", isFs()); fsb.setAttribute("aria-label", isFs() ? "전체화면 끝내기" : "전체화면"); });
      document.addEventListener("keydown", function (e) { if ((e.key === "f" || e.key === "F" || e.key === "ㄹ") && !/input|textarea/i.test((e.target || {}).tagName || "")) toggle(); });
      document.body.appendChild(fsb);
    })();
    /* 10차 [1]: 화면 비율 재기(확인 모드 + #measure=1). 창·판의 getBoundingClientRect 를 부모 창(tools/measure_v10.html)에 알림 */
    var MEASURE = Store.testMode && /measure=1/.test(location.hash);
    function measureLater(name) {
      if (!MEASURE) return;
      setTimeout(function () {
        var vw = window.innerWidth, vh = window.innerHeight;
        var box = name === "play" ? document.querySelector(".kit-frame") : stage.querySelector(".panel");
        var r = box ? box.getBoundingClientRect() : { width: 0, height: 0, top: 0, left: 0 };
        var MAIN = { intro: ".bubble", howto: ".howto-rule", panorama: ".bubble", fact: ".fact-text", quiz: ".choice", end: ".ending-story" };
        var bodyP = MAIN[name] ? stage.querySelector(MAIN[name]) : null;
        var tl = stage.querySelector(".win-title h1, .quiz-scroll h2");
        var cv = document.querySelector(".kit-canvas");
        window.parent.postMessage({ kind: "measure", scr: name, vw: vw, vh: vh, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), left: Math.round(r.left),
          wp: Math.round(r.width / vw * 1000) / 10, hp: Math.round(r.height / vh * 1000) / 10,
          fs: bodyP ? parseFloat(getComputedStyle(bodyP).fontSize) : 0, ft: tl ? parseFloat(getComputedStyle(tl).fontSize) : 0,
          cvw: cv ? cv.width : 0, cvcss: cv ? Math.round(cv.getBoundingClientRect().width) : 0, dpr: window.devicePixelRatio || 1 }, "*");
      }, name === "play" ? 900 : 500);
    }
    /* 9차 [4]: 판정 글자 하나(READY·GO!·CLEAR! …) — v9 그림이 있으면 그림, 없으면 같은 낱말을 도트 글씨로 */
    function judgeWord(kind) {
      var id = window.MissionKit && MissionKit.v9 ? MissionKit.v9("judge_" + kind) : null;
      if (id) return U.img(id, (MissionKit.JUDGE_TEXT || {})[kind] || kind, "judge-word judge-img " + kind);
      return el("span", { class: "judge-word " + kind, text: ((window.MissionKit && MissionKit.JUDGE_TEXT) || {})[kind] || kind });
    }
    /* 8차: 일시정지 때 이 페이지의 모든 소리(audio 요소·효과음) 멈추고, 풀면 멈췄던 것만 다시 */
    var pausedAudio = [];
    function pauseAudio() {
      pausedAudio = [];
      var list = Array.prototype.slice.call(document.querySelectorAll("audio")).concat((window.MissionKit && MissionKit.audios) ? MissionKit.audios() : []);
      list.forEach(function (a) { try { if (!a.paused) { a.pause(); pausedAudio.push(a); } } catch (e) { /* */ } });
    }
    function resumeAudio() { pausedAudio.forEach(function (a) { try { var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* */ } }); pausedAudio = []; }
    var pauseCheck = null;
    /* 7차 [2]: 효과음 자리 — assets/sfx/<이름>.mp3 가 있으면 소리, 없으면 조용히 넘어감(MissionKit.sfx: 소리 끔 설정·일시정지도 따름).
       correct(퀴즈 정답) · wrong(퀴즈 오답) · clear(판 클리어) · click(단추) */
    // (12-22 밤: 소리 파일 대신 js/sound.js 가 직접 합성하므로 확인 모드에서도 불러도 멈추지 않음)
    function sfx(name) { try { if (window.Snd) Snd.sfx(name); } catch (e) { /* 소리 없음 */ } }
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button.btn, a.btn") : null;
      if (b && !b.classList.contains("choice")) sfx("click");
    }, true);
    function guide(pose, text) {
      return el("div", { class: "guide" }, [
        el("div", { class: "guide-pic" }, [U.img(heroPose(pose), "안내 토끼")]),
        el("p", { class: "bubble", text: text || "" })
      ]);
    }
    function totalScore() {
      var sum = 0;
      for (var i = 0; i < mission.rounds.length; i++) sum += (state.scores[i] || 0) + (state.quizBonus[i] || 0);
      return sum;
    }
    function maxScore() { return mission.rounds.length * 1100; }

    /* 자동 흐름 확인(#m=auto, 확인 모드에서만): 화면마다 단추를 대신 눌러 인트로→3판→엔딩까지 감.
       판 게임은 실제 틀을 1.5초 돌려 본 뒤 500점으로 끝냄. 결과는 부모 창(tests.html)에 알림 */
    var AUTO = /m=auto/.test(location.hash) && Store.testMode;
    var flowLog = [], flowErr = [], flowGray = [];
    if (AUTO) window.addEventListener("error", function (e) { flowErr.push(String(e.message)); });
    var flowBox = AUTO ? document.body.appendChild(el("pre", { class: "flow-log" })) : null;
    function seen(name) {
      flowLog.push(name);
      if (flowBox) flowBox.textContent = flowLog.join(" → ") + (flowErr.length ? "\n오류: " + flowErr.join(" / ") : "");
      if (!AUTO || /^(round|end)/.test(name)) return;
      setTimeout(function () {
        if (/^quiz/.test(name)) {
          // 일부러 오답을 눌러, 틀려도 다음으로 가는지 확인
          var wrong = stage.querySelector(".quiz-card .choice:not([data-right])");
          if (wrong) wrong.click();
        }
        var b = stage.querySelector(".btn.primary.big:not([hidden])");
        if (b) b.click(); else { flowErr.push("단추 없음: " + name); if (flowBox) flowBox.textContent += "\n오류: 단추 없음 " + name; }
      }, 80);
    }

    /* ---------- 0. 인트로 ---------- */
    function showIntro() {
      clear(); scr("intro");
      var panorama = el("div", { class: "panorama-stage panorama-intro" }, [
        U.img(mission.panoramaBg, region.name, "panorama-img")
      ]);
      // 12-25: 그림을 크게 → 글상자와 단추를 그림 아래 한 줄(.intro-foot)에 나란히(좁은 화면은 위아래)
      stage.appendChild(win("mission-intro", mission.storyTitle, [
        panorama,
        el("div", { class: "intro-foot" }, [
          guide("wave", mission.intro),
          el("div", { class: "btn-row center" }, [
            el("button", { class: "btn primary big", type: "button", text: "시작하기", onclick: function () { showRoundIntro(0); } }),
            el("a", { class: "btn", href: mission.home || "index.html", text: mission.home ? "게임 선택" : "지도로" }),
            forceBtn(null, function () { playRound(0); })
          ])
        ])
      ]));
      seen("intro");
    }

    /* ---------- 1. 판 시작 안내 ---------- */
    /* 9차 [3]: 게임 설명 판넬 — 리본(판 이름) · 왼쪽 토끼 · 오른쪽 규칙 한 줄 + "무엇을 누르면 무엇이 되는지" 3칸 + 나오는 물건.
       자료: data/missions.js 판마다 guide = { rule, steps:[{ctl, t}], items:[{img, t}] } (없으면 howto 첫 문장)
       조작 아이콘: v9 조작 아이콘(v9_ctl_<종류>)이 있으면 그림, 없으면 글자 단추 모양 */
    var CTL_TEXT = { arrows: "← ↑ ↓ →", lr: "◀ ▶", updown: "▲ ▼", space: "스페이스", tap: "화면 누르기", hold: "길게 누르기", drag: "끌어 놓기", enter: "Enter" };
    // 9차 [0]: v9 조작 아이콘 시트(위·아래·왼쪽·오른쪽 키, 스페이스, 누르기, 끌기, 밀기, 마우스) — 묶음 조작은 여러 장을 나란히
    var CTL_V9 = { arrows: ["up", "down", "left", "right"], lr: ["left", "right"], updown: ["up", "down"], hold: ["tap"] };
    function ctlIcon(c) {
      var K9 = window.MissionKit && MissionKit.v9 ? MissionKit.v9 : function () { return null; };
      var parts = CTL_V9[c] || [c];
      var ids = parts.map(function (p) { return K9("ctl_" + p); });
      if (ids.every(Boolean)) {
        var box = el("span", { class: "ctl-imgs n" + ids.length, title: CTL_TEXT[c] || c });
        ids.forEach(function (id, k) { box.appendChild(U.img(id, k ? "" : (CTL_TEXT[c] || c), "ctl-img")); });
        if (c === "hold") box.appendChild(el("span", { class: "ctl-note", text: "길게" }));
        return box;
      }
      return el("span", { class: "ctl-key", text: CTL_TEXT[c] || c });
    }
    function howtoCard(round) {
      var g = round.guide || {};
      var m1 = /^[^.!?]*[.!?]/.exec(String(round.howto || ""));
      var rule = g.rule || (m1 ? m1[0] : round.howto);
      var steps = el("ol", { class: "howto-steps" });
      (g.steps || []).slice(0, 3).forEach(function (st) {
        steps.appendChild(el("li", { class: "howto-step" }, [
          el("span", { class: "howto-ctl" }, [].concat(st.ctl || []).map(ctlIcon)),
          el("span", { class: "howto-arrow", "aria-hidden": "true", text: "→" }),
          el("span", { class: "howto-do", text: st.t })
        ]));
      });
      var items = el("ul", { class: "howto-items" });
      (g.items || []).forEach(function (it) {
        items.appendChild(el("li", {}, [it.img.indexOf("draw:") === 0 ? MissionKit.oldFlagCanvas(it.img.slice(5), 120) : U.img(it.img, it.t, "howto-item"), el("span", { text: it.t })]));
      });
      var heroId = (window.MissionKit && MissionKit.v9 && MissionKit.v9("hero_side_stand")) || "hero_14";
      return el("div", { class: "howto-board" }, [
        el("div", { class: "howto-hero" }, [U.img(heroId, "안내 토끼", "howto-hero-img")]),
        el("div", { class: "howto-body" }, [
          el("p", { class: "howto-rule", text: rule }),
          (g.steps || []).length ? steps : null,
          (g.items || []).length ? items : null,
          el("details", { class: "howto-more" }, [el("summary", { text: "자세한 방법" }), el("p", { text: round.howto })])
        ])
      ]);
    }
    /* 13차: 실험 게임 설명·결과 화면 — 한가운데는 언제나 큰 "시작"/"다시 하기", "게임 선택"은 왼쪽 옆 작은 단추 */
    function goRow(label, fn) {
      return el("div", { class: "go-row" }, [
        el("div", { class: "go-side" }, [el("a", { class: "btn small", href: mission.home, text: "게임 선택" })]),
        el("button", { class: "btn primary big go-main", type: "button", text: label, onclick: fn }),
        el("div", { class: "go-side" })
      ]);
    }
    // 일반 배포에서도 시연 가능. 판을 건너뛴 기록은 순위에 올리지 않는다.
    function nextGame(i) {
      state.forced = true;
      if (i + 1 < mission.rounds.length) showRoundIntro(i + 1);
      else showEnding();
    }
    function demoButton(i, skip) {
      return el("button", {
        type: "button", class: "demo-next" + (skip ? " force-next" : ""),
        text: i + 1 < mission.rounds.length ? "다음 게임으로 ▶" : "엔딩으로 ▶",
        title: "시연용 건너뛰기 · 점수는 저장되지 않아요",
        onclick: function (e) {
          if (!this.isConnected || e.detail > 1) return;
          if (skip) skip(); else nextGame(i);
        }
      });
    }
    function showRoundIntro(i) {
      var round = mission.rounds[i];
      clear(); scr("howto");
      // 10차 [1]: 설명 판넬도 win(리본 = 판 이름)
      stage.appendChild(win("center howto9", round.title, [
        el("p", { class: "win-sub", text: mission.lab ? "실험 게임 · " + (window.Level ? Level.NAME[Level.get()] : "") : (i + 1) + " / " + mission.rounds.length + "판" }),
        howtoCard(round),
        mission.lab ? goRow("시작", function () { playRound(i); }) : el("div", { class: "btn-row center" }, [
          el("button", { class: "btn primary big", type: "button", text: "시작", onclick: function () { playRound(i); } })
        ])   // [30] 건너뛰기는 아래 demoButton(다음 게임으로) 하나만
      ]));
      if (!mission.lab) stage.appendChild(demoButton(i));
      seen("howto" + (i + 1));
    }

    /* 8차: 판 설정 = config + 고른 난이도(levels[초급|중급|고급]). levels 가 없는 판(초안)은 LEVEL_DEFAULT 와 시간 3분의 2.
       어려움 곡선 값(start·cap·easyMul)은 MissionKit.LV 로 넘겨 K.ramp 가 씀 */
    function roundConfig(round) {
      var lv = window.Level ? Level.get() : "normal";
      var base = Object.assign({}, round.config || {});
      var add = round.levels && round.levels[lv];
      if (!add) {
        add = Object.assign({}, (window.LEVEL_DEFAULT || {})[lv] || {});
        if (base.durationSec) add.durationSec = Math.round(base.durationSec * 2 / 3);
      }
      var cfg = Object.assign(base, add, { level: lv });
      if (window.MissionKit) MissionKit.LV = { start: cfg.start || 0, cap: cfg.cap === undefined ? 1 : cfg.cap, easyMul: cfg.easyMul || 1, level: lv };
      return cfg;
    }

    /* ---------- 2. 판 게임 ---------- */
    function playRound(i) {
      var round = mission.rounds[i];
      clear(); scr("play");
      var timers = [], finished = false, paused = false, frozen = false, curTimer = null;
      if (window.MissionKit) MissionKit.paused = false;
      U.SKIN = round.skin || null;   // 13차: 이 판에서만 그림·낱말을 지역 것으로
      if (window.MissionKit) MissionKit.GRAYW = round.words || null;
      if (mission.draft && window.MissionKit) {
        MissionKit.GRAY = Object.assign({}, mission.grayNames || {}, round.grayNames || {});
        MissionKit.GRAYW = Object.assign({}, round.grayWords || {});
      }

      var bubble = el("p", { class: "bubble", text: round.howto });
      var guidePic = el("div", { class: "guide-pic small" }, [U.img(heroPose("idle"), "안내 토끼")]);
      var panel = el("section", { class: "panel play" });
      var area = el("div", { class: "round-area", id: "round-area" });
      var timeBar = el("div", { class: "time-bar", hidden: true }, [el("span")]);
      var toastBox = el("div", { class: "toast", "aria-live": "polite" });

      // 9차 [1]: 판 이름·안내 말·점수·일시정지를 한 줄로(판이 화면을 더 차지하게). 토끼 그림은 설명 화면에서만
      bubble.className = "bubble play-say say-new" + (["lab_gateflag"].indexOf(round.template) < 0 ? " say-first" : "");   // 12-26: say-first = 판 시작 안내(처음 1초 안의 말). 판 가운데에 크게(css). 그 뒤의 말은 예전처럼 왼쪽 위. 깃발 놀이는 구령판이 바로 그 자리라 뺌(구령을 가리지 않게)
      var sayStart = Date.now();
      panel.appendChild(el("div", { class: "play-top" }, [
        el("span", { class: "round-no", text: mission.lab ? "실험" : (i + 1) + " / " + mission.rounds.length + "판" }),
        el("h2", { text: round.title }),
        bubble,
        mission.lab ? null : el("span", { class: "score-now", text: "모은 점수 " + totalScore() }),
        mission.nextGame ? el("button", { type:"button", class:"demo-next", text:"다음 게임으로 ▶", onclick:function(){ location.href=mission.nextGame; } }) :
        mission.lab ? forceBtn(null, function () { api.finish(0); }, "force-next") : demoButton(i, skipRound),
        el("button", { class: "pause-btn", type: "button", "aria-label": "일시정지 (P·Esc)", title: "일시정지 (P·Esc)", onclick: function () { pause(); } }, [el("span", { class: "pause-bars", "aria-hidden": "true" })])
      ]));
      void guidePic;
      panel.appendChild(timeBar);
      panel.appendChild(area);
      panel.appendChild(toastBox);
      stage.appendChild(panel);

      function stopRound() {
        finished = true;
        closePause(true);
        timers.forEach(function (f) { f(); });
        U.SKIN = null;
        if (window.MissionKit) MissionKit.GRAYW = null;
      }
      function skipRound() {
        if (finished) return;
        stopRound();
        state.scores[i] = 0;
        nextGame(i);
      }
      var api = {
        labGame: round.template.indexOf("lab_") === 0, area: area, region: region, img: U.img, el: el,
        say: function (text, pose) {
          bubble.textContent = window.MissionKit && MissionKit.sub ? MissionKit.sub(text) : text;
          if (Date.now() - sayStart > 1000) bubble.classList.remove("say-first");
          bubble.classList.remove("say-new"); void bubble.offsetWidth; bubble.classList.add("say-new");   // 10차 [6]: 새 말은 잠깐 다 보여 주고 사라짐(css)
          if (pose) { guidePic.innerHTML = ""; guidePic.appendChild(U.img(heroPose(pose), "안내 토끼")); }
        },
        toast: function (text, good) {
          toastBox.textContent = window.MissionKit && MissionKit.sub ? MissionKit.sub(text) : text;
          toastBox.className = "toast show " + (good === false ? "bad" : "good");
          clearTimeout(toastBox._t);
          toastBox._t = setTimeout(function () { toastBox.className = "toast"; }, 1100);
        },
        shake: function () {
          panel.classList.remove("shake"); // eslint-disable-line
          void panel.offsetWidth;
          panel.classList.add("shake");
        },
        later: function (fn, ms) {
          // 8차: 일시정지 중이면 풀릴 때까지 기다렸다가 부름
          var t = setTimeout(function go() { if (finished) return; if (paused) { t = setTimeout(go, 100); return; } fn(); }, ms);
          timers.push(function () { clearTimeout(t); });
          return t;
        },
        every: function (fn, ms) {
          var t = setInterval(function () { if (!finished && !paused) fn(); }, ms);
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
            if (paused) return;   // 8차: 일시정지 중에는 시간이 줄지 않음
            left -= 1;
            bar.style.width = Math.max(0, left / sec * 100) + "%";
            if (onTick) onTick(left);
            if (left <= 0) { clearInterval(t); if (onEnd) onEnd(); }
          }, 1000);
          timers.push(function () { clearInterval(t); });
          curTimer = { stop: function () { clearInterval(t); }, left: function () { return left; } };
          return curTimer;
        },
        /* 13차: 판 안의 작은 창(우물 문제 등)이 떠 있는 동안 게임과 시간을 멈춤. 일시정지 판넬은 안 뜸 */
        freeze: function (on) { if (finished) return; frozen = !!on; paused = !!on || !!pauseBox; if (window.MissionKit) MissionKit.paused = paused; },
        /* 판이 어떻게 끝나든(자동 확인 포함) 꼭 부를 정리 함수 등록 */
        cleanup: function (fn) { timers.push(fn); },
        finish: function (points) {
          if (finished) return;
          stopRound();
          points = Math.round(U.clamp(Number(points) || 0, 0, 1000));
          state.scores[i] = points;
          showPanorama(i, points);
        }
      };

      /* ---------- 8차: 일시정지 ----------
         단추·P·Esc·탭 바꾸기(화면 꺼짐)로 멈춤 → 게임(K.loop)·타이머·later/every·소리 모두 멈춤.
         나무 판넬: 계속하기 / 처음부터 / 지도로 (+ 강제 진행이 켜져 있으면 "이 판 넘기기 ▶" — 쓰면 점수 저장 안 함) */
      var pauseBox = null;
      function pause() {
        if (finished || paused || frozen) return;
        paused = true;
        if (window.MissionKit) MissionKit.paused = true;
        pauseAudio(); if (window.Snd) Snd.pause(true);
        pauseBox = el("div", { class: "pause-veil", role: "dialog", "aria-modal": "true", "aria-label": "일시정지" }, [
          el("div", { class: "pause-panel" }, [
            el("h2", { text: "잠깐 멈췄어요" }),
            el("p", { class: "pause-sub", text: (mission.lab ? "" : (i + 1) + "판 · ") + round.title + (curTimer ? " · 남은 시간 " + curTimer.left() + "초" : "") }),
            el("div", { class: "pause-acts" }, [
              el("button", { class: "btn primary pause-go", type: "button", text: "계속하기 ▶", onclick: function () { resume(); } }),
              el("button", { class: "btn", type: "button", text: "처음부터", onclick: function () { closePause(true); finished = true; timers.forEach(function (f) { f(); }); state.scores = []; state.quizBonus = []; state.forced = false; if (mission.lab) playRound(0); else showIntro(); } }),
              el("a", { class: "btn", href: mission.home || "index.html", text: mission.home ? "게임 선택" : "지도로" }),
              el("button", { class: "btn force-btn pause-skip", type: "button", text: "이 판 넘기기 ▶", onclick: function () { state.forced = true; closePause(true); api.finish(0); } })
            ]),
            // 12-25 [27]: 게임 중에는 오른쪽 위 언어 단추를 숨기고(위쪽 줄과 겹침) 여기서 바꿈
            window.I18N ? el("button", { class: "btn pause-lang", type: "button", "data-i18n-skip": "", text: window.I18N.lang() === "en" ? "한국어로 보기" : "English", onclick: function () { var en = window.I18N.lang() === "en"; window.I18N.set(en ? "ko" : "en"); this.textContent = en ? "English" : "한국어로 보기"; } }) : null
          ])
        ]);
        document.body.appendChild(pauseBox);
        var go = pauseBox.querySelector(".pause-go");
        if (go) go.focus();
      }
      function closePause(silent) {
        if (pauseBox && pauseBox.parentNode) pauseBox.parentNode.removeChild(pauseBox);
        pauseBox = null;
        if (silent) { paused = false; if (window.MissionKit) MissionKit.paused = false; }
      }
      function resume() {
        if (!paused) return;
        closePause(true);
        resumeAudio(); if (window.Snd) Snd.pause(false);
      }
      function onKey(e) {
        if (finished) return;
        if (e.key === "p" || e.key === "P" || e.key === "ㅔ" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (frozen) return; if (paused) resume(); else pause(); }   // ㅔ = 한글 입력 상태의 P 자리
      }
      function onVis() { if (document.hidden) pause(); }
      document.addEventListener("keydown", onKey, true);
      document.addEventListener("visibilitychange", onVis);
      timers.push(function () { document.removeEventListener("keydown", onKey, true); document.removeEventListener("visibilitychange", onVis); closePause(true); });

      var tpl = (window.MissionTemplates || {})[round.template];
      try {
        if (!tpl) throw new Error("틀 없음: " + round.template);
        tpl(api, roundConfig(round));
      } catch (e) {
        flowErr.push((round.template || "?") + ": " + e.message);
        area.appendChild(el("p", { text: "이 판을 여는 중에 문제가 생겼어요. 다음으로 넘어가요." }));
        area.appendChild(el("button", { class: "btn", text: "다음", onclick: function () { api.finish(0); } }));
        if (window.console) console.error(e);
      }
      seen("round" + (i + 1));
      /* 9차 [3]·[4]: 판 시작 전 READY → GO! (판정 글자). 그동안 게임·시간은 멈춤.
         확인 모드에서는 주소에 ready=1 이 있을 때만(자동 검사의 시간 계산을 흔들지 않게) */
      if (!AUTO && (!Store.testMode || /ready=1/.test(location.hash))) {
        var host = panel.querySelector(".kit-frame") || area;
        // 12-25: 그림을 다 불러오기 전에는 "그림 불러오는 중…"(게임·시간 멈춤, 최대 15초) → 다 오면 READY → GO! → 시작
        //        (배포 사이트에서 큰 그림이 늦게 와 검은 화면 동안 구령·시간이 흘러가던 것 고침)
        var loading = window.MissionKit && MissionKit.waiting > 0;
        var ov = el("div", { class: "ready-go", "aria-live": "polite" }, [loading ? el("p", { class: "ready-loading", text: "그림 불러오는 중…" }) : judgeWord("ready")]);
        host.appendChild(ov);
        paused = true; if (window.MissionKit) MissionKit.paused = true;
        var hold = /readyhold=1/.test(location.hash) && Store.testMode;   // 스크린샷용: READY 를 띄운 채 둠
        var t1 = 0, t2 = 0, tw = 0, waited = 0;
        function readyGo() {
          ov.innerHTML = ""; ov.appendChild(judgeWord("ready"));
          t1 = setTimeout(function () { ov.innerHTML = ""; ov.appendChild(judgeWord("go")); }, hold ? 1e9 : 900);
          t2 = setTimeout(function () {
            if (ov.parentNode) ov.parentNode.removeChild(ov);
            if (!pauseBox && !finished) { paused = false; if (window.MissionKit) MissionKit.paused = false; }
          }, hold ? 1e9 : 1500);
        }
        (function waitImages() {
          if (!(window.MissionKit && MissionKit.waiting > 0) || waited >= 15000) { if (loading) readyGo(); return; }
          waited += 100; tw = setTimeout(waitImages, 100);
        })();
        if (!loading) readyGo();
        timers.push(function () { clearTimeout(t1); clearTimeout(t2); clearTimeout(tw); });
      }
      // 8차 확인용(#m=auto&pausetest=1, ?demo=1): 1판에서 멈춘 채 3초 → 남은 시간이 그대로인지, 그다음 "이 판 넘기기"로 넘어가는지
      // 스크린샷용(#m=auto&pauseshow=1): 1판에서 멈춘 판넬을 띄운 채 둠
      // (#m=auto&pauseshow=0: 멈추지 않고 판 화면 그대로 — 단추 모습 확인용)
      if (AUTO && i === 0 && /pauseshow=[01]/.test(location.hash)) {
        if (/pauseshow=1/.test(location.hash)) setTimeout(function () { pause(); }, 1200);
        else setTimeout(function () { window.scrollTo(0, 0); }, 1200);
        return;
      }
      if (AUTO && i === 0 && /pausetest=1/.test(location.hash)) {
        setTimeout(function () {
          var before = curTimer ? curTimer.left() : -1;
          pause();
          setTimeout(function () {
            pauseCheck = { before: before, after: curTimer ? curTimer.left() : -2, paused: paused, skipShown: !!(pauseBox && pauseBox.querySelector(".pause-skip") && pauseBox.querySelector(".pause-skip").offsetParent !== null) };
            var sk = pauseBox && pauseBox.querySelector(".pause-skip");
            if (sk) sk.click();
            pauseCheck.afterSkip = flowLog[flowLog.length - 1];
          }, 3000);
        }, 1200);
        return;
      }
      if (AUTO) setTimeout(function () {
        if (!area.querySelector("canvas, .apple-field, .puzzle-board, .gray-need")) flowErr.push("판 화면이 비어 있음: " + round.template);
        // 8차: 놀이 화면의 회색 상자·"그림 필요" 글자(초안이 아니면 없어야 함)
        if (panel.querySelector(".gray-need, .gray-icon") || /그림 필요/.test(panel.textContent)) flowGray.push("round" + (i + 1) + ":" + round.template);
        // #m=auto&force=1: "다음 게임으로" 단추로 넘김(강제 진행 확인)
        var fb = /force=1/.test(location.hash) && panel.querySelector(".force-next");
        if (fb && fb.getClientRects().length) fb.click(); else api.finish(500);
      }, 1500);
    }

    /* ---------- 3. 파노라마가 한 단계 살아남 ---------- */
    /* 10차 [7]: 실험 게임(lab.html)은 판이 끝나면 사실·퀴즈 없이 결과 창만. 점수는 저장하지 않음 */
    function showLabDone(points) {
      clear(); scr("panorama");
      var star = points >= 700 ? 3 : points >= 400 ? 2 : 1, row = el("div", { class: "lab-stars", "aria-label": "별 " + star + "개" });
      for (var k = 0; k < 3; k++) row.appendChild(U.img("v10_gi_star", "", "lab-star" + (k < star ? "" : " off")));
      stage.appendChild(win("center lab-done", mission.rounds[0].title, [
        row,
        guide(star > 1 ? "cheer" : "idle", mission.labText || (star === 3 ? "아주 잘했어요!" : star === 2 ? "잘했어요!" : "한 번 더 해 볼까요?")),
        el("p", { class: "big-score", text: points + "점" }),
        goRow("다시 하기", function () { playRound(0); })
      ]));
      seen("panorama1");
    }
    function showPanorama(i, points) {
      if (mission.lab) { showLabDone(points); return; }
      clear(); scr("panorama");
      sfx("clear");
      var pct = Math.round(((i + 1) / mission.rounds.length) * 100);
      var panorama = el("div", { class: "panorama-stage" }, [
        U.img(mission.panoramaBg, region.name, "panorama-img panorama-dim"),
        el("div", { class: "panorama-reveal", style: "--reveal:" + pct + "%" }, [U.img(mission.panoramaBg, region.name, "panorama-img")]),
        el("div", { class: "panorama-edge", style: "--reveal:" + pct + "%" }),
        el("div", { class: "panorama-flash" }),
        el("div", { class: "panorama-clear" }, [judgeWord("clear")])   // 9차 [4]: CLEAR! 판정 글자
      ]);
      stage.appendChild(win("center pano-win", (i + 1) + "판 끝!", [
        panorama,
        el("div", { class: "pano-row" }, [
          guide("cheer", points >= 700 ? "아주 잘했어요!" : points >= 400 ? "잘했어요!" : "괜찮아요, 끝까지 해 봐요!"),
          el("p", { class: "big-score", text: "+" + points + "점" })
        ]),
        el("div", { class: "btn-row center" }, [
          el("button", { class: "btn primary big", type: "button", text: "다음", onclick: function () { showFact(i, points); } })
        ])   // [30] 건너뛰기는 아래 demoButton 하나만
      ]));
      requestAnimationFrame(function () { panorama.classList.add("on"); });
      if (!mission.lab) stage.appendChild(demoButton(i));
      seen("panorama" + (i + 1));
    }

    /* ---------- 4. "실제 ○○에서는?" 사실 카드 ---------- */
    function showFact(i, points) {
      var round = mission.rounds[i];
      clear(); scr("fact");
      // 글자만 있는 카드 금지: 이 판 그림을 크게 함께 보여 줌(에셋 ID 또는 "draw:taegukgi")
      var pics = el("div", { class: "fact-pics" });
      (round.factImgs || []).forEach(function (id) {
        if (id === "draw:oldflag" && window.MissionKit && MissionKit.OLD_FLAGS) {
          // 10차 [5]: 방금 그린 옛 태극기(이름 · 만든 때 · 보관 기관 — 공식 표기)
          var fq = Store.testMode && /fl=(\w+)/.exec(location.hash);
          var ids = MissionKit.lastFlags || U.load("a_flag_last", null) || ["denny", "kimgu"];
          if (fq) ids = [fq[1]].concat(ids.filter(function (k) { return k !== fq[1]; })).slice(0, 2);
          ids.forEach(function (k) {
            var f = MissionKit.OLD_FLAGS[k]; if (!f) return;
            pics.appendChild(el("figure", { class: "oldflag-card" }, [
              f.photo ? el("img", { src: f.photo, alt: f.name, class: "old-flag" }) : MissionKit.oldFlagCanvas(k, 360, {}),
              el("figcaption", {}, [el("strong", { text: f.name }), el("span", { text: f.when }), el("span", { text: "보관: " + f.keep }),
                f.photo ? el("small", { text: "사진: " + f.photoBy + ", 공공누리 제1유형" }) : null])
            ]));
          });
        } else if (id === "draw:taegukgi" && window.MissionKit) {
          var c = el("canvas", { class: "fact-flag", width: 360, height: 240, "aria-label": "태극기" });
          window.MissionKit.drawFlag(c.getContext("2d"), 0, 0, 360);
          pics.appendChild(c);
        } else {
          // 12-23 [1-7]: "새그림|임시그림" = 있는 것 중 앞의 것(v13 그림을 manifest 에 올리면 저절로 바뀜). 하나도 없으면 칸을 비움
          var pick = id.split("|").filter(function (k) { return (window.ASSET_MANIFEST || {})[k]; })[0];
          if (pick) pics.appendChild(U.img(pick, "", "fact-pic"));
          // 12-23 청양·논산계룡: 새 그림(v13_cy_*·v13_ns_*)이 오기 전에는 이름 글자만 적힌 자리표시(css/style.css)
          else if (/^v13_(cy|ns)_/.test(id)) pics.appendChild(U.img(id.split("|")[0], "", "fact-pic"));
        }
      });
      stage.appendChild(win("center fact-card", "실제 " + region.name + "에서는?", [
        pics,
        el("p", { class: "fact-text", text: round.fact }),
        el("div", { class: "btn-row center" }, [
          el("button", { class: "btn primary big", type: "button", text: "다음", onclick: function () { showQuiz(i, points); } })
        ])   // [30] 건너뛰기는 아래 demoButton 하나만
      ]));
      if (!mission.lab) stage.appendChild(demoButton(i));
      seen("fact" + (i + 1));
    }

    /* ---------- 5. 퀴즈(틀려도 진행, 맞히면 +100) ---------- */
    function showQuiz(i, points) {
      var round = mission.rounds[i];
      // 9차 [11]: quizAlt 가 있으면 [quiz]+quizAlt 중 하나를 고름(자동·디버그는 #m=quizN&qv=K 로 고정, 없으면 0)
      var pool = [round.quiz].concat(round.quizAlt || []);
      var qvm = /qv=(\d)/.exec(location.hash);
      var qi = qvm ? Math.min(Number(qvm[1]), pool.length - 1) : (AUTO || /m=quiz/.test(location.hash) ? 0 : Math.floor(Math.random() * pool.length));
      if (round.quizBy === "flag" && !qvm) {   // 10차 [5]: 방금 그린 깃발의 문제
        var last = (window.MissionKit && MissionKit.lastFlags) || [], want = last[Math.floor(Math.random() * last.length)];
        pool.forEach(function (x, k) { if (x.flag === want) qi = k; });
      }
      var q = pool[qi];
      // 12-26 힌트: 화면 확인(test 모드)에서만 #…&hint=글 로 잠깐 힌트를 줘 볼 수 있음(자료는 그대로)
      var thm = Store.testMode && /[#&]hint=([^&]*)/.exec(location.hash);
      if (thm) q = Object.assign({}, q, { hint: decodeURIComponent(thm[1]) });
      var hint = typeof q.hint === "string" && q.hint.trim() ? q.hint.trim() : "";
      clear(); scr("quiz");
      // 12-22 밤 [1-2]: 보기를 누르면 설명 글·"다음" 단추가 새로 생겨 판이 다시 가운데 정렬되며 보기가 밀리고 작아졌음
      //  → 설명 글(더 긴 쪽 문장)과 "다음" 단추 자리를 처음부터 잡아 두고 보이지만 않게 함
      // 12-26 힌트: 설명 자리에 "힌트: …"도 나오므로 두 글을 같은 칸에 겹쳐 놓은 보이지 않는 자리표(qr-res)로 긴 쪽 높이를 잡음
      var resText = el("span", { class: "qr-txt" });
      var resultP = el("p", { class: "quiz-result qr wait", "aria-hidden": "true", "aria-live": "polite" }, [
        el("span", { class: "qr-res", text: "다음에 맞혀 봐요 — " + q.explain, "aria-hidden": "true" }),
        el("span", { class: "qr-res", text: "정답! +100점 — " + q.explain, "aria-hidden": "true" }),
        hint ? el("span", { class: "qr-res", text: "힌트: " + hint, "aria-hidden": "true" }) : null,
        resText
      ]);
      var row = el("div", { class: "choice-row" });
      var nextBtn = el("button", { class: "btn primary big quiz-next wait", type: "button", text: "다음", tabindex: "-1", "aria-hidden": "true" });
      // 12-26 힌트: 답을 고르기 전에는 "다음" 자리에 "힌트 보기"(같은 칸에 겹침 → 바뀌어도 자리 그대로). 힌트가 없는 문제는 단추 없음
      var hintBtn = hint ? el("button", { class: "btn quiz-hint", type: "button", text: "힌트 보기" }) : null;
      if (hintBtn) {
        nextBtn.classList.add("has-hint");
        hintBtn.addEventListener("click", function () {
          if (answered) return;
          resText.textContent = "힌트: " + hint;
          resultP.className = "quiz-result qr hint";
          resultP.removeAttribute("aria-hidden");
        });
      }
      var answered = false;

      // 보기 순서는 매번 섞음(자료의 answer 는 원래 순서의 번호)
      var order = q.choices.map(function (c, k) { return k; });
      if (!AUTO && !/m=quiz/.test(location.hash)) order = U.shuffle(order);
      order.forEach(function (ci) {
        var c = q.choices[ci];
        var b = el("button", { class: "choice", type: "button", text: c, "data-right": ci === q.answer ? "1" : null });
        b.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          Array.prototype.forEach.call(row.children, function (x) {
            x.disabled = true;
            if (x.hasAttribute("data-right")) x.classList.add("right");
            else if (x === b) x.classList.add("wrong");
          });
          var correct = ci === q.answer;
          state.quizBonus[i] = correct ? 100 : 0;
          // 7차 [10]: 정답·오답 효과음과 반짝임(정답 보기 둘레에 반짝이 그림)
          sfx(correct ? "correct" : "wrong");
          var rb = row.querySelector("[data-right]");
          if (correct && rb) for (var sk = 0; sk < 6; sk++) {
            var sp = U.img(sk % 2 ? "sparkle_gold" : "sparkle_m", "", "quiz-spark");
            sp.style.setProperty("--a", (sk * 60) + "deg");
            sp.style.animationDelay = (sk * 0.04) + "s";
            rb.appendChild(sp);
          }
          if (!correct) { b.classList.remove("shake-x"); void b.offsetWidth; b.classList.add("shake-x"); }
          resultP.style.minHeight = resultP.offsetHeight + "px";   // 정답 문장이 더 짧아도 높이 그대로
          resText.textContent = (correct ? "정답! +100점 — " : "다음에 맞혀 봐요 — ") + q.explain;   // 힌트를 봤어도 점수는 같음
          resultP.className = "quiz-result qr " + (correct ? "ok" : "no");
          resultP.removeAttribute("aria-hidden");
          if (hintBtn) { hintBtn.classList.add("wait"); hintBtn.disabled = true; hintBtn.setAttribute("tabindex", "-1"); hintBtn.setAttribute("aria-hidden", "true"); }
          nextBtn.classList.remove("wait"); nextBtn.removeAttribute("tabindex"); nextBtn.removeAttribute("aria-hidden");
          try { nextBtn.focus({ preventScroll: true }); } catch (e) { nextBtn.focus(); }
        });
        row.appendChild(b);
      });

      // 7차 [10]: 그 지역 입구 그림을 흐리게 깔고, 문제는 두루마리, 보기는 나무 판넬 안에
      // 10차 [1]: 퀴즈도 같은 판넬(리본 = 퀴즈 번호). 문제는 두루마리, 보기는 나무 단추
      var qPic = q.img ? el("div", { class: "quiz-pic" }, [q.img.indexOf("draw:") === 0 && window.MissionKit && MissionKit.oldFlagCanvas ? MissionKit.oldFlagCanvas(q.img.slice(5), 360) : U.img(q.img, "", "quiz-pic-img")]) : null;
      stage.appendChild(win("center quiz-card v7-quiz", "퀴즈 " + (i + 1) + " / " + mission.rounds.length, [
        el("div", { class: "quiz-inner" + (qPic ? " has-pic" : "") }, [
          qPic,
          el("div", { class: "quiz-main" }, [
            el("div", { class: "quiz-scroll" }, [el("h2", { text: q.q })]),
            el("div", { class: "quiz-board" }, [row]),
            resultP,
            el("div", { class: "btn-row center" }, [el("span", { class: "quiz-next-slot" }, [nextBtn, hintBtn]),
              // 12-26: 지역 미션은 아래 demoButton 이 같은 자리(오른쪽 위 고정)에 또 생겨 두 단추가 겹쳐 보였음 → 실험(lab)에서만 이 단추
              mission.lab ? forceBtn(i === mission.rounds.length - 1 ? "엔딩으로 ▶" : null, goNext) : null])
          ])
        ])
      ]));
      function goNext() {
        var last = (i === mission.rounds.length - 1);
        if (last) showEnding(); else showRoundIntro(i + 1);
      }
      nextBtn.addEventListener("click", function () { if (answered) goNext(); });
      if (!mission.lab) stage.appendChild(demoButton(i));
      seen("quiz" + (i + 1));
      // 스크린샷용(test 모드): #m=quizN&pick=K → 원래 순서 K번 보기를 누른 화면
      var pk = Store.testMode && /pick=(\d)/.exec(location.hash);
      if (pk) setTimeout(function () { var bt = row.children[order.indexOf(Number(pk[1]))]; if (bt) bt.click(); }, 300);
      // 스크린샷용(test 모드): #…&showhint=1 → 힌트 단추를 누른 화면(pick 이 있으면 그보다 먼저)
      if (hintBtn && Store.testMode && /showhint=1/.test(location.hash)) setTimeout(function () { hintBtn.click(); }, 150);
      // 12-26 힌트 검사(tests.html, test 모드 #…&hinttest=1): 힌트 단추 유무 → 누름 → 보기·단추 자리 그대로인지 → 정답 → +100점인지 알림
      if (Store.testMode && /hinttest=1/.test(location.hash)) setTimeout(function () {
        function box(e) { var r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(","); }
        var out = { kind: "hint-test", region: region.id, round: i, hasHint: !!hint, btnShown: !!(hintBtn && hintBtn.offsetWidth && getComputedStyle(hintBtn).visibility === "visible") };
        var before = box(row) + "|" + box(nextBtn.parentNode) + "|" + box(resultP);
        if (hintBtn) {
          hintBtn.click();
          out.hintText = resText.textContent; out.hintH = hintBtn.offsetHeight;
          out.sameAfterHint = before === box(row) + "|" + box(nextBtn.parentNode) + "|" + box(resultP);
        }
        var rb = row.querySelector("[data-right]"); if (rb) rb.click();
        out.sameAfterPick = before === box(row) + "|" + box(nextBtn.parentNode) + "|" + box(resultP);
        out.bonus = state.quizBonus[i]; out.resText = resText.textContent;
        out.hintGone = !hintBtn || getComputedStyle(hintBtn).visibility === "hidden";
        out.nextShown = getComputedStyle(nextBtn).visibility === "visible";
        try { window.parent.postMessage(out, "*"); } catch (e) { /* 혼자 열었을 때 */ }
      }, 400);
    }

    /* ---------- 6. 엔딩 ---------- */
    function showEnding(forced) {
      clear(); scr("end");
      var total = forced !== undefined ? forced : totalScore();
      var max = maxScore();
      var stars = total >= max * 0.8 ? 3 : total >= max * 0.5 ? 2 : 1;
      var starRow = el("div", { class: "stars", "aria-label": "별 " + stars + "개" });
      for (var s = 1; s <= 3; s++) starRow.appendChild(U.img(s <= stars ? "icon_star_full" : "icon_star_empty", s <= stars ? "별" : "빈 별", "star"));

      // 더 알아보기: 장소 카드(관문 그림 조각 또는 미니 + 한 줄 + 공식 누리집)
      var more = el("ul", { class: "place-cards" });
      (mission.ending.more || []).forEach(function (m) {
        var pic = el("div", { class: "place-pic", role: "img", "aria-label": m.title + " 그림" });
        // 7차 [9]: 실제 사진(공공누리 제1유형)이 있으면 그것을 쓰고, 아래에 "사진: 기관명, 공공누리 제1유형"
        var path = m.photo ? m.photo : m.img ? U.assetPath(m.img) : null;
        if (m.photo) { pic.style.backgroundImage = "url('" + m.photo + "')"; pic.style.backgroundPosition = m.photoPos || "50% 50%"; pic.className += " photo"; }
        else if (path) { pic.style.backgroundImage = "url('" + path + "')"; pic.style.backgroundPosition = m.pos || "50% 50%"; if (/^mini_/.test(m.img)) pic.className += " mini"; }
        else { pic.className += " need"; pic.textContent = "그림 필요: " + (m.img || m.title); }
        more.appendChild(el("li", { class: "place-card" }, [
          m.photo ? el("figure", { class: "place-fig" }, [pic, el("figcaption", { class: "photo-credit", text: "사진: " + (m.photoBy || "?") + ", 공공누리 제1유형" })]) : pic,
          el("div", { class: "place-body" }, [
            el("strong", { text: m.title }),
            m.text ? el("p", { text: m.text }) : null,
            m.url ? el("a", { class: "place-link", href: m.url, target: "_blank", rel: "noopener", text: (m.src || "공식 누리집") + " ↗" }) : null
          ])
        ]));
      });
      var links = el("ul", { class: "link-list" });
      (region.links || []).forEach(function (l) {
        links.appendChild(el("li", {}, [el("a", { href: l.url, target: "_blank", rel: "noopener", text: l.label })]));
      });
      var official = (region.links || [])[0];

      var board = el("ol", { class: "board" }, [el("li", { class: "muted", text: "불러오는 중…" })]);
      var boardNote = el("p", { class: "muted board-note" });
      var saveNote = el("p", { class: "muted" });

      // 10차 [1]·[6]: 엔딩도 설명 판넬과 같은 판넬(리본 = 이야기 제목). 넓은 화면은 왼쪽(점수·이야기)·오른쪽(더 알아보기·순위) 두 칸
      stage.appendChild(win("result", mission.storyTitle + " — 끝!", [
        el("div", { class: "end-grid" }, [
          el("div", { class: "end-col" }, [
            el("div", { class: "result-top" }, [
              el("div", {}, [
                el("p", { class: "big-score", text: total + "점" }),
                el("p", { class: "muted", text: max + "점 만점 · " + state.nickname }),
                starRow
              ]),
              guide("cheer", stars === 3 ? "최고예요! " + region.name + " 탐험 대장!" : "수고했어요!")
            ]),
            saveNote,
            el("h2", { text: region.name + " 이야기" }),
            el("p", { class: "ending-story", text: mission.ending.story })
          ]),
          el("div", { class: "end-col end-tabs", "data-tab": "more" }, [
            // 10차 [6]: 넓은 화면은 한 판넬에 다 들어가게 더 알아보기 · 순위판 · 후기를 탭으로(폰은 차례로 모두)
            el("div", { class: "tab-row", role: "tablist" }, [["more", "더 알아보기"], ["rank", "순위판"], ["review", "후기"]].map(function (t) {
              return el("button", { class: "tab-btn", type: "button", role: "tab", "data-for": t[0], "aria-selected": String(t[0] === "more"), text: t[1], onclick: function (e) {
                var box = e.currentTarget.closest(".end-tabs"); box.setAttribute("data-tab", t[0]);
                Array.prototype.forEach.call(box.querySelectorAll(".tab-btn"), function (b) { b.setAttribute("aria-selected", String(b === e.currentTarget)); });
              } });
            })),
            el("div", { class: "tab-page", "data-page": "more" }, [
            el("h2", { text: "더 알아보기" }),
            el("p", { class: "muted", text: region.name + "에 가면 직접 볼 수 있어요. 누르면 공식 누리집이 열려요." }),
            more,
            links]),
            el("div", { class: "tab-page", "data-page": "rank" }, [
            el("h2", { text: "순위판" + (window.Level ? " · " + Level.NAME[Level.get()] : "") }),
            boardNote,
            board]),
            el("div", { class: "tab-page", "data-page": "review" })
          ])
        ]),
        // 12-25 밤 [12]: 단추 줄은 두루마리 아래쪽 전체 너비에 왼쪽·가운데·오른쪽으로 고르게(밝은 바탕 없이)
        el("div", { class: "btn-row end-btns" }, [
          official ? el("a", { class: "btn", href: official.url, target: "_blank", rel: "noopener", text: "공식 누리집" }) : el("span"),
          el("button", { class: "btn primary", type: "button", text: "다시 하기", onclick: showIntro }),
          el("a", { class: "btn", href: mission.home || "index.html", text: mission.home ? "게임 선택" : "지도로" })
        ])
      ]));

      function fillBoard() {
        var LV = window.Level ? Level.get() : "normal", LVN = window.Level ? Level.NAME[LV] : "";
        Store.topScores(regionId, 5, LV).then(function (res) {
          board.innerHTML = "";
          if (Store.testMode) {
            boardNote.textContent = "확인(test) 모드라서 서버에 저장하지 않았어요.";
            board.appendChild(el("li", { class: "down", text: "확인 모드" }));
            return;
          }
          if (!res.ok || res.where === "down") {
            boardNote.textContent = "";
            board.appendChild(el("li", { class: "down", text: "잠시 점검 중" }));
            var mine = Store.localTop ? Store.localTop(regionId, 3, LV) : [];
            if (mine.length) {
              board.appendChild(el("li", { class: "down muted", text: "이 기기에서 한 기록:" }));
              mine.forEach(function (r) { board.appendChild(el("li", { class: "down muted", text: r.nickname + " — " + r.score + "점" })); });
            }
            return;
          }
          boardNote.textContent = res.where === "online" ? (res.byLevel ? "우리 반 " + LVN + " 순위예요." : "우리 반 전체 순위예요(난이도별 순위는 준비 중).") : "이 기기에서 한 기록이에요.";
          if (!res.rows.length) board.appendChild(el("li", { class: "down", text: "아직 기록이 없어요." }));
          res.rows.forEach(function (r) {
            var me = r.nickname === state.nickname;
            board.appendChild(el("li", { class: me ? "me" : "" }, [r.nickname + " — " + r.score + "점" + (me ? " (나)" : "")]));
          });
        });
      }

      if (forced === undefined && mission.draft) {
        saveNote.textContent = "미리보기(초안)라 저장하지 않았어요.";
        saveNote.className = "save-note demo";
        fillBoard();
      } else if (forced === undefined && state.forced) {
        saveNote.textContent = "시연용 진행이라 저장하지 않았어요.";
        saveNote.className = "save-note demo";
        fillBoard();
      } else if (forced === undefined) {
        state.saveTried = true;
        Store.saveScore({ region: regionId, nickname: state.nickname, score: total, level: window.Level ? Level.get() : "normal" }).then(function (r) {
          saveNote.textContent = r && r.ok ? "" : "점수를 저장하지 못했어요. 게임은 계속할 수 있어요.";
          fillBoard();
        });
      } else {
        fillBoard();
      }

      if (window.Reviews && typeof window.Reviews.mount === "function") {
        window.Reviews.mount(stage.querySelector('.panel.result [data-page="review"]') || stage.querySelector(".panel.result"), regionId, state.nickname);
      }
      seen("end");
      if (AUTO && window.parent !== window) {
        window.parent.postMessage({
          kind: "flow-test", region: regionId, log: flowLog, errors: flowErr,
          total: total, max: max, quizBonus: state.quizBonus.slice(),
          forced: state.forced, saveTried: state.saveTried, grayFound: flowGray, missing: Object.keys((window.MissionKit && MissionKit.missing) || {}), pauseCheck: pauseCheck, pauseRun: /pausetest=1/.test(location.hash), forceRun: /force=1/.test(location.hash), forceOn: !!(window.ForceNext && ForceNext.on)
        }, "*");
      }
    }

    /* ---------- 확인용 주소 ----------
       #m=intro / #m=round2 / #m=panorama2&score=600 / #m=fact2 / #m=quiz2 / #m=end&score=2400 */
    var h = location.hash, m;
    if ((m = /m=howto(\d)/.exec(h))) showRoundIntro(Number(m[1]) - 1);   // 9차: 설명 화면 확인용
    else if ((m = /m=round(\d)/.exec(h))) playRound(Number(m[1]) - 1);
    else if ((m = /m=panorama(\d)(?:&score=(\d+))?/.exec(h))) showPanorama(Number(m[1]) - 1, m[2] ? Number(m[2]) : 600);
    else if ((m = /m=fact(\d)/.exec(h))) showFact(Number(m[1]) - 1, 600);
    else if ((m = /m=quiz(\d)/.exec(h))) showQuiz(Number(m[1]) - 1, 600);
    else if ((m = /m=end(?:&score=(\d+))?/.exec(h))) showEnding(m[1] ? Number(m[1]) : Math.round(maxScore() * 0.75));
    else if (mission.lab) showRoundIntro(0);
    else showIntro();
  }

  window.MissionEngine = { start: start };
})();
