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
  const sheets={"birds_bg_far":[1,"겨울하늘"],"birds_bg_mid":[1,"천수만"],"birds_bg_near":[1,"물결"],"birds_player":[4,"가창오리"],"birds_flock":[4,"큰기러기"],"birds_obstacles":[2,"돌풍"]};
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
  L.playfield("birds",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const D=L.D.birds,goal=D.goal[lv],beat=70/(D.friends[lv]-1);
    const events=[],trail=[];
    for(let i=0;i<D.friends[lv];i++){
      events.push({at:3+i*beat,y:.27+rng()*.44,type:0});
      if(i<D.friends[lv]-1){
        const low=rng()<.5;events.push({at:3+(i+.5)*beat,y:low?.72:.31+rng()*.2,type:low?1:2});
      }
    }
    let y=.48,vy=0,count=0,chain=0,index=0,flash=0,bias=0,scroll=0,boost=0;
    g.step=function(dt,k){
      const flap=k.flap||k.click||pulse.delete("Space")||pulse.delete("ArrowUp");
      if(flap){vy=-.39;sound("jump");}
      g.t+=dt;flash-=dt;boost-=dt;
      vy=Math.min(.55,vy+dt*.8);y=clamp(y+vy*dt,.16,.86);
      trail.unshift(y);if(trail.length>168)trail.pop();
      scroll+=dt*(172+lv*54+1.8*g.t+(boost>0?231:0));
      const e=events[index];
      if(e&&g.t>=e.at){
        index++;bias=(rng()-.5)*.235;
        const gap=Math.abs(y-e.y);
        if(!e.type){
          if(gap<D.gap[lv]){
            count++;chain++;flash=.7;sound("coin");
            if(chain%3===0){boost=2.4;sound("whoosh");}
          }else chain=0;
        }else if(gap<.142){
          chain=0;count=Math.max(0,count-1);sound("miss");
        }
      }
      if(g.t>=75)finish(count>=goal,count/goal,count+"마리와 도착했어요!");
    };
    g.bot=function(noise){
      const e=events[index];
      const aim=e?(e.type===1?.38:e.type===2?e.y+.26:e.y):.5;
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
        if(!window.ASSET_MANIFEST["v13_birds_bg_"+name]){
          art(v,"birds_bg_"+name,450,H*cy,900,H*h);continue;
        }
        for(let i=0;i<2;i++)art(v,"birds_bg_"+name,450+i*901-offset,H*cy,902,H*h);
      }
      const frame=Math.floor(g.t*8)%4;
      for(let i=count;i>0;i--){
        const j=Math.ceil(i/2);
        art(v,"birds_flock",355-j*28,H*trail[Math.min(trail.length-1,6*j)]+(i%2?1:-1)*(39+j*3),45,34,(frame+i)%4);
      }
      art(v,"birds_player",355,y*H,flash>0?103:89,68,frame);
      for(const e of events){
        const x=355+(e.at-g.t)*900*(D.speed[lv]+g.t*.0012);
        if(x>1000||e.at<g.t)continue;
        art(v,e.type?"birds_obstacles":"birds_flock",x,e.y*H,e.type?136:80,e.type?125:61,e.type?e.type-1:frame);
      }
      v.hud(count+" / "+goal+"마리    ·    연속 "+chain+"    ·    "+Math.ceil(75-g.t)+"초");
      if(boost>0)v.label("순풍!  "+chain+"연속",450,H*.92,32,"#ffea91");
      else if(g.t<5)v.label("누르면 날갯짓",450,H*.92,30);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_birds;
  MissionTemplates.lab_birds=function(api,cfg){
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
