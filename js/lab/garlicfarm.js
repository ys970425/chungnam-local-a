/* 서산 6쪽마늘. 한 칸씩 움직이고, 망에 들어온 동물은 직접 데려간다. */
(function(){
  "use strict";
  var K=MissionKit,L=LabKit,W=9,H=7,END=75;
  // 가로 이랑 3줄에 8칸씩. 가운데 세로 통로는 시작 위치와 연결된다.
  var holes=[1,4,7,18,26,36,44,55,58,61];
  var icons=["v12_gf_item_roll","v12_gf_item_boots","v12_gf_item_nets"];
  var dirs={left:-1,right:1,up:-W,down:W},steps=Object.values(dirs);
  function x(i){return i%W;}
  function y(i){return Math.floor(i/W);}
  function dist(a,b){return Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b));}
  function valid(a,b){return b>=0 && b<W*H && dist(a,b)===1;}
  var D=L.D.garlicfarm;
  function sim(lv,seed){
    var rng=L.rng(seed),spawn=1,think=0;
    var rocks=new Set([20,42,24,38,3,59].slice(0,D.rocks[lv]));
    var shrubs=new Set([19,25,37,43,2,6,56,60,13,49]);
    var crop=new Set();
    for(var i=0;i<W*H;i++) if(y(i)%2 && x(i)!==4) crop.add(i);
    var g={t:0,p:31,face:"down",nets:[],animals:[],items:[],range:1,max:1,pace:0.18,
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
      g.nets.push({p:g.p,range:g.range,open:g.t+0.72});
    };
    function spread(){
      var queue=g.nets.filter(function(n){return !n.fired && g.t>=n.open;});
      if(!queue.length) return;
      // 같은 순간의 망은 모두 같은 덤불 경계에서 멈춘다.
      var broken=new Set();
      for(var k=0;k<queue.length;k++){
        var n=queue[k];
        if(n.fired) continue;
        n.fired=true;n.open=g.t;n.cells=g.reach(n.p,n.range);
        n.cells.forEach(function(p){
          if(shrubs.has(p)) broken.add(p);
          var next=planted(p);
          if(next) queue.push(next);
          if(g.p===p) g.rest=0.32;
          g.animals.forEach(function(a){
            if(a.p!==p || a.caught || a.leaving) return;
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
      var near=Array.from(crop).filter(function(j){return dist(p,j)>=2 && dist(p,j)<=4;});
      var a={p:p,from:p,home:p,kind:kind,born:g.t,next:g.t+0.65,
        pace:D.walk[lv]*(kind?0.68:1),target:near[Math.floor(rng()*near.length)]};
      g.animals.push(a);
    }
    function flee(a){
      a.caught=false;a.leaving=true;a.next=g.t+0.26;a.pace*=0.65;
    }
    function animalStep(a){
      if(a.caught){
        if(g.p===a.p){
          g.rescued++;g.streak++;g.leave={p:a.p,kind:a.kind,t:g.t};g.message="밭 밖으로!";
          return false;
        }
        if(g.t>=a.until){g.streak=0;flee(a);}
        return true;
      }
      if(g.t<a.next) return true;
      if(a.hide) return false;
      var route;
      if(a.leaving){
        route=path(a.p,function(p){return p!==a.home && holes.includes(p);});
        if(route && !route.length){a.hide=true;a.next=g.t+0.24;return true;}
      }else{
        if(crop.has(a.target)) route=path(a.p,function(p){return p===a.target;});
        if(!route) route=path(a.p,function(p){return crop.has(p);});
        if(!route && !crop.size){flee(a);return true;}
        if(route && !route.length){
          if(!a.eating){a.eating=true;a.next=g.t+D.bite[lv];return true;}
          crop.delete(a.p);g.saved=crop.size;g.message="마늘 −1";g.streak=0;
          flee(a);return true;
        }
      }
      if(!route){a.next=g.t+0.15;return true;}
      a.eating=false;a.from=a.p;a.p=route[0];a.moved=g.t;a.next=g.t+a.pace;
      return true;
    }
    g.step=function(dt,dir){
      g.t+=dt;g.cool-=dt;g.rest-=dt;
      if(g.t>=spawn){spawnAnimal();spawn+=D.interval[lv];}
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
      if(noise && rng()<0.22){think=g.t+0.52;return;}
      var a=g.animals.find(function(o){return o.caught;}) || g.animals.find(function(o){return !o.leaving;});
      if(!a) return g.items.length?g.toward(g.items[0].p):undefined;
      if(!a.caught && !g.nets.length && g.reach(g.p,g.range).includes(a.p))g.place();
      return g.toward(a.p);
    };
    return g;
  }
  L.checks.garlicfarm=function(noise,seed){
    return [0,1,2].map(function(lv){
      var g=sim(lv,seed||7);
      while(g.t<END) g.step(1/60,g.bot(noise));
      return {lv:lv,saved:g.saved,rescued:g.rescued,ok:g.saved>=g.goal};
    });
  };
  function run(api,cfg){
    L.begin();
    var g=sim(L.lv(cfg),L.seed()),bot=L.bot(),s=K.stage6(api,{aspect:0.72,aspectPhone:1.23,flex:1,flexPhone:1.25});
    var I=L.imgs("v12_cr_grass v12_gar_weed "+icons.join(" ")+" "+
      "tile_soil tile_rock tile_garlic tile_ruined tile_hole net net_cross net_h net_v mole_peek mole_out mole_caught mole_hide boar_peek boar_out boar_caught boar_hide rabbit_up rabbit_down rabbit_right rabbit_left".split(" ").map(function(id){return "v12_gf_"+id;}).join(" "));
    var fx=K.fx6(),lo=L.low(s,444),target=null,held="",queue="",over=false;
    s.onResize=lo.fit;
    s.hudDefs([{id:"n",icon:"v12_gar_garlic",text:"24"},{id:"time",icon:"v10_gi_hourglass",text:"75초"},{id:"gear",icon:"v12_gf_item_nets",text:""}]);
    function key(id,on){
      if(id==="net"){if(on&&!K.paused)g.place();return;}
      if(on){held=queue=id; target=null;}
      else if(held===id)held="";
    }
    var keys={_hold:true," ":function(on,e){if(!e.repeat)key("net",on);}};
    Object.keys(dirs).forEach(function(id){keys["Arrow"+id[0].toUpperCase()+id.slice(1)]=function(on){key(id,on);};});
    api.cleanup(K.keys(keys));
    K.holdButtons(s.controls,[{id:"net",label:"포획망 놓기",cls:"wide"}],key);
    function unit(){return Math.min(lo.W/W,lo.H/(H+1));}
    s.canvas.style.touchAction="none";
    s.canvas.onpointerdown=function(e){
      if(K.paused) return;
      var p=s.toLocal(e),u=unit();
      var i=Math.floor((p.x/s.W-0.5)*lo.W/u+W/2),j=Math.floor((p.y/s.H-0.5)*lo.H/u+H/2);
      if(i>=0 && i<W && j>=0 && j<H){
        target=j*W+i;
        if(target===g.p)g.place();
      }
    };
    // 같은 입력이면 프레임 속도나 검사 배속과 관계없이 같은 칸에서 만난다.
    var elapsed=0;
    function tick(){
      if(target===g.p)target=null;
      var dir=target!==null?(g.cool<=0?g.toward(target):null):queue||held;
      if(target!==null && g.cool<=0 && !dir)target=null;
      g.step(1/60,bot?g.bot(0):dir);
      if(g.cool<=0 || g.cool===g.pace)queue="";
    }
    function update(dt){
      fx.update(dt);
      if(over)return;
      elapsed+=dt*60;
      while(elapsed>=1 && g.t<END){tick();elapsed--;}
      if(g.message){
        if(g.message==="밭 밖으로!")fx.judge(s.W/2,s.H*0.18,g.streak%3?"great":"perfect",g.streak+"연속 구조");
        else fx.pop(s.W/2,s.H*0.28,g.message,"#FFEB75");
        g.message="";
      }
      s.hudSet("n",g.saved+"/"+g.goal+"개");
      s.hudSet("time",Math.max(0,Math.ceil(END-g.t))+"초");
      s.hudSet("gear",g.range+"칸 · "+g.max+"개");
      if(g.t>=END){
        over=true; L.end(api,fx,s,g.saved*1000/24,"마늘 "+g.saved+"개를 지켰어요!",g.saved>=g.goal?"clear":"good");
      }
    }
    // 바닥은 크기 또는 망가진 칸이 바뀔 때만 다시 합성한다.
    var field=document.createElement("canvas"),fieldKey="";
    function draw(){
      var u=unit(),w=lo.W,h=lo.H,c=lo.ctx;
      function px(i){return w/2+(x(i)-4)*u;}
      function py(i){return h/2+(y(i)-3)*u;}
      function put(id,i,size,dy,alpha){
        L.put(c,I(id),px(i),py(i)+(size/2+(dy||0))*u,size*u,size*u,{alpha:alpha});
      }
      var key=[w,h,g.saved,g.shrubs.size].join();
      if(fieldKey!==key && !K.waiting){
        field.width=w; field.height=h;
        c=field.getContext("2d");
        c.imageSmoothingEnabled=false;
        for(var a=0;a<w+u;a+=u)for(var b=0;b<h;b+=u)L.put(c,I("v12_cr_grass"),a,b+u,u+1,u+1);
        for(var i=0;i<W*H;i++){
          var tile=holes.includes(i)?"hole":y(i)%2 && x(i)!==4?(g.crop.has(i)?"garlic":"ruined"):"soil";
          put("v12_gf_tile_"+tile,i,1.02);
          if(g.rocks.has(i))put("v12_gf_tile_rock",i,1.01);
          if(g.shrubs.has(i))put("v12_gar_weed",i,0.94);
        }
        fieldKey=key;
        c=lo.ctx;
      }
      c.drawImage(field,0,0);
      if(g.nets.length<g.max)g.reach(g.p,g.range).slice(1).forEach(function(cell){
        put(y(cell)===y(g.p)?"v12_gf_net_h":"v12_gf_net_v",cell,0.92,0,0.33);
      });
      g.items.forEach(function(o){put(icons[o.kind],o.p,0.78,Math.sin(g.t*5)*0.06);});
      g.nets.forEach(function(n){
        (n.cells||g.reach(n.p,n.range)).forEach(function(j){
          var part=j===n.p?(n.fired?"net_cross":"net"):(y(j)===y(n.p)?"net_h":"net_v");
          put("v12_gf_"+part,j,n.fired?1:0.82,0,n.fired||j===n.p?1:0.38);
        });
      });
      function animal(kind){return kind?"v12_gf_boar_":"v12_gf_mole_";}
      var sharing=g.animals.some(function(o){return o.p===g.p;});
      g.animals.forEach(function(o){
        var state=o.caught?"caught":g.t-o.born<0.42?"peek":o.hide?"hide":"out";
        var k=o.moved?Math.max(0,1-(g.t-o.moved)/o.pace):0;
        var ax=px(o.p)+(px(o.from)-px(o.p))*k;
        var ay=py(o.p)+(py(o.from)-py(o.p))*k;
        var hop=o.eating?0.06*Math.sin(16*g.t):-0.09*Math.sin(k*Math.PI);
        var together=o.p===g.p;
        L.put(c,I(animal(o.kind)+state),ax+(together?0.23*u:0),ay+u*(0.36+hop),u*(together?0.66:0.9),null,{alpha:o.leaving?0.72:1});
      });
      if(g.leave && g.t-g.leave.t<0.5){
        var v=(g.t-g.leave.t)*2;
        L.put(c,I(animal(g.leave.kind)+"out"),px(g.leave.p),py(g.leave.p)-h*v,u*0.78,null,{alpha:1-v});
      }
      var k=Math.max(0,g.cool/g.pace),from=g.from===undefined?g.p:g.from;
      var rx=px(g.p)+(px(from)-px(g.p))*k*k;
      var ry=py(g.p)+(py(from)-py(g.p))*k*k;
      L.put(c,I("v12_gf_rabbit_"+g.face),rx-(sharing?0.24*u:0),ry+u*(0.45-0.12*Math.sin(k*Math.PI)),u*(sharing?0.78:1.07),null,{alpha:g.rest>0?0.55:1});
      lo.show(s.ctx);
      g.animals.forEach(function(o){
        if(!o.caught)return;
        // 남은 시간은 글자 대신 작은 원형 진행 표시로만 보여 준다.
        var ctx=s.ctx,r=Math.max(6,u*s.W/w*0.14),cx=px(o.p)*s.W/w,cy=(py(o.p)-0.42*u)*s.H/h;
        ctx.save();
        ctx.lineWidth=r*0.62;ctx.strokeStyle="#272138";
        ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.stroke();
        ctx.lineWidth=r*0.37;ctx.strokeStyle="#73fffe";
        ctx.beginPath();ctx.arc(cx,cy,r,-Math.PI/2,2*Math.PI*(o.until-g.t)/g.hold-Math.PI/2);ctx.stroke();
        ctx.restore();
      });
      if(h>w) {
        L.text(s.ctx,"덤불에 망을 펼쳐 아이템 찾기",s.W/2,s.H*0.16,s.W*0.046);
        L.text(s.ctx,"고리가 사라지기 전에 데려가기",s.W/2,s.H*0.84,s.W*0.046,"#ACF4FF");
      }
      fx.draw(s.ctx);
    }
    if(K.ff())K.fastForward(update,K.ff());
    var loop=K.loop(function(dt){update(dt);draw();});
    api.cleanup(function(){loop.stop();});
    api.say("마늘 "+g.goal+"개 지키기! 망에 갇히면 다가가요.","point");
  }
  (window.MissionTemplates=window.MissionTemplates||{}).lab_garlicfarm=run;
})();
