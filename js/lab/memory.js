/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "boryeong",
  "title": "무창포 갯벌 기억왕",
  "rule": "바닷물이 들어오기 전까지 여러 판의 짝을 찾아요!",
  "how": "두 장씩 열기 / 고급은 그림과 그림자 / 다음 판은 카드가 늘어요",
  "fact": "보령 무창포에서는 썰물 때 바닷길이 드러나요.",
  "icon": "v13_memory_cards",
  "steps": [
    [
      "tap",
      "두 장씩 열기"
    ],
    [
      "tap",
      "고급은 그림과 그림자"
    ],
    [
      "tap",
      "다음 판은 카드가 늘어요"
    ]
  ],
  "items": [
    [
      "v13_memory_cards",
      "갯벌"
    ],
    [
      "v13_memory_tide",
      "밀물"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  // 12-25 밤: v13 카드 도착 — 앞면 12장 + 뒷면(13번째 칸) · 갯벌 배경 · 그림자용 생물 오림(memory_shapes, 앞면과 같은 순서)
  const sheets={"memory_cards":[13,"갯벌"],"memory_bg":[1,"무창포"],"memory_tide":[1,"밀물"],"memory_shapes":[12,"그림자"]};
  const BACK=12,FRONTS=12;
  // 닮은 짝(초급에는 한 판에 같이 나오지 않게): 소라 1·5, 문어 2·10, 게 4·9 (앞면 칸 번호)
  const LOOK={1:"a",5:"a",2:"b",10:"b",4:"c",9:"c"};
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  const ALT={"memory_bg":function(v,x,y,w,h){const c=v.c,gr=c.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,"#3f7f8f");gr.addColorStop(1,"#7a6448");c.fillStyle=gr;c.fillRect(x-w/2,y-h/2,w,h);},"memory_tide":function(v,x,y,w,h,alpha){const c=v.c;c.save();c.globalAlpha=.78*alpha;c.fillStyle="#2f86b8";c.fillRect(x-w/2,y-h/2,w,h);c.globalAlpha=alpha;c.fillStyle="#d8f1ff";c.fillRect(x-w/2,y-h/2,w,6);c.restore();},"memory_cards:0":"v12_mud_crab","memory_cards:1":"v12_mud_kijogae","memory_cards:2":"v12_mud_shells","memory_cards:3":"v12_mud_gim","memory_cards:4":"v12_mud_gim_bundle","memory_cards:5":"v10_sea_gull_1","memory_cards:6":"v10_sea_fish","memory_cards:7":"v10_sea_sailboat","memory_cards:8":"v10_sea_fishboat","memory_cards:9":"jellyfish"};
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
      const sw=im.width/count,bg=name.endsWith("bg"),s=(bg?Math.max:Math.min)(w/sw,h/im.height),dw=sw*s,dh=im.height*s;   // 12-25 밤: 비율 지킴(배경은 덮고 잘라 냄)
      c.imageSmoothingEnabled=false;
      if(bg){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
      const inset=count>1 && sw>4 ? 1 : 0;
      c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,x-dw/2,y-dh/2,dw,dh);
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y+h*.44:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("memory",card,Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS).join(" "),function(lv,rng){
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
    function shuffle(a){
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }
    const limit=[116,130,169][lv],goal=2+lv;
    let h=660,first=null,second=null,delay=0,found=0,tide=0,think=0;
    let deck,pairs,preview,round=0,total=0,transition=0;
    function deal(){
      // 초급은 닮은 짝을 빼면 9종이라 한 판 최대 8쌍(배치가 4칸씩 맞게)
      pairs=Math.min(lv===0?8:10,4+2*round);found=0;seen.clear();
      preview=g.t+[4,1.7,0][lv];
      const pool=shuffle(Array.from({length:FRONTS},(_,i)=>i)),ids=[];
      for(const f of pool){
        if(ids.length>=pairs)break;
        if(lv===0&&LOOK[f]&&ids.some(o=>LOOK[o]===LOOK[f]))continue;
        ids.push(f);
      }
      deck=shuffle(Array.from({length:pairs*2},(_,i)=>({
        id:ids[i%pairs],shade:lv===2&&i>=pairs,done:false,flip:lv===2?0:1
      })));
    }
    function layout(i){
      const w=Math.min(208,(h-153)/(pairs/2)*1.38),d=Math.min(223,(h-153)/(pairs/2));
      return {x:450+(i%4-1.5)*w,y:h/2+(Math.floor(i/4)+.5-pairs/4)*d,w:w-10,d:d-10};
    }
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;
      if(g.t>=limit){
        if(!tide)sound("splash");
        tide+=dt;
        if(tide>2)finish(round>=goal,round/goal,"완성 "+round+"판 · "+total+"쌍");
        return;
      }
      if(transition>0){transition-=dt;if(transition<=0)deal();return;}
      if(second){
        if((delay-=dt)<=0){
          if(first.id===second.id){first.done=second.done=true;found++;total++;sound('coin');if(found===pairs){round++;transition=1;sound('level');}}else sound('miss');
          first=second=null;
        }
      }else if(g.t>=preview && k.click){
        const item=deck.find((o,i)=>{
          const {x,y,w,d}=layout(i);
          const face=Math.min(w,d);
          const square=!!window.ASSET_MANIFEST.v13_memory_cards;
          return !o.done && o!==first && Math.abs(k.click.x-x)<(square?face:w)/2 && Math.abs(k.click.y-y)<(square?face:d)/2;
        });
        if(item){sound('tap');
          if(first){second=item;delay=first.id===item.id?.48:.94;}
          else first=item;
        }
      }
      for(const item of deck){
        const show=g.t<preview || item===first || item===second || item.done;
        item.flip=Math.max(0,Math.min(1,item.flip+(show?1:-1)*dt*6));
      }
    };
    const seen=new Map();
    g.bot=function(noise){
      if(tide || found===pairs)return {};
      for(const o of deck)if(o.flip===1&&!o.done)seen.set(o,o.id);
      if(second || g.t<preview || (think-=1/60)>0)return {};
      think=noise?.58+rng()*.57:.45;
      const choices=deck.filter(o=>!o.done && o!==first);
      if(noise)for(const o of choices)if(rng()<.087)seen.delete(o);
      const match=choices.find(o=>seen.has(o) && (first?seen.get(o)===seen.get(first):
        choices.some(p=>p!==o && seen.get(p)===seen.get(o))));
      const chosen=match || choices.find(o=>!seen.has(o)) || choices[0];
      return {click:layout(deck.indexOf(chosen))};
    };
    deal();
    const shadows=[];
    function shade(v,id,s){
      const sheet=!!window.ASSET_MANIFEST.v13_memory_shapes,alt=ALT["memory_cards:"+id];   // 12-25 밤: 카드 앞면에서 물빛 바탕을 지운 생물 오림(memory_shapes)의 그림자
      const im=sheet?K.image("v13_memory_shapes"):window.ASSET_MANIFEST[alt]&&K.image(alt);
      if(!im?.ok)return v.label("그림자"+(id+1),0,0,Math.min(24,s/4));
      if(!shadows[id]){
        const canvas=document.createElement("canvas");canvas.width=canvas.height=146;
        const c=canvas.getContext("2d"),w=sheet?im.width/12:im.width;
        if(sheet)c.drawImage(im,id*w,0,w,im.height,0,0,146,146);
        else{const k=146/Math.max(im.width,im.height),dw=im.width*k,dh=im.height*k;c.drawImage(im,(146-dw)/2,(146-dh)/2,dw,dh);}
        c.globalCompositeOperation="source-in";c.fillStyle="#18263e";c.fillRect(0,0,146,146);
        shadows[id]=canvas;
      }
      v.c.drawImage(shadows[id],-s/2,-s/2,s,s);
    }
    g.draw=function(v){
      h=H;const V13=!!window.ASSET_MANIFEST.v13_memory_cards;
      art(v,"memory_bg",450,h/2,900,h);
      deck.forEach((o,i)=>{
        const {x,y,w,d}=layout(i),size=Math.min(w,d)*.87,c=v.c;
        c.save();c.translate(x,y);c.scale(Math.abs(Math.cos(o.flip*Math.PI)),1);
        if(V13){
          // 카드 그림이 곧 카드: 뒷면(조개 무늬)·앞면(물빛 바탕 + 생물). 그림자 카드는 밝은 바탕에 생물 실루엣
          const cs=Math.min(w,d);
          if(o.flip<=.5)art(v,"memory_cards",0,0,cs,cs,BACK);
          else if(o.shade){v.box(-cs/2+3,-cs/2+3,cs-6,cs-6,"#f5e8ce");shade(v,o.id,cs*.8);}
          else art(v,"memory_cards",0,0,cs,cs,o.id);
          if(o.done){c.strokeStyle="#7dffb0";c.lineWidth=5;c.strokeRect(-cs/2+2,-cs/2+2,cs-4,cs-4);}
        }else{
          v.box(-w/2-2,-d/2-2,w+4,d+4,"#76b1ae");
          v.box(-w/2,-d/2,w,d,o.done?"#83dbbc":o.flip>.5?"#f5e8ce":"#164365");
          if(o.flip<=.5)v.label("?",0,0,44,"#f5da92");
          else if(o.shade)shade(v,o.id,size);
          else art(v,"memory_cards",0,0,size,size,o.id);
        }
        if(o===first||o===second){
          const sw=V13?Math.min(w,d):w,sh=V13?sw:d;
          c.strokeStyle=second?(first.id===second.id?"#7dffb0":"#ffac87"):"#ffe07a";
          c.lineWidth=5;c.strokeRect(-sw/2+3,-sh/2+3,sw-6,sh-6);
        }
        c.restore();
      });
      v.hud("완성 "+round+" / 목표 "+goal+"판    ·    "+found+"/"+pairs+"쌍    ·    "+Math.max(0,Math.ceil(limit-g.t))+"초");
      v.label(transition>0?"성공! 다음 판으로":g.t<preview?"자리를 기억하세요":lv===2?"그림과 실루엣을 짝지어요":"같은 그림을 찾아요",450,h-39,27);
      if(tide){
        const top=h*(1-clamp(tide/1.65)),ti=window.ASSET_MANIFEST.v13_memory_tide&&K.image("v13_memory_tide");
        if(ti&&ti.ok){   // 12-26: 새 물결 띠(거품이 아래쪽) → 위아래로 뒤집어 거품을 물 위 끝에. 좌우로 이어 붙여 흐르게, 아래는 물빛
          const c=v.c,th=72,tw=th*ti.width/ti.height,off=(g.t*40)%tw;
          c.save();c.globalAlpha=.82;c.fillStyle="#1f8aa3";c.fillRect(0,top+th*.55,900,h-top);c.globalAlpha=1;c.imageSmoothingEnabled=false;
          c.translate(0,top+th);c.scale(1,-1);for(let x=-off;x<900;x+=tw)c.drawImage(ti,x,0,tw,th);c.restore();
        }else art(v,"memory_tide",450,h*(1.5-clamp(tide/1.65)),900,h);
      }
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_memory;
  MissionTemplates.lab_memory=function(api,cfg){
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
      owner=null;
      cancel.call(canvas);
    }
    function abort(e){if(e.pointerId===owner)reset();}
    canvas.addEventListener("pointercancel",abort);
    canvas.addEventListener("lostpointercapture",abort);
    function key(e){
      if(e.type==="keydown"&&(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")){reset();return;}

    }
    function pauseClick(e){if(e.target.closest(".pause-btn, .pause-go"))reset();}
    for(const [node,type,fn,capture] of [[document,"keydown",key,true],[document,"click",pauseClick,true],
      [window,"blur",reset,false],[document,"visibilitychange",reset,false]]){
      node.addEventListener(type,fn,capture);api.cleanup(()=>node.removeEventListener(type,fn,capture));
    }
    api.cleanup(reset);
  };
})(LabKit,MissionKit);
