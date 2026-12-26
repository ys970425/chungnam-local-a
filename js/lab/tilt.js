/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "taean",
  "title": "소금 결정 데굴데굴",
  "rule": "판을 기울여 소금을 통에 담아요!",
  "how": "방향키 또는 가운데서 끌기 / 떼면 감속 / 남은 통에 넣기",
  "fact": "천일염은 바닷물을 햇볕에 말려 만드는 소금이에요.",
  "icon": "v13_salt_crystal",
  "steps": [
    [
      "tap",
      "방향키 또는 가운데서 끌기"
    ],
    [
      "tap",
      "떼면 감속"
    ],
    [
      "tap",
      "남은 통에 넣기"
    ]
  ],
  "items": [
    [
      "v13_salt_crystal",
      "흰소금"
    ],
    [
      "v13_salt_tiles",
      "염전"
    ],
    [
      "v13_salt_themes",
      "염전풍경"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"salt_crystal":[1,"흰소금"],"salt_tiles":[5,"염전"],"salt_themes":[3,"염전풍경"]};
  const keys=new Set();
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
      if(name==="salt_tiles" && index===0){
        // Use the salt bed inside the decorative rim as the walkable floor.
        c.drawImage(im,62,62,sw-124,im.height-124,x-w/2,y-h/2,w,h);
      }else{
        c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,x-w/2,y-h/2,w,h);
      }
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":name==="salt_tiles"&&index===4?"#956e14":name==="salt_tiles"&&index===2?"#2550a1":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=name==='salt_tiles'?['흙','벽','물','갯벌','통'][index]:label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("tilt",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const limit=126-lv*8,goal=[5,6,5][lv];   // 12-25 [19]: 뒤 단계가 어려워져 단계 수는 줄임(5·7·9 → 5·6·5, 고급은 통 3개)
    const names=["칸막이","물웅덩이","오른쪽 경사","미끄러운 갯벌","움직이는 칸막이"];
    let stage=0,x,y,vx,vy,ax=0,ay=0,angle=0,flash=0,think=0,dir={},route,bins,kind,notice,mirror;
    /* 12-25 [19] 뒤 단계(4단계부터)는 어려워짐: 웅덩이·칸막이 더, 끝까지 미끄러지는 칸, 번호 통을 순서대로, 기울이기 횟수 제한 */
    let late=false,moves=0,lastDir="",lastMove=-9;
    const MOVES=[18,16,14][lv];g.dbg={pool:0,moves:0,wrong:0,most:0,stageAt:[]};   // 통 하나에 쓸 수 있는 기울이기 횟수(뒤 단계만)
    const slide=()=>late?[110,318,330,122]:null;   // [x,y,w,h] 미끄럼 칸: 한 번 미끄러지면 벽에 닿을 때까지 멈추지 않음
    const inSlide=()=>{const r=slide();return r&&x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3];};
    function start(){
      x=65;y=72;vx=vy=ax=ay=0;moves=0;lastDir="";
      const bin=bins.find(b=>!b.done);
      route=[[177,365],[401,365],[408,72],[bin.x,72],[bin.x,bin.y]];
    }
    function loadStage(){
      kind=stage%5;mirror=stage%2?-1:1;late=stage>=3;
      const y0=[335,237,116,328,261][kind];
      // 뒤 단계: 1번 통부터 차례로(오른쪽 끝 → 안쪽). 고급은 통 3개
      bins=late?(lv===2?[{x:720,y:y0,n:1},{x:630,y:190,n:2},{x:630,y:385,n:3}]:[{x:720,y:y0,n:1},{x:630,y:190,n:2}])
        :lv===2&&stage%2?[{x:720,y:68,n:1},{x:720,y:348,n:2}]:[{x:720,y:y0,n:1}];
      start();
    }
    loadStage();
    function walls(){
      const move=kind===4?77*Math.sin(g.t*2.1):0;
      const w=[[233,0,49,[224,260,204,245,222][kind]+move],[506,[162,217,170,192,215][kind]-move,53,450]];
      if(late)w.push([150,120,60,30]);   // 뒤 단계: 왼쪽 길에 칸막이 하나 더
      return w;
    }
    const pools=()=>(kind?[[61,241],[336,186],[633,273]]:[]).concat(late?[[470,250],[52,415]]:[]).filter(p=>!(late&&p[0]===633));
    function integrate(horizontal,dt){
      if(horizontal)x+=vx*dt;else y+=vy*dt;
      for(const [a,b,w,h] of walls()){
        if(x>a-21&&x<a+w+21&&y>b-21&&y<Math.min(440,b+h)+21){
          if(horizontal){x=x<a+w/2?a-21:a+w+21;vx*=-.14;}
          else{y=b===0?h+21:b-21;vy*=-.14;}
        }
      }
      if(x<21||x>779){x=clamp(x,21,779);vx*=-.22;}
      if(y<21||y>419){y=clamp(y,21,419);vy*=-.22;}
    }
    g.step=function(dt,k){
      g.t+=dt;
      if(g.t>limit)return finish(stage>=goal,stage/goal,stage+"판을 채웠어요!");
      if((flash-=dt)>0)return;
      if(stage>=goal)return finish(true,1,stage+"판을 채웠어요!");
      const drag=held&&k.target;
      const browserInput="target" in k;
      const keyX=browserInput?Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft")):k.x;
      const keyY=browserInput?Number(keys.has("ArrowDown"))-Number(keys.has("ArrowUp")):k.y;
      let tx=mirror*(drag?clamp((drag.x-450)/190,-1,1):keyX),ty=drag?clamp((drag.y-H/2)/157,-1,1):keyY;
      // 기울이기 횟수: 새 방향으로 기울일 때 1번(0.3초 안에 바뀐 것은 한 번으로)
      const d=(Math.abs(tx)>.3?Math.sign(tx):0)+","+(Math.abs(ty)>.3?Math.sign(ty):0);
      if(late&&d!=="0,0"&&d!==lastDir){if(g.t-lastMove>.3)moves++;lastMove=g.t;g.dbg.most=Math.max(g.dbg.most,moves);}
      if(d!=="0,0")lastDir=d;
      if(late&&moves>MOVES){g.dbg.moves++;start();flash=.9;notice="기울이기를 다 썼어요 · 다시 출발";sound("lose");return;}
      const sliding=inSlide()&&Math.hypot(vx,vy)>40;   // 미끄럼 칸에서 움직이는 중이면 기울여도 안 바뀌고, 느려지지도 않음
      if(sliding){tx=0;ty=0;}
      ax+=(tx-ax)*dt*10;ay+=(ty-ay)*dt*10;
      const dragFactor=sliding?0:kind===3&&y>286?1.68:3.2,power=694+lv*110;
      vx+=dt*((sliding?0:ax*power)-vx*dragFactor+(kind===2&&!sliding?mirror*163:0));
      vy+=dt*((sliding?0:ay*power)-vy*dragFactor);
      integrate(true,dt);integrate(false,dt);angle+=dt*(vx+.55*vy)/24;
      if(pools().some(([a,b])=>Math.hypot(x-a,y-b)<41)){
        g.dbg.pool++;start();flash=.8;notice="물에 닿았어요 · 다시 출발";sound("splash");return;
      }
      const bin=bins.find(o=>!o.done&&Math.hypot(o.x-x,o.y-y)<47);
      if(bin&&bin!==bins.find(o=>!o.done)){   // 순서가 아닌 통: 튕겨 나옴
        const a=Math.atan2(y-bin.y,x-bin.x);x=bin.x+Math.cos(a)*49;y=bin.y+Math.sin(a)*49;vx=Math.cos(a)*120;vy=Math.sin(a)*120;
        if(flash<-.5){flash=.5;notice=bins.find(o=>!o.done).n+"번 통부터 채워요!";sound("miss");}
      }else if(bin){
        bin.done=true;flash=.84;
        if(bins.every(o=>o.done)){
          stage++;
          g.dbg.stageAt.push(Math.round(g.t));
          sound("level");
          if(stage<goal){notice="성공! 다음 판";loadStage();}
          else notice=stage+"판을 채웠어요!";
        }
        else{sound("coin");notice="한 통 더!";start();}
      }
    };
    g.bot=function(noise){
      if((think-=1/60)<=0){
        if(route.length>1&&Math.hypot(route[0][0]-x,route[0][1]-y)<47)route.shift();
        const [a,b]=route[0],brake=kind===3&&y>280?.37:.26;
        dir={x:mirror*Math.sign(Math.round((a-x-vx*brake)/38)),y:Math.sign(Math.round((b-y-vy*.26)/45))};
        think=noise?.17+rng()*.31:.067;
      }
      return dir;
    };
    g.draw=function(v){
      const c=v.c,s=Math.min(1.04,(H-160)/458);
      const width=Math.max(900,H*319/234);
      art(v,"salt_themes",450,H/2,width,width*234/319,stage%3);
      c.save();c.translate(450,H/2);c.scale(s,s);c.transform(1,ax*mirror*.035,ay*.04,1,0,0);
      const px=a=>400+mirror*(a-400);
      c.translate(-400,-220);
      v.box(-6,-6,812,452,"#132337");
      for(let i=0;i<10;i++)for(let j=0;j<5;j++){
        const frame=kind===3&&j>=3?3:0;
        if(window.ASSET_MANIFEST.v13_salt_tiles)art(v,"salt_tiles",i*80+40,j*88+44,81,89,frame);
        else v.box(i*80,j*88,80,88,frame?"#74503a":"#497a83");
      }
      const sr=slide();
      if(sr){   // 미끄럼 칸: 밝은 하늘빛 + 반짝이는 줄무늬(코드로 칠한 표시)
        const sx=mirror>0?sr[0]:800-sr[0]-sr[2];
        c.fillStyle="rgba(190,235,255,.55)";c.fillRect(sx,sr[1],sr[2],sr[3]);
        c.strokeStyle="rgba(255,255,255,.85)";c.lineWidth=3;c.strokeRect(sx+1.5,sr[1]+1.5,sr[2]-3,sr[3]-3);
        c.fillStyle="rgba(255,255,255,.5)";for(let i=0;i<6;i++){const q=(i*57+g.t*40)%sr[2];c.fillRect(sx+q,sr[1]+8,8,sr[3]-16);}
        v.label("미끄럼 칸",sx+sr[2]/2,sr[1]+sr[3]/2,24,"#0d3a5c");
      }
      for(const [a,b,w,h] of walls()){
        const d=Math.min(h,440-b);
        // Tile the fence across its collision area instead of stretching one sprite.
        c.save();c.translate(px(a+w/2),b+d/2);c.rotate(Math.PI/2);
        v.box(-d/2-2,-w/2-2,d+4,w+4,"#543c29");
        const count=Math.ceil(d/w);
        for(let i=0;i<count;i++)art(v,"salt_tiles",-d/2+(i+.5)*d/count,0,d/count+1,w,1);
        c.restore();
      }
      pools().forEach(([a,b])=>art(v,"salt_tiles",px(a),b,91,80,2));
      const next=bins.find(o=>!o.done);
      bins.forEach(o=>{
        art(v,"salt_tiles",px(o.x),o.y,98,94,4,o.done?.28:1);
        if(bins.length>1){   // 번호표: 다음 통은 노란색
          const on=o===next;c.fillStyle=o.done?"rgba(80,80,80,.7)":on?"#ffd84a":"#ffffff";c.strokeStyle="#3a2a10";c.lineWidth=3;
          c.beginPath();c.arc(px(o.x)+30,o.y-34,17,0,Math.PI*2);c.fill();c.stroke();v.label(o.done?"✓":String(o.n),px(o.x)+30,o.y-34,22,"#3a2a10");
        }
      });
      if(window.ASSET_MANIFEST.v13_salt_crystal){
        c.save();c.translate(px(x),y);c.rotate(angle*mirror);c.shadowColor="#173b65";c.shadowBlur=10;c.shadowOffsetY=2;art(v,"salt_crystal",0,0,58,38);c.restore();
      }else{v.box(px(x)-26,y-20,52,40,"#fff");v.label("소금",px(x),y,21);}
      c.restore();
      v.hud(Math.min(stage+1,goal)+"단계    ·    완료 "+stage+" / "+goal+(late?"    ·    남은 기울이기 "+Math.max(0,MOVES-moves):"")+"    ·    "+Math.ceil(limit-g.t)+"초");
      button(v,450,H-43,810,68,flash>0?notice:(late?(next?next.n+"번 통 차례 · 미끄럼 칸 조심":""):names[kind])+"  ·  남은 통 "+bins.filter(o=>!o.done).length);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_tilt;
  MissionTemplates.lab_tilt=function(api,cfg){
    let pointer = null;
    reset();
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const down=canvas.onpointerdown, move=canvas.onpointermove, cancel=canvas.onpointercancel;
    function reset(){keys.clear();held=false;pointer=null;}
    function clear(){reset();cancel();}
    canvas.onpointerdown=function(e){
      if(K.paused || document.hidden || e.button!==0 || pointer!==null || (e.pointerType==="touch"&&!e.isPrimary))return;
      pointer=e.pointerId;
      held=true;
      down.call(this,e);
    };
    canvas.onpointermove=function(e){if(e.pointerId===pointer)move.call(this,e);};
    canvas.onpointerup=function(e){if(e.pointerId===pointer){pointer=null;held=false;}};
    canvas.onpointercancel=canvas.onlostpointercapture=function(e){if(e.pointerId===pointer)clear();};
    function key(e){
      if(["Escape","p","P","ㅔ"].includes(e.key)){clear();return;}
      if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.code))return;
      if(e.type==="keyup"){keys.delete(e.code);return;}
      if(K.paused || document.hidden || e.repeat || e.target.closest?.("button,input,select,textarea"))return;
      e.preventDefault();
      keys.add(e.code);
    }
    function pauseButton(e){if(e.target.closest(".pause-btn, .pause-go"))clear();}
    const listeners=[[document,"keydown",key],[document,"keyup",key],[document,"click",pauseButton],
      [window,"blur",clear],[document,"visibilitychange",clear]];
    for(const [node,type,fn] of listeners)node.addEventListener(type,fn,true);
    api.cleanup(()=>{
      reset();
      for(const [node,type,fn] of listeners)node.removeEventListener(type,fn,true);
    });
  };
})(LabKit,MissionKit);
