/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "geumsan",
  "title": "인삼 장터 배송왕",
  "rule": "번호가 같은 주문 칸으로 상자를 밀어요!",
  "how": "화살표로 밀기 / 번호 같은 칸에 넣기 / 막히면 처음부터",
  "fact": "금산에는 인삼 시장이 있어요.",
  "icon": "v13_soko_floor",
  "steps": [
    [
      "tap",
      "화살표로 밀기"
    ],
    [
      "tap",
      "번호 같은 칸에 넣기"
    ],
    [
      "tap",
      "막히면 처음부터"
    ]
  ],
  "items": [
    [
      "v13_soko_floor",
      "바닥"
    ],
    [
      "v13_soko_box",
      "상자"
    ],
    [
      "v13_soko_goal",
      "주문"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"soko_floor":[2,"바닥"],"soko_box":[4,"상자"],"soko_goal":[4,"주문"],"soko_player":[4,"배달원"]};
  let restartPressed=false;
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
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":name==="soko_goal"?"#182230":name==="soko_floor"?"#714937":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      if(name==="soko_goal"||name==="soko_box")return c.restore();
      const text=name==="soko_floor"?"벽":label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  // 12-25 밤: 있는 그림으로 판 그리기 — 바닥 v10_tex_floor · 벽 v10_tex_wall · 상자 v12_rg_crate_1~4(번호표는 색 동그라미)
  // 주문 칸 그림(v13_soko_goal)이 오면 그 그림, 없으면 바닥 위 색 점선 동그라미 + 작은 번호
  const COL=["#e5533d","#2f7de1","#1f9d55","#e3a917"];
  function img(v,id,x,y,w,h,alpha){
    const im=window.ASSET_MANIFEST[id]&&K.image(id);
    if(!im||!im.ok)return false;
    const c=v.c;c.save();c.globalAlpha=alpha==null?1:alpha;c.imageSmoothingEnabled=false;c.drawImage(im,x-w/2,y-h/2,w,h);c.restore();return true;
  }
  function badge(v,x,y,r,n,col,done){
    const c=v.c;c.save();c.fillStyle=col;c.strokeStyle="#fff";c.lineWidth=Math.max(2,r*.18);
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();c.restore();
    v.label(done?"✓":String(n),x,y+1,r*1.25,"#fff");
  }
  L.playfield("sokoban",card,Object.keys(sheets).map(s=>"v13_"+s).join(" ")+" v10_tex_floor v10_tex_wall v12_rg_crate_1 v12_rg_crate_2 v12_rg_crate_3 v12_rg_crate_4",function(lv,rng){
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
    // 판 문자와 검사용 방향 입력. A~D는 목적지, a~d는 상자.
    // 12-25 밤 [11]: 난이도마다 5판. tools/soko_levels.py make 로 만들고 check 로 모두 풀리는 것을 확인(풀이 = 가장 짧은 길)
    const LEVELS=[
      [   // 초급: 6×6, 상자 2개
        ["...aA....#....b..#....@#....##B.#.#.","LULLRUURLLLDDDD"],
        [".#............#....@abA..........##B","UURRDDLDRRURDLLLLLURRR"],
        [".......#b..@B......a...#.........#A.","LLULDRDLLDLDRRRURD"],
        ["....#....b.#B..#..@...A..a......#..#","DRRRDRURUULULLLULD"],
        [".A.....@#...B...b...a.##..##.#..#...","URRRRDDLLLRDLULDLDDRUUUU"]
      ],
      [   // 중급: 6×6, 상자 3개
        ["..#..#C...#..ac....A..#B..b.....#.@.","LULUURULLDLDDRRRRDRU"],
        ["..B.....a....A...##.@.#...bc......C#","RDULLDRDRUUUULULDRRRUL"],
        ["..#.#...##B...bCc@......#.a..A....#.","ULDLDLLURRDDRRULULLLDDRRRLU"],
        [".@....#a.#.#..c#...C.....b..AB......","DDLDDRRRRUUUULLDDLDLDRRRUL"],
        ["......@.b....C...#....c.#..aB.A..#..","RURDDRRDRDDLURULDLLRURULLDLDRRLDL"]
      ],
      [   // 고급: 7×7, 상자 3개
        ["....#......#.......#..@...B...cb#..#.....C..##Aa.","RRRRRDDDLULLUDLLURURRLDLDRRR"],
        [".....#B..a......#......#.#.b.#.#...A.c...@.#..#C#","UUUULLLLLDLDDDRRRRURDUUULLULLULDDDD"],
        ["###....#.#c...#....A........@.#.#...a..C#b......B","DRRDRUUULURRUULDDDDULLDDRRUURRRDD"],
        ["..#.A#..........#b.c.@B....#.###....###a.....C..#","DDDRRRRUUUUULDRURRDLULDDLLRRDDRDL"],
        ["#.#.......#.#......b.A...#aC...@..B.#.##.c.#..#..","RRDDRUUUULLLLULDDLDRRRRRURULLUURRDDLLLLLULD"]
      ]
    ];
    // 12-25 밤: 난이도마다 5판(뒤로 갈수록 어려움). 5판을 다 깨면 시간이 남아도 바로 클리어
    const set=LEVELS[lv],goal=set.length,limit=[150,165,180][lv];
    let done=0,n,map,solution,boxes,targets,player,history,stage,anim=0,stepNo=0,rest=.4,prev=-1,repeat=0,delay=0,blockedUntil=0;
    function reset(){
      stage=Math.min(done,goal-1);
      [map,solution]=set[stage];n=Math.sqrt(map.length);
      boxes=[];targets=[];history=[];stepNo=0;
      player=map.indexOf("@");
      for(const c of "abcd")if(map.includes(c)){
        boxes.push(map.indexOf(c));targets.push(map.indexOf(c.toUpperCase()));
      }
      anim=0;blockedUntil=0;
    }
    reset();
    function move(i){
      if(i===4){reset();stepNo=0;sound("tap");return;}   // 처음부터(이 판 전체를 처음 자리로)
      const d=[-1,1,-n,n][i],p=player+d,j=boxes.indexOf(p);
      function valid(a,b){return map[b] && map[b]!=="#" && Math.abs(a%n-b%n)<=1;}
      if(!valid(player,p)||j>=0&&(!valid(p,p+d)||boxes.includes(p+d))){
        if(g.t>=blockedUntil){blockedUntil=g.t+.3;sound("miss");}
        return;
      }
      history.push([player,boxes.slice()]);
      if(j>=0){boxes[j]+=d;sound(boxes[j]===targets[j]?"coin":"hit");}
      player=p;anim=1;blockedUntil=0;
    }
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;anim=clamp(anim-dt*9);
      if(g.t>=limit)return finish(done>=goal,done/goal,done+"판 배송 완료!");
      if((delay-=dt)>0){restartPressed=false;return;}
      const dir=k.x<0?0:k.x>0?1:k.y<0?2:k.y>0?3:-1;
      let i=k.action;
      const p=k.click;
      if(p&&p.y>=H*.8585&&p.y<=H*.9815&&p.x>=0&&p.x<900&&Math.abs(p.x%180-90)<=85)i=Math.floor(p.x/180);
      if(restartPressed)i=4;
      restartPressed=false;
      if(i===4){move(i);prev=dir;repeat=Infinity;return;}
      if(i===undefined&&dir>=0&&(dir!==prev||g.t>=repeat)){i=dir;repeat=g.t+(prev===dir?.15:.27);}
      prev=dir;
      if(i!==undefined)move(i);
      if(boxes.every((p,j)=>p===targets[j])){
        done++;sound("level");
        if(done>=goal)return finish(true,1,done+"판 배송 완료!");
        reset();delay=.85;
      }
    };
    g.bot=function(noise){
      if(delay>0||(rest-=1/60)>0)return {};
      rest=noise?.36+rng()*.92:.27;
      if(noise&&rng()<.16)return {};
      return {action:"LRUD".indexOf(solution[stepNo++])};
    };
    g.draw=function(v){
      v.box(0,0,900,H,"#253642");
      const u=Math.min(856,H*.697)/n,X=i=>450+((i%n)-(n-1)/2)*u,Y=i=>H*.47+(Math.floor(i/n)-(n-1)/2)*u;
      const hasGoal=!!window.ASSET_MANIFEST.v13_soko_goal;
      v.box(X(0)-u/2-8,Y(0)-u/2-8,u*n+16,u*n+16,"#5a3a1c");   // 판 테두리(바깥으로는 못 나감)
      for(let i=0;i<n*n;i++){
        const j=targets.indexOf(i),x=X(i),y=Y(i);
        if(map[i]==="#"){if(!img(v,"v10_tex_wall",x,y,u,u))v.box(x-u/2,y-u/2,u,u,"#6b5a48");continue;}
        if(!img(v,"v10_tex_floor",x,y,u,u))v.box(x-u/2+1,y-u/2+1,u-2,u-2,"#365061");
        if(j<0)continue;
        if(hasGoal){art(v,"soko_goal",x,y,u*.86,u*.86,j);badge(v,x,y,u*.14,j+1,COL[j],false);continue;}   // 12-26: 고리 색 = COL 순서(빨·파·초·노), 번호는 고리 가운데
        const c=v.c;c.save();   // 주문 칸: 색 점선 동그라미 + 번호(상자 번호표와 같은 색)
        c.fillStyle=COL[j]+"40";c.strokeStyle=COL[j];c.lineWidth=Math.max(3,u*.06);c.setLineDash([u*.12,u*.08]);
        c.beginPath();c.arc(x,y,u*.36,0,Math.PI*2);c.fill();c.stroke();c.restore();
        badge(v,x,y,u*.14,j+1,COL[j],false);
      }
      function piece(name,i,j,old){
        const t=anim*anim,x=X(i)*(1-t)+X(old)*t,y=Y(i)*(1-t)+Y(old)*t;
        if(name==="soko_box"){
          if(!img(v,"v12_rg_crate_"+(j+1),x,y,u*.84,u*.84))art(v,name,x,y,u*.87,u*.87,j);
          badge(v,x+u*.24,y-u*.24,u*.15,j+1,COL[j],targets[j]===i);
        }else art(v,name,x,y-u*.08,u*.8,u*.95,j);
      }
      const last=history.at(-1);
      boxes.forEach((p,i)=>piece("soko_box",p,i,last?.[1][i]??p));
      piece("soko_player",player,Math.floor(g.t*6)%4,last?.[0]??player);
      if(g.t<blockedUntil)v.label("×",X(player),Y(player)+u*.3,Math.min(36,u*.35),"#ffb48d");
      const inPlace=boxes.filter((p,j)=>p===targets[j]).length;
      v.hud((stage+1)+"/"+goal+"판   ·   배달 완료 "+inPlace+"/"+boxes.length+"   ·   "+Math.ceil(limit-g.t)+"초");
      ["←","→","↑","↓","처음부터"].forEach((s,i)=>button(v,i*180+90,H*.92,170,H*.123,s,i===4));
      if(delay>0)button(v,450,H*.45,415,87,"배송 성공!",true);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_sokoban;
  MissionTemplates.lab_sokoban=function(api,cfg){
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
      owner=null;restartPressed=false;
      cancel.call(canvas);
      ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].forEach(key=>document.dispatchEvent(new KeyboardEvent("keyup",{key,code:key})));
    }
    function abort(e){if(e.pointerId===owner)reset();}
    canvas.addEventListener("pointercancel",abort);
    canvas.addEventListener("lostpointercapture",abort);
    function key(e){
      if(e.type==="keydown"&&(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")){reset();return;}
      if(!K.paused&&!document.hidden&&!e.repeat&&(e.code==="KeyR"||e.code==="KeyZ")){
        e.preventDefault();restartPressed=true;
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
