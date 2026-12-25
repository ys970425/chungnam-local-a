/* 당진 · 해나루 쌀 선별소 */
(function(){
  "use strict";
  const card = {
  "extraGame": true,
  "soft": "dangjin",
  "title": "해나루 쌀 선별소",
  "icon": "v12_gar_sack",
  "rule": "돌과 볏짚을 피해 60초 버텨요!",
  "how": "좌우로만 움직여 돌과 볏짚, 왕겨를 피해요. 별이 붙은 황금 포대만 보너스예요.",
  "fact": "해나루쌀은 당진의 대표 농산물이에요.",
  "steps": [
    [
      "lr",
      "좌우로 피하기"
    ],
    [
      "tap",
      "빈칸 눌러 이동"
    ],
    [
      "lr",
      "별 포대만 받기"
    ]
  ],
  "items": [
    [
      "v10_wj_stone",
      "돌 피하기"
    ],
    [
      "v10_obs_hay",
      "볏짚 피하기"
    ],
    [
      "v12_gar_sack",
      "황금 포대"
    ]
  ]
};
  LabKit.playfield("ricesort",card,"v12_gar_sack v10_wj_stone v10_obs_hay gate_dangjin v10_road_hay v9_heart v12_rg_crate_2 v10_wj_rabbit_stand v10_wj_rabbit_walk_1 v10_wj_rabbit_walk_2 v10_fx_sparkle_gold v10_gi_star",function(lv,rng){
    const g={t:0,x:0.5,hp:3},drops=[];
    let inv=0,next=1.2,row=0,bonus=0,think=0,dir=0,walk=0,lastGap=3,feedback=null;
    const lane=i=>(i+0.5)/7, clamp=x=>Math.max(0.055,Math.min(0.945,x));
    function rain(){
      const choices=[0,1,2,3,4,5,6];
      const early=g.t<10;
      const free=row===0?3:Math.min(6,Math.max(0,lastGap+Math.floor(5*rng())-2));
      lastGap=free;choices.splice(free,1);
      const v=early?0.27+lv*0.022:0.29+lv*0.072+g.t*0.0038;
      const count=early?1+(lv>0?1:0):2+lv+Math.floor(g.t/25);
      for(let i=0;i<count;i++){
        const k=choices.splice(Math.floor(choices.length*rng()),1)[0];
        drops.push({x:lane(k),y:-0.06,v,kind:Math.floor(rng()*3)});
      }
      if(row++%6===0)drops.push({x:lane(free),y:-0.06,v,kind:3});
      next+=early?1.45:1.24-lv*0.16-g.t*0.006;
    }
    g.step=function(dt,key){
      if(g.done)return;
      g.t+=dt;inv-=dt;
      if(g.t>=next)rain();
      const dx=key.target?key.target.x/900-g.x:key.x;
      walk=Math.abs(dx)>0.01?walk+dt:0;
      g.x=clamp(g.x+Math.sign(dx)*Math.min(Math.abs(dx),dt*0.71));
      for(let i=drops.length-1;i>=0;i--){
        const d=drops[i];d.y+=dt*d.v;
        if(Math.abs(d.y-0.87)<0.059 && Math.abs(d.x-g.x)<0.071){
          if(d.kind===3){
            bonus++;feedback={text:"+1 ★",color:"#ffe58c",until:g.t+0.7};
            if(g.live)LabKit.sfx("coin");
          }else if(inv<=0){
            g.hp--;inv=1.5;feedback={text:"−1 ♥",color:"#ffd3bc",until:g.t+0.7};
            if(g.live)LabKit.sfx("hit");
          }
          drops.splice(i,1);
        }else if(d.y>1.08)drops.splice(i,1);
      }
      if(g.t>=60 || !g.hp){
        g.done=true;g.win=g.hp>0;g.points=Math.min(1000,Math.floor(15*g.t)+Math.min(100,bonus*15));
        g.result=Math.min(60,Math.floor(g.t))+"초 생존 · 황금 포대 "+bonus+"개\n"+card.fact;
      }
    };
    g.bot=function(noise){
      if(g.t>=think){
        think=g.t+(noise?0.22:0.065);
        const low=drops.find(d=>d.kind!==3 && d.y<0.93);
        dir=0;
        if(low){
          const safe=[];
          for(let j=0;j<7;j++){
            const x=lane(j);
            if(!drops.some(p=>p.kind!==3 && Math.abs(p.y-low.y)<0.001 && p.x===x))safe.push(x);
          }
          const best=safe.sort((a,b)=>Math.abs(g.x-a)-Math.abs(g.x-b))[0];
          if(Math.abs(best-g.x)>0.029)dir=Math.sign(best-g.x);
        }
      }
      return {x:dir};
    };
    g.draw=function(v){
      g.live=true;
      const h=v.h;
      v.back("gate_dangjin");v.box(0,0,900,h,"#1e1c39a6");
      for(let i=0;i<7;i++)v.pic("v12_rg_crate_2",lane(i)*900,h*1.025,133,0.15*h);
      for(const d of drops){
        const x=d.x*900,y=d.y*h;
        if(d.kind===3){
          v.pic("v10_fx_sparkle_gold",x,y,142+10*Math.sin(g.t*9));
          v.pic("v12_gar_sack",x,y,82);
          v.pic("v10_gi_star",x,y,48);
        }else{
          v.pic(["v10_wj_stone","v10_obs_hay","v10_road_hay"][d.kind],x,y,78);
        }
      }
      const pose=walk?"walk_"+(1+Math.floor(walk*9)%2):"stand";
      v.pic("v10_wj_rabbit_"+pose,g.x*900,h*0.87-4*Math.sin(walk*16),86,92,inv>0&&Math.floor(inv*10)%2?0.25:1);
      if(feedback && g.t<feedback.until){
        const x=Math.max(70,Math.min(830,g.x*900));
        v.label(feedback.text,x,h*0.87-62-24*(1-(feedback.until-g.t)/0.7),36,feedback.color);
      }
      v.hud(Math.floor(g.t)+"초 / 60초     황금 포대 "+bonus+"개",g.hp);
    };
    return g;
  });
  const run=MissionTemplates.lab_ricesort;
  MissionTemplates.lab_ricesort=function(api,cfg){
    run(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const press=canvas.onpointerdown,drag=canvas.onpointermove,cancel=canvas.onpointercancel;
    let owner=null;
    canvas.onpointercancel=null;
    canvas.onpointerdown=function(e){
      if(owner!==null || e.button!==0 || MissionKit.paused || document.hidden)return;
      press.call(canvas,e);
      owner=e.pointerId;
    };
    canvas.onpointermove=function(e){if(e.pointerId===owner)drag.call(canvas,e);};
    canvas.addEventListener("pointerup",function(e){if(e.pointerId===owner)owner=null;});
    function cancelDrag(e){
      if(e.pointerId!==owner)return;
      owner=null;
      cancel.call(canvas);
    }
    canvas.addEventListener("pointercancel",cancelDrag);
    canvas.addEventListener("lostpointercapture",cancelDrag);
    function clearInput(){
      owner=null;
      cancel.call(canvas);
      ["ArrowLeft","ArrowRight"].forEach(key=>document.dispatchEvent(new KeyboardEvent("keyup",{key})));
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
