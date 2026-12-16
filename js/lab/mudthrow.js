/* 보령. 손을 원점으로 각도와 거리를 정하고, 착지 순간의 위치로 판정한다. */
(function () {
  "use strict";
  var K = MissionKit, L = LabKit, end = 70;
  var goods = [
    ["김","김 · 대천김","v12_mud_gim_bundle"],
    ["키조개","키조개 · 오천항이 전국 생산량의 60%","v12_mud_tgt_kijogae"],
    ["꽃게","꽃게","v12_mud_tgt_crab"],
    ["굴","굴 · 천북굴","tgt_drum"],
    ["주꾸미","주꾸미","tgt_drum"],
    ["황금 풍선","","balloon_gold"]
  ];
  function ground(a,d) {
    var r = 0.2 + 0.51*d;
    return { x:0.5 + 0.82*r*Math.sin(a), y:0.89 - r*Math.cos(a) };
  }
  function arc(a,d,t) {
    var p = ground(a,d);
    return { x:0.5+(p.x-0.5)*t, y:0.89+(p.y-0.89)*t-0.72*t*(1-t) };
  }
  var D={charge:[1.32,1.07,0.88], speed:[0.95,1.55,2.1], need:[600,800,1000],
    drift:[0.045,0.096,0.135], angle:[0.19,0.145,0.112], distance:[0.125,0.096,0.073]};
  function sim(lv,seed) {
    var rnd=L.rng(seed), charge=D.charge[lv], speed=D.speed[lv];
    var g={ t:0,a:0,d:0,held:false,points:0,bag:{},chain:0,hits:0,targets:[],need:D.need[lv] };
    [-0.83,-0.43,0,0.43,0.83,0].forEach(function (a,i) {
      g.targets.push({ base:a, d:[0.7,0.3,0.6,0.3,0.7,1][i], phase:rnd()*6.28, id:i, until:0 });
    });
    function angle(o,t) {
      return o.base + Math.sin(t*speed+o.phase)*(o.id===5 ? 0.52 : D.drift[lv]);
    }
    g.start=function () {
      if (!g.ball && !g.held && g.t<end) { g.held=true; g.d=0; }
    };
    function flight(d) { return 0.44+0.34*d; }
    g.release=function () {
      if (!g.held) return;
      g.held=false;
      g.ball={ a:g.a,d:g.d,t:0,life:flight(g.d) };
    };
    var aim,wait=1,index=0;
    g.bot=function (noise) {
      if (g.t<wait || g.ball || g.t>=end) return;
      if (!g.held) {
        var o=g.targets[index++%6], err=function () { return (rnd()*2-1)*noise; };
        aim={ d:L.clamp(o.d+err()*0.09/charge,0,1), a:angle(o,g.t+o.d*charge+flight(o.d))+err()*0.14 };
        g.start();
      }
      g.a+=L.clamp(aim.a-g.a,-0.16,0.16);
      if (g.d>=aim.d) { g.release(); wait=g.t+1.33; }
    };
    g.step=function (dt) {
      g.t+=dt;
      if (g.held) g.d=Math.min(1,g.d+dt/charge);
      g.targets.forEach(function(o){ o.a=angle(o,g.t); });
      var b=g.ball;
      if (!b || (b.t+=dt)<b.life) return;
      var best=1, nearest=Infinity;
      g.targets.forEach(function(o){
        if (o.until>g.t) return;
        var dist=Math.pow((b.a-o.a)/D.angle[lv],2)+Math.pow((b.d-o.d)/D.distance[lv],2);
        if(dist<nearest){
          nearest=dist;
          b.hint=Math.abs(b.d-o.d)>Math.abs(b.a-o.a)*0.65 ?
            (b.d<o.d?"조금 더 길게!":"조금 더 짧게!") : (b.a<o.a?"오른쪽으로!":"왼쪽으로!");
        }
        if (dist<best) { best=dist; b.hit=o; }
      });
      g.ball=null; g.splash=b; b.when=g.t;
      if (b.hit) {
        b.hit.until=g.t+1.25;
        g.chain++;
        b.perfect=best<0.18;
        if (b.hit.id<5 && !g.bag[b.hit.id]){
          g.bag[b.hit.id]=true;
          b.complete=Object.keys(g.bag).length===5;
        }
        b.pt=b.hit.id===5 ? 90 : 40;
        if(b.complete)b.pt+=50;
        if(g.chain%3===0)b.pt+=10;
        g.points+=b.pt; g.hits++;
      } else g.chain=0;
      return b;
    };
    g.done=function(){ return g.t>=end && !g.ball; };
    return g;
  }
  L.checks.mudthrow=function(noise,seed) {
    return [0,1,2].map(function(lv){
      var g=sim(lv,seed||7);
      while(!g.done()){ g.bot(noise||0); g.step(1/60); }
      return {lv:lv,points:g.points,ok:g.points>=g.need};
    });
  };
  function run(api,cfg) {
    L.begin();
    var g=sim(L.lv(cfg),L.seed()),bot=L.bot(),fx=K.fx6(),over=false;
    var s=K.stage6(api,{aspect:0.62,aspectPhone:1.35,flex:1,flexPhone:1.3});
    var I=L.imgs("mud_festival_bg v12_mt_mud_1 v12_mt_mud_2 v12_mt_mud_3 v12_mt_arrow_s v12_mt_arrow_l v12_mt_splat_1 v12_mt_splat_2 v12_mt_splat_3 v12_mt_splat_4 v12_mt_drops gi_star ring_yellow hand_hold hand_wind hand_throw hand_release "+goods.map(function(q){return q[2];}).join(" "));
    s.hudDefs([{id:"pts",icon:"v10_gi_star",text:"0"},{id:"clock",icon:"v10_gi_hourglass",text:"70초"},{id:"bag",icon:"v10_gi_basket",text:"0/5"}]);
    var turn=0,drag=null;
    function input(id,on) {
      if (K.paused || over) { turn=0; g.held=false; return; }
      if (id==="fire") { if(on) g.start(); else g.release(); }
      else turn=on ? (id==="l"?-1:1) : 0;
    }
    api.cleanup(K.keys({_hold:true,ArrowLeft:function(v){input("l",v);},ArrowRight:function(v){input("r",v);}," ":function(v){input("fire",v);}}));
    K.holdButtons(s.controls,[{id:"l",label:"◀"},{id:"fire",label:"던지기",cls:"wide"},{id:"r",label:"▶"}],input);
    function steer(e) {
      if (drag!==e.pointerId || K.paused) return;
      var p=s.toLocal(e);
      g.a=L.clamp(Math.atan2((p.x/s.W-0.5)/0.82,Math.max(0.09,0.89-p.y/s.H)),-1,1);
    }
    s.canvas.style.touchAction="none";
    s.canvas.onpointerdown=function(e){
      if (drag!==null || g.ball || K.paused) return;
      drag=e.pointerId; s.canvas.setPointerCapture(drag); steer(e); g.start();
    };
    s.canvas.onpointermove=steer;
    s.canvas.onpointerup=function(e){ if(drag===e.pointerId){ steer(e); drag=null; input("fire",false); } };
    s.canvas.onpointercancel=function(){ drag=null; g.held=false; };
    function update(dt) {
      fx.update(dt);
      if(over) return;
      if(bot) g.bot(0);
      g.a=L.clamp(g.a+turn*dt*1.25,-1,1);
      var b=g.step(dt);
      if(b){
        var p=ground(b.a,b.d);
        fx.judge(s.W/2,s.H*0.13,b.hit ? b.perfect?"perfect":"great":"miss",b.hit?(b.complete?"다섯 가지 완성!":g.chain>=2?g.chain+"연속!":""):b.hint);
        if(b.hit) fx.pop(L.clamp(p.x,0.13,0.87)*s.W,p.y*s.H,"+"+b.pt,"#FFF296");
      }
      s.hudSet("pts",g.points+"/"+g.need);
      s.hudSet("clock",Math.max(0,Math.ceil(end-g.t))+"초");
      s.hudSet("bag",Object.keys(g.bag).length+"/5");
      if(g.done()){
        over=true; fx.judge(s.W/2,s.H*0.4,g.points>=g.need?"clear":"good");
        api.later(function(){
          api.finish(Math.min(1000,Math.round(700*g.points/g.need)));
          var box=document.querySelector(".lab-done .bubble");
          if(!box) return;
          box.style.cssText="white-space:pre-line;font-size:clamp(12px,2vmin,20px);padding-inline:5px";
          box.textContent=Object.keys(g.bag).map(function(i){return goods[i][1];}).join("\n") || "과녁에 거리를 맞춰 봐요!";
        },1300);
      }
    }
    function draw(){
      var c=s.ctx,w=s.W,h=s.H,u=Math.min(w,h),im=I("mud_festival_bg"),b=g.ball;
      var kick=b?Math.max(0,1-b.t/0.18):0, pull=g.held?1-Math.pow(1-g.d,3):0;
      c.save(); c.translate(0,-h*0.008*Math.sin(kick*Math.PI));
      if(im.ok) {
        var crop=Math.min(im.width-8,(im.height-8)*w/h);
        L.bg(c,im,(im.width-crop)/2,4,crop,im.height-8,0,0,w,h+8);
      }
      c.imageSmoothingEnabled=false;
      g.targets.forEach(function(o){
        var q=goods[o.id],p=ground(o.a,o.d),age=1.25+g.t-o.until;
        var size=Math.min(w*0.138,h*0.158)*(1.18-o.d*0.36);
        if(age>0.35 && age<1.05) return;
        var k=age<0.35?1-age/0.35:L.clamp((age-1.05)*5,0,1);
        L.put(c,I(q[2]),w*p.x,h*p.y+size*0.42,size*k,null,{rot:age<0.35?Math.sin(age*45)*k*0.32:0});
        if(k>0.9) L.text(c,(o.id===5?"":q[0]+" ")+Math.round(o.d*10)+"m",w*p.x,h*p.y+size*0.55,Math.max(12,u*0.029));
      });
      var d=g.held?g.d:0.7;
      if(!b && !over){
        for(var i=1;i<15;i++){
          var a=arc(g.a,d,i/15);
          L.put(c,I("gi_star"),a.x*w,a.y*h,Math.max(7,u*0.02));
        }
        var land=ground(g.a,d),tip=arc(g.a,Math.max(0.32,d),0.29);
        var arrow=Math.atan2((tip.y-0.89)*h,(tip.x-0.5)*w)+Math.PI;
        L.put(c,I(g.held?"v12_mt_arrow_l":"v12_mt_arrow_s"),tip.x*w,tip.y*h+u*0.018,u*0.076,null,{rot:arrow});
        L.put(c,I("ring_yellow"),land.x*w,land.y*h+u*0.025,u*0.078,u*0.05);
        if(g.held) L.text(c,(10*d).toFixed(1)+"m",w*0.68,h*0.82,u*0.044,"#FFEF68");
      }
      if(b){
        var t=Math.max(0,(b.t-0.055)/(b.life-0.055)),pt=arc(b.a,b.d,t);
        var heading=Math.atan2((ground(b.a,b.d).y-0.89-0.72*(1-2*t))*h,(pt.x-0.5)*w/Math.max(t,0.001));
        L.put(c,I("v12_mt_mud_"+(1+Math.min(2,Math.floor(t*3)))),pt.x*w,pt.y*h+u*0.04,u*(0.19-0.09*t),null,{rot:heading});
      }
      if(g.splash){
        var f=g.splash,age=(g.t-f.when)/0.53,loc=ground(f.a,f.d);
        if(age<0.45) L.put(c,I("v12_mt_drops"),loc.x*w,loc.y*h,u*age*0.7,null,{alpha:1-age});
        if(age<1) L.put(c,I("v12_mt_splat_"+(1+Math.floor(age*4))),loc.x*w,loc.y*h+u*0.08,u*0.31*(1-Math.pow(1-age,5)),null,{alpha:1-age});
      }
      var hand=g.held?"hand_wind":kick?"hand_throw":b?"hand_release":"hand_hold";
      L.put(c,I(hand),w*0.5+u*0.05,h+u*(0.06*pull-0.055*kick),u*0.23,null,{rot:g.a*0.24+pull*0.18});
      c.restore(); fx.draw(c);
    }
    if(K.ff()) K.fastForward(update,K.ff());
    var loop=K.loop(function(dt){update(dt);draw();});
    api.cleanup(function(){loop.stop();});
    api.say("점선을 움직이고, 거리가 맞으면 놓아요!","point");
  }
  (window.MissionTemplates=window.MissionTemplates||{}).lab_mudthrow=run;
})();
