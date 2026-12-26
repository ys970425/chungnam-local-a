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
    // 12-26 [36]: 배경이 화면 전체를 채움. 그림을 세 토막으로 그림
    //  ① 위(저수지·둑길, 그림 세로 0~452px): 원래 비율. 가로는 논 5칸이 다 보이게 900/0.96 폭(양옆 약 19px 잘림)
    //  ② 논 띠(452~880px): 남는 높이만큼 세로로만 늘림 → 논 칸이 아래까지 고르게
    //  ③ 아래 풀밭(880~940px): 대비 카드 자리(A)를 채움
    const IMG_W=1672,IMG_H=940,CUT1=452,CUT2=880;
    function lay(){
      const BW=900/.96,s=BW/IMG_W,BX=(900-BW)/2,BH=BW/BOARD_R,hud=H>950?86:64;
      const T=CUT1*s,A=Math.round(Math.max(150,Math.min(260,H*.26))),cy=H-A,band=Math.max(60,cy-T);
      const yOf=py=>T+(py*IMG_H-CUT1)/(CUT2-CUT1)*band;   // 논 띠 안의 그림 세로 비율 → 화면 y
      const lake=BH*.42,top=(hud+lake)/2,th=Math.min(H>950?110:80,(lake-hud)*.8);
      const pad=j=>({x0:BX+PADDY[j][0]*BW,x1:BX+PADDY[j][1]*BW,y0:yOf(PY0),y1:yOf(PY1)});
      return {BW,BH,BX,BY:0,s,T,band,lake,top,th,pad,cy,A,path:BH*.455};
    }
    function board(v,Lo){
      const al=window.v13Alias&&v13Alias("harvest_board"),id=al?al[0]:"v13_harvest_board";
      const im=window.ASSET_MANIFEST[id]&&K.image(id),c=v.c;
      if(!(im&&im.ok)){art(v,"harvest_board",450,Lo.BH/2,Lo.BW,Lo.BH);return;}
      const f=im.height/IMG_H,sx=im.width;   // 그림 실제 크기가 달라도 같은 비율로
      c.save();c.imageSmoothingEnabled=false;
      c.drawImage(im,0,0,sx,CUT1*f,Lo.BX,0,Lo.BW,Lo.T+1);
      c.drawImage(im,0,CUT1*f,sx,(CUT2-CUT1)*f,Lo.BX,Lo.T,Lo.BW,Lo.band+1);
      c.drawImage(im,0,CUT2*f,sx,10*f,Lo.BX,Lo.cy,Lo.BW,Lo.A);   // 논 아래 풀 가장자리 10px 만(돌이 늘어나 보이지 않게)
      // 카드 쟁반: 늘어난 풀밭 위에 반투명 판(카드·글자가 잘 보이게)
      const gr=c.createLinearGradient(0,Lo.cy,0,H);gr.addColorStop(0,"rgba(27,53,80,.93)");gr.addColorStop(1,"rgba(14,30,46,.96)");
      c.fillStyle=gr;c.fillRect(0,Lo.cy+6,900,Lo.A-6);
      c.fillStyle="rgba(118,193,221,.85)";c.fillRect(0,Lo.cy+6,900,3);
      c.restore();
    }
    const fieldAt=i=>lay().pad(i+off);
    let turn=0,tank=10-lv*2,now=0,next=1,hand=[],choice=-1,roll=0,think=0,notice="주사위를 눌러 오늘을 확인해요",applied=null;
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
      if(p.rice===4){notice="수확 완료";sound("miss");return;}
      const rice=p.rice;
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
      applied={i,delta:p.rice-rice,until:g.t+.75};
      turn++;hand=[];choice=-1;sound("pop");notice="다음 날 주사위를 굴려요";
    }
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;roll-=dt;
      const p=k.click;
      if(p && roll<=0){
        const Lo=lay();
        if(!hand.length&&Math.abs(p.y-Lo.top)<=Lo.th*.55&&p.x>=65&&p.x<=500)deal();
        else if(hand.length && p.y>=Lo.cy){
          const i=Math.floor(p.x*hand.length/900);
          if(i>=0&&i<hand.length){choice=i;notice="적용할 논을 고르세요 · "+effect[now];sound("tap");}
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
      board(v,Lo);
      v.hud(Math.min(days,turn+1)+" / "+days+"일   ·   저수지 "+tank+"   ·   수확 "+complete()+"/"+n);
      // 저수지 위: 주사위(날씨 그림) · 오늘 · 예보
      const ds=Lo.th*1.1;
      art(v,"harvest_weather",115,Lo.top,ds,ds,roll>0?Math.floor(g.t*18)%6:now);
      button(v,350,Lo.top,300,Lo.th,hand.length?"오늘 "+weather[now]:"주사위 굴리기",!hand.length);
      button(v,700,Lo.top,330,Lo.th,"예보 "+weather[next]);
      // 둑길 위 알림
      c.save();c.fillStyle="rgba(20,30,40,.62)";c.fillRect(150,Lo.path-17,600,34);c.restore();
      v.label(notice,450,Lo.path,Math.min(H>950?30:24,555/Math.max(1,notice.length*.88)),"#ffe698");
      // 논 5칸: 쓰는 칸은 논 그림 + 상태, 남는 칸은 어둡게
      for(let j=0;j<5;j++){
        const r=Lo.pad(j),i=j-off;
        if(i<0||i>=n){c.save();c.fillStyle="rgba(10,18,14,.62)";c.fillRect(r.x0,r.y0,r.x1-r.x0,r.y1-r.y0);c.restore();continue;}
        const p=fields[i],pw=r.x1-r.x0,ph=r.y1-r.y0,bh=Math.min(ph*.2,H>950?52:40),s=Math.min(pw*.98,ph-bh-6);
        art(v,"harvest_field",(r.x0+r.x1)/2,r.y0+(ph-bh)/2,s,s,p.hurt==="dry"?6:p.hurt==="flood"?7:p.hurt==="wind"?5:p.rice);
        if(choice>=0&&p.rice<4){c.save();c.strokeStyle="#fff38a";c.lineWidth=4;c.strokeRect(r.x0+2,r.y0+2,pw-4,ph-4);c.restore();}
        button(v,(r.x0+r.x1)/2,r.y1-bh/2,pw-4,bh,p.rice===4?"수확 완료":"물 "+p.water+" · 벼 "+p.rice,p.rice===4);
        if(applied?.i===i&&g.t<applied.until&&applied.delta){
          const d=applied.delta;
          v.label(d>0?"+"+d:"−"+Math.abs(d),(r.x0+r.x1)/2,r.y0+Math.min(36,ph*.2),29,d>0?"#fff38a":"#ffba9d");
        }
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
  const start=MissionTemplates.lab_harvest;
  MissionTemplates.lab_harvest=function(api,cfg){
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const press=canvas.onpointerdown,cancel=canvas.onpointercancel;
    let owner=null;
    canvas.onpointercancel=null;
    canvas.onpointermove=null;
    canvas.onpointerdown=function(e){
      if(owner!==null||K.paused||document.hidden||e.button!==0)return;
      press.call(canvas,e);
      owner=e.pointerId;
    };
    canvas.addEventListener("pointerup",function(e){
      if(e.pointerId===owner){owner=null;}
    });
    function reset(){
      owner=null;
      cancel.call(canvas);
    }
    function abort(e){if(e.pointerId===owner)reset();}
    canvas.addEventListener("pointercancel",abort);
    canvas.addEventListener("lostpointercapture",abort);
    function key(e){
      if(e.type==="keydown"&&(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")){reset();return;}
    }
    function pauseClick(e){if(e.target.closest(".pause-btn, .pause-go"))reset();}
    for(const [node,type,fn,capture] of [[document,"keydown",key,true],[document,"click",pauseClick,true],
      [window,"blur",reset,false],[document,"visibilitychange",reset,false]]){
      node.addEventListener(type,fn,capture);api.cleanup(()=>node.removeEventListener(type,fn,capture));
    }
    api.cleanup(reset);
  };
})(LabKit,MissionKit);
