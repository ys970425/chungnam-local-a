/* =========================================================
   미션 틀: maze — 외암마을 돌담 미로(아산 2판)
   칸이 큰 미로(화면에 4칸쯤)를 만들고 카메라가 토끼를 따라감. 바닥은 땅 무늬(tex_land), 담은 돌담(stonewall 가로, stone_pillar 세로).
   볏짚(straw_gold)을 모두 모으면 초가집(thatch_roof)이 반짝 → 들어가면 다음 미로(더 큼)
   닭(chicken_1·2 번갈아)은 처음 10초 잠자고, 그 뒤 길을 따라 토끼를 쫓아옴. 닿으면 볏짚 1개를 떨어뜨리고 -30, 닭은 제자리로.
   조작: 방향키/WASD 누르고 있기, 아래 단추, 화면 누르고 있기(누른 쪽으로)
   난이도: 닭 속도 0.9 → 2.4칸/초(토끼 3칸/초), 닭 수 1 → 3마리(10초 뒤 40초 동안)
   점수: 볏짚 +40, 초가집 도착 +150. 0~1000
   cfg: durationSec(50 — 8차 3분의 2), straw(6), chicks(닭 수), chickRatio(토끼 대비 닭 빠르기)
   8차:
   - 미로를 만든 뒤 막다른 길을 모두 없앰(braid) + 담 몇 개 더 엶 → 돌아가는 고리가 많아 닭을 피할 수 있음
   - 닭: 토끼보다 느리게(초급 60%·중급 75%·고급 90%), 수 초급 1·중급 2·고급 3 (data/missions.js levels)
   - 닭에 닿으면 2초 동안 깜빡이며 무적(연속으로 깎이지 않음)
   - 황금 볏짚(미로마다 1개, 크게 반짝임): 먹으면 5초 동안 닭이 도망(팩맨처럼) — 이때 닭에 닿으면 닭은 집으로, +50
   - run.genMaze(C, R) 는 tests.html 이 '모든 칸이 이어짐·막다른 길 없음'을 확인할 때도 씀
   ========================================================= */
