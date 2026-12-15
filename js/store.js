/* =========================================================
   저장소 — 점수·후기를 저장하고 불러오는 곳은 이 파일 하나뿐
   ---------------------------------------------------------
   - js/config.js(window.A_CONFIG)가 있으면 Supabase(REST)로 저장·조회
   - config.js 가 없거나 5초 안에 답이 없으면 "down"(잠시 점검 중). 게임은 계속됨
   - 점수는 이 브라우저(localStorage)에도 늘 남겨 둠(점검 중일 때 내 기록 보존)

   쓰는 법(모두 Promise, 실패해도 reject 하지 않음):
     Store.saveScore({ region, nickname, score, level }) → { ok, where }   (8차: level = beginner|normal|hard)
     Store.topScores(region, 5, level)                  → { ok, where, byLevel, rows:[{nickname, score}] }
     level 칸(db/007_a_level.sql)이 아직 없으면 level 없이 저장·조회(지금처럼)
     Store.addReview({ region, nickname, stars, body }) → { ok, where, error }
     Store.listReviews(region, 10)                      → { ok, where, rows:[{id, nickname, stars, body, created_at}] }
     Store.report(reviewId)                             → { ok, where }
     where: "online"(우리 반 전체) / "local"(이 기기) / "down"(잠시 점검 중)
   ========================================================= */
