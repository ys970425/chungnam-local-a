/* 공주 2판 · 화면 비율은 지역 판과 동일. 자동 검사도 같은 입력과 물리를 사용한다. */
(function () {
  "use strict";
  var K=MissionKit, L=LabKit, END=75, STEP=1/60;
  var D={fall:[2.1,1.55,1.16],gap:[0.71,0.52,0.39],risk:[0.12,0.21,0.29],
    reach:[0.105,0.085,0.068],goal:[22,40,56]};
  function game(lv,seed,noise){
    var rand=L.rng(seed),err=L.rng(seed+71),fall=D.fall[lv],gap=D.gap[lv];
    var a={t:0,x:0.5,count:0,goal:D.goal[lv],charge:0,held:false,ready:0,
      shake:0,fruit:[],reach:D.reach[lv],left:false,right:false,target:null};
    a.amount=function(){return a.charge>=1?6:a.charge>=0.5?4:2;};
    a.hold=function(on){
      if(on){a.held=true;return;}
      if(!a.held)return;
      a.held=false;
      if(a.t<a.ready){a.charge=0;return;}
      var n=a.amount();
      a.shake=n/6; a.charge=0;
      a.ready=a.t+gap*n;
      for(var i=0;i<n;i++){
        var x=0.12+rand()*0.76;
        a.fruit.push({x:x,from:0.5+(x-0.5)*0.72,at:a.t+i*gap+fall,
          burr:i>0 && rand()<D.risk[lv],offset:noise?(err()-0.5)*0.18:0,
          delay:noise?err()*0.37:0});
      }
    };
    a.step=function(dt,auto){
      a.t+=dt;
      if(auto){
        if(!a.held && a.t>=a.ready)a.hold(true);
        if(a.charge>=1 && a.t>=a.ready)a.hold(false);
      }
      if(a.held && a.t>=a.ready)a.charge=Math.min(1.1,a.charge+dt);
      a.shake=Math.max(0,a.shake-dt*1.9);
      var f=a.fruit[0];
      if(auto && f && a.t>=f.at-Math.min(gap,fall)+f.delay){
        a.target=f.burr?(f.x<0.5?0.68:0.32):f.x+f.offset;
      }
      var move=Number(a.right)-Number(a.left),limit=dt*1.18;
      var dx=move || a.target===null?move*limit:L.clamp(a.target-a.x,-limit,limit);
      a.x=L.clamp(a.x+dx,0.09,0.91);
      if(!f || a.t<f.at)return;
      a.fruit.shift();
      if(Math.abs(f.x-a.x)<=a.reach){
        a.count=Math.max(0,a.count+(f.burr?-1:1));
        a.grade=f.burr?"miss":Math.abs(f.x-a.x)<0.035?"perfect":"great";
        a.msg=f.burr?"밤송이 조심!":"알밤 +1";
        a.bounce=a.t;
      }
    };
    return a;
  }
  L.checks.chestnut=function(noise,seed){
    return [0,1,2].map(function(lv){
      var a=game(lv,seed||7,noise);
      while(a.t<END) a.step(STEP,true);
      return {lv:lv,count:a.count,goal:a.goal,ok:a.count>=a.goal};
    });
  };
  function run(api,cfg){
    L.begin();
    var s=K.stage6(api,{aspect:0.62,aspectPhone:1.3,vh:0.76}), fx=K.fx6(), lo=L.low(s,480);
    var a=game(L.lv(cfg),L.seed(),0), bot=L.bot(), acc=0, done=false;
    s.canvas.style.touchAction="none";
    s.onResize=lo.fit;
    var I=L.imgs("v12_rg_bg_gongju_field v9_oeam_ginkgo v10_gi_basket cheonan_walnut v10_wj_burr");
    s.hudDefs([{id:"count",icon:"v10_gi_basket",text:""},{id:"time",icon:"v10_gi_hourglass",text:"75초"}]);
    function hud(){}
    function control(id,on){
      if(id==="shake"){
        if(!K.paused)a.hold(on);
        else if(!on){a.held=false;a.charge=0;}
      }else{a.target=null;a[id]=on;}
    }
    api.cleanup(K.keys({_hold:true,ArrowLeft:function(on){control("left",on);},
      ArrowRight:function(on){control("right",on);}," ":function(on){control("shake",on);}}));
    K.holdButtons(s.controls,[{id:"left",label:"◀"},{id:"shake",label:"나무 흔들기",cls:"wide"},{id:"right",label:"▶"}],control);
    function aim(e){if(!K.paused)a.target=s.toLocal(e).x/s.W;}
    s.canvas.onpointerdown=function(e){s.canvas.setPointerCapture(e.pointerId);aim(e);};
    s.canvas.onpointermove=function(e){if(s.canvas.hasPointerCapture(e.pointerId))aim(e);};
    api.say("알밤 "+a.goal+"개 목표! 스페이스를 꾹 누르다 놓고 ← →로 받아요.","point");
    function update(dt){
      fx.update(dt);
      if(done || K.paused)return;
      acc+=dt;
      while(acc>=STEP && a.t<END){
        a.step(STEP,bot); acc-=STEP;
        if(a.msg){
          fx.judge(s.W*0.22,s.H*0.23,a.grade||"great",a.msg);
          a.msg=""; a.grade="";
        }
      }
      hud();
      s.hudSet("time",Math.max(0,Math.ceil(END-a.t))+"초");
      s.hudSet("count",a.count+"/"+a.goal);
      if(a.t>=END){
        done=true;
        L.result("공주는 밤(알밤)으로 알려져 있어요.");
        L.end(api,fx,s,a.count*700/a.goal,"알밤 "+a.count+"개",a.count>=a.goal?"clear":"good");
      }
    }
    function draw(){
      var c=lo.ctx,w=lo.W,h=lo.H,u=Math.min(w,h);
      var bg=I("v12_rg_bg_gongju_field"),fall=D.fall[L.lv(cfg)];
      if(bg.ok)c.drawImage(bg,0,0,bg.width,bg.height*0.73,0,0,w,h);
      var sway=Math.sin(a.t*35)*(a.shake*0.065+a.charge*0.014);
      L.put(c,I("v9_oeam_ginkgo"),w*0.5,h*0.79,w*0.94,h*0.96,{rot:sway});
      a.fruit.forEach(function(f){
        var q=1-(f.at-a.t)/fall;
        if(q<0)return;
        var px=(f.from+(f.x-f.from)*q)*w,py=(0.28+0.54*q*q)*h;
        L.put(c,I(f.burr?"v10_wj_burr":"cheonan_walnut"),px,py,u*(f.burr?0.133:0.085),null,{rot:q*4});
      });
      var bounce=a.bounce?Math.max(0,1-(a.t-a.bounce)*5):0;
      L.put(c,I("v10_gi_basket"),a.x*w,h*0.82+Math.min(h*0.12,w*a.reach*1.35)-u*0.022*bounce,w*a.reach*2,Math.min(h*0.147,w*a.reach*1.66));
      lo.show(s.ctx);
      var label=a.held?"힘 "+(a.amount()/2)+"단계 · "+a.amount()+"개":"꾹 누르고 놓아요!";
      if(a.t<a.ready)label="다음 흔들기 "+Math.ceil(a.ready-a.t)+"초";
      L.text(s.ctx,label,s.W/2,s.H*0.145,Math.max(16,Math.min(s.W,s.H)*0.044),a.t<a.ready?"#FFFFFF":"#FFF69D");
      fx.draw(s.ctx);
    }
    if(K.ff()) K.fastForward(update,K.ff());
    var loop=K.loop(function(dt){update(dt); draw();});
    api.cleanup(function(){loop.stop();});
  }
  (window.MissionTemplates=window.MissionTemplates||{}).lab_chestnut=run;
})();
