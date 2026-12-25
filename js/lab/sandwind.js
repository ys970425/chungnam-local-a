/* 모래바람 대소동 */
(function(){
  "use strict";
  var card={
  "fact":"신두리 해안사구는 바람에 날린 모래가 쌓여 만들어진 모래언덕이에요.",
  "extraGame": true,
  "soft": "taean",
  "title": "모래바람 대소동",
  "icon": "v10_fx_dust",
  "rule": "바람을 거슬러 탐방로를 지나가요!",
  "how": "화살표는 다음 바람이에요. 밀리는 반대쪽으로 움직이며 모래와 회오리를 피해요.",
  "steps": [
    [
      "arrows",
      "네 방향으로 버티기"
    ],
    [
      "drag",
      "가고 싶은 쪽으로 끌기"
    ],
    [
      "lr",
      "바람 반대로 이동"
    ]
  ],
  "items": [
    [
      "v10_fx_dust",
      "모래 덩어리"
    ],
    [
      "v10_obs_fence",
      "울타리 안쪽"
    ],
    [
      "v10_hand_wind",
      "바람 주의"
    ]
  ]
};
  LabKit.playfield("sandwind",card,"v12_rg_bg_taean_field v10_obs_fence v10_cr_bridge v10_fx_dust v10_cr_rabbit_left v10_cr_rabbit_right v9_heart v10_road_stones",function(lv,rng){
    var wood=MissionKit.image("v10_cr_bridge");
    var g={x:0.24,y:0.5,t:0,hp:[5,4,3][lv]},vx=0,vy=0,field;
    var period=[6,5,4][lv],forecast=[2,1.5,1][lv],push=[0.19,0.29,0.41][lv];
    var winds=[[0,1,"↓"],[-1,0,"←"],[0,-1,"↑"],[1,0,"→"]];
    var now=0,after=1,change=period,storm=[],spawn=2.6,inv=0,count=0,heading="right";
    var move={x:0,y:0},think=0;
    function clamp(x){return Math.max(0.055,Math.min(0.945,x));}
    function gust(){
      var ramp=Math.max(0,Math.min(1,(g.t-8)/7));
      return push*(0.48+0.52*ramp)*(0.84+0.16*Math.sin(g.t*4));
    }
    function wave(){
      var easy=g.t<10;
      var safe=count===0?2:Math.floor(rng()*5),n=easy?1:[1,2,3][lv],rows=[0,1,2,3,4];
      rows.splice(safe,1);
      for(var i=0;i<n;i++){
        var row=rows.splice(Math.floor(rng()*rows.length),1)[0];
        var whirl=!easy && i===0 && count%3===2;
        storm.push({x:1.1,y:0.1+0.2*row,phase:rng()*6.28,vy:0,
          speed:easy?0.23:[0.26,0.33,0.39][lv]+g.t*0.001,whirl:whirl,r:whirl?0.094:0.069});
      }
      count++;spawn+=easy?2.1:[1.76,1.36,1.17][lv];
    }
    g.step=function(dt,key){
      if(g.done)return;
      g.t+=dt;inv-=dt;
      if(g.t>=change){
        now=after;after=(now+1+Math.floor(rng()*3))%4;change+=period;
      }
      if(g.t>=spawn)wave();
      var dx=key.x,dy=key.y;
      if(key.target && field){
        dx=(key.target.x/900-g.x)*9;dy=((key.target.y-field.top)/field.h-g.y)*9;
      }
      var len=Math.max(1,Math.hypot(dx,dy));
      var drift=gust(),ease=1-Math.exp(-dt*9);
      vx+=(dx/len*0.61+winds[now][0]*drift-vx)*ease;
      vy+=(dy/len*0.89+winds[now][1]*drift*1.3-vy)*ease;
      if(Math.abs(vx)>0.05)heading=vx<0?"left":"right";
      g.x=clamp(g.x+vx*dt);g.y=clamp(g.y+vy*dt);
      storm=storm.filter(function(p){
        p.x-=p.speed*dt;
        p.vy=p.whirl?0.35*Math.sin(g.t*3+p.phase):0;
        p.y=clamp(p.y+p.vy*dt);
        if(inv<=0 && Math.hypot((p.x-g.x)*1.6,p.y-g.y)<p.r){
          g.hp--;inv=1.45;if(g.live)LabKit.sfx("hit");return false;
        }
        return p.x> -0.13;
      });
      if(g.hp<=0 || g.t>=60){
        g.win=g.hp>0;g.done=true;g.points=g.win?900+g.hp*20:Math.floor(g.t*11);
        g.result=card.fact+"\n모래언덕은 보호해야 해서 탐방로로만 다녀요.";
      }
    };
    // 바람에 밀리는 거리와 관성을 포함해 0.4초 앞의 빈 곳을 고른다.
    g.bot=function(noise){
      if(g.t<think)return move;
      think=g.t+(noise?0.29:0.09);
      var best=-Infinity,drift=gust();
      for(var i=0;i<9;i++){
        var dx=i%3-1,dy=Math.floor(i/3)-1,len=Math.max(1,Math.hypot(dx,dy));
        var x=g.x,y=g.y,u=vx,v=vy,score=1;
        for(var j=1;j<=5;j++){
          u+=(dx/len*0.61+winds[now][0]*drift-u)*0.55;
          v+=(dy/len*0.89+winds[now][1]*drift*1.3-v)*0.55;
          x=clamp(x+0.08*u);y=clamp(y+0.08*v);
          storm.forEach(function(p){
            score=Math.min(score,Math.hypot((p.x-0.08*j*p.speed-x)*1.6,p.y+0.08*j*p.vy-y)-p.r);
          });
        }
        score=Math.min(score,0.22)-Math.abs(x-0.3)*0.18-Math.abs(y-0.5)*0.09;
        if(score>best){best=score;move={x:dx,y:dy};}
      }
      return move;
    };
    g.draw=function(v){
      g.live=true;
      var h=v.h,top=h*0.27,span=h*0.56;
      field={top:top,h:span};
      v.back("v12_rg_bg_taean_field");
      var step=90,off=g.t*75%step;
      for(var i=-1;i<12;i++){
        var x=step*i-off;
        if(wood.ok){
          var rows=Math.max(2,Math.round(span/140));
          for(var j=0;j<rows;j++)v.c.drawImage(wood,wood.width*0.275,wood.height*0.112,
            wood.width*0.45,wood.height*0.592,x-step/2,top+j*span/rows,step+1,span/rows+1);
        }
        v.pic("v10_obs_fence",x,top-9,step+4,54);
        v.pic("v10_obs_fence",x,top+span+20,step+4,54);
      }
      var near=change-g.t<forecast;
      v.hud("바람  "+winds[now][2]+"      "+Math.floor(100*g.t/60)+"%     ·     "+Math.max(0,Math.ceil(60-g.t))+"초",g.hp);
      var arrow=winds[now][2];
      for(var k=0;k<5;k++){
        var t=(g.t*0.68+0.2*k)%1;
        v.label(arrow,450+370*Math.sin(k*3.8)+winds[now][0]*(t-0.5)*140,
          top+span*(0.2+0.6*((k*0.37)%1))+winds[now][1]*(t-0.5)*110,28,"#ffeaa3");
      }
      storm.forEach(function(p){
        if(p.whirl){
          for(var i=0;i<4;i++)v.pic("v10_fx_dust",p.x*900+Math.cos(12*g.t+i)*10,top+p.y*span+28-18*i,38+i*13);
        }else{
          v.pic("v10_fx_dust",p.x*900,top+p.y*span,63);
          v.pic("v10_road_stones",p.x*900,top+p.y*span+6,36);
        }
      });
      v.pic("v10_cr_rabbit_"+heading,g.x*900,top+span*g.y+Math.sin(g.t*14)*3,58,null,inv>0&&Math.floor(inv*10)%2?0.32:1);
      if(inv>0.85){
        v.label("−1 ♥",Math.max(65,Math.min(835,g.x*900)),Math.max(top+20,top+span*g.y-52),34,"#ffd3bc");
      }
      v.label(near?"곧 바람이 바뀌어요  "+winds[after][2]:"울타리 안 탐방로로만 다녀요",450,h*0.935,h>920?37:26,near?"#fff486":"#fff");
    };
    return g;
  });
  var run=MissionTemplates.lab_sandwind;
  MissionTemplates.lab_sandwind=function(api,cfg){
    run(api,cfg);
    var canvas=api.area.querySelector(".kit-canvas"),pointer=null;
    var press=canvas.onpointerdown,drag=canvas.onpointermove,release=canvas.onpointercancel;
    canvas.onpointercancel=null;
    canvas.onpointerdown=function(e){
      if(pointer!==null || e.button!==0 || MissionKit.paused || document.hidden)return;
      press.call(canvas,e);
      pointer=e.pointerId;
    };
    canvas.onpointermove=function(e){
      if(e.pointerId===pointer)drag.call(canvas,e);
    };
    function endDrag(e){
      if(e && e.pointerId!==pointer)return;
      pointer=null;
      release.call(canvas);
    }
    ["pointerup","pointercancel","lostpointercapture"].forEach(function(name){
      canvas.addEventListener(name,endDrag);
    });
    function clearInput(){
      endDrag();
      ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].forEach(function(key){
        document.dispatchEvent(new KeyboardEvent("keyup",{key:key}));
      });
    }
    function pauseKey(e){if(e.key==="Escape" || e.key==="p" || e.key==="P" || e.key==="ㅔ")clearInput();}
    function pauseClick(e){if(e.target.closest(".pause-btn, .pause-go"))clearInput();}
    window.addEventListener("blur",clearInput);
    document.addEventListener("visibilitychange",clearInput);
    document.addEventListener("keydown",pauseKey,true);
    document.addEventListener("click",pauseClick,true);
    api.cleanup(function(){
      clearInput();
      window.removeEventListener("blur",clearInput);
      document.removeEventListener("visibilitychange",clearInput);
      document.removeEventListener("keydown",pauseKey,true);
      document.removeEventListener("click",pauseClick,true);
    });
  };
})();
