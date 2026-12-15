/* =========================================================
   후기 거르기(화면 쪽) — db/003_a_guards.sql 의 서버 검사와 같은 규칙
   Filter.check(글) → { ok: true } 또는 { ok: false, reason: "아이에게 보여 줄 말" }
   ========================================================= */
(function () {
  "use strict";

  // 금칙어: 띄어쓰기·기호를 빼고 검사합니다(예: "씨 발", "시.발"도 걸림)
  var BANNED = ["씨발", "시발", "ㅅㅂ", "ㅆㅂ", "병신", "ㅂㅅ", "개새", "새끼", "지랄", "ㅈㄹ",
                "존나", "졸라", "ㅈㄴ", "미친", "닥쳐", "꺼져", "등신", "찐따", "엿먹", "느금",
                "니애미", "애미", "애비", "fuck", "shit"];

  var PHONE = /0[1-9][0-9]?[^0-9가-힣]{0,2}[0-9]{3,4}[^0-9가-힣]{0,2}[0-9]{4}/;
  var LONG_DIGITS = /[0-9]{7,}/;
  var SCHOOL = /초등학교|[0-9]\s*학년\s*[0-9]+\s*반/;
  var MAX = 100;

  function squeeze(s) {
    return String(s).toLowerCase().replace(/[^0-9a-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, "");
  }

  var Filter = {
    MAX: MAX,
    BANNED: BANNED,
    check: function (text) {
      var t = String(text || "").trim();
      if (!t) return { ok: false, reason: "후기를 한 글자 이상 써 주세요." };
      if (t.length > MAX) return { ok: false, reason: "후기는 " + MAX + "자까지 쓸 수 있어요." };
      if (PHONE.test(t) || LONG_DIGITS.test(t)) return { ok: false, reason: "전화번호는 쓰지 마세요." };
      if (SCHOOL.test(t)) return { ok: false, reason: "학교나 반은 쓰지 마세요." };
      var sq = squeeze(t);
      for (var i = 0; i < BANNED.length; i++) {
        if (sq.indexOf(BANNED[i]) >= 0) return { ok: false, reason: "고운 말로 다시 써 볼까요?" };
      }
      return { ok: true };
    }
  };

  window.Filter = Filter;
})();
