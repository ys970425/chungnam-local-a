/* 소금 결정 데굴데굴 */
(function(){
  "use strict";
  const card={
    "title": "소금 결정 데굴데굴",
    "extraGame": true,
    "soft": "taean",
    "icon": "v10_wj_gem",
    "rule": "판을 기울여 소금 결정을 통에 넣어요!",
    "how": "방향키나 판 가운데에서 끌기로 기울여요. 손을 떼면 천천히 멈춰요. 물웅덩이를 피하고 통마다 표시된 양을 채워요.",
    "fact": "천일염은 바닷물을 햇볕에 말려 만드는 소금이에요.",
    "steps": [
      [
        "arrows",
        "판 기울이기"
      ],
      [
        "drag",
        "가운데에서 끌기"
      ],
      [
        "tap",
        "떼면 감속"
      ]
    ],
    "items": [
      [
        "v10_wj_gem",
        "소금 결정"
      ],
      [
        "v10_obs_puddle",
        "물 조심"
      ],
      [
        "asan_bucket",
        "목표 통"
      ]
    ]
  };
  let held=false;
  LabKit.playfield("tilt",card,"v10_wj_gem v10_obs_puddle asan_bucket v10_tex_floor v10_wj_block v10_sea_shallow v10_fx_sparkle",function(lv,rng){
    const g={t:0},limit=[90,85,80][lv],goal=lv===2?5:lv+2;
    const bins=lv===2?[[720,88,2],[720,355,3]]:[[720,220,goal]];
    const walls=[[232,0,48,lv?273:220]];
    if(lv)walls.push([495,185,48,255]);
    const ponds=[[[530,265]],[[96,340],[600,315]],[[130,316],[366,208],[610,340]]][lv];
    let x,y,vx,vy,ax=0,ay=0,angle=0,mid=330,scale=1,count=0,route,pause=0,msg="";
    let decision=0,input={x:0,y:0};
    function reset(){
      x=69;y=77;vx=vy=ax=ay=0;
      const bin=bins.find(b=>b[2]);
      if(!bin)return;
      route=[[183,365],[400,365],[430,83],[715,83],[715,bin[1]]];
    }
    reset();
    const clamp=n=>Math.max(-1,Math.min(1,n));
    function move(axis,delta){
      if(axis)x+=delta;else y+=delta;
      for(const [a,b,w,h] of walls){
        if(x>a-20 && x<a+w+20 && y>b-20 && y<b+h+20){
          if(axis){x=delta>0?a-20:a+w+20;vx*=-.18;}
          else{y=delta>0?b-20:b+h+20;vy*=-.18;}
        }
      }
      if(x<20||x>780){vx*=-.22;x=Math.max(20,Math.min(780,x));}
      if(y<20||y>420){vy*=-.22;y=Math.max(20,Math.min(420,y));}
    }
    g.step=function(dt,k){
      g.t+=dt;
      if(g.t>=limit || count===goal){
        g.done=true;g.win=count===goal;g.points=Math.round(count*1000/goal);
        g.result=count+"개를 담았어요. "+card.fact;return;
      }
      if((pause-=dt)>0)return;
      const drag=k.target && held;
      ax+=((drag?clamp((k.target.x-450)/185):k.x)-ax)*dt*10;
      ay+=((drag?clamp((k.target.y-mid)/155):k.y)-ay)*dt*10;
      const power=690+155*lv;
      vx+=(ax*power-vx*3.1)*dt;vy+=(ay*power-vy*3.1)*dt;
      move(true,vx*dt);move(false,vy*dt);angle+=(vx+vy*.42)*dt/26;
      if(ponds.some(([a,b])=>Math.hypot(x-a,y-b)<42)){
        msg="물에 닿았어요 · 다시 출발";pause=.85;reset();return;
      }
      for(const bin of bins){
        if(bin[2] && Math.hypot(x-bin[0],y-bin[1])<45){
          count++;bin[2]--;msg="통에 쏙!";pause=.55;reset();break;
        }
      }
    };
    g.bot=function(noise){
      if((decision-=1/60)<=0){
        if(route.length>1 && Math.hypot(route[0][0]-x,route[0][1]-y)<52)route.shift();
        const [a,b]=route[0];
        input={x:Math.round(clamp((a-x-.27*vx)/54)),y:Math.round(clamp((b-y-.27*vy)/54))};
        decision=noise?.24+rng()*.44:.08;
      }
      return input;
    };
    g.draw=function(v){
      const h=v.h,z=h>950?1.35:1,c=v.c;
      scale=Math.min(1.04,(h-165*z)/460);mid=h/2-5;
      v.back("v10_sea_shallow");
      c.save();c.translate(450,mid);c.scale(scale,scale);
      c.transform(1,ax*.047,ay*.045,1,0,0);c.translate(-400,-220);
      v.box(-7,-7,814,465,"#55351f");
      v.pic("v10_tex_floor",400,220,800,440);
      for(const [a,b,w,d] of walls){
        const rows=Math.round(d/w);
        for(let i=0;i<rows;i++)v.pic("v10_wj_block",a+w/2,b+(i+.5)*d/rows,w,d/rows+1);
      }
      for(const [a,b] of ponds)v.pic("v10_obs_puddle",a,b,113,82);
      for(const [a,b,n] of bins){
        v.pic("asan_bucket",a,b,92,85,n?1:.6);
        v.box(a-61,b+40,122,40,"#173146ed");v.label(n?"남은 "+n+"개":"완료",a,b+60,24,"#fff7a9");
      }
      c.save();c.translate(x,y);c.rotate(angle);
      v.pic("v10_wj_gem",0,0,47,47);c.restore();
      v.pic("v10_fx_sparkle",x-14,y-15,24,null,.65+.35*Math.sin(g.t*6));
      c.restore();
      v.hud("담은 결정  "+count+" / "+goal+"     ·     "+Math.ceil(limit-g.t)+"초");
      v.box(0,h-68*z,900,68*z,"#11263ee5");
      v.label(pause>0?msg:"방향키 또는 판 가운데에서 끌기 · 떼면 감속",450,h-34*z,24*z);
    };
    return g;
  });
  // 한 번 누르기와 계속 누르기를 구분한다.
  const start=MissionTemplates.lab_tilt;
  MissionTemplates.lab_tilt=function(api,cfg){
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
