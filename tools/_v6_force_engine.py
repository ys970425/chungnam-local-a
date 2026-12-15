# engine.js 에 강제 진행(시연용) 단추와 "저장 안 함"을 넣음(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "js", "mission", "engine.js")
s = io.open(p, encoding="utf-8").read()
R = []
R.append(('    var state = { scores: [], quizBonus: [], nickname: Nick.get() };\n',
'''    var state = { scores: [], quizBonus: [], nickname: Nick.get(), forced: false, saveTried: false };
    if (window.ForceNext) ForceNext.load();

    /* 6차: 강제 진행(시연용) 단추. body.force-on 일 때만 보임(css/mission.css). 한 번이라도 쓰면 점수 저장 안 함 */
    function forceBtn(label, fn, cls) {
      return el("button", { class: "btn small force-btn " + (cls || ""), type: "button", text: label,
        onclick: function () { state.forced = true; fn(); } });
    }
'''))
R.append(('''          el("button", { class: "btn primary big", type: "button", text: "시작하기", onclick: function () { showRoundIntro(0); } }),
          el("a", { class: "btn", href: "index.html", text: "지도로" })''',
'''          el("button", { class: "btn primary big", type: "button", text: "시작하기", onclick: function () { showRoundIntro(0); } }),
          el("a", { class: "btn", href: "index.html", text: "지도로" }),
          forceBtn("건너뛰기 ▶", function () { playRound(0); })'''))
R.append(('''          el("button", { class: "btn primary big", type: "button", text: "시작", onclick: function () { playRound(i); } })
        ])''',
'''          el("button", { class: "btn primary big", type: "button", text: "시작", onclick: function () { playRound(i); } }),
          forceBtn("건너뛰기 ▶", function () { playRound(i); })
        ])'''))
R.append(('''        el("span", { class: "score-now", text: "점수 " + totalScore() })
      ]));''',
'''        el("span", { class: "score-now", text: "점수 " + totalScore() }),
        forceBtn("다음 판 ▶", function () { api.finish(0); }, "force-next")
      ]));'''))
R.append(('''      if (AUTO) setTimeout(function () {
        if (!area.querySelector("canvas, .apple-field, .puzzle-board")) flowErr.push("판 화면이 비어 있음: " + round.template);
        api.finish(500);
      }, 1500);''',
'''      if (AUTO) setTimeout(function () {
        if (!area.querySelector("canvas, .apple-field, .puzzle-board, .gray-need")) flowErr.push("판 화면이 비어 있음: " + round.template);
        // #m=auto&force=1: "다음 판 ▶" 단추로 넘김(강제 진행 확인)
        var fb = /force=1/.test(location.hash) && panel.querySelector(".force-next");
        if (fb && fb.offsetParent !== null) fb.click(); else api.finish(500);
      }, 1500);'''))
R.append(('''          el("button", { class: "btn primary big", type: "button", text: "다음", onclick: function () { showFact(i, points); } })
        ])''',
'''          el("button", { class: "btn primary big", type: "button", text: "다음", onclick: function () { showFact(i, points); } }),
          forceBtn("건너뛰기 ▶", function () { showQuiz(i, points); })
        ])'''))
R.append(('''          el("button", { class: "btn primary big", type: "button", text: "다음", onclick: function () { showQuiz(i, points); } })
        ])''',
'''          el("button", { class: "btn primary big", type: "button", text: "다음", onclick: function () { showQuiz(i, points); } }),
          forceBtn("건너뛰기 ▶", function () { showQuiz(i, points); })
        ])'''))
R.append(('''        el("div", { class: "btn-row center" }, [nextBtn])
      ]));
      nextBtn.addEventListener("click", function () {
        var last = (i === mission.rounds.length - 1);
        if (last) showEnding(); else showRoundIntro(i + 1);
      });''',
'''        el("div", { class: "btn-row center" }, [nextBtn, forceBtn("건너뛰기 ▶", goNext)])
      ]));
      function goNext() {
        var last = (i === mission.rounds.length - 1);
        if (last) showEnding(); else showRoundIntro(i + 1);
      }
      nextBtn.addEventListener("click", goNext);'''))
R.append(('''      if (forced === undefined) {
        Store.saveScore(''',
'''      if (forced === undefined && state.forced) {
        saveNote.textContent = "시연용 진행이라 저장하지 않았어요.";
        saveNote.className = "save-note demo";
        fillBoard();
      } else if (forced === undefined) {
        state.saveTried = true;
        Store.saveScore('''))
R.append(('''          total: total, max: max, quizBonus: state.quizBonus.slice()''',
'''          total: total, max: max, quizBonus: state.quizBonus.slice(),
          forced: state.forced, saveTried: state.saveTried, forceOn: !!(window.ForceNext && ForceNext.on)'''))
for a, b in R:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("ok", len(R))
