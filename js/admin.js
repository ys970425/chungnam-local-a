/* =========================================================
   후기 관리(admin.html)
   - Supabase Auth 이메일+비밀번호 로그인(REST /auth/v1/token)
   - 코드에 비밀번호·관리자 키 없음. 받은 접속 토큰은 sessionStorage(탭 닫으면 사라짐)
   - 숨김 / 복구 / 완전 삭제. 실제 권한은 서버 RLS(db/002)의 a_admins 표로 판단
   ========================================================= */
/* ---------- 6차: 강제 진행 단추 켜기/끄기 ----------
   - 이 기기: localStorage(ForceNext.setLocal)
   - 모든 기기: 로그인한 관리자가 a_settings(force_next)에 저장(db/006). 확인(test) 모드면 서버로 보내지 않음 */
(function () {
  "use strict";
  var sw = document.getElementById("force-switch"), msg = document.getElementById("force-msg");
  if (!sw || !window.ForceNext) return;
  var cfg = window.A_CONFIG;
  var live = window.Store && Store.mode === "online";
  sw.checked = ForceNext.localOn();
  msg.textContent = "이 기기 설정: " + (sw.checked ? "켜짐" : "꺼짐") + (live ? " (서버 설정 확인 중…)" : Store && Store.testMode ? " (확인 모드라 서버는 안 봄)" : "");
  if (live) {
    Store.getSetting("force_next").then(function (r) {
      if (r.ok) {
        sw.checked = r.value === true || r.value === "true";
        msg.textContent = "모든 기기 설정(서버): " + (sw.checked ? "켜짐" : "꺼짐");
      } else {
        msg.textContent = "서버 설정 표(a_settings)를 읽지 못했어요 — db/006 을 실행했는지 확인해 주세요. 지금은 이 기기 설정: " + (sw.checked ? "켜짐" : "꺼짐");
      }
    });
  }
  function token() {
    try {
      var s = JSON.parse(sessionStorage.getItem("a_admin_session") || "null");
      return s && Date.now() < s.until ? s.access_token : null;
    } catch (e) { return null; }
  }
  sw.addEventListener("change", function () {
    var on = sw.checked;
    ForceNext.setLocal(on);
    var t = token();
    if (!live || !t) {
      msg.textContent = "이 기기에만 " + (on ? "켰어요" : "껐어요") + ". (모든 기기에 적용하려면 아래에서 로그인한 뒤 다시 바꿔 주세요)";
      return;
    }
    msg.textContent = "저장 중…";
    fetch(cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/a_settings", {
      method: "POST",
      headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: "Bearer " + t, "Content-Type": "application/json",
                 Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ key: "force_next", value: on, updated_at: new Date().toISOString() })
    }).then(function (r) {
      msg.textContent = r.ok ? "모든 기기에 " + (on ? "켰어요" : "껐어요") + "." :
        "서버에 저장하지 못했어요(" + r.status + "). 관리자 권한·db/006 실행을 확인해 주세요. 이 기기에는 적용됐어요.";
    }).catch(function () { msg.textContent = "연결이 안 돼서 이 기기에만 적용했어요."; });
  });
})();

