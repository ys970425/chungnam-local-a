/* 금산 · 인삼 장터 배송왕 */
(function(){
  "use strict";
  const keyboard={undo:false};
  const card = {
  "extraGame": true,
  "soft": "geumsan",
  "title": "인삼 장터 배송왕",
  "icon": "v12_rg_crate_1",
  "rule": "인삼 상자를 주문 칸까지 밀어요!",
  "how": "상자는 한 번에 하나씩 밀어요. Z로 한 수 되돌려요. 중급부터는 번호와 색을 맞춰요.",
  "fact": "금산에는 인삼·약초가 거래되는 시장이 있어요.",
  "pending": {},
  "steps": [
    [
      "arrows",
      "한 칸씩 이동"
    ],
    [
      "tap",
      "화살표 눌러 밀기"
    ],
    [
      "Z",
      "한 수 되돌리기"
    ]
  ],
  "items": [
    [
      "v12_rg_crate_1",
      "인삼 상자"
    ],
    [
      "v12_gf_tile_rock",
      "막힌 곳"
    ],
    [
      "v12_gf_rabbit_down",
      "배달원"
    ]
  ]
};
  LabKit.playfield("sokoban",card,"v12_rg_crate_1 v12_gf_tile_rock v12_gf_rabbit_down bg_cheonan_bakery v12_rg_crate_2 v12_rg_crate_3 v12_rg_crate_4",function(lv,rng){
    let targets=[];
    function button(v,id,x,y,w,h,label,active=false,size=26){
      const c=v.c;
      c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,14);
      c.fillStyle=active?"#9c501d":"#192846ed";c.fill();
      c.lineWidth=active?5:3;c.strokeStyle=active?"#fff588":"#edc885";c.stroke();
      if(label)v.label(label,x,y,size,active?"#fff39a":"#fff8ec");
      targets.push({id,x,y,w,h});
    }
    function hit(p){
      if(!p)return null;
      const b=targets.find(b=>Math.abs(p.x-b.x)<=b.w/2 && Math.abs(p.y-b.y)<=b.h/2);
      return b?b.id:null;
    }
    const levels=[["..A..","..a..",".#.#.","@.b.B","....."],["..A.#..",".#..#.B","..a..b.","...#...",".c.##..","...@...","C......"],["#.A.#.B","##..#..",".#a..b.","#..@...","..c#d#.",".....##","C.#.D.#"]];
    // 직접 설계한 판을 검증하는 방향키 입력 기록. 순간 이동이나 상자 당기기는 쓰지 않는다.
    const solution=["RRUUDDR","LUUUURDRRDRULLLLDDLULDD","LUURDRRDRUULDLLLDDURRDDLLLULD"][lv];
    const rows=levels[lv],n=rows.length,board=rows.join(""),offset=[-1,1,-n,n];
    const goal=Array.from({length:lv+2},(_,i)=>board.indexOf("ABCD"[i]));
    const colors=["#ff9273","#69d6ff","#ffdf58","#bc9bff"];
    const g={t:0},history=[];
    let player,boxes,from,repeat=0,turn=0,anim=0,botTime=1,botIndex=0,previous=-1;
    function reset(){
      player=board.indexOf("@");boxes=goal.map((_,i)=>board.indexOf("abcd"[i]));
      history.length=0;anim=0;
    }
    reset();
    function valid(a,b){
      return b>=0 && b<n*n && board[b]!=="#" && Math.abs(a%n-b%n)<=1;
    }
    function move(k){
      if(k===5){reset();return;}
      if(k===4){
        const old=history.pop();
        if(old){player=old.p;boxes=old.b;anim=0;}
        return;
      }
      const d=offset[k],p=player+d,i=boxes.indexOf(p);
      if(!valid(player,p) || (i>=0 && (!valid(p,p+d)||boxes.includes(p+d))))return;
      from={p:player,b:boxes.slice()};history.push(from);
      if(i>=0)boxes[i]+=d;
      player=p;anim=1;turn++;
    }
    function placed(x,i){return lv?x===goal[i]:goal.includes(x);}
    g.step=function(dt,key){
      g.t+=dt;anim=Math.max(0,anim-dt*8);
      const dir=key.x<0?0:key.x>0?1:key.y<0?2:key.y>0?3:-1;
      let k=key.action??hit(key.click);
      if(keyboard.undo){keyboard.undo=false;k=4;}
      if(k===null && dir>=0 && (dir!==previous||g.t>=repeat)){
        k=dir;repeat=g.t+(previous===dir?0.165:0.28);
      }
      previous=dir;
      if(k!==null)move(k);
      if(boxes.every(placed)){
        g.win=g.done=true;g.points=Math.max(500,1000-4*Math.max(0,turn-solution.length));
        g.result="배송 완료! "+history.length+"수 · "+card.fact;
      }
    };
    g.bot=function(noise){
      if(g.t<botTime || botIndex>=solution.length)return {};
      botTime=g.t+0.45;
      let k="LRUD".indexOf(solution[botIndex++]);
      if(noise && rng()<0.055)k=(k+1)%4;
      return {action:k};
    };
    g.draw=function(v){
      targets=[];
      const h=v.h,phone=h>920,u=Math.min((h*0.71)/n,810/n);
      v.back("bg_cheonan_bakery");v.box(0,0,900,h,"#21172285");
      v.hud("배송 "+boxes.filter(placed).length+" / "+boxes.length+"     "+history.length+"수     "+(lv?"번호와 색 맞추기":"주문 칸에 밀기"),0);
      const X=i=>450+(i%n-(n-1)/2)*u,Y=i=>h*0.485+(Math.floor(i/n)-(n-1)/2)*u;
      for(let i=0;i<n*n;i++){
        const x=X(i),y=Y(i),j=goal.indexOf(i);
        v.box(x-u/2,y-u/2,u-2,u-2,j>=0?(lv?colors[j]:"#ffd55c"):"#edd7ac");
        if(board[i]==="#")v.pic("v12_gf_tile_rock",x,y,u,u);
        if(j>=0)v.label(lv?String(j+1):"주문",x,y,u*0.31);
      }
      function pos(f,a,b){return f(b)+(f(a)-f(b))*anim*anim;}
      boxes.forEach((b,i)=>{
        const x=pos(X,anim?from.b[i]:b,b),y=pos(Y,anim?from.b[i]:b,b);
        v.pic("v12_rg_crate_"+(i+1),x,y,0.92*u,0.92*u);
        v.label(placed(b,i)?"✓":lv?String(i+1):"삼",x,y,u*0.39,lv?colors[i]:"#fff");
      });
      v.pic("v12_gf_rabbit_down",pos(X,anim?from.p:player,player),pos(Y,anim?from.p:player,player),u*0.83);
      const z=phone?110:Math.min(68,h*0.112);
      ["←","→","↑","↓"].forEach((s,i)=>button(v,i,88+126*i,h*0.92,115,z,s,false,40));
      button(v,4,615,h*0.92,190,z,"되돌리기",false,phone?33:24);
      button(v,5,802,h*0.92,164,z,"다시 시작",false,phone?30:23);
    };
    return g;
  });
  const run=MissionTemplates.lab_sokoban;
  MissionTemplates.lab_sokoban=function(api,cfg){
    keyboard.undo=false;
    function key(e){
      if(e.code==="KeyZ" && !e.repeat && !MissionKit.paused && !e.ctrlKey && !e.metaKey){
        e.preventDefault();keyboard.undo=true;
      }
    }
    document.addEventListener("keydown",key);
    api.cleanup(()=>document.removeEventListener("keydown",key));
    run(api,cfg);
  };
})();
