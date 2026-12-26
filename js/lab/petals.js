/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": true,
  "soft": "buyeo",
  "title": "궁남지 꽃잎의 춤",
  "rule": "꽃잎과 물결 사이로 움직여 6단계를 버텨요!",
  "how": "방향키로 이동 / 화면에서 끌기 / 꽃잎 틈으로 피하기",
  "fact": "부여 궁남지에는 서동과 선화공주 이야기가 전해져요.",
  "icon": "v13_petals_drop",
  "steps": [
    [
      "tap",
      "방향키로 이동"
    ],
    [
      "tap",
      "화면에서 끌기"
    ],
    [
      "tap",
      "꽃잎 틈으로 피하기"
    ]
  ],
  "items": [
    [
      "v13_petals_drop",
      "꽃잎"
    ],
    [
      "v13_petals_rabbit",
      "토끼"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"petals_bg":[1,"궁남지"],"petals_drop":[3,"꽃잎"],"petals_rabbit":[1,"토끼"]};
  const keys=new Set(), pulse=new Set();
  let held=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  const ALT={"petals_bg":function(v,x,y,w,h){const c=v.c,gr=c.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,"#5fa7a0");gr.addColorStop(1,"#1f5a63");c.fillStyle=gr;c.fillRect(x-w/2,y-h/2,w,h);},"petals_drop:0":"v10_cr_lotus","petals_drop:1":"v10_fx_petals","petals_drop:2":"v10_cr_lily_flower","petals_rabbit":"v10_cr_rabbit_up"};   // 12-26 선생님 의견: 토끼 뒷모습
  // 12-25 [23]: v13 그림이 오기 전에는 있는 그림으로(글자 상자 대신). 값 = 그림 ID 또는 [ID, 자를 x, y, 너비, 높이]. null = 그리지 않음(이름 글만)
  const ALT_IDS=[...new Set(Object.values(ALT).filter(Boolean).map(a=>[].concat(a)[0]))];
  function altArt(v,name,x,y,w,h,index,alpha){
    if(window.ASSET_MANIFEST["v13_"+name])return false;
    const key=(name+":"+index) in ALT?name+":"+index:name;if(!(key in ALT))return false;
    if(ALT[key]===null)return true;
    if(typeof ALT[key]==="function"){ALT[key](v,x,y,w,h,alpha);return true;}
    const a=[].concat(ALT[key]),im=window.ASSET_MANIFEST[a[0]]&&K.image(a[0]);if(!im||!im.ok)return false;
    const fw=(n,full)=>!n?full:n<=1?full*n:n,sx=a[1]||0,sy=a[2]||0,sw=fw(a[3],im.width),sh=fw(a[4],im.height),cover=/bg$/.test(name),s=cover?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh),c=v.c;
    c.save();c.globalAlpha=alpha;if(cover){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
    c.imageSmoothingEnabled=s<1;c.drawImage(im,sx,sy,sw,sh,x-sw*s/2,y-sh*s/2,sw*s,sh*s);c.restore();return true;
  }
  function art(v,name,x,y,w,h,index=0,alpha=1){
    if(altArt(v,name,x,y,w,h,index,alpha))return;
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
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("petals",card,Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS).join(" "),function(lv,rng){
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
    var tau=Math.PI*2, speed=[0.19,0.25,0.33][lv],gap=[1.23,0.94,0.72][lv];
    var warning=[1.65,1.05,0.55][lv],size=[1,0.93,1.04,0.89,0.96,0.87];
    var names=["꽃비","휘어지는 바람","활짝 핀 꽃","번지는 물결","나선 춤","빛의 교차"];
    var light=["#24164e66","#49255a77","#862e5166","#042d5788","#002d3d77","#693b5966"];
    Object.assign(g,{x:0,y:.28,hp:lv?3:5});
    var phase=-1,start=0,next=0,inv=0,shots=[],field;
    var tip=0,move={x:0,y:0},burst=0;
    function add(x,y,vx,vy,kind,bend){
      shots.push({x:x,y:y,vx:vx,vy:vy,kind:kind,bend:bend||0,age:0});
    }
    function emit(){
      var i,a,n=6+lv*2,turn=burst++*0.63;
      if(phase<2){
        var x=rng()-0.5;
        for(i=0;i<3+lv;i++)add((x+i*0.24+1.5)%1-0.5,-0.51,0,speed,0,phase?0.26:0);
      }else if(phase===2 || phase===3){
        var count=phase===2?n:14+lv*3;
        for(i=0;i<count;i++){
          if(phase===3 && i<4)continue;
          a=turn+tau*i/count;
          var v=speed*(phase===2?0.86+0.26*Math.cos(4*a):0.94);
          add(0,0,v*Math.cos(a),v*Math.sin(a),phase===2?0:1);
        }
      }else if(phase===4){
        for(i=0;i<3;i++){
          a=turn+i*tau/3;
          add(0,0,speed*Math.cos(a),speed*Math.sin(a),i%2);
        }
      }else{
        for(i=0;i<3+lv;i++){
          var z=rng()-0.5,sign=burst%2?1:-1;
          add(-0.51*sign,z,speed*sign,0,2);
          add(z,0.51*sign,0,-speed*sign,i%2);
        }
      }
      next+=gap*[1,1,1.45,1.8,0.44,1.1][phase];
    }
    function axis(x){return Math.max(-0.46,Math.min(0.46,x));}
    g.step=function(dt,input){
      var stage=Math.min(5,Math.floor(g.t/10));
      if(stage!==phase){
        sound("level");phase=stage;shots=[];start=g.t;next=start+warning;burst=0;
      }
      g.t+=dt;inv-=dt;
      if(g.t>=next)emit();
      var dx=input.x,dy=input.y;
      if(input.target && field){
        dx=(input.target.x-field.x)/field.w-g.x;
        dy=(input.target.y-field.y)/field.w-g.y;
      }
      var k=Math.min(1,dt*0.69/Math.max(0.001,Math.hypot(dx,dy)));
      g.x=axis(g.x+dx*k);g.y=axis(g.y+dy*k);
      shots=shots.filter(function(p){
        p.age+=dt;p.x+=dt*(p.vx+p.bend*Math.cos(4*p.age));p.y+=dt*p.vy;
        if(inv<=0 && Math.hypot(p.x-g.x,p.y-g.y)<0.047){
          sound("miss");g.hp--;inv=1.55;return false;
        }
        return Math.abs(p.x)<0.54 && Math.abs(p.y)<0.54;
      });
      if(!g.hp || g.t>=60){
        sound(g.hp?"win":"lose");g.done=true;g.win=g.hp>0;g.points=g.win?900+20*g.hp:Math.floor(700*g.t/60);
        g.result=(g.win?"여섯 단계 성공!":(phase+1)+"단계 도전!")+" 부여 궁남지에는 서동과 선화공주 이야기가 전해져요.";
      }
    };
    // 현재 위치에서 짧은 이동 후보마다 꽃잎과의 최소 거리를 비교한다.
    g.bot=function(noise){
      if(g.t<tip)return move;
      tip=g.t+(noise?0.24:0.09);
      var best=-Infinity;
      for(var i=0;i<9;i++){
        var a=i*tau/8,dx=i===8?0:Math.cos(a),dy=i===8?0:Math.sin(a);
        var x=axis(g.x+dx*0.095),y=axis(g.y+dy*0.095);
        var score=Math.min(0.17,0.57-Math.abs(x),0.57-Math.abs(y));
        shots.forEach(function(p){
          for(var j=1;j<=3;j++){
            var t=j*0.067;
            score=Math.min(score,Math.hypot(p.x+(p.vx+p.bend*Math.cos(4*p.age))*t-x,p.y+p.vy*t-y));
          }
        });
        score-=0.08*Math.abs(Math.hypot(x,y)-0.36);
        if(score>best){best=score;move={x:dx,y:dy};}
      }
      return move;
    };
    g.draw=function(v){
      const s=Math.max(0,phase),h=H,c=v.c,y=(h+70)/2,x=450;
      const w=Math.min(868,h-96)*Math.min(1,size[s]*1.06);
      field={x,y,w};
      art(v,"petals_bg",x,h/2,900,h);
      v.box(0,0,900,h,light[s]);
      v.box(x-w/2-4,y-w/2-4,w+8,w+8,"#ffdfa3");
      c.save();c.beginPath();c.rect(x-w/2,y-w/2,w,w);c.clip();
      // 12-26 [31]: 판 안을 회색 대신 물빛으로. 궁남지 배경(v13_petals_bg)이 있으면 그 그림을 판 안에 깜
      const bgIm=window.ASSET_MANIFEST.v13_petals_bg&&K.image("v13_petals_bg");
      if(bgIm&&bgIm.ok){
        const sc=Math.max(w/bgIm.width,w/bgIm.height);c.imageSmoothingEnabled=sc<1;
        c.drawImage(bgIm,x-bgIm.width*sc/2,y-bgIm.height*sc/2,bgIm.width*sc,bgIm.height*sc);
        v.box(x-w/2,y-w/2,w,w,"#0a2a3a33");
      }else{
        const wg=c.createLinearGradient(0,y-w/2,0,y+w/2);wg.addColorStop(0,"#7cc7c0");wg.addColorStop(.55,"#3f9aa2");wg.addColorStop(1,"#22677a");
        c.fillStyle=wg;c.fillRect(x-w/2,y-w/2,w,w);
        c.strokeStyle="#d9fbf255";c.lineWidth=3;
        for(let r=0;r<7;r++){const ry=y-w/2+w*(r+.5)/7,ph=g.t*.6+r*1.7;
          for(let q=0;q<3;q++){const rx=x-w/2+w*(((q*.37+r*.21+ph*.05)%1));c.beginPath();c.moveTo(rx,ry);c.quadraticCurveTo(rx+w*.04,ry-6,rx+w*.08,ry);c.stroke();}}
      }
      shots.forEach(p=>art(v,"petals_drop",x+w*p.x,y+w*p.y,w*.067,w*.067,p.kind));
      // [31] 부딪힌 뒤 잠깐 안 다치는 동안은 어둡게 하지 않고 깜빡임(보였다 안 보였다)
      if(!(inv>0&&Math.floor(inv*8)%2))art(v,"petals_rabbit",x+w*g.x,y+w*g.y,w*.086,w*.086,0,1);
      c.restore();
      v.hud((s+1)+"단계   "+names[s]+"    ·    기회 "+g.hp+"    ·    "+Math.ceil(60-g.t)+"초");
      if(g.t-start<warning)v.label((s+1)+"단계",450,y-w*.28,42,"#ffe397");
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
})(LabKit,MissionKit);
