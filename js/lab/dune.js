/* 태안 3판 · 화면 비율은 지역 판과 동일. 자동 검사도 같은 입력과 물리를 사용한다. */
(function () {
  "use strict";
  var K=MissionKit, L=LabKit, END=75, STEP=1/60;
  var D={speed:[0.49,0.64,0.78],interval:[3.55,2.92,2.38],tolerance:[24,15,9],goal:[8,14,20]};
  var gravity=1.85, launch=0.88, rad=Math.PI/180;
  // 썰매와 지면의 위치는 같은 거리 단위를 쓴다. 높이는 아래쪽이 양수다.
  function ground(x){return 0.13*x+0.084*Math.sin(4*x)+0.033*Math.sin(7.1*x);}
  function slope(x){return Math.atan(0.13+0.336*Math.cos(4*x)+0.2343*Math.cos(7.1*x))/rad;}
  function height(y,t){return y-launch*t+gravity*t*t/2;}
  function landing(x,y,v){
    var t=0.45;
    while(t<1.6 && height(y,t)<ground(x+v*t))t+=STEP;
    return slope(x+v*t);
  }
  function game(lv,seed,noise){
    var rand=L.rng(seed),err=L.rng(seed+211),v=D.speed[lv],next=0;
    var a={x:0,y:ground(0),t:0,count:0,goal:D.goal[lv],angle:slope(0),shells:[],jump:0,
      carry:false,streak:0,left:false,right:false,lock:0};
    for(var t=2.2;t<END-1.6;t+=D.interval[lv]+rand()*0.32){
      var x=t*v;
      a.shells.push({x:x+v*0.46,y:height(ground(x),0.46),start:t,
        when:t+(noise?(err()-0.5)*0.48:0),bias:noise?(err()-0.5)*26:0});
    }
    a.takeoff=function(){
      if(a.jump || a.lock>0 || a.t>=END)return;
      a.jump=STEP; a.from=a.y; a.angle=-17;
      a.target=landing(a.x,a.y,v);
    };
    a.step=function(dt,auto){
      var item=a.shells[next];
      if(auto && item && a.t>=item.when){
        a.takeoff(); a.aim=a.target+item.bias; next++;
      }
      a.t+=dt; a.x+=dt*v; a.lock-=dt;
      if(!a.jump){a.y=ground(a.x); a.angle=slope(a.x); return;}
      a.y=height(a.from,a.jump);
      var turn=auto?L.clamp((a.aim-a.angle)/2,-1,1):Number(a.right)-Number(a.left);
      a.angle=L.clamp(a.angle+turn*dt*102,-48,48);
      a.shells.forEach(function(o){
        if(!o.taken && Math.abs(o.x-a.x)<0.073 && Math.abs(o.y-a.y)<0.072){
          o.taken=true; a.carry=true;
        }
      });
      a.jump+=dt;
      if(a.y<ground(a.x))return;
      a.y=ground(a.x); a.jump=0;
      var gap=Math.abs(a.angle-slope(a.x));
      if(gap>D.tolerance[lv]){
        a.streak=0; a.grade="miss"; a.msg=a.angle>slope(a.x)?"앞을 더 들어요":"앞을 더 내려요"; a.lock=0.38;
      }else if(a.carry){
        a.count++; a.streak++; a.grade=gap<5?"perfect":"great"; a.msg=a.streak+"번 연속 착지!";
      }else{a.grade="good"; a.msg="이번엔 조개도!";a.streak=0;}
      a.carry=false; a.angle=slope(a.x);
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
    var I=L.imgs("v12_rg_bg_taean_run v12_rg_crouch v12_cr_log v12_mud_shells sea_gull_1 sea_gull_2");
    s.hudDefs([{id:"count",icon:"v12_mud_shells",text:""},{id:"time",icon:"v10_gi_hourglass",text:"75초"}]);
    function hud(){}
    function control(id,on){
      if(id==="jump"){if(on && !K.paused)a.takeoff();}
      else a[id]=on;
    }
    function jump(){control("jump",true);}
    api.cleanup(K.keys({_hold:true,ArrowLeft:function(on){control("left",on);},
      ArrowRight:function(on){control("right",on);},ArrowUp:function(on){if(on)jump();}," ":function(on){if(on)jump();}}));
    K.holdButtons(s.controls,[{id:"left",label:"앞 들기"},{id:"jump",label:"점프"},{id:"right",label:"앞 내리기"}],control);
    s.canvas.onpointerdown=jump;
    api.say("조개 "+a.goal+"개 목표! 점프한 뒤 비탈 각도에 맞춰요.","point");
    var strip=document.createElement("canvas"),key="";
    // 기존 태안 그림 아래쪽의 모래만 잘라, 굴곡에 맞춰 세로 띠로 이어 붙인다.
    function sand(c,w,h,u){
      var im=I("v12_rg_bg_taean_run");
      if(!im.ok)return;
      if(key!==w+":"+h){
        key=w+":"+h; strip.width=Math.round(u*1.5); strip.height=h;
        strip.getContext("2d").drawImage(im,4,613,730,315,0,0,strip.width,h);
      }
      c.drawImage(im,0,44,592,466,0,0,w,h);
      for(var j=0;j<w;j+=2){
        var x=a.x+(j-w*0.28)/u, y=h*0.61+(ground(x)-ground(a.x))*u;
        var col=(Math.floor(x*u)%strip.width+strip.width)%strip.width;
        if(col>=strip.width-1)col=strip.width-2;
        c.drawImage(strip,col,0,2,h,j,Math.round(y),2,h);
      }
    }
    function update(dt){
      fx.update(dt);
      if(done || K.paused)return;
      acc+=dt;
      while(acc>=STEP && a.t<END){
        a.step(STEP,bot); acc-=STEP;
        if(a.msg){
          fx.judge(s.W/2,s.H*0.28,a.grade||"great",a.msg);
          a.msg=""; a.grade="";
        }
      }
      hud();
      s.hudSet("time",Math.max(0,Math.ceil(END-a.t))+"초");
      s.hudSet("count",a.count+"/"+a.goal);
      if(a.t>=END){
        done=true;
        L.end(api,fx,s,a.count*700/a.goal,"조개를 담아 착지한 횟수 "+a.count+"번",a.count>=a.goal?"clear":"good");
      }
    }
    function draw(){
      var c=lo.ctx,w=lo.W,h=lo.H,u=Math.min(w,h);
      sand(c,w,h,u);
      L.put(c,I("sea_gull_"+(1+Math.floor(a.t*4)%2)),w*(1.1-(a.t*0.08)%1.2),h*0.21,u*0.09);
      var x=w*0.28,y=h*0.61+(a.y-ground(a.x))*u,upcoming;
      a.shells.forEach(function(o){
        if(o.taken)return;
        if(!upcoming && o.x>a.x)upcoming=o;
        var sx=x+(o.x-a.x)*u;
        if(sx<-u*0.1||sx>w+u*0.1)return;
        L.put(c,I("v12_mud_shells"),sx,h*0.61+(o.y-ground(a.x))*u+u*0.014,u*0.12);
      });
      c.save(); c.translate(x,y); c.rotate(a.angle*rad);
      L.put(c,I("v12_cr_log"),0,u*0.03,u*0.24,u*0.063);
      L.put(c,I("v12_rg_crouch"),0,-u*0.008,u*0.13);
      if(a.carry)L.put(c,I("v12_mud_shells"),-u*0.075,-u*0.03,u*0.074);
      c.restore();
      lo.show(s.ctx);
      var font=Math.max(15,Math.min(s.H,s.W)*0.04);
      if(a.jump){
        var close=Math.abs(a.angle-a.target)<=D.tolerance[L.lv(cfg)];
        L.text(s.ctx,"썰매 "+Math.round(a.angle)+"°   비탈 "+Math.round(a.target)+"°",s.W/2,s.H*0.79,font,close?"#B6FF94":"#FFFFFF");
        L.text(s.ctx,close?"좋아요!":a.angle>a.target?"◀ 앞 들기":"앞 내리기 ▶",s.W/2,s.H*0.86,font);
      }else if(upcoming && Math.abs(upcoming.start-a.t)<0.26)
        L.text(s.ctx,"지금 점프!",s.W/2,s.H*0.8,font*1.25,"#FFEA7B");
      fx.draw(s.ctx);
    }
    if(K.ff()) K.fastForward(update,K.ff());
    var loop=K.loop(function(dt){update(dt); draw();});
    api.cleanup(function(){loop.stop();});
  }
  (window.MissionTemplates=window.MissionTemplates||{}).lab_dune=run;
})();
