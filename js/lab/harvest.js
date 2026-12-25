/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "dangjin",
  "title": "합덕제 풍년 주사위",
  "rule": "내일 예보를 보고 오늘의 논을 지켜요.",
  "how": "주사위 굴리기 / 대비 카드 선택 / 필요한 논 누르기",
  "fact": "합덕제는 조선 3대 저수지 중 하나이고, 세계 관개시설물 유산에 올랐어요.",
  "icon": "v13_harvest_weather",
  "steps": [
    [
      "tap",
      "주사위 굴리기"
    ],
    [
      "tap",
      "대비 카드 선택"
    ],
    [
      "tap",
      "필요한 논 누르기"
    ]
  ],
  "items": [
    [
      "v13_harvest_weather",
      "날씨"
    ],
    [
      "v13_harvest_field",
      "논"
    ],
    [
      "v13_harvest_cards",
      "대비"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"harvest_weather":[6,"날씨"],"harvest_field":[5,"논"],"harvest_cards":[6,"대비"]};
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  const ALT={"harvest_weather:0":function(v,x,y,w,h,alpha){v.c.save();v.c.globalAlpha=alpha;v.box(x-w/2,y-h/2,w,h,"#fff6dc");v.label("맑음",x,y,Math.min(26,w/3),"#c06a10");v.c.restore();},"harvest_weather:1":"v12_irr_drop","harvest_weather:2":"v10_px_cloud_1","harvest_weather:3":"v13_cy_snd_wind","harvest_weather:4":"v12_irr_field_dry","harvest_weather:5":"v12_irr_field_over","harvest_field:0":"v12_irr_field_dry","harvest_field:1":"v12_irr_field_dry","harvest_field:2":"v12_irr_field_wet","harvest_field:3":"v12_irr_field_wet","harvest_field:4":"v12_irr_field_wet","harvest_cards:0":"v10_irr_gate_open","harvest_cards:1":"v10_irr_gate","harvest_cards:2":"v10_irr_rock","harvest_cards:3":"v10_wj_hay","harvest_cards:4":"v10_tgt_scarecrow","harvest_cards:5":"v12_gar_sack"};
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
  L.playfield("harvest",card,Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS).join(" "),function(lv,rng){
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
    const weather=["맑음","비","흐림","센바람","가뭄","장마"],effect=["성장 +1 · 물 −1","물 +1","새가 벼를 노려요","안 묶으면 쓰러져요","물 −2","물 +2 · 넘침 주의"];
    const actions=["물꼬 열기","물꼬 닫기","둑 쌓기","볏단 묶기","허수아비","거름"],tips=["저수지 1 → 물 +2","비 차단 · 물 −1","넘침 방지","바람 방지","새 막기","성장 +2"];
    const n=3+lv,days=[15,16,17][lv],fields=Array.from({length:n},()=>({water:2,rice:0}));
    let turn=0,tank=10-lv*2,now=0,next=1,hand=[],choice=-1,roll=0,think=0,notice="주사위를 눌러 오늘을 확인해요";
    const complete=()=>fields.filter(p=>p.rice===4).length;
    function deal(){
      now=next;next=Math.floor(rng()*6);
      const counter=[0,1,4,3,0,2][now];
      hand=[counter,counter===0?5:0];
      if(lv<2||turn%2===0)hand.push([2,5,5,5,3,1][now]);
      if(rng()<.5)hand.reverse();
      choice=-1;roll=.55;notice=effect[now];sound("tick");
    }
    function resolve(i){
      const p=fields[i],a=hand[choice];
      if(p.rice===4)return;
      if(a===0){if(!tank){notice="저수지가 비었어요";return;}tank--;p.water+=2;}
      if(a===1)p.water=Math.max(1,p.water-2);
      if(a===5)p.rice+=2;
      if(now===1||now===5)tank++;
      fields.forEach((q,j)=>{
        if(q.rice===4&&j!==i)return;
        const protect=i===j?a:-1;
        if(protect!==1)q.water+=[-1,1,0,0,-2,2][now];
        const damage=q.water<=0 || (q.water>4&&protect!==2) || (now===3&&protect!==3) || (now===2&&protect!==4);
        q.rice=clamp(q.rice+(damage?-1:now===0?2:1),0,4);
        q.water=clamp(q.water,0,protect===2?3:4);
      });
      turn++;hand=[];choice=-1;sound("pop");notice="다음 날 주사위를 굴려요";
    }
    g.step=function(dt,k){
      g.t+=dt;roll-=dt;
      const p=k.click;
      if(p && roll<=0){
        if(!hand.length && p.y<H*.36)deal();
        else if(hand.length && p.y>=H*.66){
          const i=Math.floor(p.x*hand.length/900);
          if(i<hand.length){choice=i;notice="적용할 논을 고르세요 · "+effect[now];sound("tap");}
        }else if(choice>=0 && p.y>H*.35 && p.y<H*.65)resolve(Math.min(n-1,Math.floor(p.x*n/900)));
      }
      if(complete()===n||turn===days||g.t>=168)finish(complete()===n,complete()/n,"수확 "+complete()+"곳");
    };
    g.bot=function(noise){
      if((think-=1/60)>0||roll>0)return {};
      think=.67;
      if(!hand.length)return {click:{x:190,y:H*.21}};
      const opts=fields.map((q,i)=>i).filter(i=>fields[i].rice<4);
      const i=opts.sort((a,b)=>fields[b].rice-fields[a].rice)[0];
      let a=fields[i].water<=2&&tank?0:[5,1,4,3,5,2][now];
      if(now===3||now===2)a=now===3?3:4;
      if(!hand.includes(a)||(!tank&&a===0))a=hand.find(t=>t!==0);
      if(noise&&rng()<.38)a=hand[Math.floor(rng()*hand.length)];
      return {click:choice<0?{x:(hand.indexOf(a)+.5)*900/hand.length,y:H*.8}:{x:(i+.5)*900/n,y:H*.48}};
    };
    g.draw=function(v){
      v.box(0,0,900,H,"#173b42");
      v.hud((turn+1)+" / "+days+"일   ·   저수지 "+tank+"   ·   수확 "+complete()+"/"+n);
      art(v,"harvest_weather",105,H*.222,99,87,roll>0?Math.floor(g.t*18)%6:now);
      button(v,337,H*.22,330,H*.135,hand.length?"오늘 "+weather[now]:"주사위 굴리기",!hand.length);
      button(v,701,H*.22,342,H*.135,"예보 "+weather[next]);
      v.label(notice,450,H*.335,27,"#ffe698");
      const w=900/n;
      fields.forEach((p,i)=>{
        const x=w*(i+.5);
        art(v,"harvest_field",x,H*.48,w-12,H*.19,p.rice);
        button(v,x,H*.61,w-9,H*.076,p.rice===4?"수확 완료":"물 "+p.water+" · 벼 "+p.rice,p.rice===4);
      });
      if(!hand.length)v.label("물 1~4 유지 · 벼 4칸까지 키워요",450,H*.81,29);
      hand.forEach((a,i)=>{
        const w=900/hand.length,x=(i+.5)*w;
        art(v,"harvest_cards",x,H*.73,91,Math.min(98,H*.115),a);
        button(v,x,H*.845,w-16,H*.094,actions[a],choice===i);
        v.label(tips[a],x,H*.943,22);
      });
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
})(LabKit,MissionKit);
