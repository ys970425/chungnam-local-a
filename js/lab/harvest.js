/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "dangjin",
  "title": "합덕제 풍년 주사위",
  "rule": "내일 예보를 보고 오늘의 논을 지켜요.",
  "how": "주사위 굴리기 / 대비 카드 선택 / 필요한 논 누르기",
  "fact": "합덕제는 조선 3대 저수지 중 하나이고, 세계 관개시설물 유산에 올랐어요.",
  "icon": "v13_harvest_weather",
  "steps": [
    [
      "tap",
      "주사위 굴리기"
    ],
    [
      "tap",
      "대비 카드 선택"
    ],
    [
      "tap",
      "필요한 논 누르기"
    ]
  ],
  "items": [
    [
      "v13_harvest_weather",
      "날씨"
    ],
    [
      "v13_harvest_field",
      "논"
    ],
    [
      "v13_harvest_cards",
      "대비"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  // 12-25 밤: v13 그림 도착 — 날씨 6 · 논 8(벼 0~4단계·쓰러짐·마름·넘침) · 대비 카드 6 · 배경(위 저수지·아래 논 5칸)
  const sheets={"harvest_weather":[6,"날씨"],"harvest_field":[8,"논"],"harvest_cards":[6,"대비"],"harvest_board":[1,"합덕제"]};
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  // 배경 그림 속 논 5칸 자리(그림 너비·높이 비율, tools/board_paddies.py 로 잼)
  const PADDY=[[.0335,.2045],[.2297,.3959],[.4234,.5825],[.61,.7763],[.8014,.9677]],PY0=.51,PY1=.906,BOARD_R=1672/940;
  function art(v,name,x,y,w,h,index=0,alpha=1){
    const al=window.v13Alias&&v13Alias(name),[count0,label]=sheets[name],count=al?al[1]:count0,id=al?al[0]:"v13_"+name;   // 12-25 alias13.js
    const im=window.ASSET_MANIFEST[id] && K.image(id),c=v.c;
    c.save();c.globalAlpha=alpha;
    if(im && im.ok){
      const sw=im.width/count;
      // Prevent adjacent frames bleeding at fractional scale.
      c.imageSmoothingEnabled=sw>w;
      const inset=count>1 && sw>4 ? 1 : 0;
      c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,x-w/2,y-h/2,w,h);
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("harvest",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
    const g={t:0};
    let H=660,live=false;
    function sound(name){if(live && LabKit.sfx)LabKit.sfx(name);}
    function finish(win,fraction,msg){
      g.done=true;g.win=win;g.points=Math.round(1000*clamp(fraction));
      g.result=msg+" "+card.fact;sound(win?"win":"lose");
    }
    function button(v,x,y,w,h,text,on=false){
      v.box(x-w/2,y-h/2,w,h,on?"#087960":"#142940f2");
      v.box(x-w/2,y+h/2-4,w,4,on?"#94efbc":"#76c1dd");
      v.label(text,x,y,Math.min(H>950?34:26,w/(text.length+.7),h*.56),on?"#fff4ad":"#fff");
    }
    const weather=["맑음","비","흐림","센바람","가뭄","장마"],effect=["성장 +1 · 물 −1","물 +1","새가 벼를 노려요","안 묶으면 쓰러져요","물 −2","물 +2 · 넘침 주의"];
    const actions=["물꼬 열기","물꼬 닫기","둑 쌓기","볏단 묶기","허수아비","거름"],tips=["저수지 1 → 물 +2","비 차단 · 물 −1","넘침 방지","바람 방지","새 막기","성장 +2"];
    const n=3+lv,days=[15,16,17][lv],fields=Array.from({length:n},()=>({water:2,rice:0,hurt:""}));
    const off=Math.floor((5-n)/2);   // 논이 3·4개면 배경의 논 5칸 중 가운데부터 쓰고 남는 칸은 어둡게
    // 화면 배치(배경 그림 기준). 헤드리스 검사(H=660)와 실제 화면이 같은 식을 씀
    function lay(){
      const k=Math.min(1,(H-200)/506),BW=900*k,BH=BW/BOARD_R,BX=(900-BW)/2,BY=H>800?100:0,hud=H>950?86:64;
      const lake=BY+BH*.42,top=(hud+lake)/2,th=Math.min(H>950?110:80,(lake-hud)*.8);
      const pad=j=>({x0:BX+PADDY[j][0]*BW,x1:BX+PADDY[j][1]*BW,y0:BY+PY0*BH,y1:BY+PY1*BH});
      const A=H-(BY+BH);
      return {BW,BH,BX,BY,lake,top,th,pad,cy:BY+BH,A,path:BY+BH*.455};
    }
    const fieldAt=i=>lay().pad(i+off);
    let turn=0,tank=10-lv*2,now=0,next=1,hand=[],choice=-1,roll=0,think=0,notice="주사위를 눌러 오늘을 확인해요";
    const complete=()=>fields.filter(p=>p.rice===4).length;
    function deal(){
      now=next;next=Math.floor(rng()*6);
      const counter=[0,1,4,3,0,2][now];
      hand=[counter,counter===0?5:0];
      if(lv<2||turn%2===0)hand.push([2,5,5,5,3,1][now]);
      if(rng()<.5)hand.reverse();
      choice=-1;roll=.55;notice=effect[now];sound("tick");
    }
    function resolve(i){
      const p=fields[i],a=hand[choice];
      if(p.rice===4)return;
      if(a===0){if(!tank){notice="저수지가 비었어요";return;}tank--;p.water+=2;}
      if(a===1)p.water=Math.max(1,p.water-2);
      if(a===5)p.rice+=2;
      if(now===1||now===5)tank++;
      fields.forEach((q,j)=>{
        if(q.rice===4&&j!==i)return;
        const protect=i===j?a:-1;
        if(protect!==1)q.water+=[-1,1,0,0,-2,2][now];
        const damage=q.water<=0 || (q.water>4&&protect!==2) || (now===3&&protect!==3) || (now===2&&protect!==4);
        // 12-25 밤: 왜 망가졌는지 그림으로(마른 논 · 물 넘친 논 · 쓰러진 벼). 새 피해는 벼 단계 그림 그대로
        q.hurt=!damage?"":q.water<=0?"dry":(q.water>4&&protect!==2)?"flood":(now===3&&protect!==3)?"wind":"";
        q.rice=clamp(q.rice+(damage?-1:now===0?2:1),0,4);
        q.water=clamp(q.water,0,protect===2?3:4);
      });
      turn++;hand=[];choice=-1;sound("pop");notice="다음 날 주사위를 굴려요";
    }
    g.step=function(dt,k){
      g.t+=dt;roll-=dt;
      const p=k.click;
      if(p && roll<=0){
        const Lo=lay();
        if(!hand.length && p.y<Lo.lake)deal();
        else if(hand.length && p.y>=Lo.cy){
          const i=Math.floor(p.x*hand.length/900);
          if(i<hand.length){choice=i;notice="적용할 논을 고르세요 · "+effect[now];sound("tap");}
        }else if(choice>=0){
          const i=fields.findIndex((q,j)=>{const r=fieldAt(j);return p.x>=r.x0-6&&p.x<=r.x1+6&&p.y>=r.y0-10&&p.y<=r.y1+10;});
          if(i>=0)resolve(i);
        }
      }
      if(complete()===n||turn===days||g.t>=168)finish(complete()===n,complete()/n,"수확 "+complete()+"곳");
    };
    g.bot=function(noise){
      if((think-=1/60)>0||roll>0)return {};
      think=.67;
      const Lo=lay();
      if(!hand.length)return {click:{x:190,y:Lo.top}};
      const opts=fields.map((q,i)=>i).filter(i=>fields[i].rice<4);
      const i=opts.sort((a,b)=>fields[b].rice-fields[a].rice)[0];
      let a=fields[i].water<=2&&tank?0:[5,1,4,3,5,2][now];
      if(now===3||now===2)a=now===3?3:4;
      if(!hand.includes(a)||(!tank&&a===0))a=hand.find(t=>t!==0);
      if(noise&&rng()<.38)a=hand[Math.floor(rng()*hand.length)];
      const r=fieldAt(i);
      return {click:choice<0?{x:(hand.indexOf(a)+.5)*900/hand.length,y:Lo.cy+Lo.A*.4}:{x:(r.x0+r.x1)/2,y:(r.y0+r.y1)/2}};
    };
    g.draw=function(v){
      const Lo=lay(),c=v.c;
      v.box(0,0,900,H,"#5d8a3a");
      art(v,"harvest_board",450,Lo.BY+Lo.BH/2,Lo.BW,Lo.BH);
      v.hud((turn+1)+" / "+days+"일   ·   저수지 "+tank+"   ·   수확 "+complete()+"/"+n);
      // 저수지 위: 주사위(날씨 그림) · 오늘 · 예보
      const ds=Lo.th*1.1;
      art(v,"harvest_weather",115,Lo.top,ds,ds,roll>0?Math.floor(g.t*18)%6:now);
      button(v,350,Lo.top,300,Lo.th,hand.length?"오늘 "+weather[now]:"주사위 굴리기",!hand.length);
      button(v,700,Lo.top,330,Lo.th,"예보 "+weather[next]);
      // 둑길 위 알림
      c.save();c.fillStyle="rgba(20,30,40,.62)";c.fillRect(150,Lo.path-17,600,34);c.restore();
      v.label(notice,450,Lo.path,H>950?30:24,"#ffe698");
      // 논 5칸: 쓰는 칸은 논 그림 + 상태, 남는 칸은 어둡게
      for(let j=0;j<5;j++){
        const r=Lo.pad(j),i=j-off;
        if(i<0||i>=n){c.save();c.fillStyle="rgba(10,18,14,.62)";c.fillRect(r.x0,r.y0,r.x1-r.x0,r.y1-r.y0);c.restore();continue;}
        const p=fields[i],pw=r.x1-r.x0,ph=r.y1-r.y0,bh=Math.min(ph*.2,H>950?52:40),s=Math.min(pw*.98,ph-bh-6);
        art(v,"harvest_field",(r.x0+r.x1)/2,r.y0+(ph-bh)/2,s,s,p.hurt==="dry"?6:p.hurt==="flood"?7:p.hurt==="wind"?5:p.rice);
        if(choice>=0&&p.rice<4){c.save();c.strokeStyle="#fff38a";c.lineWidth=4;c.strokeRect(r.x0+2,r.y0+2,pw-4,ph-4);c.restore();}
        button(v,(r.x0+r.x1)/2,r.y1-bh/2,pw-4,bh,p.rice===4?"수확 완료":"물 "+p.water+" · 벼 "+p.rice,p.rice===4);
      }
      // 아래: 대비 카드
      const A=Lo.A,y0=Lo.cy;
      if(!hand.length)v.label("물 1~4 유지 · 벼 4칸까지 키워요",450,y0+A*.45,H>950?32:26);
      hand.forEach((a,i)=>{
        const w=900/hand.length,x=(i+.5)*w,cs=Math.min(H>950?150:96,A*.44);
        art(v,"harvest_cards",x,y0+A*.27,cs,cs,a);
        button(v,x,y0+A*.66,w-16,A*.2,actions[a],choice===i);
        v.label(tips[a],x,y0+A*.89,H>950?26:20);
      });
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
})(LabKit,MissionKit);
