/* 당진 왜목마을 낚시 · 던지기 → 입질 → 끌어오기 → 들어 올리기 */
(function (L, K) {
  "use strict";

  const LIMIT = 90, CAST = .98, WINDUP = .27, START_DISTANCE = 14.3, BREAK_DISTANCE = 22;
  const RADIUS = [.24, .195, .165], PULL = [1.48, 1.58, 1.70], SLIP = [1.08, 1.30, 1.48];
  const SWEEP = [1.5, 1.1, .8], WINDOW = [.40, .30, .22];
  const FACT = ["당진 왜목마을에서는 해돋이와 해넘이를 볼 수 있고 갯바위 낚시도 할 수 있어요.",
    "At Waemok Village in Dangjin, you can see the sunrise and sunset and fish from the rocks."];
  const RULE = "찌가 쑥 잠기면 누르고, 초록 고리로 물고기를 끌어와요!";
  const HOW = "탭이나 스페이스로 찌를 던져요. 쑥 잠기면 눌러요. 누르면 고리가 위로, 떼면 아래로 가요. 다 끌어오면 흰 줄이 가운데일 때 눌러요. 관찰한 물고기는 놓아줘요.";
  const STEPS = [["tap", "찌가 쑥 잠길 때 누르기"], ["hold", "누르면 고리 위로 · 떼면 아래로"], ["tap", "흰 줄이 가운데일 때 누르기"]];
  const ITEMS = [["v13_fish_bobber", "찌"], ["v13_fish_rod", "낚싯대"], ["v13_fish_species", "물고기"]];
  const NEW = {bg:1,rabbit:8,bobber:4,reel:4,ring:2,bar:1,fx:4};
  const OLD = {bg:1,bobber:4,rod:3,species:5,shadow:5,fx:1};
  const ROD_TIPS = [[.92,.25],[.14,.45],[.98,.30],[.92,.31],[.93,.24],[.96,.30],[.93,.02],[.96,.10]];
  const FLOAT_SPRITES = [[.50,.02,.825],[.65,.02,.83],[.49,.19,.74],[.81,.04,.50]];
  const assets = Object.keys(NEW).map(id => "v16_fish_" + id)
    .concat(Object.keys(OLD).map(id => "v13_fish_" + id), ["v10_cr_rabbit_right"]);
  let inputForRound = null;

  function en() { return window.I18N && I18N.lang() === "en"; }
  function tr(ko, english) { return en() ? english : ko; }
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(n,b));
  const mix = (a,b,p) => a + (b-a)*p;
  function image(id) {
    const im = window.ASSET_MANIFEST[id] && K.image(id);
    return im && im.ok ? im : null;
  }
  function frame(v, im, count, index, x, y, w, h, alpha = 1) {
    const sw = im.width/count;
    v.c.save(); v.c.globalAlpha = alpha; v.c.imageSmoothingEnabled = sw > w;
    v.c.drawImage(im, sw*(index%count), 0, sw, im.height, x-w/2,y-h/2,w,h);
    v.c.restore();
  }
  function art(v, name, index, x, y, w, h, alpha) {
    const fresh = NEW[name] && image("v16_fish_" + name);
    const im = fresh || (OLD[name] && image("v13_fish_" + name));
    if (!im) return false;
    frame(v,im,fresh ? NEW[name] : OLD[name],index,x,y,w,h,alpha);
    return true;
  }
  function panel(v, title, x, y, size, color) {
    K.label(v.c,title,x,y,{size, bg:"#113747", color:color || "#fff7de", border:false});
  }

  const card = {extraGame:true,soft:"dangjin",title:"왜목마을 낚시왕",rule:RULE,how:HOW,
    fact:FACT[0],icon:"v13_fish_bobber",steps:STEPS,items:ITEMS};
  L.playfield("fishing",card,assets.filter(id => window.ASSET_MANIFEST[id]).join(" "),function (lv,rng) {
    const goal = 3+lv, radius = RADIUS[lv], windowWidth = WINDOW[lv], centerWidth = windowWidth*.35;
    const book = [0,0,0,0,0], seedKind = Math.floor(rng()*5);
    const g = {t:0,dbg:{catches:[],trophies:0,timingMisses:0}};
    const input = inputForRound;
    let live = false, phase = "ready", age = 0, kind = 0, bite = 0;
    let fish = .5, ring = .5, velocity = 0, distance = START_DISTANCE, inside = false, reel = 0;
    let total = 0, trophy = false, taught = false, lesson = false, notice = null, noticeUntil = 0;

    function sound(name) { if (live) L.sfx(name); }
    function message(ko, english, seconds = 1.3) { notice = [ko, english]; noticeUntil = g.t+seconds; }
    function enter(next) { phase = next; age = 0; }
    function cast() {
      enter("cast"); kind = (seedKind + total) % book.length;
      bite = 3.35+rng()*.85; sound("whoosh");
    }
    function startReeling() {
      enter("reel"); fish = ring = .5; velocity = reel = 0;
      distance = START_DISTANCE; inside = true;
      lesson = !taught; taught = true; sound("splash");
    }
    function swim(t) {
      const a = t*(1.32+lv*.30);
      const route = [Math.sin(a), Math.tanh(2*Math.sin(a)),
        Math.sin(a)*.72-Math.abs(Math.sin(a*1.6))*.27,
        Math.asin(Math.sin(a*1.45))*.61, Math.sin(a+.7*Math.sin(2*a))];
      return .5+.345*route[kind];
    }
    function needle() { const p = age/SWEEP[lv] % 2; return p <= 1 ? p : 2-p; }
    function finish() {
      g.done = true; g.win = total >= goal;
      g.points = Math.round((850*total+150*g.dbg.trophies)/goal);
      const species = book.filter(Boolean).length;
      g.result = tr("도감 "+species+"종 · "+total+"마리를 관찰하고 놓아줬어요.",
        "Journal: "+species+" species · "+total+" fish observed and released.") + " " + tr(...FACT);
    }
    g.step = function (dt,k) {
      if (g.done) return;
      g.t += dt; age += dt;
      const tap = k.tap ?? !!input?.tap;
      const down = k.down ?? !!(input && (input.pointer !== null || input.space));
      if (input) input.tap = false;
      if (phase === "ready") {
        if (tap) cast();
      } else if (phase === "cast") {
        if (age >= CAST) { enter("wait"); sound("splash"); }
      } else if (phase === "wait") {
        if (tap) { message("아직 일러요! 다시 던져요", "Too soon! Casting again."); sound("miss"); cast(); }
        else if (age >= bite) { enter("dip"); sound("pop"); }
      } else if (phase === "dip") {
        if (tap) startReeling();
        else if (age > [1.55,1.12,.83][lv]) { message("놓쳤어요! 다시 던져요", "Missed it! Casting again."); sound("miss"); cast(); }
      } else if (phase === "reel") {
        fish = swim(age);
        velocity += ((down ? .96 : -.96)-velocity)*(1-Math.exp(-dt*7));
        ring = clamp(ring+velocity*dt,radius,1-radius);
        if ((ring === radius && velocity < 0) || (ring === 1-radius && velocity > 0)) velocity = 0;
        inside = Math.abs(fish-ring) <= radius;
        distance = Math.max(0,distance+dt*(inside ? -PULL[lv] : SLIP[lv]));
        if (inside) reel += dt*12;
        if (distance === 0) { enter("lift"); sound("tick"); }
        else if (distance >= BREAK_DISTANCE) {
          message("줄이 끊어졌어요! 다시 던져요", "The line broke! Casting again."); sound("miss"); cast();
        }
      } else if (phase === "lift" && tap) {
        const off = Math.abs(needle()-.5);
        if (off <= windowWidth/2) {
          trophy = off <= centerWidth/2;
          total++; book[kind]++;
          g.dbg.catches.push(+g.t.toFixed(2));
          if (trophy) g.dbg.trophies++;
          enter("land"); sound("splash"); sound(trophy ? "level" : "coin");
        } else {
          g.dbg.timingMisses++; distance = START_DISTANCE*.5; velocity = 0; lesson = false;
          enter("reel"); message("물고기가 멀어졌어요! 다시 끌어와요", "It slipped away! Reel it back in."); sound("miss");
        }
      } else if (phase === "land" && age >= 1.35) {
        if (total >= goal) return finish();
        enter("ready");
      }
      if (g.t >= LIMIT) finish();
    };
    g.bot = function (noise) {
      if (phase === "ready" || phase === "dip") return {tap:true};
      if (phase === "reel") {
        const aim = noise ? fish : swim(age+.115);
        return {down:aim > ring+velocity*.055};
      }
      if (phase === "lift") return {tap:Math.abs(needle()-.5) < (noise ? windowWidth : centerWidth)*.36};
      return {};
    };

    function drawReel(v,x,y,w) {
      const i = Math.floor(reel)%4;
      if (art(v,"reel",i,x,y,w,w*300/304)) return;
      const rod = image("v13_fish_rod");
      if (!rod) return;
      const f = [0,1,2,1][i], sourceWidth = rod.width/3;
      const left = [.405,.324,.25][f];
      v.c.drawImage(rod,sourceWidth*(f+left),rod.height*.69,sourceWidth*.29,rod.height*.255,x-20,y-17,43,37);
    }
    function drawRing(v,x,y,ry) {
      const c = v.c;
      c.save();
      if (inside) { c.shadowBlur = 14; c.shadowColor = "#8dff81"; }
      if (!art(v,"ring",inside ? 0 : 1,x,y,155,2*ry)) {
        c.strokeStyle = inside ? "#9aff82" : "#ff8b80"; c.lineWidth = 5;
        c.beginPath(); c.ellipse(x,y,76,ry,0,0,Math.PI*2); c.stroke();
      }
      c.restore();
    }
    function drawLift(v) {
      const im=image("v16_fish_bar"), width=660, height=width*240/1580, centerY=v.h*.70;
      const x=im?450-width/2+width*140/1580:180, w=im?width*1300/1580:540;
      const h=im?height*142/240:Math.min(59,v.h*.08), y=im?centerY-height*.018:centerY;
      if (!im) v.box(x-6,y-h/2-6,w+12,h+12,"#172935");
      v.box(x,y-h/2,w,h,"#633c31");
      v.box(x+w*(1-windowWidth)/2,y-h/2,w*windowWidth,h,"#f3ca61");
      v.box(x+w*(1-centerWidth)/2,y-h/2,w*centerWidth,h,"#72d895");
      const mark=clamp(x+w*needle()-3,x,x+w-6);
      v.box(mark,y-h/2,6,h,"#fff");
      if (im) frame(v,im,1,0,450,centerY,width,height);
    }
    g.draw = function (v) {
      live = true;
      const H = v.h, c = v.c, farX = 767, nearX = 404;
      const large = H > 950, z = large ? 1.23 : 1, size = large ? 30 : 24;
      const freshBg = image("v16_fish_bg"), oldBg = image("v13_fish_bg");
      if (freshBg || oldBg) frame(v,freshBg || oldBg,1,0,450,H/2,900,H);
      else v.box(0,0,900,H,"#23676d");
      const water=H*(freshBg ? .50 : .515), rabbitHeight=Math.min(H*.34,296), rabbitWidth=rabbitHeight*228/300;
      const rabbitX=180, rabbitTop=H*.43-rabbitHeight;
      const pose=phase==="cast"?age<WINDUP?1:2:phase==="dip"?3:
        phase==="reel"?4+Math.floor(reel)%2:phase==="lift"?6:phase==="land"?age<.52?6:7:0;
      const rabbitArt=freshBg && image("v16_fish_rabbit");
      const [tipU,tipV]=ROD_TIPS[pose];
      const tipX=rabbitArt ? rabbitX+(tipU-.5)*rabbitWidth : 392;
      const tipY=rabbitArt ? rabbitTop+tipV*rabbitHeight : H*.195;
      const handX=rabbitArt ? rabbitX+(pose===5?.21:.18)*rabbitWidth : 205;
      const handY=rabbitArt ? rabbitTop+rabbitHeight*.64 : H*.343;
      if (freshBg) {
        if (rabbitArt) frame(v,rabbitArt,8,pose,rabbitX,rabbitTop+rabbitHeight/2,rabbitWidth,rabbitHeight);
        else {
          const rabbit=image("v10_cr_rabbit_right");
          if (rabbit) frame(v,rabbit,1,0,rabbitX,H*.43-rabbitHeight/2,rabbitWidth,rabbitHeight);
        }
      }
      function line(x,y,thisTipX=tipX,thisTipY=tipY,slack=0) {
        c.save(); c.strokeStyle="#fff4da"; c.lineWidth=slack?2:3; c.beginPath(); c.moveTo(thisTipX,thisTipY);
        c.quadraticCurveTo((thisTipX+x)/2,(thisTipY+y)/2+slack,x,y); c.stroke(); c.restore();
      }
      function drawFloat(index,x,y,slack) {
        const im=image("v16_fish_bobber"), w=63, h=w*260/184;
        if (im) {
          const [u,tie,level]=FLOAT_SPRITES[index], top=y-level*h;
          line(x+(u-.5)*w,top+tie*h,tipX,tipY,slack);
          frame(v,im,4,index,x,top+h/2,w,h);
        } else {
          line(x,y,tipX,tipY,slack);
          art(v,"bobber",index,x,y,index===3?49:62,index===3?53:67);
        }
      }
      if (phase === "ready" && rabbitArt) {
        drawFloat(3,tipX+12,tipY+50,5);
      } else if (phase === "cast") {
        const p=clamp((age-WINDUP)/(CAST-WINDUP)), wind=clamp(age/WINDUP);
        const bx=mix(tipX,farX,p), by=mix(tipY,water,p)-H*.17*4*p*(1-p);
        if (image("v16_fish_bobber")) drawFloat(3,bx,by+52*(1-p),12*p);
        else {
          line(bx,by,rabbitArt?tipX:tipX-58*Math.sin(wind*Math.PI)*(1-p),rabbitArt?tipY:tipY-H*.04*Math.sin(wind*Math.PI),12*p);
          art(v,"bobber",3,bx,by,49,53);
        }
      } else if (phase === "wait" || phase === "dip") {
        const dip=phase==="dip", fake=!dip&&[.34,.69].some(f=>Math.abs(age-bite*f)<.20);
        const bx=farX+(fake?6*Math.sin(age*30):0);
        const by=water+(image("v16_fish_bobber")?0:dip?24:fake?8:0);
        drawFloat(dip?2:fake?1:0,bx,by,dip?0:22);
        if (!dip) art(v,"shadow",kind,mix(865,farX,clamp(age/bite)),water+66+7*Math.sin(age*4),114,59,.6);
        if (dip && age<.24) art(v,"fx",0,bx+32,water-19,70,59,.85);
        if (!dip && age<.25) art(v,"fx",1,bx,water-17+age*50,89,75,1-age*3);
      } else if (phase === "reel" || phase === "lift") {
        const x = distance <= START_DISTANCE ? mix(nearX,farX,distance/START_DISTANCE) :
          mix(farX,812,clamp((distance-START_DISTANCE)/(BREAK_DISTANCE-START_DISTANCE)));
        const depth=H*.29, base=H*.84, fy=base-fish*depth, ry=base-ring*depth;
        line(x,fy,tipX,tipY,phase==="reel"&&!inside?57:0);
        drawReel(v,handX,handY,rabbitWidth*.26);
        art(v,"species",kind,x,fy,111,64);
        if (phase==="reel") drawRing(v,x,ry,Math.max(28,depth*radius));
        panel(v,tr("여기까지!","Reel in here!"),nearX-109,H*.625,large?28:23);
        if (phase==="lift") drawLift(v);
        else {
          panel(v,Math.ceil(distance)+"m",x,Math.max(water+19,Math.min(fy,ry)-Math.max(33,depth*radius*.8)),size,
            inside?"#a8ff8e":"#ffd0a7");
        }
      } else if (phase === "land") {
        const p=clamp(age/.95), x=mix(nearX,306,p), y=mix(water,H*.27,p)-H*.19*4*p*(1-p);
        if (age<.63) art(v,"fx",1,nearX,water+20,137+age*40,102,1-age);
        if (age>.32 && age<.95 && image("v16_fish_fx")) {
          art(v,"fx",2,nearX,water-6,112+age*49,92,1-age);
        }
        if (rabbitArt && age<.87) line(x-40,y,tipX,tipY,8);
        art(v,"species",kind,x,y,154,95,1-.72*clamp((age-.87)/.5));
        if (trophy) art(v,"fx",3,x+80,y-42,76,64,.92);
      }
      v.hud(tr("도감 ","Journal ")+total+" / "+goal+"    ·    "+Math.max(0,Math.ceil(LIMIT-g.t))+tr("초","s"));
      book.forEach((n,i)=>{
        if (n) { art(v,"species",i,58+84*i,101*z,63,36); v.label(n,78+84*i,117*z,20); }
      });
      if (g.t<noticeUntil && notice) panel(v,tr(...notice),450,H*.18,size,"#ffdbb4");
      if (phase==="land") panel(v,trophy?tr("월척!","Trophy catch!"):tr("도감에 기록했어요!","Added to the journal!"),450,H*.31,size+4,"#ffe294");
      if (phase==="reel" && lesson && age<4.4) {
        panel(v,tr("초록 고리 안에 물고기를 넣으면 끌려와요!","Keep the fish inside the green ring to reel it in!"),450,H*.46,large?30:23);
      }
      const labels = {
        ready:["눌러서 찌 던지기","Tap to cast"], cast:["찌를 던져요","Casting"], wait:["찌가 흔들려도 기다려요","Wait for the float to sink"],
        dip:["쑥! 지금 눌러요","It sank! Tap now"], reel:["꾹 누르면 위로 · 떼면 아래로","Hold to rise · Release to descend"],
        lift:["흰 줄이 가운데일 때 눌러요","Tap when the white line is in the center"],
        land:["관찰한 물고기는 놓아줘요","Observe the fish, then release it"]
      };
      v.box(58,H-110*z,784,77*z,phase==="dip"||phase==="lift"?"#08755c":"#133548");
      v.label(tr(...labels[phase]),450,H-71*z,large?32:26);
    };
    return g;
  });

  const begin = MissionTemplates.lab_fishing;
  MissionTemplates.lab_fishing = function (api,cfg) {
    const input = {pointer:null,space:false,tap:false};
    inputForRound = input;
    try { begin(api,cfg); } finally { inputForRound = null; }
    const canvas = api.area.querySelector(".kit-canvas");
    function reset() { input.pointer=null; input.space=input.tap=false; }
    function enabled() { return !K.paused && !document.hidden; }
    canvas.onpointerdown = function (e) {
      if (!enabled() || e.button!==0 || input.pointer!==null) return;
      e.preventDefault();
      input.pointer=e.pointerId; if (!input.space) input.tap=true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    };
    canvas.onpointermove = null;
    canvas.onpointerup = function (e) { if (e.pointerId===input.pointer) input.pointer=null; };
    canvas.onpointercancel = canvas.onlostpointercapture = function (e) { if (e.pointerId===input.pointer) reset(); };
    function key(e) {
      if (["Escape","p","P","ㅔ"].includes(e.key)) { reset(); return; }
      if (e.code!=="Space" && e.key!==" ") return;
      if (e.type==="keyup") { input.space=false; return; }
      if (!enabled() || e.repeat || e.target.tagName==="BUTTON") return;
      e.preventDefault();
      if (input.pointer===null) input.tap=true;
      input.space=true;
    }
    function pauseClick(e) { if (e.target.closest(".pause-btn, .pause-go")) reset(); }
    const events=[[document,"keydown",key,true],[document,"keyup",key,true],[document,"click",pauseClick,true],
      [window,"blur",reset,false],[document,"visibilitychange",reset,false]];
    events.forEach(([node,type,fn,capture])=>node.addEventListener(type,fn,capture));
    api.cleanup(function () { reset(); events.forEach(([node,type,fn,capture])=>node.removeEventListener(type,fn,capture)); });
  };
})(LabKit,MissionKit);
