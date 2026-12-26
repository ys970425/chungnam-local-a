/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "seocheon",
  "title": "모시 한 필의 여행",
  "rule": "먼저 공방을 견학하고 그림을 순서대로 골라요!",
  "how": "다음으로 견학 / 순서대로 눌러 놓기 / 막히면 다시 보기",
  "fact": "한산모시는 모시째기, 모시삼기, 모시날기, 모시매기를 거쳐 베틀로 짜요.",
  "icon": "v13_mosi_steps",
  "steps": [
    [
      "tap",
      "다음으로 견학"
    ],
    [
      "tap",
      "순서대로 눌러 놓기"
    ],
    [
      "tap",
      "막히면 다시 보기"
    ]
  ],
  "items": [
    [
      "v13_mosi_steps",
      "과정"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"mosi_steps":[9,"과정"],"mosi_bg":[1,"공방"]};
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  const ALT={"mosi_bg":"v10_loom_bg","mosi_steps:0":null,"mosi_steps:1":null,"mosi_steps:2":null,"mosi_steps:3":null,"mosi_steps:4":null,"mosi_steps:5":null,"mosi_steps:6":null,"mosi_steps:7":"v10_loom_shuttle","mosi_steps:8":"v10_ramie_1"};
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
      const sw=im.width/count,bg=name==="mosi_bg",s=(bg?Math.max:Math.min)(w/sw,h/im.height),dw=sw*s,dh=im.height*s;   // 12-26: 비율 지킴(단계 그림은 정사각)
      // Prevent adjacent frames bleeding at fractional scale.
      c.imageSmoothingEnabled=sw>dw*1.5;
      const inset=count>1 && sw>4 ? 1 : 0;
      if(bg){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
      c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,x-dw/2,y-dh/2,dw,dh);
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("mosi",card,Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS,["ui_scroll"]).join(" "),function(lv,rng){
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
    // 서천군 한산모시관 제작과정. 카드와 견학의 순번을 함께 관리한다.
    const names=["재배와 수확","태모시 만들기","모시째기","모시삼기","모시굿 만들기","모시날기","모시매기","모시짜기","모시표백"];
    const captions=["모시풀을 길러 거둬요","껍질에서 섬유를 얻어요","올을 하나씩 쪼개요","가느다란 올을 이어요","이은 실을 모아요","길이에 맞춰 실을 준비해요","실에 풀을 먹여요","베틀로 천을 짜요","천을 희게 해요"];
    const order=[2,3,5,6,7,0,1,4,8],goal=3+lv,limit=123-lv*8;
    let tour=0,round=0,deck,seq,placed=0,hint=0,cursor=0,think=0,repeat=0,transition=0;
    function deal(){
      seq=order.slice(0,Math.min(9,5+round+lv)).sort((a,b)=>a-b);
      deck=seq.slice();
      for(let i=deck.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
      }
      placed=cursor=0;hint=0;
    }
    deal();
    function pos(i){return {x:165+(i%3)*285,y:H*(.245+.216*Math.floor(i/3))};}
    g.step=function(dt,k){
      g.t+=dt;hint-=dt;repeat-=dt;
      if(g.t>=limit)return finish(round>=goal,round/goal,round+"번의 제작 순서를 완성했어요.");
      if((transition-=dt)>0)return;
      const p=k.click,enter=pulse.delete("Enter");
      if(tour>=0){
        if(p||enter){
          sound("tap");tour+=p&&p.x<295?-1:1;tour=Math.max(0,tour);
          if(tour===9)tour=-1;
        }
        return;
      }
      if(p?.y>H*.85){tour=0;return;}
      if((k.x||k.y)&&repeat<=0){cursor=(cursor+(k.x||k.y*3)+deck.length)%deck.length;repeat=.23;}
      const i=enter?cursor:p?deck.findIndex((_,i)=>Math.abs(pos(i).x-p.x)<134&&Math.abs(pos(i).y-p.y)<H*.101):-1;
      if(i<0||deck[i]===null)return;
      if(deck[i]!==seq[placed]){hint=3;sound("miss");return;}
      deck[i]=null;placed++;hint=0;sound("coin");
      if(placed===seq.length){round++;transition=1;sound("level");deal();}
    };
    g.bot=function(noise){
      if((think-=1/60)>0||transition>0)return {};
      think=noise?1+rng()*1.65:.79;
      if(tour>=0)return {click:{x:660,y:H*.9}};
      const i=noise&&rng()<.23?Math.floor(rng()*deck.length):deck.indexOf(seq[placed]);
      return {click:pos(i)};
    };
    // 12-26 [32]: 글자가 베틀 그림 위에 겹쳐 안 보임 → 글 뒤에 두루마리(ui_scroll, CSS 와 같은 9칸 자르기)를 깜
    function scroll(v,x,y,w,h){
      const im=window.ASSET_MANIFEST.ui_scroll&&K.image("ui_scroll"),c=v.c;
      if(!im||!im.ok){v.box(x-w/2,y-h/2,w,h,"#f3dfb2f0");return;}
      const T=46,R=56,B=46,Lf=40,dt=Math.min(34,h*.3),dr=40,db=dt,dl=30,W=im.width,Hh=im.height,x0=x-w/2,y0=y-h/2;
      const sx=[0,Lf,W-R,W],sy=[0,T,Hh-B,Hh],dx=[x0,x0+dl,x0+w-dr,x0+w],dy=[y0,y0+dt,y0+h-db,y0+h];
      c.save();c.imageSmoothingEnabled=false;
      for(let r=0;r<3;r++)for(let q=0;q<3;q++)c.drawImage(im,sx[q],sy[r],sx[q+1]-sx[q],sy[r+1]-sy[r],dx[q],dy[r],dx[q+1]-dx[q],dy[r+1]-dy[r]);
      c.restore();
    }
    const INK="#4a2a10";
    function ink(v,t,x,y,size,color){K.text(v.c,t,x,y,Math.round(size),{color:color||INK,weight:"800",stroke:"#fff4d8"});}
    g.draw=function(v){
      art(v,"mosi_bg",450,H/2,900,H);
      if(tour>=0){
        v.hud("모시 공방 견학   "+(tour+1)+" / 9     ·     "+Math.ceil(limit-g.t)+"초");
        const bgIm=window.ASSET_MANIFEST.v13_mosi_bg&&K.image("v13_mosi_bg");
        if(bgIm&&bgIm.ok){   // 12-26: 새 공방 배경의 가운데 빈 벽(그림 안 x 365~1100, y 235~605)에 과정 그림과 글 — 두루마리 없이
          const s=Math.max(900/bgIm.width,H/bgIm.height),dx=(900-bgIm.width*s)/2,dy=(H-bgIm.height*s)/2;
          const wx=dx+732*s,wy=dy+235*s,wh=370*s,pic=Math.min(wh*.56,300);
          art(v,"mosi_steps",wx,wy+wh*.06+pic/2,pic,pic,tour);
          ink(v,names[tour],wx,wy+wh*.06+pic+wh*.12,Math.min(36,wh*.11),"#7a2e0c");
          ink(v,captions[tour],wx,wy+wh*.06+pic+wh*.24,Math.min(26,wh*.08));
        }else{
          scroll(v,450,H*.43,520,H*.63);
          art(v,"mosi_steps",450,H*.355,330,Math.min(330,H*.36),tour);
          ink(v,names[tour],450,H*.6,36,"#7a2e0c");
          ink(v,captions[tour],450,H*.67,26);
        }
        button(v,158,H*.899,260,H*.12,"이전");
        button(v,586,H*.899,545,H*.12,tour===8?"순서 맞추기":"다음  →",true);return;
      }
      v.hud((round+1)+"단계   ·   "+placed+"/"+seq.length+"장   ·   "+Math.ceil(limit-g.t)+"초");
      deck.forEach((a,i)=>{
        const {x,y}=pos(i);
        v.box(x-134,y-H*.101,268,H*.202,a===null?"#16594e":i===cursor?"#795631":"#112846dc");
        if(a===null)return v.label("완료",x,y,24);
        art(v,"mosi_steps",x,y-H*.027,138,H*.13,a);
        v.label(names[a],x,y+H*.064,H>900?32:24);
      });
      scroll(v,450,H*.823,760,H*.085);
      ink(v,transition>0?"한 필 완성!":hint>0?"다음은 "+names[seq[placed]]+" · "+captions[seq[placed]]:placed?names[seq[placed-1]]+" 다음은?":"가장 이른 과정을 골라요",450,H*.823,24);
      button(v,450,H*.922,462,H*.104,"견학 다시 보기");
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_mosi;
  MissionTemplates.lab_mosi=function(api,cfg){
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
