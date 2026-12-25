/* 실험실 전용 카드와 지역 판에 같은 입력·시계·판정 연결. 물리와 목표는 각 게임에서 정의. */
(function(L,K){
  "use strict";
  L.playfield=function(id,card,images,create){
    L.card(id,card);
    L.checks[id]=function(noise,seed){
      return [0,1,2].map(function(lv){
        var g=create(lv,L.rng(seed||7)),tick=0;
        while(!g.done && tick++<60*210)g.step(1/60,g.bot(noise));
        var r={lv:lv,ok:!!g.win,points:g.points,seconds:Math.round(g.t)};if(g.dbg)r.dbg=g.dbg;return r;   // 12-25: 게임이 g.dbg 를 주면 확인 결과에 같이 적음
      });
    };
    (window.MissionTemplates=window.MissionTemplates||{})["lab_"+id]=function(api,cfg){
      L.begin();
      var g=create(L.lv(cfg),L.rng(L.seed())),bot=L.bot(),fx=K.fx6();
      var s=K.stage6(api,{aspect:0.73,aspectPhone:1.24,flex:1,flexPhone:1.25});
      var art=K.sprites(images.split(" ")),keys={},target=null,click=null,over=false,ticks=0;
      // 12-25 밤: v13 그림 대신 쓰는 그림(js/lab/alias13.js)도 미리 불러옴(READY 전에 다 와 있게, 글자 상자가 잠깐 보이지 않게)
      images.split(" ").forEach(function(id){var a=id.indexOf("v13_")===0&&window.v13Alias&&window.v13Alias(id.slice(4));if(a)[].concat(a[0]).forEach(function(x){K.image(x);});});
      var c=s.ctx,cache=document.createElement("canvas"),last="";
      var v={c:c,w:900,h:660};
      v.pic=function(name,x,y,w,h,alpha){
        var im=art[name];
        if(!im || !im.ok)return;
        h=h||w*im.height/im.width;
        var chain=L.chain(im),i=0;
        while(i+1<chain.length && chain[i+1].width>=w)i++;
        c.globalAlpha=alpha===undefined?1:alpha;
        c.drawImage(chain[i],x-w/2,y-h/2,w,h);
        c.globalAlpha=1;
      };
      v.back=function(name){
        var im=art[name],k=name+":"+s.W+":"+s.H;
        if(!im || !im.ok)return;
        if(k!==last){
          cache.width=s.W;cache.height=s.H;
          var scale=Math.max(s.W/im.width,s.H/im.height);
          cache.getContext("2d").drawImage(im,(s.W-im.width*scale)/2,(s.H-im.height*scale)/2,im.width*scale,im.height*scale);
          last=k;
        }
        c.drawImage(cache,0,0,v.w,v.h);
      };
      v.label=function(t,x,y,size,color){L.text(c,t,x,y,size,color);};
      v.box=function(x,y,w,h,color){
        c.fillStyle=color;c.fillRect(x,y,w,h);
      };
      v.hud=function(label,hearts){
        var z=v.h>950?1.35:1;
        v.box(0,0,900,64*z,"#122035de");
        v.label(label,450,33*z,24*z);
        for(var i=0;i<hearts;i++)v.pic("v9_heart",450+(i-(hearts-1)/2)*40*z,91*z,36*z);
      };
      var bindings={_hold:true};
      ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].forEach(function(key){
        bindings[key]=function(on){keys[key]=on;if(on)target=null;};
      });
      api.cleanup(K.keys(bindings));
      s.canvas.style.touchAction="none";
      function point(e){
        var p=s.toLocal(e);
        return {x:p.x/s.W*v.w,y:p.y/s.H*v.h};
      }
      s.canvas.onpointerdown=function(e){
        if(K.paused || over)return;
        s.canvas.setPointerCapture(e.pointerId);
        target=click=point(e);
      };
      s.canvas.onpointermove=function(e){
        if(!K.paused && e.buttons)target=point(e);
      };
      s.canvas.onpointercancel=function(){target=null;click=null;};
      function update(dt){
        fx.update(dt);
        ticks+=dt*60;
        while(ticks>=1 && !over){
          var input={x:+!!keys.ArrowRight-!!keys.ArrowLeft,y:+!!keys.ArrowDown-!!keys.ArrowUp,target:target,click:click};
          g.step(1/60,bot?g.bot(0):input);
          click=null;ticks--;
          if(g.done){
            over=true;
            L.result(g.result);
            L.end(api,fx,s,g.points,g.result,g.win?"clear":"miss");
          }
        }
      }
      function draw(){
        v.h=900*s.H/s.W;
        c.save();c.scale(s.W/900,s.W/900);
        g.draw(v);c.restore();fx.draw(c);
      }
      api.say(card.rule,"point");
      if(K.ff())K.fastForward(update,K.ff());
      var loop=K.loop(function(dt){update(dt);draw();});
      api.cleanup(function(){loop.stop();});
    };
  };
})(LabKit,MissionKit);
