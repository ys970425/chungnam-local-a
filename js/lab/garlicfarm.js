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
  const sheets={"gf_tiles":[6,"밭"],"gf_rabbit":[8,"토끼"],"gf_bomb":[3,"그물"],"gf_blast":[3,"펼침"],"gf_animals":[4,"동물"],"gf_items":[3,"도구"]};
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
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":name==="gf_blast"?"#f7c745":name==="gf_rabbit"?"#db5192":name==="gf_animals"?"#962843":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=({gf_tiles:['흙','마늘','구멍','돌','더미','빈칸'],gf_animals:['두더지','멧돼지','구조!','구조!']})[name]?.[index] || label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("garlicfarm",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    var rng=L.rng(seed),spawn=1,think=0;
    var rocks=new Set([20,42,24,38,3,59].slice(0,D.rocks[lv]));
    var shrubs=new Set([2,6,56,60]);
    var crop=new Set();
    for(var i=0;i<W*7;i++) if(y(i)%2 && x(i)!==4) crop.add(i);
    var g={t:0,p:31,face:"down",nets:[],animals:[],items:[],range:2,max:2,pace:0.155,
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
        if(rng()<0.7) g.items.push({p:p,kind:Math.floor(rng()*3)});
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
        g.rescued++;g.streak++;sound("coin");return false;
      }
      if(a.caught)return g.t<a.until;
      if(g.t-a.born<[8,6,4.9][lv]-(a.kind?.6:0))return true;
      const target=Array.from(crop).sort((i,j)=>dist(a.p,i)-dist(a.p,j))[0];
      crop.delete(target);g.saved=crop.size;g.streak=0;sound("miss");
      return false;
    }
    g.step=function(dt,dir){
      g.t+=dt;g.cool-=dt;g.rest-=dt;
      if(g.t>=spawn){spawnAnimal();spawn+=D.interval[lv]+.78;}
      if(g.cool<=0 && g.rest<=0 && dirs[dir]){
        var next=g.p+dirs[dir];
        if(valid(g.p,next)&&!blocked(next)){
          g.from=g.p;g.p=next;g.face=dir;g.cool=g.pace;
        }
      }
      g.items=g.items.filter(function(i){
        if(i.p!==g.p) return true;
        if(i.kind===0)g.range++;
        if(i.kind===1)g.pace*=0.85;
        if(i.kind===2)g.max++;
        g.message=["망 길이 +1","이동 속도 증가","망 수 +1"][i.kind];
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
      g.t+=dt;
      let dir=k.dir||(k.x?(k.x<0?"left":"right"):k.y?(k.y<0?"up":"down"):null);
      const p=k.click,u=size();
      if(dir)target=null;
      if(p){
        const a=Math.floor((p.x-450)/u+4.5),b=Math.floor((p.y-H*.478)/u+3.5);
        if(a>=0&&a<9&&b>=0&&b<7)target=a+b*9;
      }
      if(p?.y>H*.86||pulse.delete("Space"))f.place();
      if(f.p===target)target=null;
      f.step(dt,dir||(target!==null?f.toward(target):null));
      if(g.t>=75)finish(f.saved>=f.goal,f.saved/24,"지킨 마늘 "+f.saved+"개 · 데려간 동물 "+f.rescued+"마리");
    };
    g.bot=noise=>({dir:f.bot(noise)});
    g.draw=function(v){
      v.box(0,0,900,H,"#233d37");
      const u=size(),X=i=>450+(x(i)-4)*u,Y=i=>H*.478+(y(i)-3)*u;
      function put(id,i,j,w=1){art(v,id,X(i),Y(i),u*w,u*w,j);}
      for(let i=0;i<63;i++)put("gf_tiles",i,holes.includes(i)?2:f.rocks.has(i)?3:f.shrubs.has(i)?4:f.crop.has(i)?1:0,.985);
      f.items.forEach(o=>put("gf_items",o.p,o.kind,.73));
      f.nets.forEach(n=>{
        if(!n.fired)put("gf_bomb",n.p,2-Math.floor((n.open-g.t)*3),.91);
        else n.cells.forEach(i=>put("gf_blast",i,i===n.p?0:x(i)===x(n.p)?2:1));
      });
      f.animals.forEach(a=>{
        put("gf_animals",a.p,a.kind+(a.caught?2:0),.91);
        if(a.caught)v.box(X(a.p)-u*.45,Y(a.p)-u*.48,u*.9*(a.until-g.t)/f.hold,7,"#fff377");
      });
      const k=clamp(f.cool/f.pace),a=f.from??f.p;
      art(v,"gf_rabbit",X(f.p)*(1-k)+X(a)*k,Y(f.p)*(1-k)+Y(a)*k,u*.91,u*.91,
        Object.keys(dirs).indexOf(f.face)*2+(k>.5?1:0));
      v.hud("마늘 "+f.saved+" / 목표 "+f.goal+"    ·    구조 "+f.rescued+"    ·    "+Math.ceil(75-g.t)+"초");
      button(v,450,H*.926,666,H*.107,"그물 놓기   ·   길이 "+f.range+"   /   최대 "+f.max,true);
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  // 입력 이벤트는 판이 닫힐 때 해제한다.
  const start=MissionTemplates.lab_garlicfarm;
  MissionTemplates.lab_garlicfarm=function(api,cfg){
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
