/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "taean",
  "title": "꽃지의 비밀 사진첩",
  "rule": "목록 속 물건을 확대경으로 찾아 세 장을 완성해요!",
  "how": "풍경을 눌러 확대 / 확대한 물건 누르기 / 빈 곳은 시간 차감",
  "fact": "태안 꽃지에는 할미바위와 할아비바위가 있어요.",
  "icon": "v16_hidden_1",
  "steps": [
    [
      "tap",
      "풍경을 눌러 확대"
    ],
    [
      "tap",
      "확대한 물건 누르기"
    ],
    [
      "tap",
      "빈 곳은 시간 차감"
    ]
  ],
  "items": [
    [
      "v16_hidden_1",
      "꽃지 한낮"
    ],
    [
      "v16_hidden_2",
      "꽃지 노을"
    ],
    [
      "v16_hidden_3",
      "꽃지 달밤"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"hidden_scene1":[1,"꽃지 한낮"],"hidden_scene2":[1,"꽃지 노을"],"hidden_scene3":[1,"꽃지 달밤"],"hidden_items":[10,"물건"],"hidden_lens":[1,"확대경"]};
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  // 12-26: 사진 세 장 = v16_hidden_1(맑은 낮)·2(노을)·3(달밤). 없으면 예전 v13 그림
  function SCENE(name){const m=/^hidden_scene(\d)$/.exec(name);return m&&window.ASSET_MANIFEST["v16_hidden_"+m[1]]?"v16_hidden_"+m[1]:null;}
  function art(v,name,x,y,w,h,index=0,alpha=1){
    const al=window.v13Alias&&v13Alias(name),[count0,label]=sheets[name],count=al?al[1]:count0,id=SCENE(name)||(al?al[0]:"v13_"+name);   // 12-25 alias13.js · 12-26 사진 세 장은 v16_hidden_1~3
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
  L.playfield("hidden",card,Object.keys(sheets).map(s=>SCENE(s)||"v13_"+s).join(" "),function(lv,rng){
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
    const limit=[164,149,128][lv],penalty=2+lv,positions=[
      [[124,268],[335,291],[521,377],[736,315],[405,146],[175,428],[276,207],[651,226],[808,401],[525,231]],
      [[270,349],[77,209],[592,151],[755,239],[491,353],[848,351],[381,429],[157,147],[274,107],[635,427]],
      [[355,401],[624,288],[427,173],[170,251],[702,390],[236,369],[805,215],[90,406],[456,307],[579,94]]
    ];
    let round=0,objects,lens=null,wait=0,think=0,miss=0,found=0;
    // Keep the photograph and the magnified hit area at the same aspect ratio.
    const scale=()=>Math.min(1,(H-150)/506);
    const top=()=>H/2-253*scale();
    const remaining=()=>objects.filter(o=>!o.done);
    /* 12-25 [22] 사진(v13_hidden_scene1~3)에는 목록의 물건 10가지가 이미 크게 그려져 있음 → 그 자리를 정답으로(따로 붙이는 스티커 없음).
       자리 = 사진 그림(1672×940)에서 물건 가운데를 재어 판 좌표(900×506)로 바꾼 것. 0 조개 1 불가사리 2 밀짚모자 3 양동이 4 게 5 병 6 수박 7 선글라스 8 운동화 9 사진기 */
    const SPOT=[
      [[355,294],[556,289],[772,158],[195,360],[462,405],[751,217],[90,241],[746,304],[67,449],[849,207]],   // 12-26 v16_hidden_1~3
      [[318,349],[667,306],[825,129],[155,355],[477,438],[840,248],[829,414],[129,277],[155,457],[536,244]],
      [[100,435],[641,355],[759,163],[165,294],[393,444],[840,264],[597,245],[139,111],[746,426],[251,266]]
    ];
    const inPhoto=()=>!!(SCENE("hidden_scene"+(round+1))||window.ASSET_MANIFEST["v13_hidden_scene"+(round+1)]);
    function setup(){
      const n=4+lv*2+round,offset=Math.floor(10*rng());
      if(inPhoto()){   // 사진에 그려진 물건 가운데 n가지(겹치지 않게 섞어서)
        const ids=[0,1,2,3,4,5,6,7,8,9];for(let i=9;i>0;i--){const j=Math.floor(rng()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
        objects=ids.slice(0,Math.min(10,n)).map(id=>({x:SPOT[round][id][0],y:SPOT[round][id][1],id:id,drawn:true}));
      }else objects=positions[round].slice(0,n).map(([x,y],i)=>({x:x+rng()*30-15,y:y+rng()*24-12,id:(i+offset)%10}));
      lens=null;
    }
    setup();
    const zoom=2.9;
    function screen(o){
      return lens?{x:450+zoom*(o.x-lens.x),y:H/2+zoom*(o.y-lens.y)*scale()}:{x:o.x,y:top()+o.y*scale()};
    }
    g.step=function(dt,k){
      g.t+=dt;miss-=dt;
      if(g.t>=limit)return finish(false,round/3,found+"개를 찾았어요.");
      if((wait-=dt)>0||!k.click)return;
      const p=k.click;
      if(p.y>=H-75 || (H>950&&p.y>=H/2+300)){lens=null;sound("tap");return;}
      if(p.y<top()||p.y>top()+506*scale())return;
      if(!lens){
        lens={x:clamp(p.x,450/zoom,900-450/zoom),y:clamp((p.y-top())/scale(),253/zoom,506-253/zoom)};
        sound("whoosh");return;
      }
      const item=remaining().find(o=>{
        const a=screen(o);return Math.hypot(a.x-p.x,a.y-p.y)<54-7*lv;
      });
      if(item){
        item.done=true;found++;sound("coin");
        if(!remaining().length){
          if(round===2)return finish(true,1,"세 장 완성! "+found+"개를 찾았어요.");
          round++;
          sound("level");setup();wait=1;
        }
      }else{g.t+=penalty;miss=1;sound("miss");}
      lens=null;
    };
    g.bot=function(noise){
      if(wait>0||(think-=1/60)>0)return {};
      think=noise?1.05+rng()*1.34:.75;
      const p=screen(remaining()[0]),error=noise&&lens?39:0;
      return {click:{x:p.x+error*(rng()*2-1),y:p.y+error*(rng()*2-1)}};
    };
    const shadow=[];
    function icon(v,id,x,y,d){
      // 12-26 선생님 의견: 위 목록 그림 = 지금 사진에서 그 물건 자리를 가운데로 104×104(판 좌표) 오린 것. 사진 밖이면 안쪽으로 밂. 초급~고급 모두 같음
      if(inPhoto()){
        const ph=K.image(SCENE("hidden_scene"+(round+1))||"v13_hidden_scene"+(round+1));
        if(ph?.ok){
          const sx=ph.width/900,sy=ph.height/506,S=72;   // 12-26 새 사진은 물건이 작아 72
          const cx=clamp(SPOT[round][id][0]-S/2,0,900-S),cy=clamp(SPOT[round][id][1]-S/2,0,506-S);
          v.c.drawImage(ph,cx*sx,cy*sy,S*sx,S*sy,x-d/2,y-d/2,d,d);return;
        }
      }
      const im=window.ASSET_MANIFEST.v13_hidden_items&&K.image("v13_hidden_items");
      if(lv<2)return art(v,"hidden_items",x,y,d,d,id);
      if(!im?.ok){v.box(x-d/2,y-d/2,d,d,"#122239");v.label("물건"+(id+1),x,y,17);return;}
      if(!shadow[id]){
        const c=document.createElement("canvas");c.width=c.height=128;
        const ctx=c.getContext("2d"),w=im.width/10;
        ctx.drawImage(im,w*id,0,w,im.height,0,0,128,128);
        ctx.globalCompositeOperation="source-in";ctx.fillStyle="#14283a";ctx.fillRect(0,0,128,128);shadow[id]=c;
      }
      v.c.drawImage(shadow[id],x-d/2,y-d/2,d,d);
    }
    g.draw=function(v){
      v.box(0,0,900,H,"#132941");
      const c=v.c,scene="hidden_scene"+(round+1);
      c.save();c.beginPath();c.rect(0,top(),900,506*scale());c.clip();
      const b=screen({x:450,y:253}),z=lens?zoom:1;
      art(v,scene,b.x,b.y,900*z,506*z*scale());
      for(const o of remaining()){
        if(o.drawn)continue;   // 사진에 이미 그려진 물건: 따로 그리지 않음
        const p=screen(o),d=(36-7*lv)*z*Math.sqrt(scale())*(H>950?1.22:1);
        art(v,"hidden_items",p.x,p.y,d,d,o.id,lens?1:.82);
      }
      for(const o of objects)if(o.done&&o.drawn){   // 찾은 물건: 초록 동그라미
        const p=screen(o);c.strokeStyle="#8dffbf";c.lineWidth=4;c.beginPath();c.arc(p.x,p.y,(lens?60:24)*Math.sqrt(scale()),0,Math.PI*2);c.stroke();
      }
      c.restore();
      const tall=H>950;
      const h=tall?152:Math.min(80,top()-6);
      v.label((round+1)+" / 3장",tall?216:112,tall?top()-194:top()-h/2,tall?38:26);
      v.label(Math.ceil(limit-g.t)+"초",tall?686:823,tall?top()-194:top()-h/2,tall?38:26);
      objects.forEach((o,i)=>{
        const pitch=tall?86:59, d=pitch-5, x=450+(i-(objects.length-1)/2)*pitch;
        if(o.done)v.label("✓",x,top()-h/2,31,"#8dffbf");
        else{
          v.box(x-d/2,top()-h/2-d/2,d,d,"#fff0c3");icon(v,o.id,x,top()-h/2,d-5);
        }
      });
      const by=tall?H/2+356:H-40;
      button(v,450,by,736,tall?112:63,miss>0?"다시 살펴봐요  −"+penalty+"초":lens?"물건을 누르세요 · 여기를 누르면 축소":"풍경을 눌러 확대하세요",!!lens);
      art(v,"hidden_lens",137,by,tall?78:49,tall?86:54);
      if(wait>0)button(v,450,H/2,390,80,"다음 사진!",true);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
})(LabKit,MissionKit);
