/* 왜목마을 낚시왕 */
(function(){
  "use strict";
  const card={
    "title": "왜목마을 낚시왕",
    "extraGame": true,
    "soft": "dangjin",
    "icon": "v10_sea_fish",
    "rule": "찌가 쏙 잠길 때 누르고 줄을 초록 칸에 맞춰요!",
    "how": "살짝 흔들리면 기다려요. 깊이 잠기면 누르고, 줄이 팽팽하면 손을 떼요. 관찰한 물고기는 놓아줘요.",
    "fact": "당진 왜목마을에서는 해돋이와 해넘이를 볼 수 있고 갯바위 낚시도 할 수 있어요.",
    "steps": [
      [
        "tap",
        "쏙 잠기면 누르기"
      ],
      [
        "hold",
        "누르면 팽팽하게"
      ],
      [
        "space",
        "떼면 느슨하게"
      ]
    ],
    "items": [
      [
        "v10_sea_fish",
        "관찰 도감"
      ],
      [
        "v10_balloon_red",
        "빨간 찌"
      ],
      [
        "v10_cr_splash",
        "깊은 입질"
      ]
    ]
  };
  let held=false;
  LabKit.playfield("fishing",card,"v10_sea_fish v10_balloon_red v10_cr_splash v10_sea_shallow v10_sea_fishboat v10_sea_gull_1 v10_sea_gull_2",function(lv,rng){
    const g={t:0},goal=4+lv,band=[32,22,15][lv],limit=72;
    const log=[],fish=["잔잔","퐁당","힘찬"];
    let mode,age,wait,feint,type,line,progress,bad,was=false,delay=0,action=false;
    function next(){
      mode="wait";age=0;wait=2.5+rng()*2;
      feint=lv>0 && rng()<.45+.2*lv;
      type=Math.floor(rng()*3);
    }
    next();
    g.step=function(dt,k){
      const down=k.down??held,press=(down&&!was)||k.click;
      was=down;g.t+=dt;age+=dt;
      if(mode==="wait"){
        if(press){mode="miss";age=0;}
        else if(age>=wait){mode="dip";age=0;}
      }else if(mode==="dip"){
        if(press){
          mode="line";age=0;line=46;progress=bad=0;
        }else if(age>1.45-.42*lv){mode="miss";age=0;}
      }else if(mode==="line"){
        const pull=lv===2?[28,44+18*Math.sin(age*5),59+21*Math.cos(age*3)][type]:26+lv*9;
        line=Math.max(0,Math.min(100,line+dt*((down?60+lv*22:0)-pull)));
        if(Math.abs(line-50)<=band){
          progress+=dt;bad=Math.max(0,bad-dt);
        }else bad+=dt;
        if(bad>1.35-.25*lv){mode="miss";age=0;}
        if(progress>=3+lv*.55){log.push(type);mode="release";age=0;}
      }else if(age>1.55)next();
      if(g.t>=limit || (log.length===goal && age>1.4)){
        g.done=true;g.win=log.length===goal;g.points=Math.round(1000*log.length/goal);
        g.result="관찰 도감 "+log.length+"마리 · 모두 놓아줬어요! "+card.fact;
      }
    };
    g.bot=function(noise){
      if((delay-=1/60)<=0){
        action=mode==="dip" || (mode==="line" && line<50);
        delay=noise?.21+rng()*.38:.12;
      }
      return {down:action};
    };
    g.draw=function(v){
      const h=v.h,y=h*.49,z=h>950?1.38:1;
      v.back("v10_sea_shallow");
      v.pic("v10_sea_fishboat",143,h*.26+5*Math.sin(g.t*2),180);
      v.pic("v10_sea_gull_"+(1+Math.floor(g.t*4)%2),815-(g.t*45)%740,h*.23,88);
      const lineOn=mode==="line",dip=mode==="dip",free=mode==="release";
      const wobble=mode==="wait" && (age>wait-.6 || (feint && age>1 && age<1.6));
      const x=450+Math.sin(g.t*3)*(lineOn?110:wobble?21:7);
      const offset=dip?70:Math.sin(g.t*6)*(wobble?14:4);
      if(free || lineOn)v.pic("v10_sea_fish",x+(free?age*160:0),y-(free?100*Math.sin(age*2):0),145*z,null,free?Math.min(1,2-age*1.35):1);
      else if(mode!=="miss")v.pic("v10_balloon_red",x,y+offset,62*z,null,dip?.32:1);
      if(dip||free||lineOn)v.pic("v10_cr_splash",x,y+42,160*z);
      v.hud("관찰 도감  "+log.length+" / "+goal+" 마리     ·     "+Math.ceil(limit-g.t)+"초");
      for(let i=0;i<log.length;i++){
        const px=450+(i-(log.length-1)/2)*98;
        v.box(px-45,70*z,90,59*z,"#102843cf");v.pic("v10_sea_fish",px-23,100*z,32);
        v.label(fish[log[i]],px+15,100*z,21);
      }
      const msg=lineOn?(line>50?"손을 떼요":"꾹 눌러요"):dip?"쏙! 지금 눌러요":free?"기록 완료 · 놓아줘요":mode==="miss"?"다시 기다려요":wobble?"살짝! 기다려요":"찌가 푹 잠길 때까지 기다려요";
      v.box(55,h-172*z,790,151*z,"#102843ed");
      v.label(msg,450,h-126*z,31*z,"#ffed9c");
      if(lineOn){
        v.box(100,h-88*z,700,34*z,"#ad5549");
        v.box(450-band*7,h-88*z,band*14,34*z,"#35be85");
        v.box(94+line*7,h-95*z,12,48*z,"white");
        v.box(100,h-37*z,700*progress/(3+lv*.55),8*z,"#ffd865");
      }else v.label("화면 또는 스페이스바",450,h-62*z,24*z);
    };
    return g;
  });
  // 한 번 누르기와 계속 누르기를 구분한다.
  const start=MissionTemplates.lab_fishing;
  MissionTemplates.lab_fishing=function(api,cfg){
    held=false;
    start(api,cfg);
    const canvas=api.area.querySelector("canvas.kit-canvas");
    function release(){held=false;}
    function press(e){
      if(!MissionKit.paused && !e.repeat)held=true;
    }
    function space(e){
      if(e.code!=="Space" || e.target.closest("button"))return;
      e.preventDefault();
      if(e.type==="keyup")release();else press(e);
    }
    for(const [node,event,fn] of [[canvas,"pointerdown",press],[canvas,"lostpointercapture",release],
        [canvas,"pointercancel",release],[canvas,"pointerup",release],[window,"blur",release],
        [document,"keydown",space],[document,"keyup",space],[document,"visibilitychange",release]]){
      node.addEventListener(event,fn);
      api.cleanup(()=>node.removeEventListener(event,fn));
    }
    api.cleanup(release);
  };
})();