(function () {
  "use strict";

  var KEY = "a_local_scores";
  var levelCol = null;   // 8차: a_scores.level 칸이 있는지(null = 아직 모름, false = 없음)
  var MAX_KEEP = 200;
  var TIMEOUT_MS = 5000;

  var cfg = window.A_CONFIG || null;
  var configured = !!(cfg && /^https:\/\/[^/]+\.supabase\.co\/?$/.test(cfg.SUPABASE_URL || "") && cfg.SUPABASE_ANON_KEY && cfg.SUPABASE_ANON_KEY.indexOf("여기에") < 0);

  /* 확인(테스트) 모드: 주소에 test=1 이 있거나 헤드리스 브라우저(스크린샷)면 서버로 아무것도 보내지 않음.
     점수는 이 기기에만 남김. (window.A_FORCE_LIVE 는 fetch 를 가짜로 바꾼 tests/timeout.html 전용) */
  function detectTest() {
    if (window.A_FORCE_LIVE) return false;
    var where = String(location.search) + String(location.hash);
    try { if (window.parent && window.parent !== window) where += String(window.parent.location.search); } catch (e) { /* 다른 출처 */ }
    if (/[?&#]test=1(?:[&#]|$)/.test(where)) return true;
    if (navigator.webdriver) return true;
    return /HeadlessChrome|Headless/i.test(navigator.userAgent || "");
  }
  var testMode = detectTest();
  var online = configured && !testMode;
  var base = online ? cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" : "";

  function localAll() {
    var v = window.U ? U.load(KEY, []) : [];
    return Array.isArray(v) ? v : [];
  }

  /* 5초 안에 답이 없으면 실패로 봄 */
  function req(method, path, body, prefer) {
    if (!online || !window.fetch) return Promise.resolve({ ok: false, status: 0, data: null });
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = null;
    var headers = {
      apikey: cfg.SUPABASE_ANON_KEY,
      Authorization: "Bearer " + cfg.SUPABASE_ANON_KEY,
      "Content-Type": "application/json"
    };
    if (prefer) headers.Prefer = prefer;
    var p = fetch(base + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var data = null;
        try { data = t ? JSON.parse(t) : null; } catch (e) { data = t; }
        return { ok: r.ok, status: r.status, data: data };
      });
    }).catch(function () { return { ok: false, status: 0, data: null }; });
    var limit = new Promise(function (res) {
      timer = setTimeout(function () {
        if (ctrl) ctrl.abort();
        res({ ok: false, status: 0, data: null, timeout: true });
      }, TIMEOUT_MS);
    });
    return Promise.race([p, limit]).then(function (r) { clearTimeout(timer); return r; });
  }

  /* 서버가 돌려준 오류 → 아이에게 보여 줄 말 */
  function reviewError(r) {
    var msg = r && r.data && (r.data.message || r.data.details || "");
    if (/a_rate_limit/.test(msg)) return "후기는 1분에 하나만 쓸 수 있어요.";
    if (/a_banned_word/.test(msg)) return "고운 말로 다시 써 볼까요?";
    if (/a_private_info|no_phone|long_digits/.test(msg)) return "전화번호·학교·반은 쓰지 마세요.";
    if (r && r.status >= 400 && r.status < 500) return "후기를 저장하지 못했어요. 글을 다시 확인해 주세요.";
    return "잠시 점검 중이에요. 나중에 다시 써 주세요.";
  }

  var Store = {
    mode: online ? "online" : (configured && testMode ? "test" : "down"),
    testMode: testMode,
    TIMEOUT_MS: TIMEOUT_MS,

    // 3차: 스토리 미션 점수 상한(지역 최대 3300)에 맞춰 0~5000으로 늘림(db/004_a_score_range.sql과 짝)
    validScore: function (s) {
      return typeof s === "number" && isFinite(s) && Math.floor(s) === s && s >= 0 && s <= 5000;
    },

    saveScore: function (rec) {
      if (!rec || !Store.validScore(rec.score)) return Promise.resolve({ ok: false, error: "bad score" });
      // 이 기기에도 남김
      var all = localAll();
      var lv = /^(beginner|normal|hard)$/.test(rec.level || "") ? rec.level : null;
      all.push({ region: rec.region, nickname: rec.nickname, score: rec.score, level: lv, at: Date.now() });
      if (all.length > MAX_KEEP) all = all.slice(all.length - MAX_KEEP);
      U.save(KEY, all);
      if (!online) return Promise.resolve({ ok: true, where: testMode ? "test" : "down" });
      var row = { region: rec.region, nickname: rec.nickname, score: rec.score };
      if (lv && levelCol !== false) row.level = lv;
      return req("POST", "a_scores", row, "return=minimal").then(function (r) {
        // level 칸이 아직 없으면(400) level 없이 한 번 더
        if (!r.ok && r.status === 400 && row.level) {
          levelCol = false;
          delete row.level;
          return req("POST", "a_scores", row, "return=minimal");
        }
        if (r.ok && row.level) levelCol = true;
        return r;
      }).then(function (r) { return { ok: true, where: r.ok ? "online" : "down" }; });
    },

    /* 이 기기 기록(점검 중일 때 참고용) */
    localTop: function (region, limit, level) {
      var rows = localAll().filter(function (r) { return r.region === region && (!level || (r.level || "normal") === level); });
      rows.sort(function (a, b) { return b.score - a.score || a.at - b.at; });
      return rows.slice(0, limit || 5);
    },

    topScores: function (region, limit, level) {
      if (!online) return Promise.resolve({ ok: false, where: "down", rows: [] });
      var q = "a_scores?select=nickname,score&region=eq." + encodeURIComponent(region) +
              "&order=score.desc,created_at.asc&limit=" + (limit || 5);
      var useLv = /^(beginner|normal|hard)$/.test(level || "") && levelCol !== false;
      return req("GET", q + (useLv ? "&level=eq." + level : "")).then(function (r) {
        if (useLv && !r.ok && r.status === 400) {   // level 칸이 아직 없음 → 전체 순위
          levelCol = false;
          return req("GET", q).then(function (r2) {
            if (!r2.ok || !Array.isArray(r2.data)) return { ok: false, where: "down", rows: [] };
            return { ok: true, where: "online", byLevel: false, rows: r2.data };
          });
        }
        if (!r.ok || !Array.isArray(r.data)) return { ok: false, where: "down", rows: [] };
        return { ok: true, where: "online", byLevel: useLv, rows: r.data };
      });
    },

    addReview: function (rv) {
      if (!online) return Promise.resolve({ ok: false, where: "down", error: "잠시 점검 중이에요. 나중에 다시 써 주세요." });
      return req("POST", "a_reviews", {
        region: rv.region, nickname: rv.nickname, stars: rv.stars, body: String(rv.body).trim()
      }, "return=minimal").then(function (r) {
        if (r.ok) return { ok: true, where: "online" };
        return { ok: false, where: r.status ? "online" : "down", error: reviewError(r) };
      });
    },

    listReviews: function (region, limit) {
      if (!online) return Promise.resolve({ ok: false, where: "down", rows: [] });
      var q = "a_reviews?select=id,nickname,stars,body,created_at&region=eq." + encodeURIComponent(region) +
              "&order=created_at.desc&limit=" + (limit || 10);
      return req("GET", q).then(function (r) {
        if (!r.ok || !Array.isArray(r.data)) return { ok: false, where: "down", rows: [] };
        return { ok: true, where: "online", rows: r.data };
      });
    },

    /* 6차: 설정 읽기(a_settings, db/006). 확인 모드·점검 중이면 ok:false */
    getSetting: function (key) {
      if (!online) return Promise.resolve({ ok: false, where: testMode ? "test" : "down" });
      return req("GET", "a_settings?select=value&key=eq." + encodeURIComponent(key)).then(function (r) {
        if (!r.ok || !Array.isArray(r.data) || !r.data.length) return { ok: false, where: "down" };
        return { ok: true, where: "online", value: r.data[0].value };
      });
    },

    report: function (reviewId) {
      if (!online) return Promise.resolve({ ok: false, where: "down" });
      return req("POST", "a_reports", { review_id: reviewId }, "return=minimal")
        .then(function (r) { return { ok: r.ok, where: r.ok ? "online" : "down" }; });
    }
  };

  window.Store = Store;
})();
