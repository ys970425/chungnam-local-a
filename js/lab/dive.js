/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": false,
  "soft": "boryeong",
  "title": "오천항 키조개 잠수",
  "rule": "두 개를 담으면 숨이 다하기 전에 수면으로!",
  "how": "방향키 또는 터치 / 바닥에서 잠깐 멈추기 / 수면으로 올라오기",
  "fact": "키조개는 오천항이 전국 생산량의 60%예요.",
  "icon": "v13_dive_life",
  "steps": [
    [
      "tap",
      "방향키 또는 터치"
    ],
    [
      "tap",
      "바닥에서 잠깐 멈추기"
    ],
    [
      "tap",
      "수면으로 올라오기"
    ]
  ],
  "items": [
    [
      "v13_dive_life",
      "생물"
    ],
    [
      "v13_dive_net",
      "그물"
    ],
    [
      "v13_dive_ray",
      "햇살"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"dive_bg_surface":[1,"수면"],"dive_bg_mid":[1,"물속"],"dive_bg_deep":[1,"바닥"],"dive_life":[5,"생물"],"dive_net":[1,"그물"],"dive_ray":[1,"햇살"],"dive_wave":[1,"물결"],"dive_swim":[4,"잠수부"],"dive_boat":[1,"배"]};
  let cancelMotion=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  // 12-25 밤 [18]: v13 잠수 그림이 오기 전에는 있는 그림으로(비율 지켜 칸 안에 맞춤). [그림, 칸 수, 쓸 칸]
  const ALT={dive_boat:["v10_sea_fishboat"],dive_swim:["v10_cr_rabbit_right"],dive_net:["v12_gf_net"],
    "dive_life:0":["v12_mud_kijogae"],"dive_life:1":["jellyfish"],"dive_life:2":["v13_fish_species",5,3],"dive_life:3":["v13_fish_species",5,0],"dive_life:4":["v13_fish_species",5,1]};
  const ALT_IDS=["jellyfish","v10_sea_fishboat","v10_cr_rabbit_right","v12_gf_net","v12_mud_kijogae","v13_fish_species","v10_sea_deep"];
  function alt(v,name,x,y,w,h,index,alpha,flip){
    if(window.ASSET_MANIFEST["v13_"+name])return false;
    const a=ALT[name+":"+index]||ALT[name];if(!a)return false;
    const im=window.ASSET_MANIFEST[a[0]]&&K.image(a[0]);if(!im||!im.ok)return false;
    const n=a[1]||1,sw=im.width/n,s=Math.min(w/sw,h/im.height),dw=sw*s,dh=im.height*s,c=v.c;
    c.save();c.globalAlpha=alpha;c.imageSmoothingEnabled=sw>dw;c.translate(x,y);if(flip)c.scale(-1,1);
    c.drawImage(im,(a[2]||0)*sw,0,sw,im.height,-dw/2,-dh/2,dw,dh);c.restore();return true;
  }
  let deepCache=null;
  function fadedDeep(im){   // 바닥 그림 위쪽 0~55% 를 알파 0 → 1 로(한 번 만들어 둠)
    if(!(im&&im.ok&&im.width))return null;
    if(deepCache&&deepCache.src===im)return deepCache.cv;
    const cv=document.createElement("canvas");cv.width=im.width;cv.height=im.height;
    const x=cv.getContext("2d");x.drawImage(im,0,0);
    x.globalCompositeOperation="destination-in";
    const gr=x.createLinearGradient(0,0,0,im.height*.55);
    gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(.35,"rgba(0,0,0,.35)");gr.addColorStop(1,"rgba(0,0,0,1)");
    x.fillStyle=gr;x.fillRect(0,0,im.width,im.height);
    deepCache={src:im,cv};return cv;
  }
  function art(v,name,x,y,w,h,index=0,alpha=1,flip=false){
    if(alt(v,name,x,y,w,h,index,alpha,flip))return;
    const al=window.v13Alias&&v13Alias(name),[count0,label]=sheets[name],count=al?al[1]:count0,id=al?al[0]:"v13_"+name;   // 12-25 alias13.js
    const im=window.ASSET_MANIFEST[id] && K.image(id),c=v.c;
    c.save();c.globalAlpha=alpha;
    if(!(im && im.ok)&&!window.ASSET_MANIFEST[id]&&["dive_bg_mid","dive_bg_deep","dive_bg_surface","dive_ray","dive_wave"].includes(name)){
      // 배경 그림이 없을 때: 글자 없이 물빛·모래빛만(수면은 v10_sea_deep 물결 그림)
      if(name==="dive_bg_mid"){const gr=c.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,"#2f8fc4");gr.addColorStop(1,"#0b3558");c.fillStyle=gr;c.fillRect(x-w/2,y-h/2,w,h);}
      else if(name==="dive_bg_deep"){const gr=c.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,"rgba(214,184,120,0)");gr.addColorStop(.45,"#c9a66b");gr.addColorStop(1,"#8d6c3f");c.fillStyle=gr;c.fillRect(x-w/2,y-h/2,w,h);}
      else if(name==="dive_bg_surface"){const s=K.image("v10_sea_deep");if(s&&s.ok){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();c.imageSmoothingEnabled=false;c.drawImage(s,x-w/2,y-h/2-w*.3,w,w);}}
      return c.restore();
    }
    if(im && im.ok){
      // 12-25 밤: v13 그림은 비율을 지킴 — 배경은 꽉 채우고(넘친 곳 잘라 냄), 생물은 칸 안에 맞춤
      const sw=im.width/count,bg=name.startsWith("dive_bg"),s=(bg?Math.max:Math.min)(w/sw,h/im.height),dw=sw*s,dh=im.height*s;
      c.imageSmoothingEnabled=sw>dw*1.5;
      const inset=count>1 && sw>4 ? 1 : 0;
      if(bg){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
      c.translate(x,y);if(flip)c.scale(-1,1);
      c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,-dw/2,-dh/2,dw,dh);
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=name==='dive_life'?['키조개','해파리','물고기 떼'][index]:label+(count>1?Math.floor(index+1):"");
      if(name==="dive_bg_surface")return c.restore();
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("dive",card,Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS).join(" "),function(lv,rng){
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
    const END=60;   // 12-25 밤 [18]: 75 → 60초. 목표를 채우면 바로 끝나고 남은 시간만큼 보너스
  var D={air:[12,9,7.2], hazards:[2,3,4],speed:[0.65,0.92,1.2],goal:[12,18,18],school:[3.2,2.5,1.9]};   // school = 물고기 떼가 나오는 간격(초)
  var top=0.2, bottom=0.89;
  function game(lv,seed,noise){
    var rng=L.rng(seed),err=L.rng(seed+41),capacity=D.air[lv],wait=0;
    var a={t:0,x:0.35,y:top,   // 33) 시작 자리 = 가운데 왼쪽(배는 오른쪽 x=700)
vx:0,vy:0,air:capacity,bag:0,count:0,goal:D.goal[lv],
      hazards:[],shells:[],keys:{},cool:0,slow:0,turn:0,schools:[],nextSchool:[3.8,3.1,2.5][lv],fcool:0};
    for(var i=0;i<5;i++)a.shells.push({x:0.11+i*0.195,ready:0});
    for(i=0;i<D.hazards[lv];i++){
      a.hazards.push({net:i%2===1,y:0.34+0.43*i/(D.hazards[lv]-1),phase:rng()*6.28});
    }
    function plan(){
      if(wait>a.t)return;
      wait=a.t+(noise?0.18+0.56*err():0.08);
      var nearest=a.shells.filter(function(o){return o.ready<=a.t;})
        .sort(function(p,q){return Math.abs(p.x-a.x)-Math.abs(q.x-a.x);})[0];
      var rise=a.bag>=2 || !nearest || a.air<2.7;
      a.target={x:rise?a.x:nearest.x,y:rise?top:bottom};
      if(noise)a.target.x+=0.15*(err()-0.5);
    }
    a.step=function(dt,auto){
      a.recovered=false;
      a.t+=dt; a.slow-=dt; a.cool-=dt;
      if(auto)plan();
      var dx=+!!a.keys.ArrowRight-!!a.keys.ArrowLeft, dy=+!!a.keys.ArrowDown-!!a.keys.ArrowUp;
      if(a.target){
        dx=L.clamp((a.target.x-a.x)*14,-1,1);
        dy=L.clamp((a.target.y-a.y)*14,-1,1);
      }
      var v=a.slow>0?0.17:0.43;
      a.vx+=(dx*v-a.vx)*dt*13; a.vy+=(dy*v-a.vy)*dt*13;
      a.x=L.clamp(a.x+a.vx*dt,0.055,0.945);
      a.y=L.clamp(a.y+a.vy*dt,top,bottom);
      a.hazards.forEach(function(o,i){
        o.x=0.5+0.412*Math.sin(a.t*D.speed[lv]*(i%2?0.62:1)+o.phase);
        if(a.cool>0 || Math.abs(o.x-a.x)>(o.net?0.123:0.082) || Math.abs(o.y-a.y)>0.057)return;
        a.cool=1.05; a.slow=o.net?0.82:0.32;
        a.air-=o.net?0.35:1.1; a.grade="miss"; a.msg=o.net?"그물! 잠깐 느려져요":"해파리! 숨이 줄어요";
      });
      // 12-25 밤 [18]: 물고기 떼 — 자주, 여러 무리가 지나감. 부딪히면 잠깐 느려짐(숨은 그대로)
      a.fcool-=dt;
      if(a.t>=a.nextSchool){
        var dir=rng()<0.5?1:-1,nf=4+Math.floor(rng()*4);
        a.schools.push({x:dir>0?-0.15:1.15,y:0.3+0.5*rng(),dir:dir,sp:0.17+0.12*rng()+lv*0.03,n:nf,kind:2+Math.floor(rng()*3),ph:rng()*6});
        a.nextSchool=a.t+D.school[lv]*(0.7+0.6*rng());
      }
      a.schools=a.schools.filter(function(s){
        s.x+=s.dir*s.sp*dt;
        if(a.fcool<=0 && Math.abs(s.x-s.dir*0.05-a.x)<0.1 && Math.abs(s.y-a.y)<0.08){a.fcool=1.2;a.slow=Math.max(a.slow,0.45);a.grade="miss";a.msg="물고기 떼! 잠깐 느려져요";}
        return s.x>-0.3 && s.x<1.3;
      });
      if(a.y<=top+0.01){
        if(a.bag){a.count+=a.bag; a.msg="키조개 +"+a.bag; a.grade="perfect";}
        a.bag=0; a.air=capacity;
      }else a.air-=dt;
      if(a.air<=0){
        a.air=capacity; a.bag=0; a.y=top; a.vy=0; a.target=null; a.cool=1;
        a.vx=0; a.recovered=true;
        a.msg="숨을 고르고 다시!"; a.grade="miss";
      }
      a.shells.forEach(function(o){
        if(a.bag>=2 || a.y<bottom-0.05 || o.ready>a.t || Math.abs(a.x-o.x)>0.061){o.progress=0;return;}
        o.progress=(o.progress||0)+dt;
        if(o.progress>=0.24){
          a.bag++; o.ready=a.t+5; o.progress=0;
          a.msg=a.bag===2?"두 개 완성!":"키조개 +1";
        }
      });
    };
    return a;
  }
    let a,flash=0,face=1,ignoredTarget=null;
    const seed=Math.floor(rng()*1e7);
    g.bot=noise=>({auto:true,noise});
    g.step=function(dt,k){
      if(g.done)return;
      if(!a)a=game(lv,seed,k.noise);
      g.t+=dt;flash-=dt;
      if(!k.auto&&cancelMotion){
        cancelMotion=false;a.vx=a.vy=0;
      }
      a.keys={ArrowRight:k.x>0,ArrowLeft:k.x<0,ArrowUp:k.y<0,ArrowDown:k.y>0};
      if(k.target&&k.target!==ignoredTarget)a.target={x:k.target.x/900,y:k.target.y/H};
      else if(!k.auto)a.target=null;
      const n=a.bag,score=a.count,cool=a.cool,fc=a.fcool;
      a.step(dt,k.auto);
      if(a.recovered)ignoredTarget=k.target;
      if(a.recovered||n!==a.bag||score!==a.count||cool<a.cool||fc<a.fcool){
        sound(a.count>score?"coin":a.bag>n?"splash":"miss");flash=.72;
      }
      if(a.count>=a.goal){   // 목표를 채우면 바로 끝: 700점 + 남은 1초마다 10점(최대 1000)
        const left=Math.max(0,Math.ceil(END-g.t)),bonus=Math.min(300,left*10);
        return finish(true,(700+bonus)/1000,"배로 가져온 키조개 "+a.count+"개! 남은 "+left+"초 보너스 +"+bonus+"점");
      }
      if(g.t>=END)finish(false,.7*a.count/a.goal,"배로 가져온 키조개 "+a.count+"개");
    };
    g.draw=function(v){
      if(!a)a=game(lv,seed,false);
      const t=g.t,y=a.y;
      const V13=!!window.ASSET_MANIFEST.v13_dive_life;
      if(window.ASSET_MANIFEST.v13_dive_bg_deep){
        // 12-25 밤: 물속(위 물결 띠를 잘라 낸 그림)은 물 아래 전체, 바닥(윗부분이 투명→불투명)은 화면 아래에 비율대로 붙여 섞음
        art(v,"dive_bg_mid",450,H*.2+H*.4,900,H*.8);
        const dimg=K.image("v13_dive_bg_deep"),dh=dimg&&dimg.ok?900*dimg.height/dimg.width:H*.4;
        // 12-26 [37]: 바닥 그림 윗부분(그냥 물)을 위에서부터 서서히 투명하게 → 물속 그림과 만나는 가로 줄이 안 보이게
        const fd=fadedDeep(dimg);
        if(fd){const c=v.c;c.save();c.imageSmoothingEnabled=false;c.drawImage(fd,0,H-dh+8*y,900,dh);c.restore();}
        else art(v,"dive_bg_deep",450,H-dh/2+8*y,900,dh);
      }else{
        art(v,"dive_bg_mid",450,H*.5,900,H);
        art(v,"dive_bg_deep",450,H*(.89-.02*y),900,H*.32);
      }
      art(v,"dive_ray",365+44*Math.sin(t*.48),H*.432,610,H*.61,0,.31);
      a.schools.forEach(s=>{   // 물고기 떼(여러 마리가 무리 지어)
        if(V13)return art(v,"dive_life",s.x*900-s.dir*45,s.y*H+5*Math.sin(t*3+s.ph),150,110,3,1,s.dir<0);   // 물고기 떼 그림 한 장(오른쪽을 봄 → 왼쪽으로 갈 때 뒤집음)
        for(let i=0;i<s.n;i++){
          const fx=s.x*900-s.dir*(i%3)*46-s.dir*Math.floor(i/3)*20,fy=s.y*H+((i%3)-1)*30+Math.floor(i/3)*24+5*Math.sin(t*4+s.ph+i);
          art(v,"dive_life",fx,fy,78,40,s.kind,1,s.dir>0);   // 물고기 그림은 왼쪽을 봄 → 오른쪽으로 갈 때 뒤집음
        }
      });
      if(window.ASSET_MANIFEST.v13_dive_bg_surface){
        // 수면 그림: 수평선 아래 물결 띠가 물 높이(H*.2)에 오도록 맞추고 위쪽만 보여 줌
        const sim=K.image("v13_dive_bg_surface");
        if(sim&&sim.ok){const sh=900*sim.height/sim.width,c=v.c;c.save();c.beginPath();c.rect(0,0,900,H*.2);c.clip();c.imageSmoothingEnabled=false;c.drawImage(sim,0,H*.2-sh*.47,900,sh);c.restore();}
      }else art(v,"dive_bg_surface",450,H*.097,900,H*.20);
      // 33) 배는 오른쪽에 — 토끼 시작 자리(가운데 왼쪽)와 겹치지 않게
      art(v,"dive_boat",700,H*.163+4*Math.cos(t*3),168,H*.135);
      art(v,"dive_wave",450+17*Math.sin(t*2),H*.237,945,36,0,.87);
      a.shells.forEach(o=>{
        if(o.ready<=t)art(v,"dive_life",o.x*900,bottom*H,81,69,0);
        if(o.progress)v.box(o.x*900-35,bottom*H+36,70*o.progress/.24,7,"#ffe4a0");
      });
      a.hazards.forEach(o=>{
        if(o.net)art(v,"dive_net",o.x*900,o.y*H,163,64);
        else art(v,"dive_life",o.x*900,o.y*H,89,82+7*Math.sin(t*4),V13?1+Math.floor(t*3)%2:1);   // 해파리 2동작
      });
      if(V13&&y>top+.03)art(v,"dive_life",a.x*900+face*30,y*H-44-(t*36%40),34,56,4,.8);   // 물속에서는 물방울
      if(a.vx<-.03)face=-1;else if(a.vx>.03)face=1;
      art(v,"dive_swim",a.x*900,y*H,96,83,Math.floor(t*7)%4,a.cool>0||a.fcool>0?.67:1,face<0);
      v.hud("키조개 "+a.count+" / "+a.goal+"   ·   가방 "+a.bag+"/2   ·   숨 "+a.air.toFixed(1)+"초   ·   "+Math.ceil(END-t)+"초");
      v.box(0,H>950?85:63,900*a.air/D.air[lv],10,a.air<2.6?"#fe9664":"#7ae2e2");
      if(flash>0||a.air<2.6||a.bag===2)v.label(flash>0?a.msg:"수면으로 올라가요 ↑",450,H*.948,29,"#ffed89");
      else if(t<10)v.label("바닥에서 잠깐 멈추기",450,H*.948,29,"#ffed89");
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_dive;
  MissionTemplates.lab_dive=function(api,cfg){
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const press=canvas.onpointerdown,drag=canvas.onpointermove,cancel=canvas.onpointercancel;
    let owner=null;
    canvas.onpointercancel=null;
    canvas.onpointerdown=function(e){
      if(owner!==null||K.paused||document.hidden||e.button!==0)return;
      press.call(canvas,e);
      owner=e.pointerId;
    };
    canvas.onpointermove=function(e){if(e.pointerId===owner)drag.call(canvas,e);};
    canvas.addEventListener("pointerup",function(e){
      if(e.pointerId===owner){owner=null;}
    });
    function reset(){
      owner=null;cancelMotion=true;
      cancel.call(canvas);
      ["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].forEach(key=>document.dispatchEvent(new KeyboardEvent("keyup",{key,code:key})));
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
