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
  const sheets={"watch_bg":[1,"탐방로"],"watch_mother":[3,"어미"],"watch_cover":[1,"풀숲"],"watch_chick":[2,"새끼"],"watch_rabbit":[4,"토끼"]};
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  const ALT={"watch_bg":["v12_rg_bg_seocheon_run",0,40,600,520],"watch_mother":["v13_birds_flock",0,0,0.25,1],"watch_chick":["v13_birds_flock",0,0,0.25,1],"watch_cover":"v10_wj_hay","watch_rabbit":"v10_cr_rabbit_right"};
  // 12-25 [23]: v13 그림이 오기 전에는 있는 그림으로(글자 상자 대신). 값 = 그림 ID 또는 [ID, 자를 x, y, 너비, 높이]. null = 그리지 않음(이름 글만)
  const ALT_IDS=[...new Set(Object.values(ALT).filter(Boolean).map(a=>[].concat(a)[0]))];
  function altArt(v,name,x,y,w,h,index,alpha){
    if(window.ASSET_MANIFEST["v13_"+name])return false;
    const key=(name+":"+index) in ALT?name+":"+index:name;if(!(key in ALT))return false;
    if(ALT[key]===null)return true;
    if(typeof ALT[key]==="function"){ALT[key](v,x,y,w,h,alpha);return true;}
    const a=[].concat(ALT[key]),im=window.ASSET_MANIFEST[a[0]]&&K.image(a[0]);if(!im||!im.ok)return false;
    const fw=(n,full)=>!n?full:n<=1?full*n:n,sx=a[1]||0,sy=a[2]||0,sw=fw(a[3],im.width),sh=fw(a[4],im.height),cover=/bg$/.test(name),s=cover?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh),c=v.c;
    c.save();c.globalAlpha=alpha;if(cover){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
    c.imageSmoothingEnabled=s<1;c.drawImage(im,sx,sy,sw,sh,x-sw*s/2,y-sh*s/2,sw*s,sh*s);c.restore();return true;
  }
  function art(v,name,x,y,w,h,index=0,alpha=1){
    if(altArt(v,name,x,y,w,h,index,alpha))return;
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
  L.playfield("birdwatch",card,Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS).join(" "),function(lv,rng){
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
      const walking=k.go??(k.x>0||held&&k.target?.x<450);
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
      for(let i=0;i<stage;i++){
        const a=450+258*(i-(stage-1)/2),m=i===spy?phase:0;
        art(v,"watch_mother",a,H*.32,181,Math.min(196,H*.286),m);
        art(v,"watch_chick",a+109,H*.435,60,51,Math.floor(g.t*2)%2);
        v.label(["돌봄","고개를 들어요","살피는 중"][m],a,H*.502,24,m?"#ffd182":"#fff");
      }
      v.hud(stage+"단계   ·   남은 기회 "+(allowed-mistakes)+"   ·   "+Math.ceil(88-g.t)+"초");
      art(v,"watch_rabbit",x,y+hide*23,99,106,Math.floor(pos/15)%4,1-hide*.75);
      art(v,"watch_cover",x,y+60-hide*39,162,69+hide*40);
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
    function reset(){keys.clear();pulse.clear();held=false;}
    reset();start(api,cfg);
    const canvas=api.area.querySelector("canvas.kit-canvas");
    function press(){if(!K.paused)held=true;}
    function release(){held=false;}
    function key(e){
      if(e.type==="keyup"){keys.delete(e.code);return;}
      if(K.paused || e.repeat || e.target.tagName==="BUTTON")return;
      if(["Space","KeyZ","Enter","KeyA","KeyD"].includes(e.code))e.preventDefault();
      keys.add(e.code);pulse.add(e.code);
    }
    for(const [node,type,fn] of [[canvas,"pointerdown",press],[canvas,"pointerup",release],
      [canvas,"lostpointercapture",release],[canvas,"pointercancel",release],
      [document,"keydown",key],[document,"keyup",key],[window,"blur",reset],[document,"visibilitychange",reset]]){
      node.addEventListener(type,fn);api.cleanup(()=>node.removeEventListener(type,fn));
    }
    api.cleanup(reset);
  };
})(LabKit,MissionKit);
