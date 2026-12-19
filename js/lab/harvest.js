/* 당진 · 합덕제 풍년 주사위 */
(function(){
  "use strict";
  const card = {
  "extraGame": true,
  "soft": "dangjin",
  "title": "합덕제 풍년 주사위",
  "icon": "v12_irr_field_wet",
  "rule": "주사위를 굴려 모든 논을 황금빛으로!",
  "how": "날씨에 따라 받은 물을 논마다 한 턴에 한 번씩 나눠 주세요. 네 번 물을 받으면 황금 논이 돼요.",
  "fact": "합덕제는 조선 3대 저수지 중 하나이고, 세계 관개시설물 유산에 올랐어요.",
  "steps": [
    [
      "tap",
      "날씨 주사위"
    ],
    [
      "tap",
      "논에 물 주기"
    ],
    [
      "tap",
      "골고루 키우기"
    ]
  ],
  "items": [
    [
      "v10_gi_star",
      "맑음"
    ],
    [
      "v10_road_cloud",
      "흐림"
    ],
    [
      "v12_irr_drop",
      "비"
    ]
  ]
};
  LabKit.playfield("harvest",card,"v12_irr_field_wet v10_gi_star v10_road_cloud v12_irr_drop v10_irr_bg v12_irr_field_dry v10_irr_sprout v10_fx_sparkle_gold",function(lv,rng){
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
    const gold=MissionKit.image("v10_irr_bg");
    const n=lv+3,limit=[8,9,9][lv],g={t:0},plots=Array(n).fill(0);
    const weather=["맑음","흐림","비"],icons=["v10_gi_star","v10_road_cloud","v12_irr_drop"];
    const amount=[[2,3,3],[1,2,3],[1,2,4]][lv];
    // 세 날에 한 번씩 각 날씨가 돌아오도록 순서와 주사위 눈을 섞는다.
    let bag=[],turn=0,water=0,sky=0,face=0,roll=0,wait=0,next=1,note="",effect=0,last=-1;
    const wet=new Set();
    function choices(){
      return plots.map((p,i)=>i).filter(i=>plots[i]<4&&!wet.has(i));
    }
    function finish(){
      const sum=plots.reduce((a,b)=>a+b,0);
      g.win=sum===4*n;g.done=true;
      g.points=g.win?1000:Math.floor(800*sum/(4*n));
      g.result="황금 논 "+plots.filter(p=>p===4).length+" / "+n+"칸 · "+turn+"턴\n"+card.fact;
    }
    g.step=function(dt,key){
      g.t+=dt;effect=Math.max(0,effect-dt*2);
      if(roll>0){
        roll-=dt;
        if(roll<=0){water=amount[sky];note=weather[sky]+" · 물을 줄 논을 고르세요";}
        return;
      }
      if(wait>0){
        wait-=dt;
        if(wait<=0){
          if(plots.every(p=>p===4)||turn===limit)finish();
          else{wet.clear();note="다음 주사위를 굴려요";}
        }
        return;
      }
      const a=key.action??hit(key.click);
      if(a==="roll" && !water){
        if(!bag.length)bag=shuffle([0,1,2]);
        sky=bag.pop();face=sky*2+1+Math.floor(rng()*2);turn++;roll=0.65;note="날씨를 정하는 중…";return;
      }
      if(!water || a===null)return;
      if(!choices().includes(a)){note="한 턴에 한 논은 한 번만!";return;}
      plots[a]++;water--;wet.add(a);effect=1;last=a;
      if(!water||!choices().length){
        water=0;wait=0.75;note="벼가 자랐어요!";
      }
    };
    g.bot=function(noise){
      if(g.t<next||roll>0||wait>0)return {};
      next=g.t+0.82;
      if(!water)return {action:"roll"};
      const a=choices().sort((i,j)=>plots[i]-plots[j]);
      return {action:noise?a[Math.floor(rng()*a.length)]:a[0]};
    };
    g.draw=function(v){
      targets=[];const h=v.h,z=h>950?1.36:1;
      v.back("v10_irr_bg");v.box(0,0,900,h,"#09312a77");
      v.hud("황금 논 "+plots.filter(a=>a===4).length+" / "+n+"      "+turn+" / "+limit+"턴     물 "+water+"개",0);
      const w=roll>0?Math.floor(g.t*13)%3:sky;
      v.pic(icons[w],175,h*0.211,72*z);
      button(v,"roll",450,h*0.21,408,68*z,roll>0?"주사위 "+(1+Math.floor(g.t*15)%6):water||wait>0?face+" · "+weather[sky]:"주사위 굴리기",!water&&wait<=0,29*z);
      for(let i=0;i<water;i++)v.pic("v12_irr_drop",693+47*i,h*0.21,42);
      v.label(note||"논마다 물을 네 번씩 주세요",450,h*0.326,25*z,"#fff7bb");
      plots.forEach((p,i)=>{
        const x=i<3?176+i*274:450+(i-3-(n-4)/2)*274,y=h*(n===3?0.62:i<3?0.51:0.805);
        const a=Math.min(h*0.264,250);
        button(v,i,x,y,248,a,"",wet.has(i)||p===4);
        if(p===4 && gold.ok)v.c.drawImage(gold,gold.width*0.74,gold.height*0.69,gold.width*0.25,gold.height*0.24,x-109,y-a*0.445,218,a*0.73);
        else v.pic(["v12_irr_field_dry","v12_irr_field_wet","v12_irr_field_wet","v12_irr_field_wet"][p],x,y-a*0.08,218,a*0.73);
        if(p===2||p===3){
          for(let j=0;j<(p===2?1:3);j++)v.pic("v10_irr_sprout",x+(p===2?0:(j-1)*54),y-a*0.1,60);
        }
        if(p===4)v.pic("v10_fx_sparkle_gold",x,y-22,100+6*Math.sin(4*g.t));
        if(i===last&&effect>0)v.pic("v12_irr_drop",x,y-75*effect,54,null,effect);
        v.label((i+1)+"번  "+(p===4?"황금":p+" / 4"),x,y+a*0.34,23*z,p===4?"#ffeb66":"#fff");
      });
      v.label("맑음 "+amount[0]+"   ·   흐림 "+amount[1]+"   ·   비 "+amount[2]+"     한 턴에 한 칸당 물 1개",450,h*0.967,20*z);
    };
    return g;
  });
})();
