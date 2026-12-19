/* 서천 · 모시 한 필의 여행 */
(function(){
  "use strict";
  const events=[];
  const card = {
  "extraGame": true,
  "soft": "seocheon",
  "title": "모시 한 필의 여행",
  "icon": "v12_cloth_5",
  "rule": "카드를 옮겨 모시 한 필을 완성해요!",
  "how": "시작부터 앞뒤 낱말을 이어요. 끌거나 방향키와 Enter로 옮겨요. 초록색은 앞 카드와 잘 맞는다는 뜻이에요.",
  "fact": "서천 한산모시짜기는 2011년에 유네스코 인류무형유산이 되었어요.",
  "pending": {
    "status": "헬피 확인 대기. 체험용 카드 명칭과 연결 낱말",
    "steps": [
      "모시풀 모으기",
      "껍질 벗기기",
      "섬유 말리기",
      "가늘게 째기",
      "실 잇기",
      "실 길이 맞추기",
      "베틀 준비",
      "북 끼우기",
      "모시 짜기"
    ],
    "links": [
      "시작",
      "모시풀",
      "껍질",
      "섬유",
      "가닥",
      "모시실",
      "날실",
      "베틀",
      "북",
      "끝"
    ]
  },
  "steps": [
    [
      "drag",
      "카드 끌기"
    ],
    [
      "arrows",
      "자리 고르기"
    ],
    [
      "Enter",
      "선택과 놓기"
    ]
  ],
  "items": [
    [
      "v10_ramie_1",
      "모시"
    ],
    [
      "v10_loom_shuttle",
      "베틀"
    ],
    [
      "v12_cloth_5",
      "한 필"
    ]
  ]
};
  LabKit.playfield("mosi",card,"v12_cloth_5 v10_ramie_1 v10_loom_shuttle v12_cloth_1 v12_cloth_2 v12_cloth_3 v12_cloth_4 v10_loom_bg",function(lv,rng){
    const g={t:0},limit=[155,130,110][lv];
    // 과정 명칭과 중간 재료는 모두 카드용 임시 설정이다. 사실 카드에는 쓰지 않는다.
    const {steps,links}=card.pending;
    const sequence=[[0,2,4,6,8],[0,1,2,4,5,6,8],[0,1,2,3,4,5,6,7,8]][lv];
    const cards=sequence.map((i,k)=>({title:steps[i],first:k?links[sequence[k-1]+1]:links[0],last:links[i+1],index:k}));
    for(let j=cards.length-1;j;j--){
      const k=Math.floor((j+1)*rng());[cards[k],cards[j]]=[cards[j],cards[k]];
    }
    if(cards.every((o,k)=>o.index===k))cards.reverse();
    let selected=-1,cursor=0,point=null,previous=0,next=2,from=[],slide=0,down=-1;
    const pos=i=>[165+285*(i%3),0.31+Math.floor(i/3)*0.215];
    function index(p){
      return cards.findIndex((o,i)=>Math.abs(p.x-pos(i)[0])<132 && Math.abs(p.y-pos(i)[1])<0.098);
    }
    function shift(a,b){
      if(a<0||b<0)return;
      from=cards.slice();cards.splice(b,0,cards.splice(a,1)[0]);slide=1;selected=-1;cursor=b;
    }
    function pick(i){
      if(i<0)return;
      cursor=i;
      if(selected<0)selected=i;else shift(selected,i);
    }
    g.step=function(dt,key){
      g.t+=dt;slide=Math.max(0,slide-dt*5);
      const dir=key.x||key.y*3||0;
      if(dir && dir!==previous)cursor=Math.max(0,Math.min(cards.length-1,cursor+dir));
      previous=dir;
      if(key.move)shift(...key.move);
      while(events.length){
        const e=events.shift(),i=index(e);
        if(e.type==="key")pick(cursor);
        if(e.type==="down"){down=i;point=e;}
        if(e.type==="move" && down>=0)point=e;
        if(e.type==="up"){
          if(i===down)pick(i);else shift(down,i);
          point=null;down=-1;
        }
        if(e.type==="cancel"){point=null;down=-1;}
      }
      const correct=cards.filter((o,i)=>o.index===i).length;
      if(correct===cards.length||g.t>=limit){
        g.win=correct===cards.length;g.done=true;g.points=Math.round(1000*correct/cards.length);
        g.result=(g.win?"순서 완성! ":"다시 도전해요. ")+card.fact;
      }
    };
    g.bot=function(noise){
      if(g.t<next)return {};
      next=g.t+(noise?9+6*rng():3);
      const j=cards.findIndex((o,i)=>o.index!==i);
      const i=cards.findIndex(o=>o.index===j);
      return {move:[i,noise&&rng()<0.24?Math.floor(rng()*cards.length):j]};
    };
    g.draw=function(v){
      const h=v.h,z=h>950?1.26:1;
      v.back("v10_loom_bg");v.box(0,0,900,h,"#14263bc9");
      v.hud("모시 공방     "+cards.length+"장     "+Math.max(0,Math.ceil(limit-g.t))+"초",0);
      v.label("시작부터 끝까지 앞뒤 낱말을 이어요",450,h*0.15,25*z,"#ffeb99");
      cards.forEach((o,i)=>{
        const [x,y]=pos(i),[a,b]=pos(slide?from.indexOf(o):i);
        const held=i===down && point,s=slide*slide,dx=held?point.x:x+(a-x)*s,dy=held?point.y*h:(y+(b-y)*s)*h;
        const good=(i===0?o.first==="시작":cards[i-1].last===o.first);
        const c=v.c;
        c.beginPath();c.roundRect(dx-132,dy-h*0.095,264,h*0.19,13);
        c.fillStyle=i===selected||held?"#8c4922":good?"#165949":"#1f304a";c.fill();
        c.strokeStyle=i===cursor?"#fff266":"#dcc491";c.lineWidth=i===cursor?6:2;c.stroke();
        v.label(String(i+1),dx-108,dy-h*0.056,19*z);
        v.pic("v12_cloth_"+(1+Math.floor(o.index*5/cards.length)),dx,dy-h*0.049,48*z,38*z);
        v.label(o.title,dx,dy+h*0.005,24*z);
        v.label(o.first+" → "+o.last,dx,dy+h*0.057,18*z,"#9eeeff");
      });
      v.label("끌어 놓기 또는 방향키와 Enter로 두 자리 선택",450,h*0.895,22*z);
      v.label("게임용 예시 순서 · 과정명 확인 대기",450,h*0.958,19*z,"#ffde90");
    };
    return g;
  });
  const run=MissionTemplates.lab_mosi;
  MissionTemplates.lab_mosi=function(api,cfg){
    events.length=0;
    run(api,cfg);
    const canvas=api.area.querySelector("canvas.kit-canvas");
    function record(e){
      if(MissionKit.paused)return;
      if(e.type==="keydown"){
        if((e.key==="Enter"||e.key===" ")&&!e.repeat && !e.target.closest("button,a")){
          e.preventDefault();events.push({type:"key",x:-1,y:-1});
        }
        return;
      }
      if(e.type==="pointermove"&&!e.buttons)return;
      const b=canvas.getBoundingClientRect();
      events.push({type:e.type.slice(7),x:900*(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height});
    }
    const types=["pointerdown","pointermove","pointerup","pointercancel"];
    types.forEach(t=>canvas.addEventListener(t,record));
    document.addEventListener("keydown",record);
    api.cleanup(()=>{
      document.removeEventListener("keydown",record);
      types.forEach(t=>canvas.removeEventListener(t,record));
      events.length=0;
    });
  };
})();
