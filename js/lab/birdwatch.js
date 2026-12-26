/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "seocheon",
  "title": "쉿! 철새 관찰단",
  "rule": "어미가 고개를 들면 풀숲에 숨어요!",
  "how": "왼쪽 꾹 또는 → 이동 / 오른쪽 꾹 또는 Space 숨기 / 관찰창에서 찰칵",
  "fact": "서천 금강하구에는 겨울 철새가 많이 찾아와요.",
  "icon": "v13_watch_mother",
  "steps": [
    [
      "tap",
      "왼쪽 꾹 또는 → 이동"
    ],
    [
      "tap",
      "오른쪽 꾹 또는 Space 숨기"
    ],
    [
      "tap",
      "관찰창에서 찰칵"
    ]
  ],
  "items": [
    [
      "v13_watch_mother",
      "어미"
    ],
    [
      "v13_watch_cover",
      "풀숲"
    ],
    [
      "v13_watch_chick",
      "새끼"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  // 12-25 밤: v13 그림 도착 — 어미(고니) 3동작 · 새끼 묶음 2 · 풀숲 4종 · 토끼 6칸(걷기 3·서기·숨기·앞모습)
  const sheets={"watch_bg":[1,"탐방로"],"watch_mother":[3,"어미"],"watch_cover":[4,"풀숲"],"watch_chick":[2,"새끼"],"watch_rabbit":[6,"토끼"]};
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  /* 그림 비율을 지켜 w×h 안에 맞춤(배경은 꽉 채우고 넘친 곳은 잘라 냄). 바닥선 = 상자 아래(bottom) */
  function art(v,name,x,y,w,h,index=0,alpha=1,bottom=false){
    const [count,label]=sheets[name],id="v13_"+name;
    const im=window.ASSET_MANIFEST[id] && K.image(id),c=v.c;
    c.save();c.globalAlpha=alpha;
    if(im && im.ok){
      const sw=im.width/count,bg=name.endsWith("bg"),s=(bg?Math.max:Math.min)(w/sw,h/im.height),dw=sw*s,dh=im.height*s;
      if(bg){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
      c.imageSmoothingEnabled=s<1;
      const inset=count>1 && sw>4 ? 1 : 0;
      c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,x-dw/2,bottom?y+h/2-dh:y-dh/2,dw,dh);
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("birdwatch",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const goal=1760+lv*290;
    let pos=0,stage=1,phase=0,left=3,spy=0,mistakes=0,hide=0,stun=0,think=0,cover=false,photo=0;
    const allowed=4-lv;
    g.step=function(dt,k){
      g.t+=dt;stun-=dt;
      const hiding=k.hide??(keys.has("Space")||held&&k.target?.x>=450);
      const walking=k.go??(keys.has("ArrowRight")||held&&k.target?.x<450);
      hide=clamp(hide+dt*(hiding?9:-7));
      if(pos>=goal){
        if(!photo&&(k.snap||k.click||pulse.has("Space"))){photo=dt;sound("hit");}
        if(photo)photo+=dt;
      }else{
        left-=dt;
        if(left<=0){
          phase=(phase+1)%3;
          if(phase===0){
            stage=Math.min(3,1+Math.floor(pos*3/goal));spy=Math.floor(rng()*stage);
          }
          left=[3.35-lv*.44-stage*.28+rng()*1.4,1.22-.255*lv-.103*stage,1+rng()*.85][phase];
          sound(["tap","tick","whoosh"][phase]);
        }
        if(phase===2 && hide<.77 && stun<0){
          mistakes++;stun=left+.4;pos=Math.max(0,pos-72);sound("miss");
        }
        if(stun<=0 && walking && !hiding && hide<.25)pos=Math.min(goal,pos+85*dt);
      }
      pulse.clear();
      if(photo>1.25 || mistakes>=allowed || g.t>88)finish(photo>0,photo?1:pos/goal,"관찰 기록 · 들킨 횟수 "+mistakes);
    };
    g.bot=function(noise){
      if((think-=1/60)<=0){cover=phase!==0;think=noise?.14+rng()*.58:.08;}
      return {go:!cover,hide:cover,snap:pos>=goal};
    };
    g.draw=function(v){
      const y=H*.68,x=112+655*pos/goal;
      art(v,"watch_bg",450,H/2,900,H);
      // 어미 고니: 0 고개 숙여 돌봄 · 1 앞을 봄(고개를 들어요) · 2 뒤돌아봄(토끼가 있는 왼쪽을 살핌 = 들키는 때)
      for(let i=0;i<stage;i++){
        const a=450+258*(i-(stage-1)/2),m=i===spy?phase:0,mh=Math.min(196,H*.29);
        art(v,"watch_mother",a-14,H*.33,170,mh,m,1,true);
        art(v,"watch_chick",a+58,H*.33+mh*.5-24,104,62,Math.floor(g.t*1.5)%2,1,true);
        v.label(["돌봄","고개를 들어요","살피는 중"][m],a,H*.502,24,m?"#ffd182":"#fff");
      }
      v.hud(stage+"단계   ·   남은 기회 "+(allowed-mistakes)+"   ·   "+Math.ceil(88-g.t)+"초");
      // 토끼: 걸을 때 0~2 · 멈춤 3 · 숨으면 4(풀숲에 숨은 그림) · 들켰을 때와 사진 찍을 때 5(앞모습)
      const walking=hide<.25&&stun<=0&&pos<goal&&g.lastPos!==undefined&&pos>g.lastPos;g.lastPos=pos;
      const rf=photo||pos>=goal||stun>0?5:hide>.5?4:walking?Math.floor(pos/18)%3:3;
      art(v,"watch_rabbit",x,y,104,112,rf,1,true);
      // 풀숲: 길을 넷으로 나눠 구간마다 다른 풀숲(숨는 곳마다 다르게)
      const cv=Math.min(3,Math.floor(pos*4/goal));
      art(v,"watch_cover",x,y+60-hide*30,[150,150,170,180][cv],62+hide*48,cv,1,true);
      if(photo){v.box(0,0,900,H,"rgba(255,255,255,"+clamp(1-photo*3)+")");v.label("찰칵! 관찰 기록 완료",450,H*.57,39);}
      else if(pos>=goal)button(v,450,H*.91,800,H*.13,"관찰창 · 눌러서 사진 찍기",true);
      else{
        if(stun>0)v.label("들켰어요! 잠시 기다려요",450,H*.58,30,"#ffc289");
        button(v,225,H*.916,420,H*.127,"꾹 · 살금살금 →",phase===0);
        button(v,675,H*.916,420,H*.127,"꾹 · 숨기 Space",phase!==0);
      }
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_birdwatch;
  MissionTemplates.lab_birdwatch=function(api,cfg){
    let pointer = null;
    reset();
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const down=canvas.onpointerdown, move=canvas.onpointermove, cancel=canvas.onpointercancel;
    function reset(){keys.clear();pulse.clear();held=false;pointer=null;}
    function clear(){reset();cancel();}
    canvas.onpointerdown=function(e){
      if(K.paused || document.hidden || e.button!==0 || pointer!==null || (e.pointerType==="touch"&&!e.isPrimary))return;
      pointer=e.pointerId;
      held=true;
      down.call(this,e);
    };
    canvas.onpointermove=function(e){if(e.pointerId===pointer)move.call(this,e);};
    canvas.onpointerup=function(e){if(e.pointerId===pointer){pointer=null;held=false;}};
    canvas.onpointercancel=canvas.onlostpointercapture=function(e){if(e.pointerId===pointer)clear();};
    function key(e){
      if(["Escape","p","P","ㅔ"].includes(e.key)){clear();return;}
      if(!["ArrowRight","Space"].includes(e.code))return;
      if(e.type==="keyup"){keys.delete(e.code);return;}
      if(K.paused || document.hidden || e.repeat || e.target.closest?.("button,input,select,textarea"))return;
      e.preventDefault();
      keys.add(e.code);if(e.code==="Space")pulse.add(e.code);
    }
    function pauseButton(e){if(e.target.closest(".pause-btn, .pause-go"))clear();}
    const listeners=[[document,"keydown",key],[document,"keyup",key],[document,"click",pauseButton],
      [window,"blur",clear],[document,"visibilitychange",clear]];
    for(const [node,type,fn] of listeners)node.addEventListener(type,fn,true);
    api.cleanup(()=>{
      reset();
      for(const [node,type,fn] of listeners)node.removeEventListener(type,fn,true);
    });
  };
})(LabKit,MissionKit);
