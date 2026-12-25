/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "gongju",
  "title": "공산성 수문장 깃발 놀이",
  "rule": "구령대로 깃발을 바꿔요. ‘말고’ 뒤를 잘 들어요!",
  "how": "← 청기 바꾸기 / → 백기 바꾸기 / 그대로는 기다리기",
  "fact": "공산성은 금강 가에 있는 백제 왕성이고 성벽이 2.6km 이어져요.",
  "icon": "v13_gate_guard",
  "steps": [
    [
      "tap",
      "← 청기 바꾸기"
    ],
    [
      "tap",
      "→ 백기 바꾸기"
    ],
    [
      "tap",
      "그대로는 기다리기"
    ]
  ],
  "items": [
    [
      "v13_gate_guard",
      "수문장"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"gate_bg":[1,"공산성"],"gate_guard":[6,"수문장"]};   // 12-25: 6포즈 = 둘 다 내림·청기·백기·둘 다 올림·갸우뚱(틀림)·환호(맞음)
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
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
  L.playfield("gateflag",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const length=[18,24,32][lv],goal=[12,18,29][lv];
    let blue=0,white=0,target=0,round=0,hit=0,streak=0,cmd,time,span,breakTime=0,reply="",acted=false;
    function order(){
      const current=blue+2*white;
      const flip=rng()<.5?1:2,both=round>4&&rng()<.14+lv*.105;
      const f=flip===1?"청기":"백기",other=flip===1?"백기":"청기";
      const trap=round>=3&&rng()<.23+.11*lv;
      target=current^(both?3:flip);
      const action=target&flip?"올려":"내려";

      if(trap&&rng()<.37){
        target=current;cmd=f+" "+(current&flip?"내리지":"올리지")+" 마!";
      }else if(both){
        cmd=(target===0||target===3)?"둘 다 "+(target?"올려!":"내려!"):"청기 "+(target===1?"올리고 백기 내려!":"내리고 백기 올려!");
      }else cmd=trap?other+" 말고 "+f+" "+action+"!":f+" "+action+"!";
      time=span=[3.9,3.12,2.16][lv]*(1-.41*round/length)+(both?.36:0);
      acted=false;sound("tick");
    }
    order();
    g.step=function(dt,k){
      g.t+=dt;
      if(breakTime>0){
        pulse.clear();
        if((breakTime-=dt)<=0)order();
        return;
      }
      const left=k.left||pulse.delete("ArrowLeft")||k.click?.x<450;
      const right=k.right||pulse.delete("ArrowRight")||k.click?.x>=450;
      if(left)blue^=1;
      if(right)white^=1;
      if(left||right){sound("whoosh");acted=true;}
      if((time-=dt)<=0){
        round++;
        if(target===blue+2*white){
          hit++;streak++;sound("coin");reply=streak+"연속 성공!";
        }else{
          streak=0;sound("miss");reply="정답  청기 "+(target&1?"↑":"↓")+"   백기 "+(target&2?"↑":"↓");
        }
        if(round===length)return finish(hit>=goal,hit/length,hit+"번 맞혔어요.");
        breakTime=.59;
      }
    };
    let react=0;
    g.bot=function(noise){
      if(breakTime>0){react=0;return {};}
      if(!react)react=noise?.45+rng()*1.45:.64;
      if(!acted&&span-time>react){
        const mask=target^(blue+2*white);
        if(!mask){acted=true;return {};}
        return {left:mask&1,right:mask&2};
      }
      return {};
    };
    g.draw=function(v){
      v.back("v13_gate_bg");
      v.hud(Math.min(round+1,length)+" / "+length+"     ·     정답 "+hit+" / 목표 "+goal);
      button(v,450,H*.225,790,H*.152,breakTime>0?reply:cmd,breakTime>0&&streak);
      if(!breakTime&&span-time<.16)v.label("!",82,H*.22,28);
      v.box(55,H*.306,790*clamp(time/span),11,time<.65?"#ff9566":"#78efd7");
      // 그림 비율(한 칸 77:74) 그대로. 구령 사이 쉬는 동안은 맞으면 환호(5)·틀리면 갸우뚱(4)
      const gim=window.ASSET_MANIFEST.v13_gate_guard&&K.image("v13_gate_guard"),gr=gim&&gim.ok?gim.width/6/gim.height:77/74;   // 12-26 새 그림(칸 331×377) 비율 그대로
      const gh=H*.39,gw=Math.min(860,gh*gr);
      art(v,"gate_guard",450,H*.568,gw,gh,breakTime>0?(streak?5:4):blue+white*2);
      for(const [x,on,name] of [[229,blue,"청기"],[671,white,"백기"]]){
        v.box(x-205,H*.822,410,H*.143,name==="청기"?"#2154ad":"#e1edff");
        v.label(name+(on?"  ↑  올라감":"  ↓  내려감"),x,H*.867,H>950?38:30);
        v.label(on?"눌러서 내리기":"눌러서 올리기",x,H*.928,H>950?28:20);
      }
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_gateflag;
  MissionTemplates.lab_gateflag=function(api,cfg){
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
