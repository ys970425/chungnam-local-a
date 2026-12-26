/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": false,
  "soft": "seosan",
  "title": "마늘밭 동물 잡기",
  "rule": "구멍에 망을 펼치고 갇힌 동물을 데려가요!",
  "how": "밭 누르기 또는 방향키 / Space 또는 그물 놓기 / 갇힌 동물에게 가기",
  "fact": "서산에서는 6쪽마늘 축제가 열려요.",
  "icon": "v13_gf_tiles",
  "steps": [
    [
      "tap",
      "밭 누르기 또는 방향키"
    ],
    [
      "tap",
      "Space 또는 그물 놓기"
    ],
    [
      "tap",
      "갇힌 동물에게 가기"
    ]
  ],
  "items": [
    [
      "v13_gf_tiles",
      "밭"
    ],
    [
      "v13_gf_rabbit",
      "토끼"
    ],
    [
      "v13_gf_bomb",
      "그물"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  // 12-25 밤: v13 그림 도착 — 밭 4(흙·마늘·구멍·돌) · 토끼 8(왼·오·위·아래 각 2) · 그물 주머니 3 · 펼친 그물 4(가운데·가로·세로·끝) · 동물 6(숨음·나옴·잡힘)
  const sheets={"gf_tiles":[4,"밭"],"gf_rabbit":[8,"토끼"],"gf_bomb":[3,"그물"],"gf_blast":[4,"펼침"],"gf_animals":[6,"동물"],"gf_items":[3,"도구"]};
  let netPressed=false, cancelRoute=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  // v13 에 없는 칸은 지금 그림 그대로: 짚 더미(흙 위 짚단) · 망가진 밭 · 도구 3종
  const ALT={"gf_items:0":"v12_gf_item_roll","gf_items:1":"v12_gf_item_boots","gf_items:2":"v12_gf_item_nets","ruined":"v12_gf_tile_ruined","hay":"v10_wj_hay"};
  const ALT_IDS=[...new Set(Object.values(ALT))];
  function pic(v,id,x,y,w,h,fill){   // 낱장 그림(fill = 칸을 꽉 채움, 아니면 비율 지켜 맞춤)
    const im=window.ASSET_MANIFEST[id]&&K.image(id);if(!im||!im.ok)return false;
    const s=Math.min(w/im.width,h/im.height),dw=fill?w:im.width*s,dh=fill?h:im.height*s,c=v.c;
    c.save();c.imageSmoothingEnabled=im.width>dw*1.5;c.drawImage(im,x-dw/2,y-dh/2,dw,dh);c.restore();return true;
  }
  const FILL=new Set(["gf_tiles","gf_blast"]);   // 칸 전체를 덮는 그림. 나머지는 비율을 지켜 바닥에 맞춤
  function art(v,name,x,y,w,h,index=0,alpha=1,rot=0,flip=false){
    if(name==="gf_items"&&!window.ASSET_MANIFEST.v13_gf_items)return pic(v,ALT["gf_items:"+index],x,y,w,h);   // 12-26: v13_gf_items(길이·신발·개수) 오면 그 그림
    const [count,label]=sheets[name],id="v13_"+name;
    const im=window.ASSET_MANIFEST[id] && K.image(id),c=v.c;
    c.save();c.globalAlpha=alpha;
    if(im && im.ok){
      const sw=im.width/count,s=Math.min(w/sw,h/im.height),dw=FILL.has(name)?w:sw*s,dh=FILL.has(name)?h:im.height*s;
      c.imageSmoothingEnabled=sw>dw*1.5;
      const inset=count>1 && sw>4 ? 1 : 0;
      c.translate(x,y);if(rot)c.rotate(rot);if(flip)c.scale(-1,1);
      c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,-dw/2,FILL.has(name)?-dh/2:h/2-dh,dw,dh);
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":name==="gf_blast"?"#f7c745":name==="gf_rabbit"?"#db5192":name==="gf_animals"?"#962843":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=({gf_tiles:['흙','마늘','구멍','돌','더미','빈칸'],gf_animals:['두더지','멧돼지','구조!','구조!']})[name]?.[index] || label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("garlicfarm",card,Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS).join(" "),function(lv,rng){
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
    const W=9;
  var holes=[1,4,7,18,26,36,44,55,58,61];

  var dirs={left:-1,right:1,up:-W,down:W},steps=Object.values(dirs);
  function x(i){return i%W;}
  function y(i){return Math.floor(i/W);}
  function dist(a,b){return Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b));}
  function valid(a,b){return b>=0 && b<W*7 && dist(a,b)===1;}
  var D=L.D.garlicfarm;
  function sim(lv,seed){
    var rng=L.rng(seed),spawn=[2.1,1.6,1.3][lv],think=0;
    var rocks=new Set([20,42,24,38,3,59].slice(0,D.rocks[lv]));
    var shrubs=new Set([2,6,56,60]);
    var crop=new Set();
    for(var i=0;i<W*7;i++) if(y(i)%2 && x(i)!==4) crop.add(i);
    var g={t:0,p:31,face:"down",nets:[],animals:[],items:[],range:1,max:2,pace:0.155,ruined:new Set(),itemAt:5,   // 12-25 [20]: 물줄기 길이 1칸부터
      rocks:rocks,shrubs:shrubs,crop:crop,hold:D.hold[lv],streak:0,
      cool:0,rest:0,saved:crop.size,rescued:0,goal:D.goal[lv]};
    function planted(p){return g.nets.find(function(n){return !n.fired && n.p===p;});}
    function blocked(p){return rocks.has(p)||shrubs.has(p)||!!planted(p);}
    // 터치 이동·동물·자동 검사 모두 실제 통로만 너비 우선 탐색한다.
    function path(start,goal){
      var q=[start],prev=[];
      prev[start]=start;
      for(var k=0;k<q.length;k++){
        var p=q[k];
        if(goal(p)){
          var route=[];
          while(p!==start){route.unshift(p);p=prev[p];}
          return route;
        }
        for(var j=0;j<4;j++){
          var b=p+steps[j];
          if(valid(p,b) && prev[b]===undefined && !blocked(b)){prev[b]=p;q.push(b);}
        }
      }
      return null;
    }
    g.toward=function(p){
      var route=path(g.p,function(i){return i===p;});
      if(route && route.length) return Object.keys(dirs).find(function(d){return g.p+dirs[d]===route[0];});
    };
    g.reach=function(p,range){
      var cells=[p];
      steps.forEach(function(d){
        for(var j=p+d;valid(j-d,j)&&dist(p,j)<=range;j+=d){
          if(rocks.has(j)) break;
          cells.push(j);
          if(shrubs.has(j)) break;
        }
      });
      return cells;
    };
    g.place=function(){
      if(g.rest>0 || planted(g.p) || g.nets.filter(function(n){return !n.fired;}).length>=g.max) return;
      sound("tap");g.nets.push({p:g.p,range:g.range,open:g.t+0.72});
    };
    function spread(){
      var queue=g.nets.filter(function(n){return !n.fired && g.t>=n.open;});
      if(!queue.length) return;
      // 같은 순간의 망은 모두 같은 덤불 경계에서 멈춘다.
      var broken=new Set();
      for(var k=0;k<queue.length;k++){
        var n=queue[k];
        if(n.fired) continue;
        sound("pop");n.fired=true;n.open=g.t;n.cells=g.reach(n.p,n.range);
        n.cells.forEach(function(p){
          if(shrubs.has(p)) broken.add(p);
          var next=planted(p);
          if(next) queue.push(next);
          if(g.p===p) g.rest=0.32;
          g.animals.forEach(function(a){
            if(a.p!==p || a.caught) return;
            a.caught=true;a.until=g.t+g.hold;a.from=a.p;
          });
        });
      }
      broken.forEach(function(p){
        shrubs.delete(p);
        if(rng()<0.7) g.items.push({p:p,kind:Math.floor(rng()*3),born:g.t});
      });
    }
    function spawnAnimal(){
      var free=holes.filter(function(p){
        return p!==g.p && !planted(p) && !g.animals.some(function(a){return a.p===p;});
      });
      if(!free.length || !crop.size) return;
      var p=free[Math.floor(rng()*free.length)],kind=rng()<D.boar[lv]?1:0;
      g.animals.push({p,kind,born:g.t});
    }
    function animalStep(a){
      if(a.caught && g.p===a.p){
        g.rescued++;g.streak++;g.feedback={p:a.p,text:"+1",t:g.t};sound("coin");return false;
      }
      if(a.caught)return g.t<a.until;
      if(g.t-a.born<[8,6,4.9][lv]-(a.kind?.6:0))return true;
      const target=Array.from(crop).sort((i,j)=>dist(a.p,i)-dist(a.p,j))[0];
      crop.delete(target);g.ruined.add(target);g.saved=crop.size;g.streak=0;sound("miss");
      g.feedback={p:target,text:"−1",t:g.t};
      return false;
    }
    g.step=function(dt,dir){
      g.t+=dt;g.cool-=dt;g.rest-=dt;
      if(g.t>=spawn){spawnAnimal();spawn+=D.interval[lv]+(g.t<10?1.38:.78);}
      if(g.cool<=0 && g.rest<=0 && dirs[dir]){
        var next=g.p+dirs[dir];
        if(valid(g.p,next)&&!blocked(next)){
          g.from=g.p;g.p=next;g.face=dir;g.cool=g.pace;
        }
      }
      // 12-25 [20] 크레이지 아케이드처럼: 놀이 중에 밭 여기저기에 도구가 나타남(14초 뒤 사라짐, 한 번에 3개까지)
      if(g.t>=g.itemAt){
        g.itemAt=g.t+[5.5,6.5,7.5][lv];
        var free=[];for(var q=0;q<W*7;q++)if(q!==g.p&&!blocked(q)&&!holes.includes(q)&&!g.items.some(function(o){return o.p===q;}))free.push(q);
        if(free.length&&g.items.length<3){var r=rng();g.items.push({p:free[Math.floor(rng()*free.length)],kind:r<.42?0:r<.75?2:1,born:g.t});}
      }
      g.items=g.items.filter(function(i){
        if(g.t-i.born>14) return false;
        if(i.p!==g.p) return true;
        if(i.kind===0)g.range=Math.min(5,g.range+1);
        if(i.kind===1)g.pace=Math.max(0.09,g.pace*0.85);
        if(i.kind===2)g.max=Math.min(5,g.max+1);
        sound("coin");
        g.message=["그물 길이 +1","빨라졌어요","그물 수 +1"][i.kind];g.msgAt=g.t;
        return false;
      });
      spread();
      g.nets=g.nets.filter(function(n){return !n.fired || g.t<n.open+0.36;});
      g.animals=g.animals.filter(animalStep);
    };
    g.bot=function(noise){
      if(g.t<think || g.cool>0 || g.rest>0) return;
      think=g.t+0.08;
      if(noise && rng()<0.25){think=g.t+0.66;return;}
      var a=g.animals.find(function(o){return o.caught;}) || g.animals.find(function(o){return !o.leaving;});
      if(!a) return g.items.length?g.toward(g.items[0].p):undefined;
      if(!a.caught && !g.nets.length && g.reach(g.p,g.range).includes(a.p))g.place();
      return g.toward(a.p);
    };
    return g;
  }
    const f=sim(lv,Math.floor(rng()*1e7));
    let target=null;
    const size=()=>Math.min(98,H*.107);
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;
      if(cancelRoute){cancelRoute=false;target=null;}
      let dir=k.dir||(k.x?(k.x<0?"left":"right"):k.y?(k.y<0?"up":"down"):null);
      const p=k.click,u=size();
      if(dir)target=null;
      if(p){
        const a=Math.floor((p.x-450)/u+4.5),b=Math.floor((p.y-H*.478)/u+3.5);
        if(a>=0&&a<9&&b>=0&&b<7)target=a+b*9;
      }
      if((p&&p.y>H*.872&&p.y<H*.98&&Math.abs(p.x-450)<333)||netPressed)f.place();
      netPressed=false;
      if(f.p===target)target=null;
      if(!dir&&target!==null){
        dir=f.toward(target);
        if(!dir)target=null;
      }
      f.step(dt,dir);
      if(g.t>=75)finish(f.saved>=f.goal,f.saved/24,"지킨 마늘 "+f.saved+"개 · 데려간 동물 "+f.rescued+"마리");
    };
    g.bot=noise=>({dir:f.bot(noise)});
    g.draw=function(v){
      v.box(0,0,900,H,"#233d37");
      const u=size(),X=i=>450+(x(i)-4)*u,Y=i=>H*.478+(y(i)-3)*u;
      function put(id,i,j,w=1){art(v,id,X(i),Y(i),u*w,u*w,j);}
      for(let i=0;i<63;i++){
        if(f.ruined.has(i)&&!f.crop.has(i)&&!holes.includes(i)){pic(v,ALT.ruined,X(i),Y(i),u*.985,u*.985,true);continue;}   // 망가진 밭 = 지금 그림
        put("gf_tiles",i,holes.includes(i)?2:f.rocks.has(i)?3:f.crop.has(i)?1:0,.985);
        if(f.shrubs.has(i))pic(v,ALT.hay,X(i),Y(i),u*.9,u*.9);   // 더미 = 흙 위에 짚단(v13 에 없는 칸 → 지금 그림)
      }
      f.items.forEach(o=>{const left=14-(g.t-o.born);if(left<3&&Math.floor(g.t*6)%2)return;   // 사라지기 3초 전부터 깜빡임
        v.c.save();v.c.fillStyle="rgba(255,240,150,.55)";v.c.beginPath();v.c.arc(X(o.p),Y(o.p),u*.4,0,Math.PI*2);v.c.fill();v.c.restore();
        put("gf_items",o.p,o.kind,.73);});
      f.nets.forEach(n=>{
        if(!n.fired)put("gf_bomb",n.p,2-Math.floor((n.open-g.t)*3),.91);
        else n.cells.forEach(i=>{
          if(i===n.p)return put("gf_blast",i,0);
          // 팔 끝 칸 = 끝 그림(오른쪽을 보는 그림 → 방향에 맞게 돌리거나 뒤집음). 덤불·돌에서 멈춘 팔도 마지막 칸이 끝
          const dx=Math.sign(x(i)-x(n.p)),dy=Math.sign(y(i)-y(n.p)),nx=i+dx+dy*W,end=!n.cells.includes(nx)||(dx&&y(nx)!==y(i));
          if(!end)return put("gf_blast",i,dx?1:2);
          art(v,"gf_blast",X(i),Y(i),u,u,3,1,dy>0?Math.PI/2:dy<0?-Math.PI/2:0,dx<0);
        });
      });
      f.animals.forEach(a=>{
        const out=a.caught||f.t-a.born>1.1;   // 나온 지 1.1초까지는 구멍에 숨은 모습
        put("gf_animals",a.p,a.kind+(a.caught?4:out?2:0),.91);
        if(a.caught)v.box(X(a.p)-u*.45,Y(a.p)-u*.48,u*.9*(a.until-g.t)/f.hold,7,"#fff377");
      });
      const k=clamp(f.cool/f.pace),a=f.from??f.p;
      art(v,"gf_rabbit",X(f.p)*(1-k)+X(a)*k,Y(f.p)*(1-k)+Y(a)*k,u*.91,u*.91,
        Object.keys(dirs).indexOf(f.face)*2+(k>.5?1:0));
      if(f.feedback&&g.t-f.feedback.t<.75){
        const q=f.feedback;
        v.label(q.text,X(q.p),Y(q.p)-u*.48,30,q.text==="+1"?"#fff377":"#ffbf9a");
      }
      v.hud("마늘 "+f.saved+" / 목표 "+f.goal+"    ·    구조 "+f.rescued+"    ·    "+Math.ceil(75-g.t)+"초");
      button(v,450,H*.926,666,H*.107,(f.msgAt!==undefined&&g.t-f.msgAt<1.2?f.message+"!   ·   ":"")+"그물 놓기   ·   길이 "+f.range+"   /   최대 "+f.max,true);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_garlicfarm;
  MissionTemplates.lab_garlicfarm=function(api,cfg){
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
      owner=null;netPressed=false;cancelRoute=true;
      cancel.call(canvas);
      ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].forEach(key=>document.dispatchEvent(new KeyboardEvent("keyup",{key,code:key})));
    }
    function abort(e){if(e.pointerId===owner)reset();}
    canvas.addEventListener("pointercancel",abort);
    canvas.addEventListener("lostpointercapture",abort);
    function key(e){
      if(e.type==="keydown"&&(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")){reset();return;}
      if(e.code==="Space"&&!e.repeat&&!K.paused&&!document.hidden&&e.target.tagName!=="BUTTON"){
        e.preventDefault();netPressed=true;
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
