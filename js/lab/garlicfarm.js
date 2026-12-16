/* 서산 6쪽마늘. 한 칸씩 움직이고, 망에 들어온 동물은 직접 데려간다. */
(function(){
  "use strict";
  var K=MissionKit,L=LabKit,W=9,H=7,END=75;
  var holes=[1,4,7,18,21,23,26,36,39,41,44,55,58,61];
  var icons=["v12_gf_item_roll","v12_gf_item_boots","v12_gf_item_nets"];
  var dirs={left:-1,right:1,up:-W,down:W};
  function x(i){return i%W;}
  function y(i){return Math.floor(i/W);}
  function dist(a,b){return Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b));}
  function toward(a,b){return x(a)!==x(b)?(x(a)<x(b)?"right":"left"):(a<b?"down":"up");}
  function inNet(n,i){
    return (x(n.p)===x(i)||y(n.p)===y(i)) && dist(n.p,i)<=n.range;
  }
  var D={interval:[2.55,2.05,1.6],life:[5,3.9,3.15],goal:[14,16,18]};
  function sim(lv,seed){
    var rng=L.rng(seed),spawn=1,drop=4,kind=0,interval=D.interval[lv],life=D.life[lv];
    var g={ruined:[],t:0,p:31,face:"down",nets:[],animals:[],items:[],range:1,max:1,pace:0.18,
      cool:0,rest:0,saved:24,rescued:0,goal:D.goal[lv]};
    g.place=function(){
      if(g.rest>0 || g.nets.length>=g.max || g.nets.some(function(n){return n.p===g.p;})) return;
      g.nets.push({p:g.p,range:g.range,open:g.t+0.72});
    };
    function free(list){
      var options=list.filter(function(i){return i!==g.p && !g.animals.concat(g.items).some(function(a){return a.p===i;});});
      return options[Math.floor(rng()*options.length)];
    }
    g.step=function(dt,dir){
      g.t+=dt; g.cool-=dt; g.rest-=dt;
      if(g.t>=spawn && g.t<END-life){
        var h=free(holes);
        if(h!==undefined) g.animals.push({born:g.t,p:h,kind:rng()<0.5?0:1,until:g.t+life});
        spawn+=interval;
      }
      if(g.t>=drop){
        var at=free([11,15,28,30,32,34,47,51]);
        if(at!==undefined) g.items.push({p:at,kind:kind++%3});
        drop+=9;
      }
      if(g.cool<=0 && g.rest<=0 && dirs[dir]){
        var next=g.p+dirs[dir];
        if(next>=0 && next<W*H && dist(g.p,next)===1){
          g.from=g.p; g.p=next; g.face=dir; g.cool=g.pace;
        }
      }
      g.items=g.items.filter(function(i){
        if(i.p!==g.p) return true;
        if(i.kind===0) g.range++;
        if(i.kind===1) g.pace*=0.8;
        if(i.kind===2) g.max++;
        g.message=["망 길이 +1","이동 속도 증가","망 수 +1"][i.kind];
        return false;
      });
      g.nets=g.nets.filter(function(n){
        if(g.t<n.open) return true;
        if(!n.fired){
          n.fired=true;
          if(inNet(n,g.p)) g.rest=0.42;
          g.animals.forEach(function(a){
            if(!a.caught && inNet(n,a.p)){a.caught=true; a.until=g.t+3.5;}
          });
        }
        return g.t<n.open+0.34;
      });
      g.animals=g.animals.filter(function(a){
        if(a.caught && a.p===g.p){
          g.rescued++; g.streak=(g.streak||0)+1; g.leave={p:a.p,kind:a.kind,t:g.t}; g.message="밭 밖으로!";
          return false;
        }
        if(g.t>=a.until){ g.streak=0; g.saved=Math.max(0,g.saved-1); g.ruined.push(a.p); g.message="마늘 −1"; return false; }
        return true;
      });
    };
    var think=0;
    g.bot=function(noise){
      if(g.t<think) return;
      var a=g.animals[0];
      if(!a) {
        if(g.items.length) return toward(g.p,g.items[0].p);
        return;
      }
      if(noise && g.cool<=0 && g.rest<=0 && g.p!==a.p && rng()<0.20){think=g.t+0.39; return;}
      if(!a.caught && inNet({p:g.p,range:g.range},a.p) && !g.nets.length) g.place();
      if(g.p!==a.p) return toward(g.p,a.p);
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
    var I=L.imgs("v12_cr_grass "+icons.join(" ")+" "+
      "tile_soil tile_garlic tile_ruined tile_hole net net_cross net_h net_v mole_peek mole_out mole_caught mole_hide boar_peek boar_out boar_caught boar_hide rabbit_up rabbit_down rabbit_right rabbit_left".split(" ").map(function(id){return "v12_gf_"+id;}).join(" "));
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
    function update(dt){
      fx.update(dt);
      if(over)return;
      if(target===g.p)target=null;
      var dir=target!==null?toward(g.p,target):queue||held;
      g.step(dt,bot?g.bot(0):dir);
      if(g.cool===g.pace)queue="";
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
      var key=[w,h,g.ruined.length].join();
      if(fieldKey!==key && !K.waiting){
        field.width=w; field.height=h;
        c=field.getContext("2d");
        c.imageSmoothingEnabled=false;
        for(var a=0;a<w+u;a+=u)for(var b=0;b<h;b+=u)L.put(c,I("v12_cr_grass"),a,b+u,u+1,u+1);
        for(var i=0;i<W*H;i++){
          var hole=holes.indexOf(i)>=0;
          var tile=hole?"hole":i%2?"garlic":"soil";
          if(!hole && g.ruined.some(function(j){return i===(j%W===W-1?j-1:j+1);})) tile="ruined";
          put("v12_gf_tile_"+tile,i,1.02);
        }
        fieldKey=key;
        c=lo.ctx;
      }
      c.drawImage(field,0,0);
      if(g.nets.length<g.max){
        var preview={p:g.p,range:g.range};
        for(var cell=0;cell<W*H;cell++) if(cell!==g.p && inNet(preview,cell))
          put(y(cell)===y(g.p)?"v12_gf_net_h":"v12_gf_net_v",cell,0.92,0,0.33);
      }
      g.items.forEach(function(o){put(icons[o.kind],o.p,0.78,Math.sin(g.t*5)*0.06);});
      g.nets.forEach(function(n){
        for(var j=0;j<W*H;j++) if(inNet(n,j)){
          var part=j===n.p?(n.fired?"net_cross":"net"):(y(j)===y(n.p)?"net_h":"net_v");
          put("v12_gf_"+part,j,n.fired?1:0.82,0,n.fired||j===n.p?1:0.38);
        }
      });
      function animal(kind){return kind?"v12_gf_boar_":"v12_gf_mole_";}
      g.animals.forEach(function(o){
        var state=o.caught?"caught":g.t-o.born<0.32?"peek":o.until-g.t<0.25?"hide":"out";
        put(animal(o.kind)+state,o.p,0.9,-0.1+0.03*Math.sin(8*g.t));
      });
      if(g.leave && g.t-g.leave.t<0.5){
        var v=(g.t-g.leave.t)*2;
        L.put(c,I(animal(g.leave.kind)+"out"),px(g.leave.p),py(g.leave.p)-h*v,u*0.78,null,{alpha:1-v});
      }
      var k=Math.max(0,g.cool/g.pace),from=g.from===undefined?g.p:g.from;
      var rx=px(g.p)+(px(from)-px(g.p))*k*k;
      var ry=py(g.p)+(py(from)-py(g.p))*k*k;
      L.put(c,I("v12_gf_rabbit_"+g.face),rx,ry+u*(0.45-0.12*Math.sin(k*Math.PI)),u*1.07,null,{alpha:g.rest>0?0.55:1});
      lo.show(s.ctx);
      g.animals.forEach(function(o){
        L.text(s.ctx,o.caught?"데려가기":Math.ceil(o.until-g.t)+"초",px(o.p)*s.W/w,(py(o.p)-0.48*u)*s.H/h,Math.max(12,u*s.W/w*0.2),o.caught?"#A4F6FF":"#FFF49D");
      });
      if(h>w) {
        L.text(s.ctx,"동물에게 다가가서 망 놓기",s.W/2,s.H*0.16,s.W*0.046);
        L.text(s.ctx,"포획망에 닿아 데려가기",s.W/2,s.H*0.84,s.W*0.046,"#ACF4FF");
      }
      fx.draw(s.ctx);
    }
    if(K.ff())K.fastForward(update,K.ff());
    var loop=K.loop(function(dt){update(dt);draw();});
    api.cleanup(function(){loop.stop();});
    api.say("마늘 "+g.goal+"개를 지켜요! 망이 펼쳐지면 동물에게 가요.","point");
  }
  (window.MissionTemplates=window.MissionTemplates||{}).lab_garlicfarm=run;
})();
