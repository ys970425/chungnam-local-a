/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "geumsan",
  "title": "인삼 장터 배송왕",
  "rule": "번호가 같은 주문 칸으로 상자를 밀어요!",
  "how": "화살표로 밀기 / Z로 한 수 되돌리기 / 막히면 이 판 다시",
  "fact": "금산에는 인삼 시장이 있어요.",
  "icon": "v13_soko_floor",
  "steps": [
    [
      "tap",
      "화살표로 밀기"
    ],
    [
      "tap",
      "Z로 한 수 되돌리기"
    ],
    [
      "tap",
      "막히면 이 판 다시"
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
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":name==="soko_goal"?"#182230":name==="soko_floor"?"#714937":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      if(name==="soko_goal"||name==="soko_box")return c.restore();
      const text=name==="soko_floor"?"벽":label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("sokoban",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const levels=[
      ["....@A..ab#...B..........","DLLLRDL"],
      ["..#..#.....@A...ba#.....B","DLDRRUDR"],
      ["........bA#....#..Ba....@","UULLLUURRLRLRDDL"],
      ["B.#........a#...b@.#.A.#.","LRDLLUUURDDRLRRUULRURL"],
      ["C..c.A..b#........##B.#a...#.@....#.","UUULULLLRDDLU"],
      ["...@aA...#b##C.c....#....#...#.B...#","RDDRDLULLRDDRDLLR"],
      [".##.........B...b.#c...#..@aA..C.#..","RURURUDUULDRDLLLLDDLDUD"],
      ["@..#.#c##B.#....#.....#...#b..C.aA..","DDDDRDUDUUUDDURLDUDDRRURRDLULUUDLLU"],
      ["A..#....#B.b@#a.#d.c...#..C.#.......#D......#.#..","DRDLUUDULLDDDURDDLUUDRLLLRLUUDUDDUDULUUDR"],
      ["####...B.b....A.#.##@.....ac..d..#..D....C..##...","DDULLLLLDLURRRUDUULLDDRDRDLURDRUURRLLLLDURRLLRU"],
      ["..#.#.#C...#.A...a@...c.##...bD.d.##B.....####...","LLDLDLUURRRRRURLDDRUDLDURLDLLRDLRDRLRUUDDRUDLRLRUD"],
      [".......acC#.....D.d..A..B.b@.#####.##..#...#..#..","LLLURDRRULLLLUUDULLRLRLRRLRLLRLRLRRLLRLRLDDRLURDDUDUDR"]
    ];
    const goal=[3,4,6][lv],limit=180;
    let done=0,n,map,solution,boxes,targets,player,history,stage,anim=0,stepNo=0,rest=.4,prev=-1,repeat=0,delay=0;
    function reset(){
      stage=(lv*2+done)%levels.length;
      [map,solution]=levels[stage];n=Math.sqrt(map.length);
      boxes=[];targets=[];history=[];stepNo=0;
      player=map.indexOf("@");
      for(const c of "abcd")if(map.includes(c)){
        boxes.push(map.indexOf(c));targets.push(map.indexOf(c.toUpperCase()));
      }
      anim=0;
    }
    reset();
    function move(i){
      if(i===5){reset();return;}
      if(i===4){
        if(history.length){[player,boxes]=history.pop();sound("tap");anim=0;}
        return;
      }
      const d=[-1,1,-n,n][i],p=player+d,j=boxes.indexOf(p);
      function valid(a,b){return map[b] && map[b]!=="#" && Math.abs(a%n-b%n)<=1;}
      if(!valid(player,p)||j>=0&&(!valid(p,p+d)||boxes.includes(p+d)))return;
      history.push([player,boxes.slice()]);
      if(j>=0){boxes[j]+=d;sound(boxes[j]===targets[j]?"coin":"hit");}
      player=p;anim=1;
    }
    g.step=function(dt,k){
      g.t+=dt;anim=clamp(anim-dt*9);
      if(g.t>=limit)return finish(done>=goal,done/goal,done+"판 배송 완료!");
      if((delay-=dt)>0)return;
      const dir=k.x<0?0:k.x>0?1:k.y<0?2:k.y>0?3:-1;
      let i=k.action;
      if(k.click?.y>H*.84)i=Math.min(5,Math.floor(k.click.x/150));
      if(pulse.delete("KeyZ"))i=4;
      if(dir>=0&&(dir!==prev||g.t>=repeat)){i=dir;repeat=g.t+(prev===dir?.15:.27);}
      prev=dir;
      if(i!==undefined)move(i);
      if(boxes.every((p,j)=>p===targets[j])){
        done++;sound("level");reset();delay=.85;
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
      for(let i=0;i<n*n;i++){
        const j=targets.indexOf(i);
        if(j>=0){
          art(v,"soko_goal",X(i),Y(i),u-2,u-2,j);
          v.label("주문 "+(j+1),X(i),Y(i),Math.min(25,u*.3));
        }else if(map[i]==="#")art(v,"soko_floor",X(i),Y(i),u-2,u-2,1);
        else v.box(X(i)-u/2+1,Y(i)-u/2+1,u-2,u-2,"#365061");
      }
      function piece(name,i,j,old){
        const t=anim*anim,x=X(i)*(1-t)+X(old)*t,y=Y(i)*(1-t)+Y(old)*t;
        art(v,name,x,y,u*.87,u*.87,j);
        if(name==="soko_box")v.label(targets[j]===i?"✓ "+(j+1):String(j+1),x,y,26,"#fff986");
      }
      const last=history.at(-1);
      boxes.forEach((p,i)=>piece("soko_box",p,i,last?.[1][i]??p));
      piece("soko_player",player,Math.floor(g.t*6)%4,last?.[0]??player);
      v.hud((stage+1)+"단계   ·   완료 "+done+"/"+goal+"    ·    "+Math.ceil(limit-g.t)+"초");
      ["←","→","↑","↓","되돌리기","이 판 다시"].forEach((s,i)=>button(v,i*150+75,H*.92,141,H*.123,s,i===4));
      if(delay>0)button(v,450,H*.45,415,87,"배송 성공!",true);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_sokoban;
  MissionTemplates.lab_sokoban=function(api,cfg){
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
