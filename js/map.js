/* =========================================================
   지도 화면: data/regions.js + assets/map/chungnam_map.js 로 지도를 그림
   - 마우스 기기: 올리면 칸이 떠오르고 정보 카드, 누르면 바로 게임으로
   - 터치 기기: 누르면 정보 카드, 카드 안 [게임 시작] 단추로 입장
   - 키보드: Tab 으로 이름표 이동(카드가 바뀜), Enter 로 입장
   ========================================================= */
(function () {
  "use strict";

  var SVGNS = "http://www.w3.org/2000/svg";
  var MAP = window.CHUNGNAM_MAP;
  var REGIONS = window.REGIONS || [];
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;

  var wrap = document.getElementById("map-wrap");
  var card = document.getElementById("info-card");
  if (!MAP || !wrap || !card) return;

  var vb = MAP.viewBox.split(" ").map(Number); // [0,0,w,h]
  var svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", MAP.viewBox);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "충청남도 시군 지도");
  wrap.appendChild(svg);

  var items = {}; // id -> {region, shape, label}

  // 좁은 화면에서 이름표가 겹치지 않게 조금 옮기는 값(지도 좌표 단위, 가로 1000 기준)
  var LABEL_NUDGE = {
    cheonan: [28, 8], asan: [-14, -4],
    taean: [-14, 6], seosan: [16, -6],
    cheongyang: [-6, 8], gongju: [8, -14]
  };

  REGIONS.forEach(function (r) {
    var geo = MAP.regions[r.id];
    if (!geo) return;

    var path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", geo.d);
    path.setAttribute("class", "region-shape " + (r.active ? "on" : "off"));
    if (r.active) path.setAttribute("fill", r.color);
    path.setAttribute("data-region", r.id);
    svg.appendChild(path);

    var label = document.createElement("button");
    label.type = "button";
    label.className = "region-label " + (r.active ? "on" : "off");
    var nd = LABEL_NUDGE[r.id] || [0, 0];
    label.style.left = ((geo.labelX + nd[0]) / vb[2] * 100) + "%";
    label.style.top = ((geo.labelY + nd[1]) / vb[3] * 100) + "%";
    label.setAttribute("data-region", r.id);
    if (r.active) {
      var dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = r.color;
      label.appendChild(dot);
      label.setAttribute("aria-label", r.name + ", " + r.gameName);
    } else {
      label.setAttribute("aria-disabled", "true");
      label.setAttribute("aria-label", r.name + ", 준비 중");
    }
    label.appendChild(document.createTextNode(r.name));
    wrap.appendChild(label);

    items[r.id] = { region: r, shape: path, label: label };
  });

  var current = null;

  function gameUrl(id) { return "game.html?region=" + encodeURIComponent(id); }

  function lift(id) {
    Object.keys(items).forEach(function (k) {
      var on = (k === id);
      items[k].shape.classList.toggle("is-lift", on);
      items[k].label.classList.toggle("is-lift", on);
    });
    if (id && items[id]) {
      // 떠오른 칸이 다른 칸 위로 오도록 맨 뒤로 옮김(이미 맨 뒤면 그대로)
      var s = items[id].shape;
      if (svg.lastChild !== s) svg.appendChild(s);
    }
  }

  function show(id) {
    var it = items[id];
    if (!it) return;
    current = id;
    lift(id);
    var r = it.region;
    card.innerHTML = "";
    card.style.borderLeftColor = r.active ? r.color : "var(--gray-fill)";

    var h = document.createElement("h2");
    h.textContent = r.name;
    card.appendChild(h);

    if (!r.active) {
      var p = document.createElement("p");
      p.textContent = "준비 중";
      p.className = "hint";
      card.appendChild(p);
      return;
    }

    var g = document.createElement("p");
    g.className = "game-name";
    g.textContent = "🎮 " + r.gameName;
    card.appendChild(g);

    var intro = document.createElement("p");
    intro.textContent = r.intro;
    card.appendChild(intro);

    var act = document.createElement("div");
    act.className = "actions";
    var a = document.createElement("a");
    a.className = "btn primary";
    a.href = gameUrl(r.id);
    a.textContent = "게임 시작";
    act.appendChild(a);
    card.appendChild(act);
  }

  function enter(id) {
    var it = items[id];
    if (it && it.region.active) location.href = gameUrl(id);
  }

  // 마우스·터치·키보드 공통 처리
  Object.keys(items).forEach(function (id) {
    var it = items[id];
    [it.shape, it.label].forEach(function (el) {
      if (canHover) {
        el.addEventListener("mouseenter", function () { show(id); });
      }
      el.addEventListener("click", function () {
        if (!it.region.active) { show(id); return; }
        // 마우스 기기는 바로 입장, 터치 기기는 첫 탭에 카드만
        if (canHover) enter(id);
        else show(id);
      });
    });
    it.label.addEventListener("focus", function () { show(id); });
    it.label.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        enter(id);
      }
    });
  });

  wrap.addEventListener("mouseleave", function () { if (canHover) lift(null); });

  /* 이름표 겹침 풀기: 화면 폭에 따라 이름표 크기가 달라지므로, 그려진 뒤 실제 위치를 재서
     겹치는 이름표를 위아래(안 되면 옆)로 조금씩 밀어 냄. 색칠된 칸(활성) 이름표는 되도록 그대로 두고
     회색 칸 이름표를 먼저 옮김 */
  function unOverlap() {
    var ids = Object.keys(items);
    ids.forEach(function (id) { items[id].label.style.marginLeft = "0px"; items[id].label.style.marginTop = "0px"; });
    var off = {};
    ids.forEach(function (id) { off[id] = [0, 0]; });
    var GAP = 2, LIMIT = 26;
    function box(id) { return items[id].label.getBoundingClientRect(); }
    for (var round = 0; round < 12; round++) {
      var moved = false;
      for (var a = 0; a < ids.length; a++) {
        for (var b = a + 1; b < ids.length; b++) {
          var A = box(ids[a]), B = box(ids[b]);
          var ox = Math.min(A.right, B.right) - Math.max(A.left, B.left) + GAP;
          var oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) + GAP;
          if (ox <= 0 || oy <= 0) continue;
          // 옮길 이름표: 회색 칸 먼저, 둘 다 같으면 뒤의 것
          var ra = items[ids[a]].region.active, rb = items[ids[b]].region.active;
          var mv = (ra && !rb) ? ids[b] : (!ra && rb) ? ids[a] : ids[b];
          var other = mv === ids[a] ? ids[b] : ids[a];
          var M = box(mv), O = box(other);
          var o = off[mv];
          // 덜 움직이는 쪽(위아래 또는 옆)으로 밀기
          if (oy <= ox && Math.abs(o[1]) < LIMIT) {
            o[1] += (M.top + M.bottom < O.top + O.bottom ? -1 : 1) * Math.ceil(oy / 2 + 1);
          } else {
            o[0] += (M.left + M.right < O.left + O.right ? -1 : 1) * Math.ceil(ox / 2 + 1);
          }
          o[0] = Math.max(-LIMIT, Math.min(LIMIT, o[0]));
          o[1] = Math.max(-LIMIT, Math.min(LIMIT, o[1]));
          items[mv].label.style.marginLeft = o[0] + "px";
          items[mv].label.style.marginTop = o[1] + "px";
          moved = true;
        }
      }
      if (!moved) break;
    }
  }
  var unT = null;
  function unOverlapSoon() { clearTimeout(unT); unT = setTimeout(unOverlap, 120); }
  window.addEventListener("resize", unOverlapSoon);
  unOverlap();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(unOverlap);

  // 처음 안내 문구
  card.innerHTML = "";
  var h = document.createElement("h2");
  h.textContent = "어느 고장으로 가 볼까요?";
  var p = document.createElement("p");
  p.className = "hint";
  p.textContent = canHover
    ? "지도에 마우스를 올려 보세요. 색칠된 고장을 누르면 게임이 시작돼요."
    : "색칠된 고장을 눌러 보세요. 카드의 [게임 시작]을 누르면 들어가요.";
  card.appendChild(h);
  card.appendChild(p);

  // 첫 화면 소개 카드(js/home.js)에서 지도 칸을 띄울 때 씀
  window.MapUI = { show: show, lift: lift, gameUrl: gameUrl };

  // 확인용: 주소 끝에 #show=yesan 처럼 붙이면 그 칸 카드를 띄움(스크린샷 검사용)
  var sm = /#show=([a-z_]+)/.exec(location.hash);
  if (sm) show(sm[1]);

  // 출처
  var src = document.getElementById("map-source");
  if (src && window.MAP_SOURCE) src.textContent = window.MAP_SOURCE;
})();