(function () {
  "use strict";
  var el = U.el;
  var cfg = window.A_CONFIG;
  var TOKEN_KEY = "a_admin_session";
  var TIMEOUT_MS = 5000;
  var filter = "all";

  var $ = function (id) { return document.getElementById(id); };
  var loginBox = $("login-box"), listBox = $("list-box"), loginMsg = $("login-msg"), listMsg = $("list-msg"), list = $("list");

  if (!cfg || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY || cfg.SUPABASE_ANON_KEY.indexOf("여기에") >= 0) {
    loginMsg.textContent = "js/config.js 가 없어서 연결할 수 없어요(잠시 점검 중). config.example.js 를 보고 만들어 주세요.";
    $("login-form").querySelector("button").disabled = true;
    return;
  }
  var URL0 = cfg.SUPABASE_URL.replace(/\/$/, "");

  function session() {
    try { return JSON.parse(sessionStorage.getItem(TOKEN_KEY) || "null"); } catch (e) { return null; }
  }
  function setSession(s) {
    try {
      if (s) sessionStorage.setItem(TOKEN_KEY, JSON.stringify(s));
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch (e) { /* 저장 불가 */ }
  }

  function call(method, path, body, useAuth, prefer) {
    var s = session();
    var headers = { apikey: cfg.SUPABASE_ANON_KEY, "Content-Type": "application/json" };
    headers.Authorization = "Bearer " + (useAuth && s ? s.access_token : cfg.SUPABASE_ANON_KEY);
    if (prefer) headers.Prefer = prefer;
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    return fetch(URL0 + path, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined, signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        clearTimeout(timer);
        return r.text().then(function (t) {
          var d = null;
          try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
          return { ok: r.ok, status: r.status, data: d };
        });
      })
      .catch(function () { clearTimeout(timer); return { ok: false, status: 0, data: null }; });
  }

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    loginMsg.textContent = "로그인 중…";
    var email = $("email").value.trim(), pw = $("pw").value;
    call("POST", "/auth/v1/token?grant_type=password", { email: email, password: pw }, false).then(function (r) {
      $("pw").value = "";
      if (!r.ok || !r.data || !r.data.access_token) {
        loginMsg.textContent = r.status === 0 ? "잠시 점검 중이에요(응답 없음)." : "이메일이나 비밀번호가 맞지 않아요.";
        return;
      }
      setSession({ access_token: r.data.access_token, user_id: r.data.user && r.data.user.id, email: email, until: Date.now() + (r.data.expires_in || 3600) * 1000 });
      loginMsg.textContent = "";
      start();
    });
  });

  $("logout").addEventListener("click", function () {
    var s = session();
    if (s) call("POST", "/auth/v1/logout", null, true);
    setSession(null);
    listBox.hidden = true;
    loginBox.hidden = false;
  });
  $("reload").addEventListener("click", load);
  Array.prototype.forEach.call(document.querySelectorAll(".filters .btn"), function (b) {
    b.addEventListener("click", function () {
      filter = b.getAttribute("data-f");
      Array.prototype.forEach.call(document.querySelectorAll(".filters .btn"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      load();
    });
  });

  function start() {
    var s = session();
    if (!s || Date.now() > s.until) { setSession(null); return; }
    loginBox.hidden = true;
    listBox.hidden = false;
    $("who").textContent = s.email + " 로그인됨";
    // 관리자 표에 있는지 확인
    call("GET", "/rest/v1/a_admins?select=user_id&user_id=eq." + encodeURIComponent(s.user_id || ""), null, true).then(function (r) {
      if (r.ok && Array.isArray(r.data) && !r.data.length) {
        listMsg.textContent = "이 계정은 관리자 목록(a_admins)에 없어요. 숨김·삭제가 되지 않습니다.";
      }
    });
    load();
  }

  function regionName(id) {
    var r = (window.REGIONS || []).filter(function (x) { return x.id === id; })[0];
    return r ? r.name : id;
  }

  function load() {
    list.innerHTML = "";
    listMsg.textContent = "불러오는 중…";
    var q = "/rest/v1/a_reviews?select=id,region,nickname,stars,body,hidden,created_at,a_reports(count)&order=created_at.desc&limit=200";
    if (filter === "hidden") q += "&hidden=eq.true";
    call("GET", q, null, true).then(function (r) {
      if (r.status === 401) { listMsg.textContent = "로그인이 끝났어요. 다시 로그인해 주세요."; setSession(null); loginBox.hidden = false; listBox.hidden = true; return; }
      if (!r.ok || !Array.isArray(r.data)) { listMsg.textContent = "잠시 점검 중이에요(불러오지 못함)."; return; }
      var rows = r.data.map(function (x) {
        x.reports = x.a_reports && x.a_reports[0] ? x.a_reports[0].count : 0;
        return x;
      });
      if (filter === "reported") rows = rows.filter(function (x) { return x.reports > 0; });
      listMsg.textContent = rows.length ? "" : "보여 줄 후기가 없어요.";
      rows.forEach(function (x) { list.appendChild(item(x)); });
    });
  }

  function item(x) {
    var when = new Date(x.created_at).toLocaleString("ko-KR");
    var box = el("div", { class: "rv" + (x.hidden ? " hidden-rv" : "") }, [
      el("div", { class: "meta", text: regionName(x.region) + " · " + x.nickname + " · 별 " + x.stars + " · " + when + (x.reports ? " · 신고 " + x.reports + "번" : "") + (x.hidden ? " · 숨김" : "") }),
      el("p", { text: x.body })
    ]);
    var acts = el("div", { class: "acts" });
    acts.appendChild(el("button", {
      class: "btn small", type: "button", text: x.hidden ? "복구(보이기)" : "숨기기",
      onclick: function () { patch(x.id, { hidden: !x.hidden }); }
    }));
    acts.appendChild(el("button", {
      class: "btn small danger", type: "button", text: "완전 삭제",
      onclick: function () {
        if (!window.confirm("이 후기를 완전히 지울까요? 되돌릴 수 없어요.\n\n" + x.body)) return;
        call("DELETE", "/rest/v1/a_reviews?id=eq." + x.id, null, true, "return=representation").then(function (r) {
          if (r.ok && Array.isArray(r.data) && r.data.length) load();
          else listMsg.textContent = "지우지 못했어요(관리자 권한 또는 연결을 확인해 주세요).";
        });
      }
    }));
    box.appendChild(acts);
    return box;
  }

  function patch(id, body) {
    call("PATCH", "/rest/v1/a_reviews?id=eq." + id, body, true, "return=representation").then(function (r) {
      if (r.ok && Array.isArray(r.data) && r.data.length) load();
      else listMsg.textContent = "바꾸지 못했어요(관리자 권한 또는 연결을 확인해 주세요).";
    });
  }

  if (session()) start();
})();