(function () {
  "use strict";
  var K = window.MissionKit;

  var HERO_V = 3;   // 토끼 칸/초
  function D(t) { return K.ramp(t, { easy: 10, ramp: 40 }); }
  /* 닭 빠르기: 깨어나면 토끼의 (ratio×0.85) → ratio 까지. 늘 토끼보다 느림 */
  function chickV(t, cfg) { cfg = cfg || {}; var r = cfg.chickRatio || 0.75, d = D(t); return t >= 10 && d > 0 ? HERO_V * r * K.lerp(0.85, 1, Math.min(1, d)) : 0; }
  /* 닭 수: 깨어나면 1마리 → 곡선을 따라 cfg.chicks 마리까지 */
  function chickN(t, cfg) { cfg = cfg || {}; var n = cfg.chicks || 2, d = D(t); return d > 0 ? Math.min(n, 1 + Math.floor(Math.min(1, d) * n)) : 1; }
  var DIR0 = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var WALL0 = { up: "n", down: "s", left: "w", right: "e" };
  var BACK0 = { up: "s", down: "n", left: "e", right: "w" };
  /* 미로 만들기: 깊이 우선 미로 → 막다른 길 없애기(이웃 쪽 담 하나 엶, 가능하면 다른 막다른 길 쪽) → 담 10% 더 엶 */
  function genMaze(C, R, rnd) {
    rnd = rnd || Math.random;
    var M = [], x, y;
    for (y = 0; y < R; y++) { M.push([]); for (x = 0; x < C; x++) M[y].push({ n: 1, e: 1, s: 1, w: 1, v: 0 }); }
    function inside(a, b) { return a >= 0 && b >= 0 && a < C && b < R; }
    function open(a, b, d) { var nx = a + DIR0[d][0], ny = b + DIR0[d][1]; M[b][a][WALL0[d]] = 0; M[ny][nx][BACK0[d]] = 0; }
    function walls(a, b) { var c = M[b][a]; return c.n + c.e + c.s + c.w; }
    var st = [[0, 0]]; M[0][0].v = 1;
    while (st.length) {
      var c = st[st.length - 1], opts = [];
      Object.keys(DIR0).forEach(function (d) { var nx = c[0] + DIR0[d][0], ny = c[1] + DIR0[d][1]; if (inside(nx, ny) && !M[ny][nx].v) opts.push(d); });
      if (!opts.length) { st.pop(); continue; }
      var d2 = opts[Math.floor(rnd() * opts.length)];
      open(c[0], c[1], d2);
      M[c[1] + DIR0[d2][1]][c[0] + DIR0[d2][0]].v = 1;
      st.push([c[0] + DIR0[d2][0], c[1] + DIR0[d2][1]]);
    }
    for (y = 0; y < R; y++) for (x = 0; x < C; x++) {
      if (walls(x, y) < 3) continue;
      var closed = Object.keys(DIR0).filter(function (d) { var nx = x + DIR0[d][0], ny = y + DIR0[d][1]; return inside(nx, ny) && M[y][x][WALL0[d]]; });
      var dead = closed.filter(function (d) { return walls(x + DIR0[d][0], y + DIR0[d][1]) >= 3; });
      var pick = (dead.length ? dead : closed);
      if (pick.length) open(x, y, pick[Math.floor(rnd() * pick.length)]);
    }
    // 닫힌 담만 골라 칸 수의 10%를 더 엶(이미 열린 담을 다시 고르지 않아 고리 수가 확실히 늘어남)
    for (var k = 0, need = Math.ceil(C * R * 0.1), guard = 0; k < need && guard < 500; guard++) {
      var rx = Math.floor(rnd() * (C - 1)), ry = Math.floor(rnd() * (R - 1)), dd = rnd() < 0.5 ? "right" : "down";
      if (M[ry][rx][WALL0[dd]]) { open(rx, ry, dd); k++; }
    }
    return M;
  }

  function run(api, cfg) {
    var DUR = cfg.durationSec || 75, NSTRAW = cfg.straw || 6;
    var s = K.stage6(api, { aspect: 0.75, aspectPhone: 1.4, vh: 0.74 });
    var ctx = s.ctx;
    s.hudDefs([
      { id: "straw", icon: "straw_gold", text: "볏짚 0/" + NSTRAW },
      { id: "lv", icon: "thatch_roof", text: "미로 1" },
      { id: "score", icon: "ui_coin", text: "0점" }
    ]);
    /* 9차 [10]: 외암마을 장식 — v9 장식 시트(v9_oeam_*)가 있으면 그것, 없으면 v6 그림(초가집 지붕·장독·건초·울타리)
       미로 바깥 두 줄에 놓아 마을 골목처럼. 장식은 담(벽) 역할만, 길은 그대로 */
    var DECO = Object.keys(window.ASSET_MANIFEST || {}).filter(function (k) { return /^v9_oeam_/.test(k); });
    if (!DECO.length) DECO = ["thatch_roof", "jar_1", "jar_3", "hay", "thatch_roof", "jar_2", "jar_4", "fence"];
    var SP = K.sprites(["tex_land", "stonewall", "stone_pillar", "straw_gold", "thatch_roof", "chicken_1", "chicken_2", "sparkle_gold",
      "hero_12", "hero_11"].concat(K.heroIds(), DECO));
    var walker = K.heroWalker({ dir: "down" });   // 9차 [6]
    var fx = K.fx6();
    var held = { up: 0, down: 0, left: 0, right: 0 };
    var pending = null;
    function press(k, on) {
      held[k] = on && !K.paused ? 1 : 0;
      if (held[k]) pending = k;
    }
    function hk(k) { return function (on) { press(k, on); }; }
    var unkey = K.keys({ _hold: true, ArrowUp: hk("up"), ArrowDown: hk("down"), ArrowLeft: hk("left"), ArrowRight: hk("right"),
      w: hk("up"), s: hk("down"), a: hk("left"), d: hk("right"), W: hk("up"), S: hk("down"), A: hk("left"), D: hk("right") });
    api.cleanup(unkey);
    function releaseInput() { held.up = held.down = held.left = held.right = 0; pending = null; if (P) P.down = false; }
    window.addEventListener("blur", releaseInput);
    document.addEventListener("visibilitychange", releaseInput);
    api.cleanup(function () {
      window.removeEventListener("blur", releaseInput);
      document.removeEventListener("visibilitychange", releaseInput);
    });
    K.holdButtons(s.controls, [{ id: "left", label: "◀" }, { id: "up", label: "▲" }, { id: "down", label: "▼" }, { id: "right", label: "▶" }], press);
    var P = K.pointer(s.canvas, s);
    var DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var WALL = { up: "n", down: "s", left: "w", right: "e" };

    var power = 0;   // 황금 볏짚 반격 남은 초
    var M, C, R, hero, chicks, straws, house, level = 0, got = 0, score = 0, T = 0, over = false, cam = { x: 0, y: 0 };
    var world = null, worldC = 0;   // 10차 [6]: 바닥·담·바깥 마을을 한 번만 그려 둔 그림(매 프레임 다시 그리지 않게)
    function cellPx() { return Math.min(s.W, s.H) / 4.2; }

    function build() {
      C = 7 + level * 2; R = 7 + level * 2;
      M = genMaze(C, R);
      var x, y, k;
      hero = { x: 0, y: 0, fx: 0, fy: 0, tx: 0, ty: 0, dx: 0, dy: 1, moving: false, stun: 0, safe: 0 };
      power = 0;
      house = { x: C - 1, y: R - 1 };
      straws = [];
      var dist = bfs(0, 0);
      var cells = [];
      for (y = 0; y < R; y++) for (x = 0; x < C; x++) if ((x || y) && !(x === house.x && y === house.y) && dist[y][x] > 3) cells.push([x, y, dist[y][x]]);
      cells = U.shuffle(cells);
      for (k = 0; k < NSTRAW && k < cells.length; k++) straws.push({ x: cells[k][0], y: cells[k][1], gold: k === 0 });   // 하나는 황금 볏짚
      chicks = [];
      got = 0;
      cam.x = 0; cam.y = 0; world = null;
      hud();
    }
    function canGo(x, y, d) { return !M[y][x][WALL[d]]; }
    function bfs(sx, sy) {
      var dist = M.map(function (r) { return r.map(function () { return 1e9; }); });
      var q = [[sx, sy]]; dist[sy][sx] = 0;
      while (q.length) {
        var c = q.shift();
        Object.keys(DIR).forEach(function (d) {
          if (!canGo(c[0], c[1], d)) return;
          var nx = c[0] + DIR[d][0], ny = c[1] + DIR[d][1];
          if (dist[ny][nx] > dist[c[1]][c[0]] + 1) { dist[ny][nx] = dist[c[1]][c[0]] + 1; q.push([nx, ny]); }
        });
      }
      return dist;
    }
    function spawnChick() {
      var dist = bfs(hero.x, hero.y), far = [];
      for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) if (dist[y][x] >= 6) far.push([x, y]);
      if (!far.length) return false;
      var c = far[Math.floor(Math.random() * far.length)];
      chicks.push({ x: c[0], y: c[1], fx: c[0], fy: c[1], tx: c[0], ty: c[1], home: c, face: 1 });
      return true;
    }
    function hud() {
      var left = straws.filter(function (q) { return !q.dead; }).length;
      s.hudSet("straw", "볏짚 " + (NSTRAW - left) + "/" + NSTRAW + (!left ? " → 초가집!" : ""), !left ? "good" : "");
      s.hudSet("lv", "미로 " + (level + 1));
      s.hudSet("score", score + "점");
    }

    function wantDir() {
      var tap = pending;
      pending = null;
      if (tap && canGo(hero.x, hero.y, tap)) return tap;
      var order = ["up", "down", "left", "right"].filter(function (d) { return held[d]; });
      if (!order.length && (P.down || P.taps.length)) {
        var c = cellPx(), hx = (hero.fx + 0.5) * c - cam.x, hy = (hero.fy + 0.5) * c - cam.y;
        var dx = P.x - hx, dy = P.y - hy;
        if (Math.hypot(dx, dy) > c * 0.3) order = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? "right" : "left", dy > 0 ? "down" : "up"] : [dy > 0 ? "down" : "up", dx > 0 ? "right" : "left"];
      }
      for (var i = 0; i < order.length; i++) if (canGo(hero.x, hero.y, order[i])) return order[i];
      return null;
    }

    function update(dt) {
      T += dt;
      if (hero.stun > 0) hero.stun -= dt;
      if (hero.safe > 0) hero.safe -= dt;
      if (power > 0) { power -= dt; if (power <= 0) api.toast("닭이 다시 쫓아와요!", false); }
      // 토끼: 칸 사이를 미끄러지듯 이동
      var arrived = Math.abs(hero.fx - hero.tx) < 1e-3 && Math.abs(hero.fy - hero.ty) < 1e-3;
      if (arrived) {
        hero.x = hero.tx; hero.y = hero.ty;
        var d = hero.stun > 0 ? null : wantDir();
        P.taps.length = 0;
        if (d) { hero.tx = hero.x + DIR[d][0]; hero.ty = hero.y + DIR[d][1]; hero.dx = DIR[d][0]; hero.dy = DIR[d][1]; }
      }
      hero.moving = !(Math.abs(hero.fx - hero.tx) < 1e-3 && Math.abs(hero.fy - hero.ty) < 1e-3);
      var sp = 3 * dt;
      hero.fx += U.clamp(hero.tx - hero.fx, -sp, sp);
      hero.fy += U.clamp(hero.ty - hero.fy, -sp, sp);
      walker.update(hero.dx, hero.dy, hero.moving, dt, 1);
      var hx = Math.round(hero.fx), hy = Math.round(hero.fy);
      // 볏짚
      straws.forEach(function (st) {
        if (!st.dead && st.x === hx && st.y === hy) {
          st.dead = true; got++; score += 40;
          var p = toScreen(st.x, st.y);
          fx.burst(p.x, p.y, 8, "gold"); fx.judge(p.x, p.y - 30, st.gold ? "great" : "good", "+40");
          if (st.gold) { power = 5; fx.ring(p.x, p.y, 160); api.toast("황금 볏짚! 5초 동안 닭이 도망가요!", true); K.sfx("gold"); }
          K.sfx("coin");
          if (!straws.some(function (q) { return !q.dead; })) { api.toast("볏짚을 다 모았어요! 초가집으로!", true); fx.ring(p.x, p.y, 140); }
          hud();
        }
      });
      straws = straws.filter(function (st) { return !st.dead; }).concat([]);
      if (!straws.length && hx === house.x && hy === house.y) {
        score += 150;
        var hp = toScreen(house.x, house.y);
        fx.ring(hp.x, hp.y, 200); fx.burst(hp.x, hp.y, 14, "gold"); fx.judge(s.W / 2, s.H * 0.4, "clear", "+150");
        api.toast("초가집 도착! +150 다음 미로로!", true);
        K.sfx("gold");
        level++;
        build();
        hud();
        return;
      }
      // 닭
      var want = chickN(T, cfg);
      while (chicks.length < want && spawnChick()) { /* stop if there is no safe tile */ }
      var cv = chickV(T, cfg) * dt * (power > 0 ? 0.6 : 1);   // 도망갈 때는 더 느림
      var distH = null;
      chicks.forEach(function (ch) {
        if (cv <= 0) return;
        if (ch.rest > 0) { ch.rest -= dt; return; }
        if (Math.abs(ch.fx - ch.tx) < 1e-3 && Math.abs(ch.fy - ch.ty) < 1e-3) {
          ch.x = ch.tx; ch.y = ch.ty;
          distH = distH || bfs(hx, hy);
          // 보통은 토끼 쪽으로(거리 줄이기), 반격 시간에는 토끼에게서 멀어지기
          var best = null, bd = distH[ch.y][ch.x], flee = power > 0;
          Object.keys(DIR).forEach(function (d) {
            if (!canGo(ch.x, ch.y, d)) return;
            var nx = ch.x + DIR[d][0], ny = ch.y + DIR[d][1], v = distH[ny][nx];
            if (flee ? v > bd : v < bd) { bd = v; best = d; }
          });
          if (best) { ch.tx = ch.x + DIR[best][0]; ch.ty = ch.y + DIR[best][1]; if (DIR[best][0]) ch.face = DIR[best][0]; }
        }
        ch.fx += U.clamp(ch.tx - ch.fx, -cv, cv);
        ch.fy += U.clamp(ch.ty - ch.fy, -cv, cv);
        var touch = Math.hypot(ch.fx - hero.fx, ch.fy - hero.fy) < 0.5;
        if (touch && power > 0) {   // 반격: 닭을 집으로 쫓아 보냄
          var pc = toScreen(ch.fx, ch.fy);
          score += 50; fx.burst(pc.x, pc.y, 8, "gold"); fx.judge(pc.x, pc.y - 30, "great", "+50"); K.sfx("coin");
          ch.rest = 1;
          ch.fx = ch.tx = ch.x = ch.home[0]; ch.fy = ch.ty = ch.y = ch.home[1];
          hud();
          return;
        }
        if (touch && hero.safe <= 0) {
          hero.stun = 0.35; hero.safe = 2;   // 잠깐 멈칫 + 2초 무적(깜빡임)
          run.last.hits++;
          var loss = Math.min(score, 30);
          score -= loss;
          var p = toScreen(hero.fx, hero.fy);
          fx.shake(1); api.shake(); K.sfx("bad");
          fx.judge(p.x, p.y - 40, "miss", loss ? String(-loss) : "");
          if (got > 0) {   // 볏짚 하나를 떨어뜨림 → 가까운 빈칸에 다시 놓임
            got--;
            var dist2 = bfs(hx, hy), cand = [];
            for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) if (dist2[y][x] >= 2 && dist2[y][x] <= 5) cand.push([x, y]);
            var c2 = cand.length ? cand[Math.floor(Math.random() * cand.length)] : [hx, hy];
            straws.push({ x: c2[0], y: c2[1], gold: false });
          }
          ch.fx = ch.tx = ch.x = ch.home[0]; ch.fy = ch.ty = ch.y = ch.home[1];
          hud();
        }
      });
      // 카메라
      var c = cellPx();
      var tx = (hero.fx + 0.5) * c - s.W / 2, ty = (hero.fy + 0.5) * c - s.H / 2;
      // 9차 [10]: 가장자리에서는 미로 바깥 마을(장식)이 한 칸쯤 보이게
      tx = U.clamp(tx, -c * 0.9, Math.max(-c * 0.9, C * c - s.W + c * 0.9));
      ty = U.clamp(ty, -c * 0.9, Math.max(-c * 0.9, R * c - s.H + c * 0.9));
      var a = 1 - Math.exp(-dt * 8);
      cam.x += (tx - cam.x) * a; cam.y += (ty - cam.y) * a;
      fx.update(dt);
    }
    function toScreen(x, y) { var c = cellPx(); return { x: (x + 0.5) * c - cam.x, y: (y + 0.5) * c - cam.y }; }

    /* 바닥·바깥 마을·담을 미로 전체 크기로 한 번 그려 둠(새 미로·화면 크기가 바뀔 때만 다시). 그림이 덜 왔으면 저장하지 않음 */
    function buildWorld() {
      var c = cellPx(), real = ctx;
      if (world && worldC === c) return world;
      var W = (C + 4) * c, H = (R + 4) * c, k = Math.min(s.dpr, Math.sqrt(16e6 / (W * H)));
      var cv = document.createElement("canvas"); cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k); cv._k = k;
      var old = { x: cam.x, y: cam.y };
      ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false; ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.fillStyle = "#3d5a2a"; ctx.fillRect(0, 0, W, H);
      cam.x = -2 * c; cam.y = -2 * c;
      // 바닥(땅 무늬를 세계 좌표에 맞춰 깔기)
      var tex = SP.tex_land, ts = c * 2.2;
      if (tex && tex.ok) {
        tex = K.soft(tex, { bright: 0.86, blur: 1, sat: 0.85 });   // 7차: 바닥은 살짝 흐리고 어둡게 → 담·토끼·볏짚이 도드라짐
        var x0 = -((cam.x % ts) + ts) % ts, y0 = -((cam.y % ts) + ts) % ts;
        for (var yy = y0; yy < H; yy += ts) for (var xx = x0; xx < W; xx += ts) ctx.drawImage(tex, Math.floor(xx), Math.floor(yy), Math.ceil(ts) + 1, Math.ceil(ts) + 1);
      }
      var cx0 = Math.max(0, Math.floor(cam.x / c) - 1), cx1 = Math.min(C - 1, Math.ceil((cam.x + W) / c) + 1);
      var cy0 = Math.max(0, Math.floor(cam.y / c) - 1), cy1 = Math.min(R - 1, Math.ceil((cam.y + H) / c) + 1);
      // 9차 [10]: 미로 바깥 두 줄 = 외암마을(초가집·장독대 등). 칸마다 정해진 장식(매 프레임 같은 것)
      var ex0 = Math.floor(cam.x / c) - 1, ex1 = Math.ceil((cam.x + W) / c), ey0 = Math.floor(cam.y / c) - 1, ey1 = Math.ceil((cam.y + H) / c);
      for (var dy2 = ey0; dy2 <= ey1; dy2++) for (var dx2 = ex0; dx2 <= ex1; dx2++) {
        if (dx2 >= 0 && dy2 >= 0 && dx2 < C && dy2 < R) continue;
        if (dx2 < -2 || dy2 < -2 || dx2 > C + 1 || dy2 > R + 1) continue;
        var dp = toScreen(dx2, dy2);
        var di = DECO[((dx2 * 7 + dy2 * 13) % DECO.length + DECO.length) % DECO.length];
        // 9차 [0]: v9 외암마을 장식은 모두 한 칸짜리 장면(집·문·나무·장독대…) → 칸 크기로, 꽃밭·장독대·볏짚 더미만 조금 작게
        var v9d = /^v9_oeam_/.test(di);
        var big = v9d || /thatch|choga|giwa|house|tree/.test(di);
        var dsz = v9d ? (/flowers|jars|strawstack/.test(di) ? 0.82 : 0.98) : big ? 0.95 : 0.55;
        K.spr(ctx, SP[di], dp.x, dp.y + (big ? 0 : c * 0.08), c * dsz, null, { name: di });
      }
      // 담: 줄마다 세로 담(왼쪽) → 가로 담(위) 순서로, 아래 줄이 앞에 오게
      var ww = c * 0.24;
      for (var y = cy0; y <= cy1 + 1; y++) {
        for (var x = cx0; x <= cx1 + 1; x++) {
          var cell = y < R && x < C ? M[y][x] : null;
          var left = x * c - cam.x, top = y * c - cam.y;
          var vWall = (cell && cell.w) || (x === C && y < R && M[y][C - 1].e);
          if (vWall && y < R) K.spr(ctx, SP.stone_pillar, left, top + c * 0.5, ww * 1.4, c * 1.08, { name: "stone_pillar" });
          var hWall = (cell && cell.n) || (y === R && x < C && M[R - 1][x].s);
          if (hWall && x < C) K.spr(ctx, SP.stonewall, left + c * 0.5, top, c * 1.12, c * 0.42, { name: "stonewall" });
        }
      }
      ctx = real; cam.x = old.x; cam.y = old.y;
      world = K.waiting > 0 ? null : cv; worldC = c;
      return cv;
    }

    function draw() {
      var W = s.W, H = s.H, c = cellPx();
      ctx.save();
      fx.applyShake(ctx);
      ctx.fillStyle = "#3d5a2a"; ctx.fillRect(0, 0, W, H);
      var wc = buildWorld(), PAD = 2 * c, q = wc._k;
      ctx.drawImage(wc, (cam.x + PAD) * q, (cam.y + PAD) * q, W * q, H * q, 0, 0, W, H);
      // 초가집(볏짚을 다 모으면 반짝)
      var hp = toScreen(house.x, house.y);
      K.spr(ctx, SP.thatch_roof, hp.x, hp.y, c * 0.85, null, { alpha: straws.length ? 0.6 : 1, name: "thatch_roof" });
      if (!straws.length) K.spr(ctx, SP.sparkle_gold, hp.x + c * 0.3, hp.y - c * 0.3, c * 0.35 * (1 + Math.sin(T * 6) * 0.2));
      straws.forEach(function (st) {
        var p = toScreen(st.x, st.y);
        if (st.gold) {   // 황금 볏짚: 크고 반짝이며 금빛 외곽선
          K.spr(ctx, SP.sparkle_gold, p.x, p.y, c * 0.9 * (1 + Math.sin(T * 5) * 0.12), null, { alpha: 0.8 });
          K.spr(ctx, SP.straw_gold, p.x, p.y + Math.sin(T * 4 + st.x) * 3, c * 0.75, null, { name: "straw_gold", outline: "#FFE066" });
        } else K.spr(ctx, SP.straw_gold, p.x, p.y + Math.sin(T * 4 + st.x) * 3, c * 0.55, null, { name: "straw_gold" });
      });
      // 닭
      var cf = Math.floor(T * 6) % 2;
      chicks.forEach(function (ch) {
        var p = toScreen(ch.fx, ch.fy);
        var sleeping = chickV(T, cfg) <= 0, scared = power > 0;
        var blinkEnd = scared && power < 1.2 && Math.floor(T * 8) % 2;   // 반격 끝나기 직전 깜빡
        K.spr(ctx, cf && !sleeping ? SP.chicken_2 : SP.chicken_1, p.x, p.y - c * 0.1, c * 0.55, null, { flip: ch.face > 0, name: "chicken", alpha: scared && !blinkEnd ? 0.6 : 1, outline: scared ? "#8FD3FF" : undefined });
        // 9차 [4]: 닭 위 한글 효과 글자는 없앰(잠든 닭은 날개를 접은 그림 chicken_1 그대로)
      });
      // 토끼
      var hpx = toScreen(hero.fx, hero.fy), hh = c * 0.72;
      var pose = hero.stun > 0 ? { id: "hero_12", flip: false } : walker.pose();
      var im = SP[pose.id];
      K.spr(ctx, im, hpx.x, hpx.y - hh * 0.25, K.wAt(im, hh), hh, { flip: pose.flip, name: pose.id, alpha: hero.safe > 0 && Math.floor(T * 10) % 2 ? 0.35 : 1, outline: power > 0 ? "#FFE066" : undefined });
      fx.draw(ctx);
      ctx.restore();
      if (T < 3) K.text(ctx, "볏짚을 모두 모아 초가집으로!", W / 2, H * 0.08, Math.round(Math.max(16, W / 26)));
      if (K.at(T, 15)) K.text(ctx, "닭이 깨어났어요", W / 2, H * 0.08, Math.round(Math.max(15, W / 30)), { color: "#FFB4A8" });
      if (power > 0) K.text(ctx, "반격 " + Math.ceil(power) + "초", W / 2, H * 0.08, Math.round(Math.max(15, W / 30)), { color: "#FFE066" });
    }

    run.last = { hits: 0 };
    build();
    spawnChick();
    if (K.ff()) {
      // 빨리 감기: 가장 가까운 볏짚(없으면 초가집)으로 자동 이동
      K.fastForward(function (dt) {
        held.up = held.down = held.left = held.right = 0;
        var goal = straws[0] || house;
        var dist = bfs(goal.x, goal.y), best = null, bd = dist[hero.y][hero.x];
        Object.keys(DIR).forEach(function (d) { if (!canGo(hero.x, hero.y, d)) return; var nx = hero.x + DIR[d][0], ny = hero.y + DIR[d][1]; if (dist[ny][nx] < bd) { bd = dist[ny][nx]; best = d; } });
        if (best) held[best] = 1;
        update(dt);
      }, K.ff());
      held.up = held.down = held.left = held.right = 0;
    }
    var loop = K.loop(function (dt) { if (!over) update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.timer(DUR, function (left) { if (left === 10) api.say("10초 남았어요!", "point"); }, function () {
      over = true;
      api.say("미로 " + (level + 1) + "까지 갔어요! 볏짚 모으기 끝!", "cheer");
      api.later(function () { api.finish(Math.min(1000, score)); }, 900);
    });
    api.say("방향키·단추·화면 누르기로 움직여요. 반짝이는 황금 볏짚을 먹으면 닭이 도망가요!", "point");
  }

  /* 난이도 값. k = 닭 속도 × 닭 수(처음 10초는 0: 닭이 잠잠) */
  run.diffAt = function (t, cfg) { return { k: +(chickV(t, cfg) * chickN(t, cfg)).toFixed(2), speed: +chickV(t, cfg).toFixed(2), count: chickN(t, cfg), heroV: HERO_V }; };
  run.genMaze = genMaze;

  window.MissionTemplates = window.MissionTemplates || {};
  window.MissionTemplates.maze = run;
})();
