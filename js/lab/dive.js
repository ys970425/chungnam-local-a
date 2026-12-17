/* 보령 2판 · 화면 비율은 지역 판과 동일. 자동 검사도 같은 입력과 물리를 사용한다. */
(function () {
  "use strict";
  var K=MissionKit, L=LabKit, END=75, STEP=1/60;
  var D={air:[12,9,7.2], hazards:[2,3,4],speed:[0.65,0.92,1.2],goal:[12,18,23]};
  var top=0.2, bottom=0.89;
  function game(lv,seed,noise){
    var rng=L.rng(seed),err=L.rng(seed+41),capacity=D.air[lv],wait=0;
    var a={t:0,x:0.5,y:top,vx:0,vy:0,air:capacity,bag:0,count:0,goal:D.goal[lv],
      hazards:[],shells:[],keys:{},cool:0,slow:0,turn:0};
    for(var i=0;i<5;i++)a.shells.push({x:0.11+i*0.195,ready:0});
    for(i=0;i<D.hazards[lv];i++){
      a.hazards.push({net:i%2===1,y:0.34+0.43*i/(D.hazards[lv]-1),phase:rng()*6.28});
    }
    function plan(){
      if(wait>a.t)return;
      wait=a.t+(noise?0.18+0.56*err():0.08);
      var nearest=a.shells.filter(function(o){return o.ready<=a.t;})
        .sort(function(p,q){return Math.abs(p.x-a.x)-Math.abs(q.x-a.x);})[0];
      var rise=a.bag>=2 || !nearest || a.air<2.7;
      a.target={x:rise?a.x:nearest.x,y:rise?top:bottom};
      if(noise)a.target.x+=0.15*(err()-0.5);
    }
    a.step=function(dt,auto){
      a.t+=dt; a.slow-=dt; a.cool-=dt;
      if(auto)plan();
      var dx=+!!a.keys.ArrowRight-!!a.keys.ArrowLeft, dy=+!!a.keys.ArrowDown-!!a.keys.ArrowUp;
      if(a.target){
        dx=L.clamp((a.target.x-a.x)*14,-1,1);
        dy=L.clamp((a.target.y-a.y)*14,-1,1);
      }
      var v=a.slow>0?0.17:0.43;
      a.vx+=(dx*v-a.vx)*dt*13; a.vy+=(dy*v-a.vy)*dt*13;
      a.x=L.clamp(a.x+a.vx*dt,0.055,0.945);
      a.y=L.clamp(a.y+a.vy*dt,top,bottom);
      a.hazards.forEach(function(o,i){
        o.x=0.5+0.412*Math.sin(a.t*D.speed[lv]*(i%2?0.62:1)+o.phase);
        if(a.cool>0 || Math.abs(o.x-a.x)>(o.net?0.123:0.082) || Math.abs(o.y-a.y)>0.057)return;
        a.cool=1.05; a.slow=o.net?0.82:0.32;
        a.air-=o.net?0.35:1.1; a.grade="miss"; a.msg=o.net?"그물! 잠깐 느려져요":"해파리! 숨이 줄어요";
      });
      if(a.y<=top+0.01){
        if(a.bag){a.count+=a.bag; a.msg="키조개 +"+a.bag; a.grade="perfect";}
        a.bag=0; a.air=capacity;
      }else a.air-=dt;
      if(a.air<=0){
        a.air=capacity; a.bag=0; a.y=top; a.vy=0; a.target=null; a.cool=1;
        a.msg="숨을 고르고 다시!"; a.grade="miss";
      }
      a.shells.forEach(function(o){
        if(a.bag>=2 || a.y<bottom-0.05 || o.ready>a.t || Math.abs(a.x-o.x)>0.061){o.progress=0;return;}
        o.progress=(o.progress||0)+dt;
        if(o.progress>=0.24){
          a.bag++; o.ready=a.t+5; o.progress=0;
          a.msg=a.bag===2?"두 개 완성!":"키조개 +1";
        }
      });
    };
    return a;
  }
  L.checks.dive=function(noise,seed){
    return [0,1,2].map(function(lv){
      var a=game(lv,seed||7,noise);
      while(a.t<END) a.step(STEP,true);
      return {lv:lv,count:a.count,goal:a.goal,ok:a.count>=a.goal};
    });
  };
  function run(api,cfg){
    L.begin();
    var s=K.stage6(api,{aspect:1.25,aspectPhone:1.5,vh:0.76}), fx=K.fx6(), lo=L.low(s,480);
    var a=game(L.lv(cfg),L.seed(),0), bot=L.bot(), acc=0, done=false;
    s.canvas.style.touchAction="none";
    s.onResize=lo.fit;
    var I=K.sprites(["jellyfish","v12_gf_net","v12_mud_kijogae","v10_sea_deep","v10_sea_shallow",
      "v10_sea_fishboat","v10_sea_fish","v10_cr_rabbit_down","v10_cr_rabbit_up","v10_cr_rabbit_left",
      "v10_cr_rabbit_right","v10_px_sea_foamband","v12_rg_bg_boryeong_run","v12_cr_dirt","v12_irr_drop"]);
    s.hudDefs([{id:"count",icon:"v12_mud_kijogae",text:""},{id:"air",icon:"v12_irr_drop",text:""},
      {id:"bag",icon:"v10_gi_basket",text:""},{id:"time",icon:"v10_gi_hourglass",text:"75초"}]);
    function hud(){
      s.hudSet("air","숨 "+Math.ceil(a.air)+"초",a.air<3?"warn":"");
      s.hudSet("bag",a.bag+"/2");
    }
    function key(on,e){a.keys[e.key]=on;if(on)a.target=null;}
    api.cleanup(K.keys({_hold:true,ArrowLeft:key,ArrowRight:key,ArrowUp:key,ArrowDown:key}));
    function aim(e){
      if(K.paused || done)return;
      var p=s.toLocal(e);
      a.target={x:p.x/s.W,y:L.clamp(p.y/s.H,top,bottom)};
    }
    s.canvas.onpointerdown=function(e){s.canvas.setPointerCapture(e.pointerId);aim(e);};
    s.canvas.onpointermove=function(e){if(s.canvas.hasPointerCapture(e.pointerId))aim(e);};
    K.holdButtons(s.controls,[{id:"up",label:"수면으로",cls:"wide"}],function(id,on){
      if(on&&!K.paused)a.target={x:a.x,y:top};
    });
    api.say("두 개까지 담고 물 위로! 목표 "+a.goal+"개","point");
    var scene=document.createElement("canvas"); scene.width=0;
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
        L.result("키조개는 오천항이 전국 생산량의 60%예요.");
        L.end(api,fx,s,a.count*700/a.goal,"키조개 "+a.count+"개를 배에 담았어요!",a.count>=a.goal?"clear":"good");
      }
    }
    function draw(){
      var c=lo.ctx,w=lo.W,h=lo.H,u=Math.min(w,h);
      if(!K.waiting && (scene.width!==w || scene.height!==h)){
        scene.width=w; scene.height=h;
        var ctx=scene.getContext("2d"),sky=I.v12_rg_bg_boryeong_run;
        if(sky.ok)ctx.drawImage(sky,0,0,sky.width*0.795,sky.height*0.32,0,0,w,h*0.21);
        L.put(ctx,I.v10_sea_shallow,w/2,h*0.51,w,h*0.31);
        L.put(ctx,I.v10_sea_deep,w/2,h,w,h*0.5);
        L.put(ctx,I.v12_cr_dirt,w/2,h*1.1,w,h*0.19);
        L.put(ctx,I.v10_px_sea_foamband,w/2,h*0.22,w,h*0.045);
      }
      if(!scene.width)return;
      c.drawImage(scene,0,0);
      L.put(c,I.v10_sea_fishboat,w*0.5,h*0.21+Math.sin(a.t*2)*2,u*0.21);
      for(var i=0;i<4;i++)L.put(c,I.v10_sea_fish,((i*0.31+a.t*0.045)%1.15-0.08)*w,h*(0.39+i*0.121),u*0.085,null,{alpha:0.52});
      a.shells.forEach(function(o){
        var z=L.clamp((a.t-o.ready)*5,0,1);
        L.put(c,I.v12_mud_kijogae,o.x*w,h*0.936,u*(0.137+o.progress*0.09)*z);
      });
      a.hazards.forEach(function(o){
        L.put(c,I[o.net?"v12_gf_net":"jellyfish"],o.x*w,o.y*h+u*0.068,u*(o.net?0.19:0.136),u*0.138);
      });
      var face=Math.abs(a.vx)>Math.abs(a.vy)?(a.vx<0?"left":"right"):(a.vy<0?"up":"down");
      if(a.y>top+0.045)for(i=0;i<3;i++){
        var t=(a.t+i/3)%1;
        L.put(c,I.v12_irr_drop,a.x*w+u*(0.053+0.016*Math.sin(t*6)),a.y*h-t*u*0.2,u*0.026,null,{alpha:1-t});
      }
      L.put(c,I["v10_cr_rabbit_"+face],a.x*w,a.y*h+u*0.066,u*0.127,null,{rot:a.vx*0.55,alpha:a.slow>0?0.65:1});
      lo.show(s.ctx);
      if(a.air<3 || a.bag===2)L.text(s.ctx,"↑ 수면으로",s.W/2,s.H*0.145,Math.max(16,s.W*0.044),"#FFEF84");
      fx.draw(s.ctx);
    }
    if(K.ff()) K.fastForward(update,K.ff());
    var loop=K.loop(function(dt){update(dt); draw();});
    api.cleanup(function(){loop.stop();});
  }
  (window.MissionTemplates=window.MissionTemplates||{}).lab_dive=run;
})();
