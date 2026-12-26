/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": false,
  "soft": "seosan",
  "title": "천수만 철새 무리 날기",
  "rule": "날갯짓으로 높이를 맞춰 겨울 철새와 함께 날아요.",
  "how": "탭 또는 Space로 날기 / 기러기와 나란히 / 돌풍과 눈구름 피하기",
  "fact": "겨울이 되면 서산 천수만에 철새가 많이 찾아와요.",
  "icon": "v13_birds_player",
  "steps": [
    [
      "tap",
      "탭 또는 Space로 날기"
    ],
    [
      "tap",
      "기러기와 나란히"
    ],
    [
      "tap",
      "돌풍과 눈구름 피하기"
    ]
  ],
  "items": [
    [
      "v13_birds_player",
      "가창오리"
    ],
    [
      "v13_birds_flock",
      "큰기러기"
    ],
    [
      "v13_birds_obstacles",
      "돌풍"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"birds_bg_far":[1,"겨울하늘"],"birds_bg_mid":[1,"천수만"],"birds_bg_near":[1,"물결"],"birds_player":[4,"가창오리"],"birds_flock":[4,"큰기러기"],"birds_obstacles":[3,"돌풍"]};   // 12-25 밤: 피할 것 3칸 = 돌풍 · 갈대 · 먹구름
  let flapPressed=false;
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
  // 12-25 [21] 피할 것 그림: v13_birds_obstacles(돌풍·눈구름)가 오기 전에는 있는 그림으로. 갈매기 떼·풍선 다발은 늘 있는 그림
  const OBS_IDS=["v13_cy_snd_wind","v10_px_cloud_1","v10_sea_gull_1","v10_sea_gull_2","v10_balloon_red","v10_balloon_blue","v10_balloon_gold"];
  function pic(v,id,x,y,w,flip){
    const im=window.ASSET_MANIFEST[id]&&K.image(id);if(!im||!im.ok)return;
    const h=w*im.height/im.width,c=v.c;c.save();c.imageSmoothingEnabled=false;c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  const OBS_FRAME={1:0,5:1,2:2};   // 종류 → v13_birds_obstacles 칸(1 돌풍 · 5 갈대 · 2 먹구름)
  function obsArt(v,type,x,y,w){   // 비율을 지켜 그림(갈대는 바닥선을 y 에 맞춤)
    const im=window.ASSET_MANIFEST.v13_birds_obstacles&&K.image("v13_birds_obstacles");if(!im||!im.ok)return false;
    const sw=im.width/3,h=w*im.height/sw,c=v.c;c.save();c.imageSmoothingEnabled=false;
    c.drawImage(im,OBS_FRAME[type]*sw+1,0,sw-2,im.height,x-w/2,type===5?y-h:y-h/2,w,h);c.restore();return true;
  }
  // 12-26: v13_birds_obstacles2 = 비행기 · 열기구 · 갈매기 떼(3칸, 모두 왼쪽을 봄). 종류 6 비행기(새로), 4 열기구(풍선 다발 대신), 3 갈매기 떼
  const OBS2={6:[0,180],4:[1,120],3:[2,150]};
  const NEW2=()=>!!window.ASSET_MANIFEST.v13_birds_obstacles2;
  function obs2(v,type,x,y,frame){
    const im=NEW2()&&K.image("v13_birds_obstacles2");if(!im||!im.ok)return false;
    const [f,w]=OBS2[type],sw=im.width/3,h=w*im.height/sw,c=v.c,bob=type===3?4*Math.sin(frame*1.6):0;
    c.save();c.imageSmoothingEnabled=false;c.drawImage(im,f*sw+1,0,sw-2,im.height,x-w/2,y-h/2+bob,w,h);c.restore();return true;
  }
  function obs(v,type,x,y,frame){
    if(OBS2[type]&&obs2(v,type,x,y,frame))return;
    if(type===6)return;   // 비행기는 새 그림이 있을 때만(아래 kinds 에서도 그림이 있을 때만 나옴)
    if(OBS_FRAME[type]!==undefined&&obsArt(v,type,x,y,type===5?150:140))return;
    if(type===1)pic(v,"v13_cy_snd_wind",x,y,140);
    else if(type===2){v.c.save();v.c.filter="brightness(.8) saturate(.6)";pic(v,"v10_px_cloud_1",x,y,150);v.c.restore();}
    else if(type===3)[[-34,-22],[0,0],[34,-18],[-18,24],[22,26]].forEach((d,i)=>pic(v,(frame+i)%2?"v10_sea_gull_2":"v10_sea_gull_1",x+d[0],y+d[1],38,true));
    else [["v10_balloon_red",-22,-8],["v10_balloon_blue",20,-14],["v10_balloon_gold",0,10]].forEach(b=>pic(v,b[0],x+b[1],y+b[2],46));
  }
  L.playfield("birds",card,Object.keys(sheets).map(s=>"v13_"+s).concat(OBS_IDS,["v13_birds_obstacles2"]).join(" "),function(lv,rng){
    const g={t:0,dbg:{miss:[],hit:[]}};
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
    const D=L.D.birds,goal=D.goal[lv],beat=70/(D.friends[lv]-1);
    const events=[],trail=[];
    let joining=null;
    /* 12-25 [21] 피할 것 종류·수 늘림: 1 돌풍(아래) 2 먹구름(위) 3 갈매기 떼(위아래로 출렁) 4 풍선 다발(아래에서 떠오름) 5 갈대(바닥에만, 12-25 밤).
       뒤로 갈수록 친구 사이에 피할 것이 하나 더(초급은 절반 뒤부터, 중급은 6번째·고급은 4번째부터) */
    const FIRST=[Math.floor(D.friends[lv]/2),5,3][lv];
    function obstacle(at,i){
      // 12-26: 6 비행기(위쪽 하늘을 가로지름) 추가 — 새 그림 v13_birds_obstacles2 가 있을 때만
      const kinds=i<2?[1,2,5]:NEW2()?[1,2,3,4,5,6]:[1,2,3,4,5],type=kinds[Math.floor(rng()*kinds.length)];
      // 갈대(5): 바닥에 서 있음. y = 부딪힘을 보는 높이(줄기 가운데쯤), 그림은 바닥선(REED_FOOT)에 붙여 그림
      const y0=type===1?.72:type===2?.3+rng()*.18:type===3?.32+rng()*.36:type===5?.79:type===6?.24+rng()*.2:.45+rng()*.25;
      const ph=rng()*6;
      if(at>=9)events.push({at:at,y:y0,type:type,ph:ph});
    }
    for(let i=0;i<D.friends[lv];i++){
      events.push({at:3+i*beat,y:.27+rng()*.44,type:0});
      if(i<D.friends[lv]-1){
        obstacle(3+(i+.5)*beat,i);
        if(i>=FIRST)obstacle(3+(i+.28)*beat,i);
      }
    }
    events.sort((a,b)=>a.at-b.at);
    // 움직이는 것: 갈매기 떼는 출렁, 풍선은 지나가기 전까지 아래에서 떠오름(부딪힘은 지나가는 순간의 높이로 봄)
    const yAt=(e,t)=>e.type===3?e.y+.07*Math.sin(t*2.6+e.ph):e.type===4?Math.min(.9,e.y+Math.max(0,e.at-t)*.09):e.y;
    let y=.48,vy=0,count=0,chain=0,index=0,flash=0,bias=0,scroll=0,boost=0,feedback=null;
    g.step=function(dt,k){
      if(g.done)return;
      const flap=k.flap||k.click||flapPressed;
      flapPressed=false;
      if(flap){vy=-.39;sound("jump");}
      g.t+=dt;flash-=dt;boost-=dt;
      vy=Math.min(.55,vy+dt*.8);y=clamp(y+vy*dt,.16,.86);
      trail.unshift(y);if(trail.length>168)trail.pop();
      scroll+=dt*(172+lv*54+1.8*g.t+(boost>0?231:0));
      const e=events[index];
      if(e&&g.t>=e.at){
        index++;bias=(rng()-.5)*.235;
        const eventY=yAt(e,e.at),gap=Math.abs(y-eventY);
        if(!e.type&&gap<D.gap[lv]){
          e.joined=true;
          joining={t:g.t,y:eventY};
        }
        if(!e.type){
          if(gap<D.gap[lv]){
            count++;chain++;flash=.7;feedback={t:g.t,text:"+1",color:"#fff08f"};sound("coin");
            if(chain%3===0){boost=2.4;sound("whoosh");}
          }else{chain=0;feedback={t:g.t,text:"×",color:"#ffb0a0"};g.dbg.miss.push(Math.round(g.t)+":"+gap.toFixed(2));}
        }else if(gap<.142){
          chain=0;count=Math.max(0,count-1);sound("miss");g.dbg.hit.push(Math.round(g.t)+":t"+e.type);g.hitAt=g.t;g.hitType=e.type;
        }
      }
      if(g.t>=75)finish(count>=goal,count/goal,count+"마리와 도착했어요!");
    };
    g.bot=function(noise){
      const e=events[index];
      const ey=e?yAt(e,e.at):.5,aim=e?(!e.type?ey:e.type===1?.38:ey<.5?ey+.27:ey-.3):.5;
      return {flap:y>aim+(noise?bias:0)+.045 && vy>=0};
    };
    g.draw=function(v){
      for(const [name,rate,cy,h] of [["far",.075,.5,1],["mid",.25,.57,.58],["near",.57,.887,.226]]){
        const offset=scroll*rate%901;
        // 12-25 근경(B5)이 오기 전: 단색 띠 대신 중경 그림 아래쪽(논두렁)을 이어 붙임. 글자 없음.
        if(name==="near"&&!window.ASSET_MANIFEST.v13_birds_bg_near&&window.ASSET_MANIFEST.v13_birds_bg_mid){
          const im=K.image("v13_birds_bg_mid");
          if(im&&im.ok){
            const sy=Math.round(im.height*.8),sh=im.height-sy,top=H*.8,c=v.c;
            c.save();c.imageSmoothingEnabled=false;
            for(let i=0;i<2;i++)c.drawImage(im,0,sy,im.width,sh,i*901-offset,top,902,H-top);
            c.restore();
          }
          continue;
        }
        if(name==="near"&&window.ASSET_MANIFEST.v13_birds_bg_near){   // 12-25 밤: 근경 갈대(투명) — 비율 지켜 화면 아래에 붙이고 가로로 이어 그림(그림 끝은 처음과 섞어 둠)
          const im=K.image("v13_birds_bg_near");
          if(im&&im.ok){
            const th=H*.27,tw=th*im.width/im.height,o=scroll*rate%tw,c=v.c;c.save();c.imageSmoothingEnabled=false;
            for(let x=-o;x<900;x+=tw)c.drawImage(im,x,H-th,tw+1,th);
            c.restore();
          }
          continue;
        }
        if(!window.ASSET_MANIFEST["v13_birds_bg_"+name]){
          art(v,"birds_bg_"+name,450,H*cy,900,H*h);continue;
        }
        for(let i=0;i<2;i++)art(v,"birds_bg_"+name,450+i*901-offset,H*cy,902,H*h);
      }
      const frame=Math.floor(g.t*8)%4;
      for(let i=count;i>0;i--){
        const j=Math.ceil(i/2);
        const x=355-j*28,fy=H*trail[Math.min(trail.length-1,6*j)]+(i%2?1:-1)*(39+j*3);
        const p=joining&&i===count?clamp((g.t-joining.t)/.52):1;
        const blend=p*p*(3-2*p);
        art(v,"birds_flock",355+(x-355)*blend,p<1?H*joining.y+(fy-H*joining.y)*blend:fy,
          80-35*blend,61-27*blend,(frame+i)%4);
      }
      art(v,"birds_player",355,y*H,flash>0?103:89,68,frame);
      for(const e of events){
        const x=355+(e.at-g.t)*900*(D.speed[lv]+g.t*.0012);
        if(e.joined||x>1000||x<-128)continue;
        const ey=yAt(e,g.t)*H;
        if(e.type)obs(v,e.type,x,e.type===5?H*.95:ey,frame);   // 갈대는 바닥에 뿌리를 둠(하늘에 띄우지 않음)
        else art(v,"birds_flock",x,ey,80,61,frame);
      }
      v.hud(count+" / "+goal+"마리    ·    연속 "+chain+"    ·    "+Math.ceil(75-g.t)+"초");
      if(feedback&&g.t-feedback.t<.7)v.label(feedback.text,355,Math.max(H>950?112:83,y*H-56),36,feedback.color);
      if(g.hitAt!==undefined&&g.t-g.hitAt<.9)v.label(["","돌풍","먹구름","갈매기 떼",window.ASSET_MANIFEST.v13_birds_obstacles2?"열기구":"풍선","갈대","비행기"][g.hitType]+"에 부딪혔어요!  −1",450,H*.92,32,"#ffb0a0");
      else if(boost>0)v.label("순풍!  "+chain+"연속",450,H*.92,32,"#ffea91");
      else if(g.t<10)v.label("누르면 날갯짓",450,H*.92,30);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_birds;
  MissionTemplates.lab_birds=function(api,cfg){
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const press=canvas.onpointerdown,cancel=canvas.onpointercancel;
    let owner=null;
    canvas.onpointercancel=null;
    canvas.onpointerdown=function(e){
      if(owner!==null||K.paused||document.hidden||e.button!==0)return;
      press.call(canvas,e);
      owner=e.pointerId;
    };
    canvas.onpointermove=null;
    canvas.addEventListener("pointerup",function(e){
      if(e.pointerId===owner){owner=null;}
    });
    function reset(){
      owner=null;flapPressed=false;
      cancel.call(canvas);
    }
    function abort(e){if(e.pointerId===owner)reset();}
    canvas.addEventListener("pointercancel",abort);
    canvas.addEventListener("lostpointercapture",abort);
    function key(e){
      if(e.type==="keydown"&&(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")){reset();return;}
      if((e.code==="Space"||e.key==="ArrowUp")&&!e.repeat&&!K.paused&&!document.hidden&&e.target.tagName!=="BUTTON"){
        e.preventDefault();flapPressed=true;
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
