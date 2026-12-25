/* 태안 3판 · 화면 비율은 지역 판과 동일. 자동 검사도 같은 입력과 물리를 사용한다. */
(function () {
  "use strict";
  var K=MissionKit, L=LabKit, END=75, STEP=1/60;
  var D={speed:[0.39,0.53,0.69],interval:[2.9,2.15,1.53],goal:[12,21,29]};
  function game(lv,seed,noise){
    var rand=L.rng(seed),err=L.rng(seed+211),v=D.speed[lv],next=0;
    var a={v:v,t:0,count:0,goal:D.goal[lv],winds:[],jump:0,duck:false,rise:0,streak:0};
    for(var t=3;t<END-0.3;t+=D.interval[lv]+rand()*0.4){
      var high=rand()<0.5;
      a.winds.push({high:high,at:t,when:t-0.39+(noise?(err()-0.5)*0.68:0),
        wrong:noise && err()<0.12});
    }
    a.leap=function(){if(!a.jump && !a.duck)a.jump=STEP;};
    a.step=function(dt,auto){
      a.t+=dt;
      var o=a.winds[next];
      if(auto && o && !o.acted && a.t>=o.when){
        o.acted=true;
        if(o.high!==!!o.wrong)a.duck=true;
        else a.leap();
      }
      if(a.jump){
        a.jump+=dt;
        if(a.jump>=0.8)a.jump=0;
      }
      a.rise=a.jump*(0.8-a.jump)*1.25;
      if(!o)return;
      var d=(o.at-a.t)*v;
      // 바람이 몸을 통과하는 동안 계속 피해야 한다.
      if(Math.abs(d)<0.064 && (o.high ? !a.duck || a.jump : a.rise<0.105))o.hit=true;
      if(d>=-0.064)return;
      next++; if(auto)a.duck=false;
      if(o.hit){
        a.grade="miss"; a.msg=o.high?"높으면 숙여요":"낮으면 점프!"; a.streak=0;
      }else{
        a.count++; a.streak++; a.msg=a.streak+"번 연속 성공!";
        a.grade=a.streak>=3?"perfect":"great";
      }
    };
    return a;
  }
  L.checks.dune=function(noise,seed){
    return [0,1,2].map(function(lv){
      var a=game(lv,seed||7,noise);
      while(a.t<END) a.step(STEP,true);
      return {lv:lv,count:a.count,goal:a.goal,ok:a.count>=a.goal};
    });
  };
  function run(api,cfg){
    L.begin();
    var s=K.stage6(api,{aspect:0.5,aspectPhone:1.5,flexPhone:1.05}), fx=K.fx6(), lo=L.low(s,480);
    var a=game(L.lv(cfg),L.seed(),0), bot=L.bot(), acc=0, done=false;
    s.canvas.style.touchAction="none";
    s.onResize=lo.fit;
    var I=L.imgs("v12_rg_bg_taean_run v12_rg_crouch v12_rg_jump_up v12_rg_jump_fall v12_rg_run_1 v12_rg_run_2 v12_rg_run_3 v12_rg_run_4 v10_cr_bridge v10_fx_dust sea_gull_1 sea_gull_2");
    s.hudDefs([{id:"count",icon:"v10_fx_dust",text:""},{id:"time",icon:"v10_gi_hourglass",text:"75초"}]);
    function hud(){}
    function control(id,on){
      if(id==="duck")a.duck=on&&!K.paused;
      else if(on&&!K.paused){if(!a.jump&&!a.duck)L.sfx("jump");a.leap();}
    }
    function jump(on){control("jump",on);}
    api.cleanup(K.keys({_hold:true,ArrowDown:function(on){control("duck",on);},ArrowUp:jump," ":jump}));
    K.holdButtons(s.controls,[{id:"jump",label:"↑ 점프"},{id:"duck",label:"↓ 숙이기"}],control);
    api.say("모래바람 "+a.goal+"번 피하기! 낮으면 점프, 높으면 숙여요.","point");
    function update(dt){
      fx.update(dt);
      if(done || K.paused)return;
      acc+=dt;
      while(acc>=STEP && a.t<END){
        a.step(STEP,bot); acc-=STEP;
        if(a.msg){
          L.sfx(a.grade==="miss"?"miss":"coin");   // 12-25: 피함·부딪힘 소리
          fx.judge(s.W/2,s.H*0.28,a.grade||"great",a.msg);
          a.msg=""; a.grade="";
        }
      }
      hud();
      s.hudSet("time",Math.max(0,Math.ceil(END-a.t))+"초");
      s.hudSet("count",a.count+"/"+a.goal);
      if(a.t>=END){
        done=true;
        L.result("신두리 해안사구는 우리나라에서 가장 큰 해안 모래언덕이에요. 모래언덕은 보호해야 해서 탐방로로만 다녀요.");
        L.end(api,fx,s,a.count*700/a.goal,"모래바람 "+a.count+"번 피했어요!",a.count>=a.goal?"clear":"good");
      }
    }
    function draw(){
      var c=lo.ctx,w=lo.W,h=lo.H,u=Math.min(w,h);
      var y=h*0.72,x=w*0.24,bg=I("v12_rg_bg_taean_run"),wood=I("v10_cr_bridge");
      if(bg.ok)c.drawImage(bg,0,44,592,854,0,0,w,h);
      L.put(c,I("sea_gull_"+(1+Math.floor(a.t*4)%2)),w*(1.1-(a.t*0.08)%1.2),h*0.21,u*0.09);
      var step=Math.round(u*0.18);
      if(wood.ok)for(var j=-Math.floor(a.t*a.v*u%step);j<w;j+=step)
        c.drawImage(wood,wood.width*0.27,wood.height*0.14,wood.width*0.46,wood.height*0.72,j,y,step+1,u*0.135);
      var pose=a.jump?(a.jump<0.4?"jump_up":"jump_fall"):a.duck?"crouch":"run_"+(1+Math.floor(a.t*12)%4);
      L.put(c,I("v12_rg_"+pose),x,y+u*(0.01-a.rise),u*0.16,a.duck&&!a.jump?u*0.09:u*0.17);
      var cue="";
      a.winds.forEach(function(o){
        var dx=(o.at-a.t)*a.v,px=x+dx*u;
        if(px< -u*0.15 || px>w+u*0.15)return;
        var py=y-(o.high?0.115:0)*u;
        for(var i=2;i>=0;i--)
          L.put(c,I("v10_fx_dust"),px+i*u*0.044,py+Math.sin(a.t*11+i)*u*0.009,u*0.13,u*0.103,{alpha:1-i*0.27});
        if(o.at-a.t>0 && o.at-a.t<[1.2,0.9,0.62][L.lv(cfg)])cue=o.high?"↓ 숙여요!":"↑ 점프!";
      });
      lo.show(s.ctx);
      if(cue)L.text(s.ctx,cue,s.W/2,s.H*0.42,Math.max(20,Math.min(s.H,s.W)*0.055),"#FFF699");
      fx.draw(s.ctx);
    }
    if(K.ff()) K.fastForward(update,K.ff());
    var loop=K.loop(function(dt){update(dt); draw();});
    api.cleanup(function(){loop.stop();});
  }
  (window.MissionTemplates=window.MissionTemplates||{}).lab_dune=run;
})();
