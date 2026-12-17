/* 서산 3판. 좌표는 화면 비율, at은 선두와 만나는 시각(초). */
(function () {
  "use strict";
  var K = MissionKit, L = LabKit, duration = 75, lead = 0.42;
  var D = { speed:[0.20,0.235,0.27], friends:[15,18,21], gap:[0.14,0.11,0.09], goal:[11,14,17] };
  function Sim(lv, seed, noise) {
    var rand = L.rng(seed), events = [], next = 0;
    var total=D.friends[lv], beat=70/(total-1), error=L.rng(seed+83);
    var g = { streak:0, safe:false, total:total, goal:D.goal[lv], t: 0, y: 0.48, vy: 0, count: 0, lost: 0, events: events, speed: D.speed[lv] };
    for (var i = 0; i < total; i++) {
      var at = 3 + i * beat;
      events.push({ at: at, type: "bird", y: 0.27 + rand() * 0.44 });
      if (i < total-1) {
        var reeds = rand() < 0.5;
        events.push({ at: at + beat/2, type: reeds ? "reed" : "cloud", y: reeds ? 0.62 : 0.33 + rand() * 0.2 });
      }
    }
    events.forEach(function(e){e.bias=noise?(error()*2-1)*0.13:0;});
    g.flap = function () { if (g.t < duration) g.vy = -0.39; };
    g.step = function (dt, bot) {
      if (g.t >= duration) return;
      var e = events[next];
      if (bot && e) {
        var target = e.type === "bird" ? e.y : e.type === "reed" ? 0.38 : e.y + 0.26;
        if (g.y > target + e.bias + 0.045 && g.vy >= 0) g.flap();
      }
      g.t += dt;
      g.vy = Math.min(0.55, g.vy + 0.8 * dt);
      g.y = L.clamp(g.y + g.vy * dt, 0.16, 0.86);
      if (g.y === 0.16) g.vy = 0;
      if (!e || e.at > g.t) return;
      next++;
      var gap = Math.abs(e.y - g.y);
      if(e.type==="bird" && gap>=D.gap[lv]) {
        g.streak=0;
        return g.y>e.y?"up":"down";
      }
      if (e.type === "bird") {
        if(++g.streak%3===0)g.safe=true;
        g.count++; e.joined = true;
        return "join";
      }
      if (g.count && (e.type === "reed" ? g.y > e.y - 0.03 : e.type === "cloud" && gap < 0.13)) {
        if(g.safe){g.safe=false;return "save";}
        g.streak=0; g.lost++; g.count--;
        return "leave";
      }
    };
    return g;
  }
  L.checks.birds = function (noise,seed) {
    return [0, 1, 2].map(function (lv) {
      var g = Sim(lv, seed||7,noise);
      while (g.t < duration) g.step(1 / 60, true);
      return { lv: lv, count: g.count, lost: g.lost, ok: g.count >= g.goal };
    });
  };
  function run(api, cfg) {
    L.begin();
    var s = K.stage6(api, { aspect: 0.62, aspectPhone: 1.35, flex: 1, flexPhone: 1.3 });
    var I = L.imgs("v12_fort_shield race_sky px_sea_shallow v12_cr_splash sea_gull_1 sea_gull_2 bird_magpie_1 bird_magpie_2 px_cloud_2 v12_gar_weed");
    var lo = L.low(s, 360), fx = K.fx6(), g = Sim(L.lv(cfg), L.seed()), bot = L.bot();
    var trail = [], away;
    s.hudDefs([{ id: "count", icon: "v10_bird_magpie_1", text: "0마리" }, { id: "time", icon: "v10_gi_hourglass", text: "75초" }]);
    s.onResize = lo.fit;
    function flap() { if (!K.paused) g.flap(); }
    api.cleanup(K.keys({ " ": flap, ArrowUp: flap }));
    s.canvas.style.touchAction = "none";
    s.canvas.addEventListener("pointerdown", flap);
    K.holdButtons(s.controls, [{ id: "fly", label: "날갯짓", cls: "wide" }], function (id, down) { if (down) flap(); });

    // 일정 시간 간격으로 지난 높이를 남겨 기기 속도와 관계없이 줄을 잇는다.
    function tail(n) {
      var p = trail[Math.min(trail.length - 1, n * 3)];
      return { x: lead + 0.043 + n * Math.min(0.071, 0.49 / Math.max(g.count, n)), y: p || g.y };
    }
    function update(dt) {
      fx.update(dt);
      if (g.t >= duration) return;
      var tick = Math.floor(g.t * 30), event = g.step(dt, bot);
      if (tick !== Math.floor(g.t * 30)) {
        trail.unshift(g.y);
        if (trail.length > 48) trail.pop();
      }
      if (event === "join") {
        fx.judge(s.W * 0.55, s.H * 0.2, g.streak%3?"great":"perfect", g.streak%3?g.count+"마리":"세 번 연속! 보호막");
      } else if(event==="save") fx.pop(s.W/2,s.H*0.23,"보호막으로 함께 날아요!","#FFEB76");
      else if(event==="up"||event==="down") fx.pop(s.W/2,s.H*0.22,event==="up"?"조금 더 위로!":"조금 더 아래로!","#FFF4CC");
      else if (event === "leave") {
        away = tail(g.count + 1); away.t = g.t;
        fx.pop(s.W / 2, s.H * 0.2, "한 마리가 따로 날아요", "#FFF4D6");
      }
      s.hudSet("count", g.count + "/" + g.goal + "마리");
      s.hudSet("time", Math.max(0, Math.ceil(duration - g.t)) + "초");
      if (g.t >= duration) L.end(api, fx, s, g.count * 1000 / g.total, "친구 " + g.count + "마리와 함께 도착했어요!",g.count>=g.goal?"clear":"good");
    }
    function draw() {
      var w = lo.W, h = lo.H, c = lo.ctx, size = Math.min(h * 0.14, w * 0.125);
      function bird(x, y, d, phase, leader) {
        L.put(c, I((leader ? "bird_magpie_" : "sea_gull_") + (1 + Math.floor(g.t * 5 + phase) % 2)), x * w, y * h + d / 2, d, d, { flip: !leader });
      }
      var span = Math.round(h * 4.5), sky = I("race_sky"), flake = I("v12_cr_splash");
      for (var x = Math.round(g.t * 13) % (2 * span) - 2 * span, i = 0; x < w; x += span, i++) {
        if (!sky.ok) continue;
        c.save();
        c.translate(i % 2 ? x + span : x, 0);
        c.scale(i % 2 ? -1 : 1, 1);
        c.drawImage(sky, 6, 5, sky.width - 12, sky.height - 32, 0, 0, span, h);
        c.restore();
      }
      // 물보라 그림 위쪽의 흰 반짝임 한 조각을 눈송이로 쓴다.
      if (flake.ok) for (i = 0; i < 46; i++) {
        var d = 3 + i % 4;
        c.drawImage(flake, 120, 0, 40, 40, (i * i * 137 + g.t * d * 6) % w, (i * 83 + g.t * d * 4) % h, d, d);
      }
      var tile = Math.round(h * 0.2);
      for (x = Math.round(g.t * 54) % tile - tile; x < w; x += tile)
        L.put(c, I("px_sea_shallow"), x + tile / 2, h * 1.11, tile, tile);
      g.events.forEach(function (e) {
        var a = lead + (g.t - e.at) * g.speed;
        if (a < -0.15 || a > 1.15 || e.joined) return;
        if (e.type === "bird") bird(a, e.y, size * 0.84, 1);
        else if (e.type === "cloud") L.put(c, I("px_cloud_2"), a * w, (e.y + 0.09) * h, size * 1.9, h * 0.18);
        else L.put(c, I("v12_gar_weed"), a * w, 0.97 * h, Math.max(size * 1.2, h * 0.16), (0.97 - e.y) * h);
      });
      for (i = g.count; i > 0; i--) {
        var p = tail(i);
        bird(p.x, p.y, Math.min(size * 0.72, w * 0.066, w * 0.46 / g.count), i * 0.4);
      }
      if (away && g.t - away.t < 1) bird(away.x + (g.t - away.t) * 0.55, away.y - (g.t - away.t) * 0.85, size * 0.6, 1);
      bird(lead, g.y, size, 0, true);
      if(g.safe) L.put(c,I("v12_fort_shield"),lead*w+size*0.43,g.y*h+size*0.45,size*0.54);
      lo.show(s.ctx);
      L.text(s.ctx, "나", lead * s.W, g.y * s.H - size / h * s.H * 0.55, Math.max(15, s.H * 0.04));
      g.events.forEach(function (e) {
        var a = lead + (g.t - e.at) * g.speed;
        if (e.type !== "bird" && a > 0.085 && a < 0.85 && e.at > g.t) {
          L.text(s.ctx, e.type === "reed" ? "갈대" : "바람", a * s.W, (e.y - (e.type === "reed" ? 0.04 : 0.13)) * s.H, Math.max(14, s.H * 0.042), "#FFDF8C");
        }
      });
      fx.draw(s.ctx);
    }
    if (K.ff()) K.fastForward(update, K.ff());
    var loop = K.loop(function (dt) { update(dt); draw(); });
    api.cleanup(function () { loop.stop(); });
    api.say("친구 "+g.goal+"마리 목표! 세 번 연속 모으면 보호막!", "point");
  }
  window.MissionTemplates = window.MissionTemplates || {};
  MissionTemplates.lab_birds = run;
})();
