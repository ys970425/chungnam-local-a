/* 금산 2판. 밭 선택 → 좌우로 흙 걷기 → 바구니에 담기. */
(function () {
  "use strict";
  var K = MissionKit, L = LabKit, duration = 85;
  var D={ pace:[0.95,0.86,0.79], variation:[0,0.16,0.25], goal:[700,800,900] };
  function Sim(lv,noise,seed) {
    var rand=L.rng(seed||7);
    var g = { goal:D.goal[lv], bonus:0, chain:0, t: 0, bed: -1, next: 0, count: 0, points: 0, cuts: 0, dug: 0, flight: 0 };
    g.press = function (index, patch) {
      if (g.t >= duration || g.flight) return;
      if (g.bed < 0) {
        g.bed = index;
        g.bonus=index===g.count%3?10:0;
        g.dug = g.cuts = 0;
        g.soil = [0, 1, 2, 3, 4, 5, 6, 7];
        g.next = g.t;
        return "pick";
      }
      // 누른 흙부터 걷고, 키나 단추를 쓰면 남은 흙 중 위쪽부터 걷는다.
      var pos = g.soil.indexOf(patch);
      g.soil.splice(Math.max(0, pos), 1);
      var fast = g.t < g.next;
      if (fast) {g.cuts++;g.chain=0;}
      else g.chain++;
      g.dug++;
      g.next = g.t + D.pace[lv] + D.variation[lv]*(((g.dug+g.bed+g.count)%3)-1);
      if (g.dug === 8) {
        g.flight = 1.25;
        g.count++;
        g.points = Math.min(1000, g.points + 100 + g.bonus - 12 * g.cuts);
      }
      return fast ? "cut" : g.flight ? "basket" : "soil";
    };
    g.step = function (dt) {
      g.t += dt;
      if (g.flight) {
        g.flight = Math.max(0, g.flight - dt);
        if (!g.flight) g.bed = -1;
      }
    };
    // 자동 검사도 밭을 고르고, 안내가 바뀐 뒤에 한 번씩 누른다.
    var action = 0.65;
    g.auto = function () {
      if (g.flight || g.t < action) return;
      var event = g.press(g.count % 3);
      action = g.flight ? g.t+2 : event==="pick" ? g.t+0.55 : g.next+0.12+(noise?(rand()*2-1)*0.19:0);
      return event;
    };
    return g;
  }
  L.checks.dig = function (noise,seed) {
    return [0, 1, 2].map(function (lv) {
      var g = Sim(lv,noise,seed);
      while (g.t < duration) { g.step(1 / 60); g.auto(); }
      return { lv: lv, count: g.count, points: g.points, ok: g.points >= g.goal };
    });
  };
  function run(api, cfg) {
    L.begin();
    var s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, flex: 1, flexPhone: 1.3 });
    var I = L.imgs("gi_star hand_tap race_field road_ginseng_bed item_ginseng gi_basket tex_floor v12_cr_dirt px_btn_wood_plain");
    var lo = L.low(s, 400), fx = K.fx6(), g = Sim(L.lv(cfg)), bot = L.bot();
    s.onResize = lo.fit;
    s.hudDefs([{ id: "count", icon: "v10_gi_basket", text: "0개" }, { id: "score", icon: "v10_gi_star", text: "0점" }, { id: "time", icon: "v10_gi_hourglass", text: "85초" }]);
    function feedback(e) {
      if(e==="soil" && g.chain%5===0) fx.pop(s.W/2,s.H*0.31,g.chain+"번 연속!","#FFED6E");
      if (e === "cut") fx.judge(s.W / 2, s.H * 0.3, "miss", "잔뿌리 −12점");
      if (e === "basket") {
        fx.judge(s.W / 2, s.H * 0.3, g.cuts ? "good" : "perfect", "+" + (100 + g.bonus - 12 * g.cuts) + "점");
      }
    }
    function press(i, patch) { if (!K.paused) feedback(g.press(i, patch)); }
    function center(width) { return width * (0.5 + (g.bed - 1) * 0.07); }
    function tap() { press(1); }
    api.cleanup(K.keys({ " ": tap, "1": function () { press(0); }, "2": tap, "3": function () { press(2); } }));
    s.canvas.style.touchAction = "none";
    s.canvas.addEventListener("pointerdown", function (e) {
      var p = s.toLocal(e);
      if (g.bed < 0 && (p.y < s.H * 0.28 || p.y > s.H * 0.83)) return;
      if (g.bed >= 0) {
        var size = Math.min(s.W, s.H) * 0.57;
        var row = Math.floor(4 + (p.y - s.H * 0.80) / (size * 0.18));
        var side = p.x > center(s.W) ? 1 : 0;
        press(g.bed, 2 * row + (side + g.bed) % 2);
        return;
      }
      press(L.clamp(Math.floor(3 * p.x / s.W), 0, 2));
    });
    K.holdButtons(s.controls, [{ id: "dig", label: "고르기 / 캐기", cls: "wide" }], function (id, down) { if (down) tap(); });
    function update(dt) {
      fx.update(dt);
      if (g.t >= duration) return;
      g.step(dt);
      if (bot) feedback(g.auto());
      s.hudSet("count", g.count + "개");
      s.hudSet("score", g.points+"/"+g.goal);
      s.hudSet("time", Math.max(0, Math.ceil(duration - g.t)) + "초");
      if (g.t >= duration) L.end(api, fx, s, g.points, "바구니에 인삼 " + g.count + "개를 담았어요!",g.points>=g.goal?"clear":"good");
    }
    function draw() {
      var c = lo.ctx, w = lo.W, h = lo.H, unit = Math.min(w, h);
      var size = unit * 0.57, bx = w * 0.86, by = h * 0.97, basket = unit * 0.19;
      var ready = g.next <= g.t, choose = g.bed < 0;
      var label = choose ? "인삼밭을 골라요" : g.flight ? "바구니로!" : ready ? "캐기  " + g.dug + " / 8" : "잠깐!  " + (Math.ceil((g.next - g.t) * 10) / 10).toFixed(1) + "초";
      var width = Math.max(w, h * 3);
      L.put(c, I("race_field"), w / 2, h * 0.65, width, h * 0.65);
      for (var x = 0; x < w; x += h / 2) L.put(c, I("tex_floor"), x + h / 4, h, h / 2, h / 2);
      if (choose) {
        for (var i = 0; i < 3; i++) {
          var a = (i + 0.5) * w / 3, d = Math.min(w * 0.31, h * 0.43);
          if(i===g.count%3)L.put(c,I("gi_star"),a-d*0.31,h*0.46,d*0.28);
          L.put(c, I("road_ginseng_bed"), a, h * 0.69, d);
          L.put(c, I("item_ginseng"), a, h * 0.69 - d * 0.39 + Math.sin(g.t * 4 + i) * 4, d * 0.48);
        }
      } else {
        var mid = center(w), base = h * 0.80;
        var progress = g.flight ? 1 - g.flight / 1.25 : 0;
        L.put(c, I("v12_cr_dirt"), mid, base + 0.06 * unit, size * 1.24, size * 1.05);
        L.put(c, I("item_ginseng"), mid + (bx - mid) * progress, base + (by - base) * progress - Math.sin(progress * Math.PI) * unit * 0.24, size * (1 - progress * 0.78), size * (1 - progress * 0.78));
        // 위에서 아래로 한 쌍씩 걷는다. 고른 밭에 따라 시작하는 쪽이 다르다.
        for (var k = 0; k < g.soil.length; k++) {
          var n = g.soil[k];
          var side = (n + g.bed) % 2 ? 1 : -1;
          var y = base - (3 - Math.floor(n / 2)) * size * 0.18;
          L.put(c, I("tex_floor"), mid + side * size * 0.25, y + 1, size * 0.5 + 1, size * 0.18 + 2);
          if(k===0 && ready) L.put(c,I("hand_tap"),mid+side*size*0.25,y,size*0.17);
        }
      }
      L.put(c, I("gi_basket"), bx, by, basket);
      if (g.count && !g.flight) L.put(c, I("item_ginseng"), bx, by - basket * 0.34, basket * 0.55);
      L.put(c, I("px_btn_wood_plain"), w / 2, h * 0.205, unit * 0.81, h * 0.18);
      lo.show(s.ctx);
      var font = Math.min(s.W, s.H) * 0.057;
      L.text(s.ctx, label, s.W / 2, s.H * 0.115, font, ready || choose ? "#FFF9BA" : "#FFFFFF");
      if (choose) for (var j = 0; j < 3; j++) L.text(s.ctx, (j + 1) + "번", s.W * (j + 0.5) / 3, s.H * 0.735, font);
      else if (!g.flight) L.text(s.ctx, "이번 인삼  " + (100 + g.bonus - 12 * g.cuts) + "점", s.W * 0.43, s.H * 0.895, font * 0.8);
      fx.draw(s.ctx);
    }
    if (K.ff()) K.fastForward(update, K.ff());
    var loop = K.loop(function (dt) { update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.say("별이 있는 밭은 +10점! ‘캐기’가 뜨면 톡!", "point");
  }
  window.MissionTemplates = window.MissionTemplates || {};
  MissionTemplates.lab_dig = run;
})();
