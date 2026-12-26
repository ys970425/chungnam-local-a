/* =========================================================
   미션 틀: snake — 삼거리 배달 대작전(천안 1판)
   12-26: 새 그림 v14_samgeori(위에서 본 Y자 삼거리, 북=서울·남서=전라도·남동=경상도)를 통째로 깖. 예전의 뒤집기·흐림·직선 길 오려 얹기는 뺌.
   다닐 수 있는 칸 = 그림의 흙길(ROAD 지도, tools/samgeori_mask.py 가 그림에서 만듦). 풀밭으로는 못 가고 흙길을 따라 꺾임(부딪힘은 자기 짐뿐). 길 끝 세 곳(화면 가장자리의 흙길 칸)이 배달 자리.
   보부상 토끼(rabbit_peddler)가 호두(walnut)를 모아 짐(jige_bundle)이 길어지고, 반짝이는 길 끝으로 배달.
   - 길 이름표 3개는 위·아래 이름표 띠 안(놀이 칸 밖)에 고정 → 행렬·호두와 겹치지 않음
   - 가운데 이정표(signpost)는 지나갈 수 있는 장식(7차)
   - 벽·자기 짐에 부딪힐 때만 짐 2개를 잃고 -30(끝나지 않음, 잠깐 무적). 목적지 칸에 들어가는 것은 언제나 배달(7차)
   - 7차: 풀밭은 흐린 판, 흙길만 또렷한 원본(배경 캐시). 행렬·호두는 외곽선. 칸 사이는 보간해 부드럽게
   - 배달할 때마다 줄이 1칸 더 길어진 채로 이어감
   난이도: 처음 10초는 0.24초에 한 칸, 그 뒤 45초 동안 0.10초에 한 칸까지 빨라짐. 30초 뒤부터 호두가 2개씩
   점수: 호두 +10, 배달 +100 + 줄 길이×10. 0~1000
   cfg: durationSec(75), need(3)
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;
  var el = window.U.el;

  var HURRY = 1.8;
  /* v14_samgeori 흙길 지도(가로 96 · 세로 54, '#' = 흙길). 손으로 고치지 말고 python tools/samgeori_mask.py */
  var ROAD = [
    ".........................................############...........................................",
    ".........................................############...........................................",
    "..........................................###########...........................................",
    ".........................................#############..........................................",
    ".........................................#############..........................................",
    ".........................................############...........................................",
    "........................................############............................................",
    "........................................############............................................",
    ".........................................###########............................................",
    "..........................................##########............................................",
    ".......................................#..###########...........................................",
    "..........................................############..........................................",
    "..........................................###########...........................................",
    "..........................................##########............................................",
    ".........................................###########............................................",
    "........................................############............................................",
    "........................................############............................................",
    ".........................................###########............................................",
    "..........................................###########...........................................",
    "..........................................###########...........................................",
    ".........................................############...........................................",
    ".........................................############...........................................",
    "........................................#############...........................................",
    ".........................................#############..........................................",
    ".......................................##################.......................................",
    "....................................######################......................................",
    "....................................######################......................................",
    "....................................#######################.....................................",
    "..................................##########################....................................",
    "...............................#################################................................",
    "..............................###################################...............................",
    "..........................#...####################################..............................",
    ".............................######################################..#..........................",
    "........................##.###################.#...##################...........................",
    "......................####################..........#####################.......................",
    ".....................####################.#..........#####################......................",
    "..................#.#####################.............#####################.....................",
    "....................###################...................#################.#...................",
    ".................#################..........................#################...................",
    ".............####################..........................#.##################.................",
    "............#####################.............................#####################.............",
    "...........#####################...............................####################.............",
    "........#.#####################.....................................################............",
    ".........##################.........................................#################...........",
    ".....#..################.............................................####################.......",
    "....###################...............................................#####################.....",
    "...####################.................................................####################....",
    "...##################.......................................................################....",
    ".################...........................................................##################..",
    "###############..............................................................###################",
    "##############.................................................................#################",
    "#############....................................................................###############",
    "###########.......................................................................##############",
    "##########.........................................................................#############"
  ];
  function stepGap(t) { return K.lerp(0.27, 0.105, Math.min(1.08, K.ramp(t, { easy: 15 / (K.LV && K.LV.easyMul || 1), ramp: 45 }))); }

  function run(api, cfg) {
    var DUR = cfg.durationSec || 75, NEED = cfg.need || 3;
    var s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, vh: 0.74 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "carry", icon: "walnut", text: "호두 0/" + NEED },
      { id: "deliv", icon: "rabbit_pack", text: "배달 0번" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    var SP = K.sprites(["v14_samgeori","rabbit_peddler", "jige_bundle", "walnut", "signpost", "sparkle_m", "sparkle_gold", "v12_sam_seoul", "v12_sam_jeolla", "v12_sam_gyeongsang", "v12_sam_post", "v12_sam_willow"]);   // 12차: 도착 지점 3곳(서울 쪽은 K.ALT 의 기와집) + 이정표·버드나무
    var fx = K.fx6();

    var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var btns = {};
    [["left", "◀"], ["up", "▲"], ["down", "▼"], ["right", "▶"]].forEach(function (d) {
      var b = el("button", { class: "btn kit-btn", type: "button", text: d[1], "aria-label": d[0] });
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); turn(d[0]); });
      s.controls.appendChild(b);
      btns[d[0]] = b;
    });
    var unkey = K.keys({ ArrowUp: function () { turn("up"); }, ArrowDown: function () { turn("down"); }, ArrowLeft: function () { turn("left"); }, ArrowRight: function () { turn("right"); },
      w: function () { turn("up"); }, s: function () { turn("down"); }, a: function () { turn("left"); }, d: function () { turn("right"); },
      "ㅈ": function () { turn("up"); }, "ㄴ": function () { turn("down"); }, "ㅁ": function () { turn("left"); }, "ㅇ": function () { turn("right"); } });
    api.cleanup(unkey);
    /* 12차: 밀기는 손가락을 뗄 때까지 기다리지 않고 18px 밀린 그 순간 꺾음. 떼지 않고 이어서 밀면 또 꺾음 */
    (function () {
      var p = null, cv = s.canvas; cv.style.touchAction = "none";
      cv.addEventListener("pointerdown", function (e) { if (p || over || K.paused) return; cv.setPointerCapture(e.pointerId); p = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
      cv.addEventListener("pointermove", function (e) {
        if (!p || p.id !== e.pointerId) return;
        var dx = e.clientX - p.x, dy = e.clientY - p.y, ax = Math.abs(dx), ay = Math.abs(dy);
        if (Math.max(ax, ay) < 18) return;
        turn(ax > ay ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); p.x = e.clientX; p.y = e.clientY;
      });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (v) { cv.addEventListener(v, function (e) { if (p && e.pointerId === p.id) p = null; }); });
    })();

    /* ---------- 칸 나누기 ---------- */
    var G = {};
    function layout() {
      var b = Math.min(s.W, s.H);
      G.cell = Math.floor(b / (K.isPhone() ? 10 : 11.5));
      // 7차: 위·아래에 이름표 띠(band)를 따로 두어 이름표가 행렬·호두와 겹치지 않게
      G.band = Math.max(K.isPhone() ? 36 : 22, Math.round(G.cell * 0.8));
      G.cols = Math.floor(s.W / G.cell);
      G.rows = Math.floor((s.H - G.band * 2) / G.cell);
      G.ox = Math.floor((s.W - G.cols * G.cell) / 2);
      G.oy = G.band + Math.floor((s.H - G.band * 2 - G.rows * G.cell) / 2);
      G.bg = null;   // 배경 캐시 다시 만들기
      // 그림은 화면을 덮도록 늘려 그림(가운데 맞춤). 칸 가운데·네 귀퉁이 쪽 5점 가운데 3점 넘게가 흙길이면 다닐 수 있는 칸
      var im = SP.v14_samgeori, iw = im && im.ok ? im.width : 1672, ih = im && im.ok ? im.height : 941;
      var sc = Math.max(s.W / iw, s.H / ih), dx = (s.W - iw * sc) / 2, dy = (s.H - ih * sc) / 2;
      G.map = { sc: sc, dx: dx, dy: dy, iw: iw, ih: ih };
      function road(px, py) {
        var fx = (px - dx) / (iw * sc), fy = (py - dy) / (ih * sc);
        if (fx < 0 || fy < 0 || fx >= 1 || fy >= 1) return false;
        return ROAD[Math.floor(fy * ROAD.length)].charAt(Math.floor(fx * ROAD[0].length)) === "#";
      }
      var c = G.cell, raw = [], x, y;
      for (y = 0; y < G.rows; y++) { raw.push([]); for (x = 0; x < G.cols; x++) {
        var px = G.ox + (x + 0.5) * c, py = G.oy + (y + 0.5) * c, k = 0;
        [[0, 0], [-0.3, 0], [0.3, 0], [0, -0.3], [0, 0.3]].forEach(function (o) { if (road(px + o[0] * c, py + o[1] * c)) k++; });
        raw[y].push(k >= 3);
      } }
      // 출발: 세로 큰길(서울 쪽) 30% 높이의 가운데 칸. 거기서 이어진 칸만 남김(떨어진 작은 흙 조각은 풀밭으로)
      var sy = Math.max(3, Math.floor(G.rows * 0.32)), run = [];
      for (x = 0; x < G.cols; x++) if (raw[sy][x]) run.push(x);
      var sx = run.length ? run[Math.floor(run.length / 2)] : Math.floor(G.cols / 2);
      G.walk = raw.map(function (r) { return r.map(function () { return false; }); });
      var st = [[sx, sy]]; if (raw[sy][sx]) G.walk[sy][sx] = true;
      while (st.length) { var p = st.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = p[0] + d[0], ny = p[1] + d[1]; if (nx >= 0 && ny >= 0 && nx < G.cols && ny < G.rows && raw[ny][nx] && !G.walk[ny][nx]) { G.walk[ny][nx] = true; st.push([nx, ny]); } }); }
      G.start = { x: sx, y: sy };
      // 길 끝(배달 자리) = 화면 가장자리에 닿은 흙길 칸 묶음. 위 = 서울, 왼쪽·아래 왼쪽 = 전라도, 오른쪽·아래 오른쪽 = 경상도
      var top = [], left = [], right = [];
      for (y = 0; y < G.rows; y++) for (x = 0; x < G.cols; x++) {
        if (!G.walk[y][x]) continue;
        if (y === 0) top.push({ x: x, y: y });
        else if (x === 0 || (y === G.rows - 1 && x < G.cols / 2)) left.push({ x: x, y: y });
        else if (x === G.cols - 1 || (y === G.rows - 1 && x >= G.cols / 2)) right.push({ x: x, y: y });
      }
      function mid(a, key) { a.sort(function (p, q) { return key(p) - key(q); }); return a[Math.floor(a.length / 2)]; }
      function gate(name, imn, side, cells, fb, key) {
        if (!cells.length) cells = [fb];
        var m = mid(cells.slice(), key);
        return { name: name, im: imn, side: side, cells: cells, x: m.x, y: m.y, align: side < 0 ? "left" : side > 0 ? "right" : "center" };
      }
      G.gates = [
        gate("서울", "v12_sam_seoul", 0, top, { x: sx, y: 0 }, function (p) { return p.x; }),
        gate("전라도", "v12_sam_jeolla", -1, left, { x: 0, y: G.rows - 1 }, function (p) { return p.x - p.y; }),
        gate("경상도", "v12_sam_gyeongsang", 1, right, { x: G.cols - 1, y: G.rows - 1 }, function (p) { return p.y - p.x; })
      ];
      G.post = [];   // 12-26: 이정표·버드나무는 길 옆 풀밭(그림 위 자리)에 세우는 장식 → 칸을 차지하지 않음
    }
    function walk(x, y) { return x >= 0 && y >= 0 && x < G.cols && y < G.rows && G.walk[y][x]; }
    function inGate(g, x, y) { return g.cells.some(function (q) { return q.x === x && q.y === y; }); }
    function imgPt(fx, fy) { var M = G.map; return [M.dx + fx * M.iw * M.sc, M.dy + fy * M.ih * M.sc]; }
    layout();
    s.onResize = function () { var oc = G.cols, orr = G.rows; layout(); if (oc !== G.cols || orr !== G.rows) reset(); };

    /* ---------- 상태 ---------- */
    var body, dir, queue = [], carry, deliveries, score, items, target, T = 0, acc = 0, safe = 0, over = false, lastDeliverT = -9, prev = [];
    var stat = run.last = { bumps: 0, gateBumps: 0, deliveries: 0 };   // 7차: 테스트용 기록
    function reset() {
      var x = G.start.x, y = G.start.y;   // 12-26: 세로 큰길 위에서 갈림길 쪽(아래)으로 출발
      body = [{ x: x, y: y }, { x: x, y: Math.max(0, y - 1) }, { x: x, y: Math.max(0, y - 2) }];
      prev = []; acc = 0; dir = "down"; queue = []; stopped = false; carry = 0; items = [];
      if (deliveries === undefined) { deliveries = 0; score = 0; }
      target = Math.floor(Math.random() * 3);
      spawnItem();
    }
    function occupied(x, y) {
      return body.some(function (b) { return b.x === x && b.y === y; }) ||
        G.post.some(function (p) { return p.x === x && p.y === y; }) ||
        items.some(function (i) { return i.x === x && i.y === y; });
    }
    function spawnItem() {
      for (var k = 0; k < 300; k++) {
        var x = 1 + Math.floor(Math.random() * (G.cols - 2)), y = 1 + Math.floor(Math.random() * (G.rows - 2));
        if (!walk(x, y)) continue;   // 12-26: 호두는 흙길 위에만
        if (G.gates.some(function (q) { return Math.abs(q.x - x) < 2 && Math.abs(q.y - y) < 2; })) continue;   // 12차: 도착 지점 집 위에는 호두를 놓지 않음
        if (!occupied(x, y) && Math.abs(x - body[0].x) + Math.abs(y - body[0].y) > 2) { items.push({ x: x, y: y, t: 0 }); return; }
      }
    }
    function back(a, b) { return dirs[a][0] === -dirs[b][0] && dirs[a][1] === -dirs[b][1]; }   // 바로 뒤로는 못 감
    function turn(d) {
      /* 12차: 입력 대기열 2칸. 마지막으로 예약한 방향과 비교하므로 빠르게 두 번 누르면 차례로 두 번 꺾임 */
      if (over || K.paused || queue.length >= 2) return;
      if (stopped) {   // 멈춰 기다리는 중: 누른 쪽으로 바로 출발. 온 길 쪽을 누르면 줄을 돌려 나감
        stopped = false; queue = [];
        if (isNeck(d)) flip(); else { stepBack(d); dir = d; }
        acc = stepGap(T); return;
      }
      if (queue.length) { var r = queue[queue.length - 1]; if (d !== r && !back(d, r)) queue.push(d); }
      else if (d !== dir && !isNeck(d)) queue.push(d);
    }
    function bump(why) {
      stat.bumps++;
      if (onGate(body[0].x, body[0].y) || T - lastDeliverT < 0.6) stat.gateBumps++;   // 있으면 안 되는 일(테스트가 0인지 봄)
      var loss = Math.min(score, 30);
      score -= loss;
      var lose = Math.min(2, body.length - 3);
      for (var i = 0; i < lose; i++) body.pop();
      safe = 1.0;
      fx.shake(1);
      api.shake();
      fx.judge(cellX(body[0].x), cellY(body[0].y) - 20, "miss", (loss ? "-" + loss + " " : "") + why);
      K.sfx("bad");
      halt();
      hud();
    }
    function onGate(x, y) { return G.gates.some(function (q) { return inGate(q, x, y); }); }
    /* 토끼가 스스로 방향을 바꾸지 않음. 비스듬한 길만 옆으로 비켜 따라가고, 더 갈 수 없으면 멈춰서 기다림 */
    var stopped = false, stops = 0;
    function free(x, y) { return walk(x, y) && !body.some(function (b) { return b.x === x && b.y === y; }); }
    function isNeck(d) { var v = dirs[d], h = body[0], n = body[1]; return !!n && n.x === h.x + v[0] && n.y === h.y + v[1]; }
    function halt() { stopped = true; queue = []; acc = 0; if (stops++ < 2) api.toast("길이 막혔어요. 갈 쪽을 눌러요"); }
    function flip() {
      body.reverse(); prev = []; var a = body[0], n = body[1];
      Object.keys(dirs).forEach(function (d) { if (dirs[d][0] === a.x - n.x && dirs[d][1] === a.y - n.y) dir = d; });
    }
    function stepBack(d) {   // d 쪽이 막혔고 바로 뒤 칸에서는 갈 수 있으면 한 칸 물러남
      var v = dirs[d], h = body[0], n = body[1];
      if (walk(h.x + v[0], h.y + v[1]) || sidestep(d) || !n || !free(n.x + v[0], n.y + v[1])) return;
      body.shift(); body.push({ x: body[body.length - 1].x, y: body[body.length - 1].y });
    }
    function sidestep(d) {   // 좌우로 가다 풀밭일 때만, 위나 아래 2칸 안에서 길이 이어지면 그쪽 한 칸
      var v = dirs[d], h = body[0], open = [];
      if (v[1]) return null;
      [[v[1], v[0]], [-v[1], -v[0]]].forEach(function (u) {
        for (var k = 1; k <= 2; k++) {
          var x = h.x + u[0] * k, y = h.y + u[1] * k;
          if (!free(x, y)) return;
          if (free(x + v[0], y + v[1])) { open.push(u); return; }
        }
      });
      return open.length === 1 ? open[0] : null;
    }
    function hud() {
      stat.deliveries = deliveries;
      s.hudSet("carry", "호두 " + carry + "/" + NEED, carry >= NEED ? "good" : "");
      s.hudSet("deliv", "배달 " + deliveries + "번");
      s.hudSet("score", score + "점");
    }
    function move() {
      prev = body.map(function (b) { return { x: b.x, y: b.y }; });   // 보간용: 걸음 전 자리
      if (stopped) { if (!queue.length) return; stopped = false; }
      var h = body[0];
      if (queue.length) {   // 못 가는 쪽을 누르면 가던 길을 그대로 감
        var qd = queue.shift(), qv = dirs[qd];
        if (!isNeck(qd) && (walk(h.x + qv[0], h.y + qv[1]) || sidestep(qd) || !walk(h.x + dirs[dir][0], h.y + dirs[dir][1]))) dir = qd;
      }
      var v = dirs[dir];
      var nx = h.x + v[0], ny = h.y + v[1];
      // 배달: 짐이 다 찼을 때 반짝이는 길 끝 칸에 닿으면
      var g = G.gates[target];
      // 7차: 목적지 칸에 들어가는 것(또는 목적지 칸에서 바깥쪽으로 나가는 것)은 언제나 배달. 충돌로 치지 않음
      var into = inGate(g, nx, ny), outFrom = inGate(g, h.x, h.y);   // 12-26: 길 끝은 가장자리 흙길 칸 묶음
      if (carry >= NEED && (into || outFrom)) {
        deliveries++;
        lastDeliverT = T;
        var add = 100 + body.length * 10;
        score += add;
        carry = 0;
        fx.ring(cellX(nx), cellY(ny), 150);
        fx.burst(cellX(nx), cellY(ny), 12, "gold");
        fx.judge(s.W / 2, s.H * 0.45, "clear", "+" + add);
        // 7차: 배달 글자는 알림(toast) 하나만 — 캔버스 위 글자가 행렬과 겹치지 않게
        api.toast(g.name + "로 배달 완료!", true);
        K.sfx("gold");
        // 머리가 목적지 칸으로 들어감(꼬리는 그대로 → 줄이 1칸 더 길어짐)
        if (into && !body.some(function (b) { return b.x === nx && b.y === ny; })) body.unshift({ x: nx, y: ny });
        else body.push({ x: body[body.length - 1].x, y: body[body.length - 1].y });
        var old = target;
        while (target === old) target = Math.floor(Math.random() * 3);
        safe = Math.max(safe, 0.5);   // 배달 직후 잠깐은 아무것도 충돌로 치지 않음
        hud();
        return;
      }
      if (!walk(nx, ny)) {
        var u = sidestep(dir);
        if (!u) { halt(); return; }
        nx = h.x + u[0]; ny = h.y + u[1];
      }
      // 7차: 충돌은 벽·자기 짐만. 이정표는 지나갈 수 있는 장식
      if (body.slice(0, -1).some(function (b) { return b.x === nx && b.y === ny; })) { if (safe <= 0) { bump("짐"); return; } }
      body.unshift({ x: nx, y: ny });
      var ate = -1;
      items.forEach(function (it, i) { if (it.x === nx && it.y === ny) ate = i; });
      if (ate >= 0) {
        items.splice(ate, 1);
        score += 10;
        var justFilled = carry === NEED - 1;
        if (carry < NEED) carry++;
        fx.burst(cellX(nx), cellY(ny), 6);
        fx.judge(U.clamp(cellX(nx), 60, s.W - 60), Math.max(72, cellY(ny) - 24), carry >= NEED ? "great" : "good", "+10");
        if (justFilled) api.toast("호두를 다 모았어요. " + G.gates[target].name + " 쪽 길 끝으로 배달해요", true);
        K.sfx("coin");
        spawnItem();
        if (T > 30 / K.TS && items.length < 2) spawnItem();
        hud();
      } else {
        body.pop();
      }
    }
    function cellX(x) { return G.ox + (x + 0.5) * G.cell; }
    function cellY(y) { return G.oy + (y + 0.5) * G.cell; }

    function update(dt) {
      T += dt;
      if (safe > 0) safe -= dt;
      acc += dt * (queue.length ? HURRY : 1);   // 꺾기를 예약하면 지금 칸의 남은 길을 서둘러 마침
      var gap = stepGap(T);
      while (acc >= gap) { acc -= gap; move(); }
      items.forEach(function (i) { i.t += dt; });
      fx.update(dt);
    }

    function draw() {
      var W = s.W, H = s.H, c = G.cell;
      ctx.save();
      fx.applyShake(ctx);
      var bg = G.bg || (G.bg = buildBg());
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      else { ctx.fillStyle = "#7aa860"; ctx.fillRect(0, 0, W, H); }
      // 이름표 띠(위·아래): 반투명 나무색
      var bT = G.oy, bB = G.oy + G.rows * c, lw = Math.max(2, Math.round(H * 0.004));
      ctx.fillStyle = "rgba(74,46,22,.82)"; ctx.fillRect(0, 0, W, bT); ctx.fillRect(0, bB, W, H - bB);
      ctx.fillStyle = "#3A2210"; ctx.fillRect(0, bT - lw, W, lw); ctx.fillRect(0, bB, W, lw);      // 10차 [6]: 띠 안쪽에 나무 테 두 줄(잘린 네모처럼 보이지 않게)
      ctx.fillStyle = "#E0A94A"; ctx.fillRect(0, bT - lw * 2, W, lw); ctx.fillRect(0, bB + lw, W, lw);
      // 길 끝(배달 자리). 12차: 길과 이어진 마당 위에 집을 앉힘 — 빛은 바닥에, 그림자는 집 밑에
      G.gates.forEach(function (g, i) {
        var on = i === target, full = on && carry >= NEED, gxp = cellX(g.x), gyp = cellY(g.y), q = gateFoot(g);
        if (on) {
          var pul = 1 + Math.sin(T * (DUR - T < 10 ? 8 : 5)) * (full ? 0.12 : 0.06);
          ctx.save(); ctx.beginPath(); ctx.rect(0, bT, W, bB - bT); ctx.clip(); ctx.globalAlpha = full ? 0.75 : 0.35; ctx.fillStyle = "#FFE48A"; ctx.beginPath(); ctx.ellipse(gxp, q.y + c * 0.02, c * 1.12 * pul, c * 0.42 * pul, 0, 0, 7); ctx.fill(); ctx.restore();
        }
        /* 전라도·경상도 집은 화면 옆 끝에 붙는 그림(잘린 쪽이 끝선). 12-26: 길 끝 바로 위 풀밭에 앉힘(흙길을 덮지 않게) */
        var hw = q.w, hx = gxp, hy = q.y;
        if (g.side) {
          var edge = g.cells.filter(function (p) { return p.x === (g.side < 0 ? 0 : G.cols - 1); }), tp = (edge.length ? edge : g.cells).reduce(function (a, p) { return p.y < a.y ? p : a; });
          hw = c * 2.4; hx = g.side < 0 ? hw / 2 : W - hw / 2; hy = Math.max(bT + c * 1.6, cellY(tp.y) - c * 0.5);
        }
        ctx.fillStyle = "rgba(52,30,12,.34)"; ctx.beginPath(); ctx.ellipse(hx, hy - c * 0.1, hw * 0.5, c * 0.2, 0, 0, 7); ctx.fill();
        K.spr(ctx, SP[g.im], hx, hy, hw, null, { anchor: "bottom", name: g.im });
        if (full) K.spr(ctx, SP.sparkle_gold, gxp, q.y - q.w * 0.95 + Math.sin(T * 5) * 3, c * 0.8, null, {});
      });
      // 이정표·버드나무(장식). 12-26: 갈림길 옆 풀밭(그림 위 자리)
      var pp = imgPt(0.585, 0.43), ww = imgPt(0.38, 0.3), px = pp[0], py = pp[1], wx = ww[0], wy = ww[1];
      [[wx + c * 0.12, wy, 0.9], [px, py, 0.8]].forEach(function (e) { ctx.fillStyle = "rgba(30,34,12,.32)"; ctx.beginPath(); ctx.ellipse(e[0], e[1] - c * 0.08, c * e[2], c * 0.2, 0, 0, 7); ctx.fill(); });
      K.spr(ctx, SP.v12_sam_willow, wx, wy, c * 3, null, { anchor: "bottom", name: "v12_sam_willow" });
      K.spr(ctx, SP.v12_sam_post, px, py, c * 1.6, null, { anchor: "bottom", name: "v12_sam_post" });
      // 호두: 짙은 갈색 외곽선으로 또렷하게(10차 [6]: 흰 테두리 없앰)
      items.forEach(function (it) {
        var g2 = Math.min(1, it.t / 0.25);
        K.spr(ctx, SP.walnut, cellX(it.x), cellY(it.y) + Math.sin(T * 5 + it.x) * 2, c * 0.85 * (0.5 + 0.5 * g2), null, { name: "walnut", outline: "#FFF6DC" });
      });
      // 짐(뒤에서부터) → 머리(보부상 토끼). 칸 사이를 부드럽게 미끄러지듯(보간)
      var blink = safe > 0 && T - lastDeliverT > 0.6 && Math.floor(T * 12) % 2 === 0;
      var f = Math.min(1, acc / stepGap(T));
      function P(i) {
        var b = body[i], p = prev[i];
        if (!p || Math.abs(p.x - b.x) + Math.abs(p.y - b.y) !== 1) return { x: cellX(b.x), y: cellY(b.y) };
        return { x: cellX(p.x + (b.x - p.x) * f), y: cellY(p.y + (b.y - p.y) * f) };
      }
      for (var i = body.length - 1; i >= 1; i--) {
        var q = P(i);
        K.spr(ctx, SP.jige_bundle, q.x, q.y, c * 0.95, null, { alpha: blink ? 0.4 : 1, name: "jige_bundle", outline: "#4A2A14" });
      }
      var hq = P(0);
      K.spr(ctx, SP.rabbit_peddler, hq.x, hq.y - c * 0.15, c * 1.25, null, { flip: dir === "left", alpha: blink ? 0.5 : 1, name: "rabbit_peddler", outline: "#4A2A14" });
      fx.draw(ctx);
      ctx.restore();
      // 길 이름표: 위·아래 띠 안에만(놀이 칸과 안 겹침). 목표 길은 노란 글자 + 길 쪽 화살표
      var fs = Math.round(Math.min(G.band * 0.62, Math.max(13, c * 0.5)));
      G.gates.forEach(function (g, i) {
        var on = i === target, top = g.y === 0;
        var x = cellX(g.x), y = top ? G.oy / 2 + (K.isPhone() ? 6 : 4) : (G.oy + G.rows * c + H) / 2;
        var align = g.align;
        if (top) { align = "left"; x += c * 1.15; }   // 12차: 집 옆에
        if (!top && align === "left") x = W < 900 && !K.isPhone() ? 8 : Math.max(x - c * 0.5, 6);
        if (align === "right") x = W < 900 && !K.isPhone() ? W - 8 : Math.min(x + c * 0.5, W - 6);
        var arrow = on && carry >= NEED ? (top ? " ▼" : " ▲") : "";
        K.text(ctx, (on ? "★ " : "") + g.name + arrow, x, y, fs, { align: align, color: on ? "#FFE066" : "#FFF4D6" });
      });
      // 처음 3초 안내: 가운데 반투명 띠 위에
      if (T < 3) {
        var ts = Math.round(Math.max(15, Math.min(26, W / 30)));
        ctx.fillStyle = "rgba(40,24,12,.6)";
        ctx.fillRect(0, H * 0.5 - ts, W, ts * 2);
        K.text(ctx, "호두 " + NEED + "개를 모아 ★ 길로 배달해요!", W / 2, H * 0.5, ts);
      }
    }
    function gateFoot(g) { return { y: cellY(g.y) + G.cell * (g.y === 0 ? 0.8 : 0.46), w: G.cell * 1.85 }; }
    /* 배경 캐시(크기 바뀔 때만 다시). 12-26: v14_samgeori 를 화면을 덮게 그대로 그림(뒤집기·흐림·길 오려 얹기 없음) */
    function buildBg() {
      var im = SP.v14_samgeori;
      if (!im || !im.ok) return null;
      var d = s.dpr, M = G.map, cv = document.createElement("canvas");
      cv.width = Math.round(s.W * d); cv.height = Math.round(s.H * d);
      var x = cv.getContext("2d", { alpha: false }); x.setTransform(d, 0, 0, d, 0, 0);
      x.drawImage(im, M.dx, M.dy, M.iw * M.sc, M.ih * M.sc);
      return cv;
    }

    reset();
    if (window.Store && Store.testMode) stat.peek = function () { return { x: body[0].x, y: body[0].y, dir: dir, queue: queue.slice(), T: T }; };
    /* 빨리 감기 때만: 호두(가득 차면 목표 길)로 가는 단순 자동 조종 */
    function steer() {
      var h = body[0], goal = carry >= NEED ? G.gates[target] : items[0];
      if (!goal) return;
      var best = null, bestD = 1e9;
      ["up", "down", "left", "right"].forEach(function (d) {
        var v = dirs[d], c2 = dirs[dir];
        if (v[0] === -c2[0] && v[1] === -c2[1]) return;
        var nx = h.x + v[0], ny = h.y + v[1];
        var isGoal = nx === goal.x && ny === goal.y;
        if (!isGoal && !walk(nx, ny)) return;   // 12-26: 흙길로만
        if (body.some(function (b) { return b.x === nx && b.y === ny; }) || G.post.some(function (p) { return p.x === nx && p.y === ny; })) return;
        var dd = Math.abs(nx - goal.x) + Math.abs(ny - goal.y);
        if (dd < bestD) { bestD = dd; best = d; }
      });
      if (best) queue = best === dir ? [] : [best];
    }
    if (K.ff()) K.fastForward(function (dt) { steer(); update(dt); if (items.length < 1) spawnItem(); }, K.ff());
    hud();
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요! 한 번 더 배달해요!", "point"); }, function () {
      over = true;
      api.say(deliveries + "번 배달했어요! 장터가 북적북적!", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    api.say("방향키·밀기·단추로 움직여요. 호두 " + NEED + "개를 모으면 ★ 길 끝으로 배달!", "point");
  }

  /* 난이도 값(tests.html·보고서용). k = 1초에 움직이는 칸 수 */
  run.diffAt = function (t) { var g = stepGap(t); return { k: +(1 / g).toFixed(2), gap: +g.toFixed(3), double: t > 30 / K.TS }; };

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.snake = run;
})();
