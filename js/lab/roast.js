/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "gongju",
  "title": "군밤 장인",
  "rule": "화로마다 노릇한 순간을 맞춰 주문을 채워요!",
  "how": "빈 칸 눌러 칼집 / 한 번 더 눌러 굽기 / 초록일 때 뒤집고 담기",
  "fact": "공주는 알밤으로 알려져 있어요.",
  "icon": "v13_chestnut_stove",
  "steps": [
    [
      "tap",
      "빈 칸 눌러 칼집"
    ],
    [
      "tap",
      "한 번 더 눌러 굽기"
    ],
    [
      "tap",
      "초록일 때 뒤집고 담기"
    ]
  ],
  "items": [
    [
      "v13_chestnut_stove",
      "화로"
    ],
    [
      "v13_chestnut_nut",
      "밤"
    ],
    [
      "v13_chestnut_guest",
      "손님"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"chestnut_bg":[1,"장터"],"chestnut_stove":[3,"화로"],"chestnut_nut":[6,"밤"],"chestnut_guest":[4,"손님"],"chestnut_bag":[3,"봉지"]};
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
      const text=name==="chestnut_nut"?["칼집","앞면","노릇","뒷면","완료","탐"][index]:label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x:x,bg?y-h*.075:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("roast",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const goal=[6,10,17][lv],n=2+lv,limit=86;
    const slots=Array.from({length:n},()=>({state:0,t:0,packed:0}));
    let served=0,burnt=0,miss=0,wait=0,think=0,streak=0,message="",bag=0,order,patience,patienceMax;
    const safe=[2.1,1.46,.66][lv];
    function customer(first=false){
      const quantity=1+Math.floor(rng()*(lv?3:2));
      order=first?Math.min(quantity,lv===2?2:1):quantity;
      patienceMax=9+order*2-lv*1.25+(first?4:0);
      patience=patienceMax;bag=0;
    }
    customer(true);
    function notify(text,s){message=text;wait=1.1;sound(s);}
    function ready(o){return o.t>=o.cook;}
    function pos(i){return {x:(i+.5)*900/n,y:H*.59};}
    function tap(o){
      if(o.state===4){o.state=0;sound("pop");return;}
      if(o.state>=2&&!ready(o)){notify("조금 더 구워요","tick");return;}
      o.t=0;
      if(o.state===3){
        o.state=0;o.packed=0.7;bag++;sound("coin");
        if(bag===order){
          served++;streak++;
          notify(streak+"연속 배달 성공!","level");customer();
        }
      }else{
        o.state++;o.cook=1.55+.83*rng()+.17*lv;
        o.window=safe+(g.t<10?[.9,.58,.35][lv]:0);
        sound(o.state===3?"whoosh":"tap");
      }
    }
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;wait-=dt;
      if(k.click&&k.click.y>H*.4&&k.click.x>=0&&k.click.x<900)tap(slots[Math.floor(k.click.x*n/900)]);
      if(input&&input.size){
        for(const i of input){
          if(served>=goal)break;
          tap(slots[i]);
        }
        input.clear();
      }
      if(served>=goal){finish(true,1,"주문 "+served+"건 · 탄 밤 "+burnt+"개");return;}
      if((patience-=dt)<=0){miss++;streak=0;notify("손님이 떠났어요","miss");customer();}
      for(const o of slots){
        o.packed=Math.max(0,o.packed-dt);
        if(o.state<2||o.state===4)continue;
        o.t+=dt;
        if(o.t>o.cook+o.window){o.state=4;burnt++;streak=0;notify("탄 밤은 눌러서 치워요","miss");}
        else if(o.t>=o.cook&&o.t-dt<o.cook)sound("tick");
      }
      if(g.t>=limit||burnt+miss>=6)finish(false,served/goal,"주문 "+served+"건 · 탄 밤 "+burnt+"개");
    };
    g.bot=function(noise){
      if((think-=1/60)>0)return {};
      think=noise?.19+rng()*.39:.16;
      const urgent=slots.filter(o=>(o.state===2||o.state===3)&&ready(o)).sort((a,b)=>(a.cook+a.window-a.t)-(b.cook+b.window-b.t))[0];
      const i=urgent?slots.indexOf(urgent):slots.findIndex(o=>o.state<2);
      return i<0?{}:{click:pos(i)};
    };
    g.draw=function(v){
      v.back("v13_chestnut_bg");
      v.hud("주문 "+served+"/"+goal+"   ·   실수 "+(burnt+miss)+"/6    ·    "+Math.ceil(limit-g.t)+"초");
      art(v,"chestnut_guest",155,H*.247,145,Math.min(164,H*.205),served%4);
      art(v,"chestnut_bag",749,H*.244,116,129,Math.min(bag,2));
      button(v,450,H*.217,400,H*.113,"봉지에 "+bag+" / "+order+"개",true);
      v.box(256,H*.29,388*clamp(patience/patienceMax),10,"#ffcb71");
      if(wait>0)button(v,450,H*.359,397,49,message);
      slots.forEach((o,i)=>{
        const {x,y}=pos(i),w=Math.min(242,900/n-17),cooking=o.state===2||o.state===3;
        art(v,"chestnut_stove",x,y,w*.91,w*.93,cooking?1:o.state===4?2:0);
        // 12-25 그림 맞춤: 밤 그림이 칸을 꽉 채워 화로만 하게 보였음 → 석쇠 위에 올라앉는 크기로
        if(o.state)art(v,"chestnut_nut",x,y-w*.2,w*.33,w*.31,
          o.state===4?5:o.state===1?0:1+2*(o.state-2)+Number(ready(o)));
        const label=["칼집 내기","굽기","뒤집기","봉지 담기","치우기"][o.state];
        button(v,x,H*.902,w,H*.115,cooking&&!ready(o)?(o.state===2?"앞면 굽기":"뒷면 굽기"):label,cooking&&ready(o));
        if(cooking){
          const cycle=o.cook+o.window,split=o.cook/cycle;
          v.box(x-w/2,H*.79,w,17,"#53392c");
          v.box(x-w/2+w*split,H*.79,w*(1-split),17,"#1cc387");
          v.box(x-w/2+clamp(w*o.t/cycle-4,0,w-9),H*.79-5,9,27,"#fff");
        }
        if(o.packed>0)v.label("+1",x,y-w*.54-26*(1-o.packed/0.7),38,"#ffe58c");
      });
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_roast;
  MissionTemplates.lab_roast=function(api,cfg){
    const pending=new Set(),n=2+L.lv(cfg);
    inputForRound=pending;
    try{start(api,cfg);}finally{inputForRound=null;}
    const canvas=api.area.querySelector(".kit-canvas");
    canvas.onpointerdown=function(e){
      if(K.paused||document.hidden||e.button!==0)return;
      const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      if(x<0||x>=1||y<=.4||y>1)return;
      e.preventDefault();
      pending.add(Math.floor(x*n));
    };
    canvas.onpointermove=null;
    function reset(){pending.clear();}
    function pauseKey(e){if(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")reset();}
    function pauseClick(e){if(e.target.closest(".pause-btn, .pause-go"))reset();}
    for(const [node,type,fn,capture] of [[window,"blur",reset,false],[document,"visibilitychange",reset,false],
      [document,"keydown",pauseKey,true],[document,"click",pauseClick,true]]){
      node.addEventListener(type,fn,capture);api.cleanup(()=>node.removeEventListener(type,fn,capture));
    }
    api.cleanup(reset);
  };
})(LabKit,MissionKit);
