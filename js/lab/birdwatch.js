/* 쉿! 철새 관찰단 */
(function(){
  "use strict";
  const card={
    "title": "쉿! 철새 관찰단",
    "extraGame": true,
    "soft": "seocheon",
    "icon": "v10_fp_goose_1",
    "rule": "고개를 돌리면 멈춰요. 관찰창에서 사진을 남겨요!",
    "how": "누르면 탐방로를 걷고 떼면 멈춰요. 새가 살필 때는 가림막 뒤에서만 움직여요. 관찰창에 도착하면 손을 뗐다가 다시 눌러요.",
    "fact": "서천 금강하구에는 겨울 철새가 많이 찾아와요.",
    "steps": [
      [
        "hold",
        "꾹 눌러 걷기"
      ],
      [
        "space",
        "살필 때 손 떼기"
      ],
      [
        "tap",
        "관찰창에서 찰칵"
      ]
    ],
    "items": [
      [
        "v10_fp_goose_1",
        "철새"
      ],
      [
        "v10_obs_fence",
        "가림막"
      ],
      [
        "v10_cr_rabbit_right",
        "관찰단"
      ]
    ]
  };
  let held=false;
  LabKit.playfield("birdwatch",card,"v10_fp_goose_1 v10_obs_fence v10_cr_rabbit_right v12_rg_bg_seocheon_run v12_rg_duck_1 v12_rg_duck_2 v12_cr_ducks v9_frame_game v10_tex_floor",function(lv,rng){
    const g={t:0},limit=75,length=[1750,2160,2450][lv];
    const screens=[.16,.38,.58,.80].map(n=>n*length);
    const safe=()=>screens.some(a=>Math.abs(pos-a)<60);
    let pos=0,disturb=0,phase=0,left=3,last=false,photo=0;
    let reaction=0,action=false,walk=false;
    g.step=function(dt,k){
      g.t+=dt;
      const down=k.down??held;
      if(photo)photo+=dt;
      else if(pos>=length){
        if((down&&!last)||k.click)photo=dt;
      }else{
        left-=dt;
        if(left<=0){
          phase=(phase+1)%3;
          left=[2.9-lv*.65+rng()*1.4,1.1-lv*.41,1.35+lv*.42+rng()][phase];
        }
        walk=down;
        if(walk){
          pos=Math.min(length,pos+dt*84);
          if(phase===2&&!safe())disturb+=dt*[24,44,73][lv];
        }
      }
      last=down;
      if(photo>1.85 || (!photo && (g.t>=limit || disturb>=100))){
        g.done=true;g.win=!!photo;g.points=g.win?1000:Math.round(pos/length*700);
        g.result=(g.win?"관찰창에서 사진을 남겼어요! ":"다음엔 조금 더 조용히 걸어요. ")+card.fact;
      }
    };
    g.bot=function(noise){
      if((reaction-=1/60)<=0){
        action=pos>=length?!last:phase===0;
        reaction=noise?.18+rng()*.62:.09;
      }
      return {down:action};
    };
    g.draw=function(v){
      const h=v.h,z=h>950?1.4:1,y=h*.71;
      const atEnd=pos>=length;
      // 원본 오른편의 투명 여백을 화면 밖으로 보낸다.
      v.pic("v12_rg_bg_seocheon_run",569,h*.535,1140,h*1.32);
      v.hud("관찰창까지 "+Math.ceil((length-pos)/10)+"m   ·   방해 "+Math.floor(disturb)+"%   ·   "+Math.max(0,Math.ceil(limit-g.t))+"초");
      v.box(0,63*z,9*disturb,10*z,"#fa7151");
      const look=phase===2 && !atEnd,turn=phase===1 && !atEnd;
      v.pic("v12_cr_ducks",247,h*.426+4*Math.sin(g.t*3),165*z);
      const c=v.c;
      c.save();c.translate(527,h*.411+(turn?-12:0));c.scale(look?-1:1,1);
      v.pic("v10_fp_goose_1",0,0,125*z);c.restore();
      if(photo){
        v.pic("v9_frame_game",450,h/2,900,h);
        v.box(0,h*.65,900,h*.35,"#163448ed");
        v.label("찰칵!  사진 기록 완료",450,h*.8,37*z);
        v.box(0,0,900,h,"rgba(255,255,255,"+Math.max(0,1-photo*4)+")");
        return;
      }
      const cam=Math.min(pos,length-495),x=207+pos-cam;
      v.pic("v10_tex_floor",450,y+21,900,h*.245);
      for(let i=-1;i<10;i++)v.pic("v10_obs_fence",i*114-cam%114,y-h*.108,119,73);
      v.pic("v12_rg_duck_"+(walk&&!atEnd?1+Math.floor(g.t*8)%2:1),x,y+20,92);
      for(const p of screens)v.pic("v10_obs_fence",207+p-cam,y+40,156,103,.86);
      const goal=207+length-cam;
      v.pic("v9_frame_game",goal,y,170,151);
      v.box(goal-81,y-108,162,46,"#193340");v.label("관찰창",goal,y-85,26);
      const cue=look&&safe()?"가림막 뒤 · 조용히!":look?"살피는 중 · 멈춰요":turn?"곧 돌아봐요!":"조용히 걸어요";
      v.box(210,86*z,480,61*z,"#142d40ed");
      v.label(atEnd?"관찰창 도착":cue,450,117*z,30*z,look?"#ffae95":"#fff7b0");
      v.box(0,h-79*z,900,79*z,"#142d40ed");
      v.label(atEnd?"손을 뗐다 다시 눌러 사진 찍기":safe()?"가림막 뒤 · 안전해요":"꾹 누르면 걷기 · 손 떼면 멈춤",450,h-39*z,28*z);
    };
    return g;
  });
  // 한 번 누르기와 계속 누르기를 구분한다.
  const start=MissionTemplates.lab_birdwatch;
  MissionTemplates.lab_birdwatch=function(api,cfg){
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
