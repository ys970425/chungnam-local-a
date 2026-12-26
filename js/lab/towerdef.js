/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "geumsan",
  "title": "인삼밭 지킴이",
  "rule": "길가에 도구를 놓아 동물들이 돌아가게 해요!",
  "how": "아래 도구 고르기 / 빈 자리에 놓기 · 다시 눌러 강화 / 출발 누르기",
  "fact": "금산에는 인삼 시장이 있어요.",
  "icon": "v13_td_map",
  "steps": [
    [
      "tap",
      "아래 도구 고르기"
    ],
    [
      "tap",
      "빈 자리에 놓기 · 다시 눌러 강화"
    ],
    [
      "tap",
      "출발 누르기"
    ]
  ],
  "items": [
    [
      "v13_td_map",
      "인삼밭"
    ],
    [
      "v13_td_animals",
      "동물"
    ],
    [
      "v13_td_towers",
      "도구"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"td_map":[1,"인삼밭"],"td_animals":[3,"동물"],"td_towers":[3,"도구"]};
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
      const text=name==='td_animals'?['고라니','멧돼지','두더지'][index]:name==='td_towers'?['허수아비','울타리','물뿌리개'][index]:label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  // 12-25 밤: 효과 그림(있는 그림을 작게): 물방울 v12_irr_drop · 지푸라기 v10_wj_hay · 반짝 v10_fx_sparkle
  function fxImg(v,id,x,y,w,h,alpha,rot){
    const im=window.ASSET_MANIFEST[id]&&K.image(id);
    if(!im||!im.ok)return;
    const c=v.c;c.save();c.globalAlpha=clamp(alpha);c.imageSmoothingEnabled=false;
    c.translate(x,y);c.rotate(rot||0);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  // 12-26: 새 그림 v13_td_shots(지푸라기·물방울·흙먼지, 정사각 3칸). 없으면 위의 있는 그림으로
  const SHOT_ALT=["v10_wj_hay","v12_irr_drop",null];
  function shotImg(v,k,x,y,d,alpha,rot){
    const im=window.ASSET_MANIFEST.v13_td_shots&&K.image("v13_td_shots");
    if(!im||!im.ok){if(SHOT_ALT[k])fxImg(v,SHOT_ALT[k],x,y,k===1?d*.67:d,d*.83,alpha,k===1?rot-1.5*Math.PI-.73:rot);return;}
    const fw=im.width/3,c=v.c;c.save();c.globalAlpha=clamp(alpha);c.imageSmoothingEnabled=false;
    c.translate(x,y);c.rotate(rot||0);c.drawImage(im,k*fw,0,fw,im.height,-d/2,-d/2,d,d);c.restore();
  }
  L.playfield("towerdef",card,Object.keys(sheets).map(s=>"v13_"+s).join(" ")+" v13_td_shots v12_irr_drop v10_wj_hay v10_fx_sparkle",function(lv,rng){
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
    // The painted trail bends twice. Follow its center at constant speed.
    const path=[[0,169],[136,169],[162,173],[181,191],[201,265],[217,291],
      [242,303],[639,303],[669,312],[691,337],[706,426],[724,461],[751,473],[900,473]];
    const sites=[[190,430],[268,188],[406,422],[495,185],[638,431],[729,193]];
    const lengths=[0];
    path.slice(1).forEach(([x,y],i)=>{
      lengths.push(lengths[i]+Math.hypot(x-path[i][0],y-path[i][1]));
    });
    const prices=[30,22,38],names=["허수아비","울타리","물뿌리개"],waves=[5,7,10][lv];
    let money=84-lv*8,lives=6-lv,wave=0,choice=0,remaining=0,wait=0,think=.6,rest=8,msg="빈 자리를 눌러 설치하세요",hint=0;
    const tools=sites.map(()=>null),herd=[],shots=[],sparks=[];
    const effects=["맨 앞 1마리 쫓기","4마리까지 느리게","4마리까지 쫓기"];   // 실제 수치: 허수아비 1마리·센 힘, 울타리 4마리 51% 속도, 물뿌리개 4마리
    // The same transform is used for touch, bots and the painted board.
    const fieldHeight=()=>Math.min(H,704);
    const fieldY=y=>(H-fieldHeight())/2+y*fieldHeight()/640;
    function point(d){
      const distance=clamp(d/7)*lengths[lengths.length-1];
      let i=1;
      while(lengths[i]<distance)i++;
      const t=(distance-lengths[i-1])/(lengths[i]-lengths[i-1]);
      const a=path[i-1],b=path[i];
      return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    }
    function build(i){
      const o=tools[i],cost=o?20*o.rank:prices[choice];
      if(o?.rank===3 || money<cost){
        msg=o?.rank===3?"최고 단계예요":"엽전 "+cost+"개가 필요해요";hint=1.4;return;
      }
      money-=cost;
      if(o){o.rank++;o.glow=g.t+.55;}
      else tools[i]={kind:choice,rank:1,cool:0,glow:g.t+.55};
      sound(o?"level":"tap");
    }
    function begin(){wave++;remaining=4+wave;wait=.25;rest=0;sound("tick");}
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;hint-=dt;
      const p=k.click;
      if(p){
        const y=(p.y-(H-fieldHeight())/2)*640/fieldHeight();
        if(p.y>=H*.835&&p.y<=H*.965&&p.x>=5&&p.x<=895){
          const i=p.x>=750?3:Math.min(2,Math.floor(p.x/250));   // 12-25 밤: 도구 단추 3개(폭 240) + 출발(폭 140)
          if(i===3){if(rest>0&&Math.abs(p.x-825)<=70)begin();}
          else if(Math.abs(p.x-(125+250*i))<=120){choice=i;hint=0;sound("tap");}
        }else sites.forEach(([x,b],i)=>{if(Math.hypot(p.x-x,y-b)<62)build(i);});
      }
      if(rest>0){
        if((rest-=dt)<=0)begin();
      }else{
        if(remaining && (wait-=dt)<=0){
          const kind=Math.floor(rng()*3);
          herd.push({kind,d:0,slow:0,calm:0,need:2+wave*.61+lv*.5+(kind===1?1.5:0)});
          remaining--;wait=.96-.025*wave;
        }
        tools.forEach((o,i)=>{
          if(!o||(o.cool-=dt)>0)return;
          const close=herd.filter(a=>{
            const [x,y]=point(a.d);
            return !a.back && Math.hypot(x-sites[i][0],y-sites[i][1])<155+o.rank*18;
          }).sort((a,b)=>b.d-a.d);
          if(!close.length)return;
          for(const a of close.slice(0,o.kind===0?1:4)){
            // 12-25 밤: 보이는 공격(규칙·수치는 그대로) — 허수아비 지푸라기·물뿌리개 물방울이 날아가고, 울타리는 흔들림
            if(o.kind!==1)shots.push({kind:o.kind,x:sites[i][0],y:sites[i][1]-20,a,t:0});
            if(o.kind===1)a.slow=1.4+.4*o.rank;
            a.calm+=[1.6,.28,.9][o.kind]*(.46+o.rank*.54);
            if(a.calm>=a.need){a.back=true;money+=3;sound("coin");}
          }
          o.cool=[.62,1.05,.8][o.kind];o.glow=g.t+.23;
          if(o.kind===1)o.shake=g.t+.35;
        });
        for(let i=shots.length-1;i>=0;i--){
          const s=shots[i];
          if((s.t+=dt)>=.26){const [x,y]=point(s.a.d);sparks.push({x:clamp(x,36,864),y,t:0});shots.splice(i,1);}
        }
        for(let i=sparks.length-1;i>=0;i--)if((sparks[i].t+=dt)>.35)sparks.splice(i,1);
        for(let i=herd.length-1;i>=0;i--){
          const a=herd[i];a.slow-=dt;
          a.d+=dt*(a.back?-3.8:(.68+lv*.11+wave*.035+[.15,-.05,0][a.kind])*(a.slow>0?.49:1));
          if(a.d>=7){lives--;sound("miss");}
          if(a.d<0||a.d>=7)herd.splice(i,1);
        }
        if(!remaining&&!herd.length && wave<waves){rest=4;money+=10;sound("level");}
      }
      if(lives<=0||g.t>=204||wave===waves&&!remaining&&!herd.length){
        const win=lives>0&&g.t<204;
        finish(win,win?1:(wave-1)/waves,"지킨 인삼 "+Math.max(0,lives)+"개");
      }
    };
    const plan=[[2,0],[3,2],[1,1],[2,0],[3,2],[0,0],[5,2],[2,0],[3,2],[4,0],[5,2],[0,0]];
    let action=0;
    g.bot=function(noise){
      if((think-=1/60)>0)return {};
      think=noise?1+rng()*2:.46;
      if(action>=plan.length)return {};
      const [i,type]=plan[action],o=tools[i];
      if(noise && rng()<.16){action++;return {};}
      if(choice!==type)return {click:{x:125+250*type,y:H*.9}};
      if(money<(o?20*o.rank:prices[type]))return {};
      action++;return {click:{x:sites[i][0],y:fieldY(sites[i][1])}};
    };
    g.draw=function(v){
      v.box(0,0,900,H,"#152b32");
      art(v,"td_map",450,H/2,900,fieldHeight());
      const scale=fieldHeight()/640;
      if(!window.ASSET_MANIFEST.v13_td_map)path.slice(1).forEach(([x,y],i)=>{
        const [a,b]=path[i];
        v.box(Math.min(x,a)-14,fieldY(Math.min(y,b)-14),Math.abs(x-a)+28,(Math.abs(y-b)+28)*scale,"#a8855a");
      });
      sites.forEach(([x,y],i)=>{
        const o=tools[i];
        if(!o){   // 12-25 빈 자리: 땅 위 반투명 동그라미 + 고른 도구 흐린 그림(글자 없음)
          const c=v.c,cy=fieldY(y),r=34*scale+8,pulse=.5+.5*Math.sin(g.t*3+i);
          c.save();
          c.fillStyle="rgba(255,244,190,"+(.18+.1*pulse)+")";
          c.beginPath();c.ellipse(x,cy+r*.35,r,r*.55,0,0,Math.PI*2);c.fill();
          c.lineWidth=3;c.setLineDash([8,6]);c.strokeStyle="rgba(255,250,215,"+(.55+.3*pulse)+")";c.stroke();
          c.restore();
          art(v,"td_towers",x,cy,58,58,choice,.38);
        }
        else{
          const d=o.glow>g.t?83:73,sh=o.shake>g.t?6*Math.sin((o.shake-g.t)*60):0;   // 울타리는 막을 때 흔들림
          art(v,"td_towers",x+sh,fieldY(y),d,d,o.kind);
          v.box(x-52,fieldY(y)+30,104,29,"#122035ed");
          v.label(o.rank===3?"최고":o.rank+"단 · ↑"+20*o.rank,x,fieldY(y)+44,19,"#fff7b8");
        }
      });
      for(const a of herd){
        const [raw,y]=point(a.d),x=clamp(raw,36,864);
        art(v,"td_animals",x,fieldY(y),70,62,a.kind,a.back?.52:1);
        if(!a.back){   // 12-25 밤: 머리 위 체력바(남은 힘) 초록 → 노랑 → 빨강
          const hp=1-clamp(a.calm/a.need),by=fieldY(y)-42;
          v.box(x-27,by-1,54,9,"#1b1209d9");
          v.box(x-26,by,52*hp,7,hp>.6?"#4fd06a":hp>.3?"#f2c94c":"#e5533d");
        }
      }
      for(const s of shots){   // 날아가는 지푸라기·물방울
        const [tx,ty]=point(s.a.d),q=clamp(s.t/.26),sx=s.x+(clamp(tx,36,864)-s.x)*q,sy=s.y+(ty-s.y)*q-90*q*(1-q);
        // 물방울 그림은 뾰족한 끝이 오른쪽 위(약 -0.73rad)를 봄 → 둥근 머리가 날아가는 쪽, 끝이 뒤로 오게 돌림
        if(s.kind===2)shotImg(v,1,sx,fieldY(sy),36,1,Math.atan2(ty-s.y,tx-s.x)+Math.PI+.73);
        else shotImg(v,0,sx,fieldY(sy),40,1,q*7);
      }
      tools.forEach((o,i)=>{if(o&&o.kind===1&&o.shake>g.t){const k=(o.shake-g.t)/.35;   // 울타리가 막을 때 흙먼지
        shotImg(v,2,sites[i][0]+26,fieldY(sites[i][1])+18,30+26*(1-k),k,0);shotImg(v,2,sites[i][0]-28,fieldY(sites[i][1])+22,24+20*(1-k),k*.8,0);}});
      for(const s of sparks)fxImg(v,"v10_fx_sparkle",s.x,fieldY(s.y)-12,44+70*s.t,44+70*s.t,1-s.t/.35,0);   // 맞으면 반짝
      v.hud("웨이브 "+wave+"/"+waves+"     엽전 "+money+"     인삼 "+lives);
      const infoY=H>1024?fieldY(0)-42:fieldY(109);
      v.box(158,infoY-21,584,42,"#132338ed");
      v.label(hint>0?msg:"빈 자리에 놓기 · 놓은 도구를 누르면 강화",450,infoY,H>950?30:24);
      names.forEach((s,i)=>{   // 12-25 밤: [도구 그림] 이름 값 / 효과 한 줄(코드 수치와 같은 말)
        const bx=125+i*250,bh=.13*H,d=Math.min(bh*.84,80),on=choice===i,tx=bx+38;
        button(v,bx,.9*H,240,bh,"",on);
        art(v,"td_towers",bx-78,.9*H,d,d,i);
        v.label(s+" "+prices[i],tx,.9*H-bh*.2,Math.min(H>950?30:23,bh*.3),on?"#fff4ad":"#fff");
        v.label(effects[i],tx,.9*H+bh*.18,Math.min(H>950?24:17,bh*.22,150/(effects[i].length+.5)),on?"#d8ffe6":"#cfe6ff");
      });
      button(v,825,H*.9,140,.13*H,rest>0?"출발 "+Math.ceil(rest):"남음 "+(herd.length+remaining),rest>0);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_towerdef;
  MissionTemplates.lab_towerdef=function(api,cfg){
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const press=canvas.onpointerdown,cancel=canvas.onpointercancel;
    let owner=null;
    canvas.onpointercancel=null;
    canvas.onpointermove=null;
    canvas.onpointerdown=function(e){
      if(owner!==null||K.paused||document.hidden||e.button!==0)return;
      press.call(canvas,e);
      owner=e.pointerId;
    };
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
