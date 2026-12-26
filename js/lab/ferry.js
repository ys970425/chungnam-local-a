/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "gongju",
  "title": "고마나루 나룻배 사공",
  "rule": "번갈아 저어 속도를 내고 나루 앞에서 멈춰요!",
  "how": "← 왼 노 · → 오른 노 / 한쪽을 더 저어 방향 바꾸기 / 나루에서 손 떼기",
  "fact": "고마나루는 금강가에 소나무 숲이 있는 옛 강나루예요.",
  "icon": "v13_ferry_boat",
  "steps": [
    [
      "tap",
      "← 왼 노 · → 오른 노"
    ],
    [
      "tap",
      "한쪽을 더 저어 방향 바꾸기"
    ],
    [
      "tap",
      "나루에서 손 떼기"
    ]
  ],
  "items": [
    [
      "v13_ferry_boat",
      "나룻배"
    ],
    [
      "v13_ferry_branch",
      "나뭇가지"
    ],
    [
      "v13_ferry_dock",
      "나루"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"ferry_bg":[1,"금강"],"ferry_boat":[3,"나룻배"],"ferry_branch":[2,"나뭇가지"],"ferry_dock":[1,"나루"],"ferry_wake":[2,"물살"]};
  let inputForRound=null;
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
  L.playfield("ferry",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
    const g={t:0},input=inputForRound;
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
    const length=425+lv*75,limit=107,dock=255+Math.floor(rng()*390),zone=117-21*lv;
    const edge=96,settleTime=.72;
    const logs=Array.from({length:7+lv*3},(_,i)=>({
      distance:(i+1)*(length-64)/(7+lv*3),x:145+610*rng(),phase:rng()*6
    })).filter(o=>o.distance>128);
    let x=450,dx=0,speed=0,travel=0,side=0,last=-1,chain=0,wind=0,drift=0;
    let bump=0,mooring=0,think=0,notice="",flash=0;
    function logX(o){return o.x+52*Math.sin(g.t*1.35+o.phase);}
    function row(dir){
      if(g.t-last<.17||bump>0)return;
      const even=dir!==side&&g.t-last<.92;
      chain=even?chain+1:0;
      speed=Math.min(12.8,speed+(even?4.95:1.95));
      dx=clamp(dx-dir*131,-220,220);side=dir;last=g.t;sound(even?"splash":"tap");
    }
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;flash-=dt;bump-=dt;
      if(k.stroke)row(k.stroke);
      if(input&&input.stroke){
        input.stroke.age+=dt;
        if(bump>0||input.stroke.age>.12)input.stroke=null;
        else if(g.t-last>=.17){row(input.stroke.dir);input.stroke=null;}
      }
      const remain=length-travel;
      const current=0.45+0.55*clamp((g.t-5)/5);
      wind=(22+15*lv)*Math.sin(g.t*.66)*current;
      drift=(28+13*lv)*Math.sin(.046*travel+1)*current;
      dx*=Math.exp(-dt*2.3);
      x=clamp(x+(dx+wind+drift)*dt*(remain<12?.56:1),edge,900-edge);
      if((x===edge&&dx<0)||(x===900-edge&&dx>0))dx=0;
      speed*=1-dt*(remain<12?2.5:.87);
      travel=Math.min(length,travel+speed*dt);
      for(const o of logs){
        if(o.passed || Math.abs(o.distance-travel)>4 || Math.abs(logX(o)-x)>91)continue;
        o.passed=true;speed*=.25;bump=1.1;chain=0;sound("miss");
        notice="나뭇가지! 잠시 속도가 줄어요";flash=1.1;
      }
      if(length-travel<3.5 && Math.abs(dock-x)<zone && speed<2.3){
        mooring+=dt;
      }else mooring=0;
      if(mooring>=settleTime||g.t>=limit)finish(mooring>=settleTime,mooring>=settleTime?1:.9*travel/length,
        mooring>=settleTime?"나루에 무사히 도착!":"나루까지 "+Math.ceil(length-travel)+"m");
    };
    g.bot=function(noise){
      if((think-=1/60)>0)return {};
      think=noise?.31+rng()*.65:.36;
      const remain=length-travel;
      const obstacle=logs.find(o=>!o.passed&&o.distance>travel-3&&o.distance<travel+31);
      let aim=remain<72?dock:450;
      if(obstacle)aim=clamp(logX(obstacle)+(x>logX(obstacle)?169:-169),90,810);
      const off=aim-x-dx*.33;
      if(remain<3.5 && Math.abs(off)<zone*.67)return {};
      return {stroke:Math.abs(off)>65?-Math.sign(off):side===1?-1:1};
    };
    g.draw=function(v){
      const y=H*.61,r=length-travel,scale=H*.009;
      // Keep the boat and driftwood in the water between the banks.
      art(v,"ferry_bg",450,H*.51,Math.max(900,H*1.46),H*1.12);
      const flow=wind+drift;
      for(let i=0;i<4;i++){
        const top=H*(.344+((g.t*.05+travel*.006+i*.25)%1)*.33);
        art(v,"ferry_wake",115+i*224,top,88,75,flow>0?1:0,.54);
      }
      if(r<56){
        const pierY=Math.max(H*.34,y-r*scale-76);
        // 12-25: 나루 그림(배경 잔교에서 자름, 92:83) 비율 그대로
        art(v,"ferry_dock",dock,pierY,Math.min(zone*2,104),94);
        if(r<22){
          const barY=pierY-57,aligned=Math.abs(dock-x)<zone;
          v.box(dock-zone-3,barY-3,zone*2+6,18,"#173143");
          v.box(dock-zone,barY,zone*2,12,aligned?"#24796b":"#8a6637");
          if(mooring>0)v.box(dock-zone,barY,zone*2*clamp(mooring/settleTime),12,"#98f1c9");
        }
      }
      for(const o of logs){
        const py=y-(o.distance-travel)*scale;
        if(py>H*.335&&py<H*.72)art(v,"ferry_branch",logX(o),py,116,67,Math.floor(o.phase)%2,o.passed?.32:1);
      }
      const c=v.c;
      c.save();c.translate(x,y);c.rotate(clamp(dx/920,-.36,.36));
      art(v,"ferry_boat",0,0,135,135,g.t-last>.24?0:side<0?1:2);c.restore();
      v.hud("남은 거리 "+Math.ceil(r)+"m   ·   "+Math.ceil(limit-g.t)+"초   ·   "+chain+"연속");
      const steer=r<3.5?Math.abs(x-dock)<zone?"손 떼고 정박!":x<dock?"왼 노로 오른쪽 →":"오른 노로 왼쪽 ←":"번갈아 저어요";
      const arrows=n=>n<0?"←":"→";
      button(v,450,H*.188,810,H*.085,flash>0?notice:steer+"     바람 "+arrows(wind)+"   물살 "+arrows(drift));
      button(v,225,H*.909,415,H*.133,"← 왼 노",r<3.5?x<dock-zone:side!==-1);
      button(v,675,H*.909,415,H*.133,"오른 노 →",r<3.5?x>dock+zone:side!==1);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_ferry;
  MissionTemplates.lab_ferry=function(api,cfg){
    const input={stroke:null};
    inputForRound=input;
    try{start(api,cfg);}finally{inputForRound=null;}
    const canvas=api.area.querySelector("canvas.kit-canvas");
    function reset(){input.stroke=null;}
    function enabled(){return !K.paused&&!document.hidden;}
    function queue(dir){if(!input.stroke)input.stroke={dir,age:0};}
    canvas.onpointerdown=function(e){
      if(!enabled()||e.button!==0)return;
      const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      if(x<0||x>1||y<0.24||y>1)return;
      e.preventDefault();
      queue(x<.5?-1:1);
    };
    canvas.onpointermove=null;
    function key(e){
      if(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ"){reset();return;}
      if(!enabled()||e.repeat)return;
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
        e.preventDefault();
        queue(e.key==="ArrowLeft"?-1:1);
      }
    }
    function pauseClick(e){if(e.target.closest(".pause-btn, .pause-go"))reset();}
    for(const [node,type,fn,capture] of [[document,"keydown",key,true],[document,"click",pauseClick,true],
      [window,"blur",reset,false],[document,"visibilitychange",reset,false]]){
      node.addEventListener(type,fn,capture);api.cleanup(()=>node.removeEventListener(type,fn,capture));
    }
    api.cleanup(reset);
  };
})(LabKit,MissionKit);
