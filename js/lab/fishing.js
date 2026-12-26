/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "dangjin",
  "title": "왜목마을 낚시왕",
  "rule": "찌가 푹 잠길 때 챔질하고 초록 칸으로 따라가요!",
  "how": "잠기면 꾹 / 누르면 칸이 올라가요 / 떼면 내려가요",
  "fact": "당진 왜목마을에서는 해돋이와 해넘이를 볼 수 있고 갯바위 낚시도 할 수 있어요.",
  "icon": "v13_fish_bobber",
  "steps": [
    [
      "tap",
      "잠기면 꾹"
    ],
    [
      "tap",
      "누르면 칸이 올라가요"
    ],
    [
      "tap",
      "떼면 내려가요"
    ]
  ],
  "items": [
    [
      "v13_fish_bobber",
      "찌"
    ],
    [
      "v13_fish_rod",
      "낚싯대"
    ],
    [
      "v13_fish_species",
      "물고기"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"fish_bg":[1,"갯바위"],"fish_bobber":[4,"찌"],"fish_rod":[3,"낚싯대"],"fish_species":[5,"물고기"],"fish_shadow":[5,"그림자"],"fish_fx":[1,"물보라"]};   // 12-25: 그림자 = 물고기 5종과 같은 순서 실루엣
  let held=false,space=false,keyTap=false,cancelHold=false;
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
  L.playfield("fishing",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const gaits=["물결","급상승","잠수","갈지자","돌진"],book=[0,0,0,0,0];
    const goal=4+lv,radius=[.235,.18,.15][lv],limit=83;
    let phase,age,kind,bite,fish,bar,speed,meter,was=false,think=0,down=false,total=0;
    function enter(p){
      phase=p;age=0;
      if(p==="wait"){
        kind=(total+Math.floor(rng()*2))%5;bite=3+rng()*1.8;
        bar=fish=.5;speed=0;meter=.32;
      }else sound({dip:"splash",fight:"hit",log:"coin",away:"miss"}[p]);
    }
    enter("wait");
    function bob(){
      if(phase==="dip")return 3;
      const t=bite-age;
      if(t<.52 || (lv && t>1.35 && t<1.72))return 2;
      return t<2.2 && Math.cos(t*15)>0?1:0;
    }
    function swim(t){
      const a=t*(1.35+lv*.32);
      return .5+.345*[Math.sin(a),Math.tanh(2*Math.sin(a)),Math.sin(a)*.72-Math.abs(Math.sin(a*1.6))*.27,
        Math.asin(Math.sin(a*1.45))*.61,Math.sin(a+.7*Math.sin(2*a))][kind];
    }
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;age+=dt;
      if(cancelHold&&k.down===undefined){cancelHold=false;was=false;speed=0;}
      const on=k.down??(held||space),tap=k.click||keyTap||(on&&!was);
      keyTap=false;
      was=on;
      if(phase==="wait"){
        if(tap&&bite-age<([.16,.09,.045][lv]))enter("fight");
        else if(age>=bite)enter("dip");
        else if(tap)enter("away");
      }else if(phase==="dip"){
        if(tap)enter("fight");
        else if(age>1.35-lv*.38)enter("away");
      }else if(phase==="fight"){
        fish=swim(age);
        speed+=dt*((on?4:-4)-speed*4);
        bar=clamp(bar+speed*dt,radius,1-radius);
        if(bar===radius||bar===1-radius)speed*=.65;
        meter+=dt*(Math.abs(fish-bar)<radius?.21:-.105);
        if(meter>=1){book[kind]++;total++;enter("log");}
        else if(meter<=0)enter("away");
      }else if(age>1.75){
        if(total===goal)return finish(true,1,"관찰 도감 "+book.filter(Boolean).length+"종 · "+total+"마리를 놓아줬어요.");
        enter("wait");
      }
      if(g.t>=limit)finish(total>=goal,total/goal,"관찰한 물고기 "+total+"마리");
    };
    g.bot=function(noise){
      if((think-=1/60)<=0){
        down=phase==="dip" || (phase==="fight" && fish>bar+.12*speed);
        think=noise?.13+rng()*.24:.055;
      }
      return {down};
    };
    g.draw=function(v){
      const z=H>950?1.38:1,y=H*.54,match=phase==="fight";
      art(v,"fish_bg",450,H/2,900,H);
      // 12-25 그림 맞춤: 배경 그림 속 토끼가 이미 낚싯대를 들고 있어 따로 그리던 낚싯대(fish_rod)는 그림이 없을 때만 그림.
      // 찌는 배경의 낚싯줄이 물에 닿는 자리(가로 0.45, 세로 0.49)에, 그림 비율(83:92) 그대로.
      const hasBg=window.ASSET_MANIFEST.v13_fish_bg&&K.image("v13_fish_bg").ok,bx=hasBg?405:505,by=hasBg?H*.49:y;
      if(!hasBg)art(v,"fish_rod",221,H*.45,351,184,match?1+Math.floor(age*4)%2:phase==="dip"?1:0);
      // 배경 토끼 낚싯대 끝(그림의 가로 0.438·세로 0.196)에서 찌·물속 물고기까지 줄. 기다릴 때는 느슨하게 처지고, 잠기거나 싸울 때는 팽팽하게
      function line(x2,y2,slack){
        const x1=900*.435,y1=H*.194,c=v.c;   // 12-26 새 배경(소나무, 줄 없음)의 낚싯대 끝 고리 (728,182)/(1672×941)
        c.save();c.strokeStyle="#f4ecd8";c.globalAlpha=.85;c.lineWidth=2.2;c.beginPath();c.moveTo(x1,y1);
        c.quadraticCurveTo((x1+x2)/2+slack*.4,(y1+y2)/2+slack,x2,y2);c.stroke();c.restore();
      }
      if(hasBg&&(phase==="wait"||phase==="dip"))line(bx,by-44+10*bob(),phase==="dip"?2:22-6*bob());
      if(hasBg&&match)line(bx+(fish-.5)*150,by+6,-6+18*Math.abs(fish-bar));
      if(hasBg&&phase==="away")line(bx,by-40,30);
      if(phase==="wait"||phase==="dip"){
        const b=bob();
        art(v,"fish_shadow",bx+40+360*clamp((bite-age)/3),by+110+7*Math.sin(age*5),139,72,kind,.6);
        art(v,"fish_bobber",bx+Math.sin(age*20)*b*2,by+10*b,96,106,b);
        if(phase==="dip"&&age<.5)art(v,"fish_fx",bx,by+18,120*(.6+age),107*(.6+age),0,1-age*1.6);
      }
      if(match&&hasBg)art(v,"fish_fx",bx+(fish-.5)*150,by+18,90,80,0,.35+.25*Math.sin(age*9));
      if(match){
        const top=H*.15,len=H*.61;
        v.box(542,top,180,len,"#091e32e8");
        v.box(546,top+(1-bar-radius)*len,172,2*radius*len,"#16ab71");
        art(v,"fish_species",632,top+(1-fish)*len,113,69,kind);
        v.box(745,top,38,len,"#132540");
        v.box(745,top+len*(1-meter),38,len*meter,"#ffd36b");
        button(v,287,H*.68,301,62,gaits[kind]+" · "+Math.floor(meter*100)+"%");
      }
      if(phase==="log")art(v,"fish_species",480+age*110,y-120*Math.sin(age*1.8),190,115,kind,clamp(3-age*1.7));
      v.hud("도감  "+total+" / "+goal+" 마리     ·     "+Math.ceil(limit-g.t)+"초");
      book.forEach((n,i)=>{
        if(n){art(v,"fish_species",65+91*i,103*z,72,44,i);v.label(n,94+91*i,124*z,23);}
      });
      const cue=match?"꾹 누르면 위로 · 떼면 아래로":phase==="dip"?"쑥! 지금 누르세요":phase==="log"?"도감에 기록하고 놓아줘요":phase==="away"?"놓쳤어요 · 다시 기다려요":bob()?"까딱! 아직 기다려요":"찌가 완전히 잠기면 눌러요";
      button(v,450,H-64*z,780,95*z,cue,match||phase==="dip");
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_fishing;
  MissionTemplates.lab_fishing=function(api,cfg){
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const press=canvas.onpointerdown,cancel=canvas.onpointercancel;
    let owner=null;
    canvas.onpointercancel=null;
    canvas.onpointermove=null;
    canvas.onpointerdown=function(e){
      if(owner!==null||K.paused||document.hidden||e.button!==0)return;
      press.call(canvas,e);
      owner=e.pointerId;held=true;
    };
    canvas.addEventListener("pointerup",function(e){
      if(e.pointerId===owner){owner=null;held=false;}
    });
    function reset(){
      owner=null;held=false;space=false;keyTap=false;cancelHold=true;
      cancel.call(canvas);
    }
    function abort(e){if(e.pointerId===owner)reset();}
    canvas.addEventListener("pointercancel",abort);
    canvas.addEventListener("lostpointercapture",abort);
    function key(e){
      if(e.type==="keydown"&&(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")){reset();return;}
      if(e.code!=="Space")return;
      if(e.type==="keyup"){space=false;return;}
      if(!K.paused&&!document.hidden&&!e.repeat&&e.target.tagName!=="BUTTON"){e.preventDefault();space=keyTap=true;}
    }
    function pauseClick(e){if(e.target.closest(".pause-btn, .pause-go"))reset();}
    for(const [node,type,fn,capture] of [[document,"keydown",key,true],[document,"click",pauseClick,true],
      [window,"blur",reset,false],[document,"visibilitychange",reset,false],[document,"keyup",key,true]]){
      node.addEventListener(type,fn,capture);api.cleanup(()=>node.removeEventListener(type,fn,capture));
    }
    api.cleanup(reset);
  };
})(LabKit,MissionKit);
