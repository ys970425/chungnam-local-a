/* =========================================================
   아산 — 온천 마을 산책
   1판 외암마을 돌담길 미로: 짚공예품 3개를 모으고 기와집까지
   2판 온천 물 맞추기: 온천물·찬물을 부어 손님 통의 물을 알맞게
   3판 일기 조각: 흩어진 조각을 순서대로 놓아 그림 완성 → 『난중일기』 소개
       (거북선은 책상 위 장식 모형으로만 나옴)
   ========================================================= */
(function () {
  "use strict";
  var el = U.el;

  /* ---------------- 1판: 돌담길 미로 ---------------- */
  function makeMaze(cw, ch) {
    // 칸 cw×ch 를 (2cw+1)×(2ch+1) 격자로. 1=돌담, 0=길
    var W = cw * 2 + 1, H = ch * 2 + 1, g = [];
    for (var y = 0; y < H; y++) { g.push([]); for (var x = 0; x < W; x++) g[y].push(1); }
    var stack = [[0, 0]], seen = {};
    seen["0,0"] = true; g[1][1] = 0;
    while (stack.length) {
      var c = stack[stack.length - 1];
      var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (d) {
        var nx = c[0] + d[0], ny = c[1] + d[1];
        return nx >= 0 && ny >= 0 && nx < cw && ny < ch && !seen[nx + "," + ny];
      });
      if (!nb.length) { stack.pop(); continue; }
      var d = nb[Math.floor(Math.random() * nb.length)];
      var nx = c[0] + d[0], ny = c[1] + d[1];
      seen[nx + "," + ny] = true;
      g[c[1] * 2 + 1 + d[1]][c[0] * 2 + 1 + d[0]] = 0;
      g[ny * 2 + 1][nx * 2 + 1] = 0;
      stack.push([nx, ny]);
    }
    return g;
  }

  function roundMaze(api) {
    var CW = 6, CH = 5;
    var g = makeMaze(CW, CH);
    var H = g.length, W = g[0].length;
    var pos = { x: 1, y: 1 };
    var goal = { x: W - 2, y: H - 2 };
    var ITEMS = ["asan_straw_shoes", "asan_straw_rope", "asan_straw_basket"];
    var items = {}, got = 0, over = false;

    // 짚공예품은 갈림길이 아닌 막다른 곳·먼 곳에 흩어 둠
    var open = [];
    for (var y = 1; y < H; y += 2) for (var x = 1; x < W; x += 2) {
      if ((x === 1 && y === 1) || (x === goal.x && y === goal.y)) continue;
      open.push({ x: x, y: y, d: x + y });
    }
    open.sort(function (a, b) { return b.d - a.d; });
    var far = U.shuffle(open.slice(0, Math.ceil(open.length * 0.7))).slice(0, 3);
    far.forEach(function (c, i) { items[c.x + "," + c.y] = ITEMS[i]; });

    var wallPath = U.assetPath("asan_stonewall");
    var board = el("div", { class: "maze", style: "grid-template-columns:repeat(" + W + ",1fr)" });
    var cells = [];
    for (var yy = 0; yy < H; yy++) {
      for (var xx = 0; xx < W; xx++) {
        var c = el("div", { class: "mz " + (g[yy][xx] ? "wall" : "path"), "data-x": xx, "data-y": yy });
        if (g[yy][xx] && wallPath) c.style.backgroundImage = "url('" + wallPath + "')";
        cells.push(c);
        board.appendChild(c);
      }
    }
    function cell(x, y) { return cells[y * W + x]; }

    Object.keys(items).forEach(function (k) {
      var p = k.split(",");
      cell(+p[0], +p[1]).appendChild(api.img(items[k], "짚공예품", "mz-pic"));
    });
    cell(goal.x, goal.y).appendChild(api.img("asan_tile_house", "기와집", "mz-pic"));
    var me = api.img("guide_idle", "나", "mz-pic me");
    cell(pos.x, pos.y).appendChild(me);

    var status = el("p", { class: "center-text", text: "모은 짚공예품 0 / 3" });

    function move(dx, dy) {
      if (over) return;
      var nx = pos.x + dx, ny = pos.y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || g[ny][nx]) return;
      pos.x = nx; pos.y = ny;
      var c = cell(nx, ny);
      c.appendChild(me);
      var k = nx + "," + ny;
      if (items[k]) {
        delete items[k];
        var pic = c.querySelector("[data-asset^='asan_straw']");
        if (pic) c.removeChild(pic);
        got++;
        status.textContent = "모은 짚공예품 " + got + " / 3";
        api.toast("짚공예품을 찾았어요!", true);
      }
      if (nx === goal.x && ny === goal.y) end(true);
    }

    function end(arrived) {
      if (over) return;
      over = true;
      document.removeEventListener("keydown", onKey);
      var pts = got * 20 + (arrived ? 40 : 0);
      api.say(arrived ? "기와집에 닿았어요! 외암마을은 지금도 사람들이 살아가는 마을이에요." : "시간이 다 됐어요.", "cheer");
      api.later(function () { api.finish(pts); }, 1400);
    }

    function onKey(e) {
      var m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (m) { e.preventDefault(); move(m[0], m[1]); }
    }
    document.addEventListener("keydown", onKey);

    // 옆 칸을 눌러도 움직임
    board.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest(".mz") : null;
      if (!t) return;
      var x = +t.getAttribute("data-x"), y = +t.getAttribute("data-y");
      var dx = x - pos.x, dy = y - pos.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) move(dx, dy);
      else if (dx === 0 || dy === 0) {
        // 같은 줄이면 막힐 때까지 한 칸씩
        var sx = Math.sign(dx), sy = Math.sign(dy), steps = Math.abs(dx + dy);
        for (var i = 0; i < steps; i++) {
          var bx = pos.x;
          var by = pos.y;
          move(sx, sy);
          if (bx === pos.x && by === pos.y) break;
        }
      }
    });

    function pad(label, dx, dy, cls) {
      return el("button", { class: "btn pad " + cls, type: "button", "aria-label": label, text: label, onclick: function () { move(dx, dy); } });
    }
    var dpad = el("div", { class: "dpad" }, [
      pad("위", 0, -1, "up"), pad("왼쪽", -1, 0, "left"), pad("오른쪽", 1, 0, "right"), pad("아래", 0, 1, "down")
    ]);

    api.area.appendChild(status);
    api.area.appendChild(el("div", { class: "maze-wrap" }, [board, dpad]));
    api.say("돌담길을 걸으며 짚공예품 3개를 모으고 기와집으로 가요. 사람들이 사는 마을이니 살금살금!", "point");
    api.timer(70, null, function () { end(false); });
  }

  /* ---------------- 2판: 온천 물 맞추기 ---------------- */
  function roundSpring(api) {
    var GUESTS = 5, n = 0, pts = 0;
    var level = 0, lo = 0, tries = 0;

    var fill = el("div", { class: "gauge-fill" });
    var zone = el("div", { class: "gauge-zone" });
    var gauge = el("div", { class: "gauge", "aria-hidden": "true" }, [zone, fill]);
    var steam = api.img("asan_steam", "김", "steam");
    var info = el("p", { class: "center-text" });
    var lvText = el("p", { class: "center-text big-word" });

    var hot = el("button", { class: "choice", type: "button", onclick: function () { pour(3); } }, [api.img("asan_hotspring", ""), "온천물 붓기"]);
    var cold = el("button", { class: "choice", type: "button", onclick: function () { pour(-2); } }, [api.img("asan_waterdrop", ""), "찬물 붓기"]);
    var ok = el("button", { class: "btn primary big", type: "button", text: "다 됐어요", onclick: check });

    api.area.appendChild(info);
    api.area.appendChild(el("div", { class: "spring-box" }, [el("div", { class: "bucket-box" }, [steam, api.img("asan_bucket", "물통", "bucket")]), gauge]));
    api.area.appendChild(lvText);
    api.area.appendChild(el("div", { class: "choice-row" }, [hot, cold]));
    api.area.appendChild(el("div", { class: "btn-row center" }, [ok]));

    function word(v) {
      if (v < lo) return "조금 차가워요";
      if (v > lo + 1) return "너무 뜨거워요";
      return "알맞게 따뜻해요!";
    }
    function draw() {
      fill.style.height = (level * 10) + "%";
      zone.style.bottom = (lo * 10) + "%";
      zone.style.height = "20%";
      lvText.textContent = word(level);
      steam.style.opacity = level >= lo ? "1" : "0.2";
    }
    function pour(d) {
      level = U.clamp(level + d, 0, 10);
      draw();
    }
    function guest() {
      if (n >= GUESTS) return api.finish(pts);
      n++;
      tries = 0;
      lo = 5 + Math.floor(Math.random() * 3);       // 알맞은 칸: 5~6, 6~7, 7~8
      level = Math.floor(Math.random() * 3) + 1;    // 처음엔 차가운 물
      info.textContent = n + " / " + GUESTS + "번째 물통 — 초록 칸에 맞춰요";
      draw();
    }
    function check() {
      tries++;
      if (level >= lo && level <= lo + 1) {
        var p = tries === 1 ? 20 : 10;
        pts += p;
        api.toast("따뜻한 물 완성! +" + p, true);
        api.later(guest, 700);
      } else {
        api.toast(word(level), false);
        if (tries >= 3) api.later(guest, 700);
      }
    }
    api.say("온천물은 따뜻하고 찬물은 차가워요. 물통의 물을 초록 칸에 맞춰 봐요.", "point");
    guest();
  }

  /* ---------------- 3판: 일기 조각 ---------------- */
  function roundDiary(api) {
    var PUZ = [3, 4, 5], p = 0, wrong = 0;
    var bgPath = U.assetPath("bg_asan");

    function strip(n, i) {
      var s = el("button", { class: "strip", type: "button", "aria-label": "조각" });
      s.style.backgroundImage = bgPath ? "url('" + bgPath + "')" : "";
      s.style.backgroundSize = (n * 100) + "% 100%";
      s.style.backgroundPosition = (n === 1 ? 0 : i / (n - 1) * 100) + "% 0";
      s._i = i;
      return s;
    }

    function puzzle() {
      if (p >= PUZ.length) return outro();
      var n = PUZ[p];
      api.area.innerHTML = "";
      api.say((p + 1) + "번째 일기 조각! 그림이 이어지게 왼쪽부터 순서대로 놓아요.", "point");

      var slots = el("div", { class: "strip-slots", style: "grid-template-columns:repeat(" + n + ",1fr)" });
      var slotEls = [];
      for (var k = 0; k < n; k++) {
        var sl = el("div", { class: "strip-slot" });
        slotEls.push(sl);
        slots.appendChild(sl);
      }
      var pool = el("div", { class: "strip-pool" });
      var order = U.shuffle(Array.apply(null, { length: n }).map(function (_, i) { return i; }));
      if (order.every(function (v, i) { return v === i; })) order.reverse();
      order.forEach(function (i) {
        var s = strip(n, i);
        s.addEventListener("click", function () { tapStrip(s); });
        pool.appendChild(s);
      });

      function tapStrip(s) {
        if (s.parentNode === pool) {
          var empty = slotEls.filter(function (x) { return !x.firstChild; })[0];
          if (empty) empty.appendChild(s);
          if (slotEls.every(function (x) { return x.firstChild; })) check();
        } else {
          pool.appendChild(s);
        }
      }
      function check() {
        var bad = slotEls.filter(function (x, k) { return x.firstChild._i !== k; });
        if (!bad.length) {
          api.toast("일기 조각 완성!", true);
          p++;
          api.later(puzzle, 1000);
          return;
        }
        wrong++;
        api.toast("어딘가 이어지지 않아요", false);
        bad.forEach(function (x) { x.firstChild.classList.add("wrong"); });
        api.later(function () {
          bad.forEach(function (x) { var s = x.firstChild; if (s) { s.classList.remove("wrong"); pool.appendChild(s); } });
        }, 700);
      }

      api.area.appendChild(el("div", { class: "desk-deco" }, [
        api.img("asan_diary", "일기장", "deco"), api.img("asan_brush", "붓", "deco"),
        api.img("asan_inkstone", "벼루", "deco"), api.img("asan_turtleship_model", "거북선 장식 모형", "deco")
      ]));
      api.area.appendChild(slots);
      api.area.appendChild(pool);
    }

    function outro() {
      api.area.innerHTML = "";
      api.say("다 맞췄어요! 이순신 장군이 직접 쓴 『난중일기』에는 일상생활 이야기도 담겨 있어요.", "cheer");
      api.area.appendChild(el("div", { class: "center-text" }, [api.img("asan_diary", "일기장", "big-pic")]));
      api.area.appendChild(el("div", { class: "btn-row center" }, [
        el("button", { class: "btn primary big", type: "button", text: "다 했어요", onclick: function () { api.finish(Math.max(40, 100 - wrong * 15)); } })
      ]));
    }
    puzzle();
  }

  window.GAMES = window.GAMES || {};
  window.GAMES.asan = {
    rounds: [
      { title: "외암마을 돌담길", howto: "단추나 화살표 키로 움직여 짚공예품 3개를 모으고 기와집으로 가요.", start: roundMaze },
      { title: "온천 물 맞추기", howto: "온천물과 찬물을 부어 물통을 알맞게 따뜻한 칸에 맞춰요.", start: roundSpring },
      { title: "흩어진 일기 조각", howto: "조각을 눌러 그림이 이어지도록 왼쪽부터 놓아요.", start: roundDiary }
    ]
  };
})();
