/* 공주 · 고마나루 피크닉 지킴이 */
(function(){
  "use strict";
  const card = {
  "extraGame": true,
  "soft": "gongju",
  "title": "고마나루 피크닉 지킴이",
  "icon": "v10_gi_bojagi",
  "rule": "돌풍 전에 포장지를 지켜요!",
  "how": "바람 화살표를 보고 ＋에 가림막을 놓거나 포장지에 무게추를 올려요. 초록 체크가 뜨면 안전해요.",
  "fact": "고마나루는 금강가에 소나무 숲이 있는 옛 강나루예요.",
  "pending": {},
  "steps": [
    [
      "tap",
      "바람 방향 보기"
    ],
    [
      "tap",
      "가림막 놓기"
    ],
    [
      "tap",
      "무게추 올리기"
    ]
  ],
  "items": [
    [
      "v10_obs_fence",
      "가림막"
    ],
    [
      "v10_cr_stone",
      "무게추"
    ],
    [
      "plastic_bag",
      "포장지"
    ]
  ]
};
  LabKit.playfield("picnic",card,"v10_gi_bojagi v10_obs_fence v10_cr_stone plastic_bag gate_gongju v12_cr_water",function(lv,rng){
    let targets=[];
    function button(v,id,x,y,w,h,label,active=false,size=26){
      const c=v.c;
      c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,14);
      c.fillStyle=active?"#9c501d":"#192846ed";c.fill();
      c.lineWidth=active?5:3;c.strokeStyle=active?"#fff588":"#edc885";c.stroke();
      if(label)v.label(label,x,y,size,active?"#fff39a":"#fff8ec");
      targets.push({id,x,y,w,h});
    }
    function hit(p){
      if(!p)return null;
      const b=targets.find(b=>Math.abs(p.x-b.x)<=b.w/2 && Math.abs(p.y-b.y)<=b.h/2);
      return b?b.id:null;
    }
    function shuffle(a){
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }
    const g={t:0},waves=[5,7,9][lv],seconds=[10,8,5][lv];
    const count=3+lv,maxFence=lv===2?2:1,maxWeight=2;
    let round=0,dx=0,bags=[],next=0,fly=0,saved=0,miss=0,clock=0;
    const fences=new Set(),pins=new Set();
    const x=i=>90+144*i;
    const landing=i=>Math.max(0,Math.min(5,i+dx));
    function covered(i){
      const j=landing(i);
      return pins.has(i)||fences.has(j)||fences.has(j-1);
    }
    function prepare(){
      round++;fences.clear();pins.clear();
      bags=shuffle([0,1,2,3,4,5]).slice(0,count);
      dx=Math.floor(rng()*3)-1;
      clock=seconds;
    }
    prepare();
    function toggle(set,i,max){
      if(set.has(i))set.delete(i);else if(set.size<max)set.add(i);
    }
    g.step=function(dt,key){
      g.t+=dt;
      if(fly>0){
        fly=Math.max(0,fly-dt);
        if(!fly){
          if(round===waves){
            g.done=true;g.win=miss<=[3,2,1][lv];g.points=Math.round(saved*1000/(waves*count));
            g.result="포장지 "+saved+"개를 지켰어요. "+card.fact;
          }else prepare();
        }
        return;
      }
      const a=key.action??hit(key.click);
      if(a!==null){
        if(a<5)toggle(fences,a,maxFence);
        else if(bags.includes(a-10))toggle(pins,a-10,maxWeight);
      }
      clock-=dt;
      if(clock<=0){
        clock=0;fly=1.42;
        bags.forEach(i=>{if(covered(i))saved++;else miss++;});
      }
    };
    g.bot=function(noise){
      if(g.t<next||fly>0)return {};
      next=g.t+(noise?1.2+rng()*0.65:0.72);
      const exposed=bags.filter(i=>!covered(i));
      if(!exposed.length)return {};
      if(fences.size<maxFence){
        const options=[0,1,2,3,4].filter(j=>!fences.has(j));
        const value=j=>exposed.filter(i=>[j,j+1].includes(landing(i))).length;
        options.sort((a,b)=>value(b)-value(a));
        return {action:noise&&rng()<0.18?options[options.length-1]:options[0]};
      }
      if(pins.size<maxWeight)return {action:10+exposed[0]};
      return {};
    };
    g.draw=function(v){
      targets=[];
      const h=v.h,z=h>950?1.38:1,wind=["↖","↑","↗"][dx+1];
      v.back("gate_gongju");
      v.box(0,0,900,h,"#243b4b52");
      for(let i=0;i<7;i++)v.pic("v12_cr_water",i*150+(g.t*22%150)-75,h*0.17,152,h*0.34);
      v.hud(round+" / "+waves+"     지킴 "+saved+"     놓침 "+miss+" / "+[3,2,1][lv],0);
      v.label(wind+"   "+(fly?"돌풍!":Math.ceil(clock)+"초 뒤 돌풍")+"   "+wind,450,h*0.18,38*z,"#fff397");
      v.label("가림막은 두 칸을 막아요",450,h*0.28,22*z);
      for(let j=0;j<5;j++){
        button(v,j,x(j)+72,h*0.405,130,h*0.114,fences.has(j)?"":"＋",fences.has(j),32*z);
        if(fences.has(j))v.pic("v10_obs_fence",x(j)+72,h*0.405,136,h*0.11);
      }
      const motion=fly?Math.min(1,(1.42-fly)*1.1):0;
      for(const i of bags){
        const safe=covered(i),pinned=pins.has(i),m=pinned?0:motion;
        const ax=x(i)+(x(landing(i))-x(i))*m,ay=h*(0.718-(safe?0.215:0.49)*m);
        if(!fly){
          v.label(i===landing(i)?"↑":wind,x(i),h*0.546,39*z,safe?"#83ffba":"#ffec84");
          button(v,i+10,x(i),h*0.718,128,h*0.18,"",pinned);
        }
        v.pic("plastic_bag",ax,ay+Math.sin(g.t*4+i)*4,84,86);
        if(pinned)v.pic("v10_cr_stone",ax,ay+12,71);
        if(safe)v.label("✓",ax+42,ay-26,27*z,"#aeffbb");
      }
      v.box(0,h*0.835,900,h*0.165,"#132f32ea");
      v.label("남은 가림막 "+(maxFence-fences.size)+"개     무게추 "+(maxWeight-pins.size)+"개",450,h*0.88,24*z,"#fceda8");
      v.label("＋에 가림막 · 포장지에 무게추 · 다시 눌러 회수",450,h*0.95,21*z);
    };
    return g;
  });
})();
