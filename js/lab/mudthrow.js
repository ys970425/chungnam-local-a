/* 지역 판과 실험실에서 같은 시뮬레이션을 사용한다. */
(function(L,K){
  "use strict";
  const card={
  "extraGame": false,
  "soft": "boryeong",
  "title": "진흙 던지기",
  "rule": "이동하는 과녁을 골고루 맞혀요!",
  "how": "좌우 또는 드래그 / 누른 만큼 멀리 / 같은 과녁 연속은 감점",
  "fact": "",
  "icon": "v13_mud_tgt_gim",
  "steps": [
    [
      "tap",
      "좌우 또는 드래그"
    ],
    [
      "tap",
      "누른 만큼 멀리"
    ],
    [
      "tap",
      "같은 과녁 연속은 감점"
    ]
  ],
  "items": [
    [
      "v13_mud_tgt_gim",
      "김"
    ],
    [
      "v13_mud_tgt_kijogae",
      "키조개"
    ],
    [
      "v13_mud_tgt_crab",
      "꽃게"
    ]
  ]
};
  // 가로 시트의 프레임 수와 미등록 상태에서 보여 줄 이름
  const sheets={"mud_bg":[1,"축제"],"mud_tgt_gim":[1,"김"],"mud_tgt_kijogae":[1,"키조개"],"mud_tgt_crab":[1,"꽃게"],"mud_tgt_oyster":[1,"굴"],"mud_tgt_octopus":[1,"주꾸미"],"mud_bonus":[1,"풍선"],"mud_arrow":[2,"촉"],"mud_ball":[3,"진흙"],"mud_hand":[3,"손"],"mud_splat":[4,"철퍽"],"mud_star":[1,"별"],"mud_ring":[1,"착지"]};
  let held=false, space=false, cancelCharge=false;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  function art(v,name,x,y,w,h,index=0,alpha=1){
    const al=window.v13Alias&&v13Alias(name),[count0,label]=sheets[name],count=al?al[1]:count0;   // 12-25 alias13.js
    const id=al?(Array.isArray(al[0])?al[0][Math.min(Math.floor(index),al[0].length-1)]:al[0]):"v13_"+name;
    const im=window.ASSET_MANIFEST[id] && K.image(id),c=v.c;
    c.save();c.globalAlpha=alpha;
    if(al && im && im.ok){   // 12-25 밤: 대신 쓰는 그림은 비율을 지켜(배경은 꽉 채우고, 물건은 칸 안에 맞춤)
      const s=(name.includes("bg")?Math.max:Math.min)(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;
      c.imageSmoothingEnabled=im.width>dw;
      if(name.includes("bg")){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
      c.drawImage(im,x-dw/2,y-dh/2,dw,dh);
    }else if(im && im.ok){
      // 12-25 밤: v13 그림(굴·주꾸미 과녁, 화살표 2칸)은 비율을 지켜 칸 안에 맞춤
      const sw=im.width/count,s=Math.min(w/sw,h/im.height),dw=sw*s,dh=im.height*s;
      c.imageSmoothingEnabled=sw>dw*1.5;
      const inset=count>1 && sw>4 ? 1 : 0;
      c.drawImage(im,Math.floor(index%count)*sw+inset,0,sw-2*inset,im.height,x-dw/2,y-dh/2,dw,dh);
    }else{
      const bg=name.includes("bg")||name.includes("scene")||name.endsWith("map");
      v.box(x-w/2,y-h/2,w,h,bg?"#20475c":["#267c80","#a46143","#645694","#3372a1","#875473","#637332"][Math.floor(index)%6]);
      const text=label+(count>1?Math.floor(index+1):"");
      v.label(text,bg?x-w*.40:x,bg?y-h*.33:y,Math.min(25,w/(text.length+.5),h*.6));
    }
    c.restore();
  }
  L.playfield("mudthrow",card,Object.keys(sheets).map(s=>"v13_"+s).join(" "),function(lv,rng){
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
    const end=70,scores=[52,36,78,38,55,95];
    const names=["김 · 대천김","키조개 · 오천항이 전국 생산량의 60%","꽃게","굴 · 천북굴","주꾸미","풍선"];
    const ids=Object.keys(sheets).slice(1,7);
  function ground(a,d) {
    var r = 0.2 + 0.51*d;
    return { x:0.5 + 0.82*r*Math.sin(a), y:0.89 - r*Math.cos(a) };
  }
  function arc(a,d,t) {
    var p = ground(a,d);
    return { x:0.5+(p.x-0.5)*t, y:0.89+(p.y-0.89)*t-0.72*t*(1-t) };
  }
  var D=L.D.mudthrow;   // 난이도 값은 labkit.js 의 L.D 표
  function sim(lv,seed) {
    var rnd=L.rng(seed), charge=D.charge[lv], speed=D.speed[lv];
    var g={ t:0,a:0,d:0,held:false,points:0,bag:{},chain:0,hits:0,targets:[],need:D.need[lv] };
    [-0.83,-0.43,0,0.43,0.83,0].forEach(function (a,i) {
      g.targets.push({ base:a, d:[0.7,0.3,0.6,0.3,0.7,1][i], phase:rnd()*6.28, id:i, until:0 });
    });
    function angle(o,t) {
      const intro=t<10 ? 0.6+0.04*t : 1;
      return o.base + Math.sin(t*speed+o.phase)*intro*(o.id===5 ? 0.49 : o.id===2 ? .32+lv*.05 : D.drift[lv]);
    }
    g.start=function () {
      if (!g.ball && !g.held && g.t<end) { g.held=true; g.d=0; }
    };
    function flight(d) { return 0.44+0.34*d; }
    g.release=function () {
      if (!g.held) return;
      g.held=false;
      g.ball={ a:g.a,d:g.d,t:0,life:flight(g.d) };
    };
    var aim,wait=1,index=0;
    g.bot=function (noise) {
      if (g.t<wait || g.ball || g.t>=end) return;
      if (!g.held) {
        var o=g.targets[index++%6], err=function () { return (rnd()*2-1)*noise; };
        aim={ d:L.clamp(o.d+err()*0.09/charge,0,1), a:angle(o,g.t+o.d*charge+flight(o.d))+err()*0.14 };
        g.start();
      }
      g.a+=L.clamp(aim.a-g.a,-0.16,0.16);
      if (g.d>=aim.d) { g.release(); wait=g.t+1.33; }
    };
    g.step=function (dt) {
      g.t+=dt;
      if (g.held) g.d=Math.min(1,g.d+dt/charge);
      g.targets.forEach(function(o){ o.a=angle(o,g.t); });
      var b=g.ball;
      if (!b || (b.t+=dt)<b.life) return;
      var best=1, nearest=Infinity;
      g.targets.forEach(function(o){
        if (o.until>g.t) return;
        var dist=Math.pow((b.a-o.a)/D.angle[lv],2)+Math.pow((b.d-o.d)/D.distance[lv],2);
        if(dist<nearest){
          nearest=dist;
          b.hint=Math.abs(b.d-o.d)>Math.abs(b.a-o.a)*0.65 ?
            (b.d<o.d?"조금 더 길게!":"조금 더 짧게!") : (b.a<o.a?"오른쪽으로!":"왼쪽으로!");
        }
        if(o.id===2)dist/=.62;
        if (dist<best) { best=dist; b.hit=o; }
      });
      g.ball=null; g.splash=b; b.when=g.t;
      if (b.hit) {
        b.hit.until=g.t+1.25;
        g.chain++;
        b.perfect=best<0.18;
        if (b.hit.id<5 && !g.bag[b.hit.id]){
          g.bag[b.hit.id]=true;
          b.complete=Object.keys(g.bag).length===5;
        }
        b.pt=scores[b.hit.id];
        if(b.complete)b.pt+=50;
        if(g.chain%3===0)b.pt+=10;
        if(g.last===b.hit.id)b.pt=Math.ceil(b.pt*.42);
        g.last=b.hit.id;g.points+=b.pt; g.hits++;
      } else g.chain=0;
      return b;
    };
    g.done=function(){ return g.t>=end && !g.ball; };
    return g;
  }
    const m=sim(lv,Math.floor(rng()*1e7));
    g.step=function(dt,k){
      if(g.done)return;
      g.t+=dt;
      if(!k.auto){
        if(cancelCharge){
          cancelCharge=false;m.held=false;m.d=0;m.a=0;
        }
        // 12-25 밤 [17]: 누른 곳 방향으로 던짐(짧게 톡 눌러도 그 자리 방향). 조준하지 않았으면 정면(던질 때마다 정면으로 돌아옴)
        const aimAt=p=>clamp(Math.atan2((p.x/900-.5)/.82,Math.max(.09,.89-p.y/H)),-1,1);
        if(k.click&&!m.ball&&!m.held)m.a=aimAt(k.click);
        if(held && k.target&&!m.ball)m.a=aimAt(k.target);
        else m.a=clamp(m.a+k.x*dt*1.25,-1,1);
        if(held||space||k.click){
          if(!m.held&&!m.ball)sound("tap");
          m.start();
        }else if(m.held){m.release();m.a=0;sound("whoosh");}
      }
      const hit=m.step(dt);
      if(hit)sound(hit.hit?"splash":"miss");
      if(m.done())finish(m.points>=m.need,m.points/m.need,m.points+"점\n"+Object.keys(m.bag).map(i=>names[i]).join("\n"));
    };
    g.bot=noise=>{m.bot(noise);return {auto:true};};
    g.draw=function(v){
      const b=m.ball;
      art(v,"mud_bg",450,H/2,900,H);
      for(const o of m.targets){
        const p=ground(o.a,o.d),size=o.id===2?62:80;
        const x=900*p.x,y=H*p.y,age=1.25+m.t-o.until;
        if(age>.33 && age<1.1)continue;
        art(v,ids[o.id],x+(age<.33?8*Math.sin(40*age):0),y,size,size);
        v.label(o.d*10+"m · "+(m.last===o.id?Math.ceil(scores[o.id]*.42):scores[o.id]),clamp(x,55,845),y+(o.d>=.6&&o.id!==5?-1:1)*(size*.5+13),H>950?25:19);
      }
      if(!b){
        const d=m.held?m.d:.7,p=ground(m.a,d);
        for(let i=1;i<14;i++){
          const q=arc(m.a,d,i/14);
          art(v,"mud_star",q.x*900,q.y*H,13,13);
        }
        art(v,"mud_ring",p.x*900,p.y*H,59,38,0,.49);
        const t=arc(m.a,d,.20),c=v.c;
        c.save();c.translate(t.x*900,t.y*H);c.rotate(Math.atan2((t.y-.89)*H,(t.x-.5)*900)+(window.ASSET_MANIFEST.v13_mud_arrow?0:Math.PI));   // 대신 쓰는 화살은 왼쪽을 봄 → 뒤집음
        art(v,"mud_arrow",0,0,70,36,window.ASSET_MANIFEST.v13_mud_arrow&&d>=.5?1:0);c.restore();   // 짧은 화살표 → 세게 당기면 긴 화살표
        v.label((10*d).toFixed(1)+"m",623,H*.87,34,"#fff892");
      }else{
        const r=clamp((b.t-.05)/(b.life-.05)),p=arc(b.a,b.d,r);
        art(v,"mud_ball",p.x*900,p.y*H,114-56*r,114-56*r,Math.min(2,Math.floor(r*3)));
      }
      const f=m.splash;
      if(f&&m.t-f.when<.66){
        const p=ground(f.a,f.d),r=(m.t-f.when)/.66;
        art(v,"mud_splat",p.x*900,p.y*H,154,120,Math.floor(4*r),1-r);
        v.label(f.hit?"+"+f.pt:f.hint,clamp(p.x*900,100,800),p.y*H-60*r,28,"#fff3a7");
      }
      art(v,"mud_hand",450,H-78+22*(m.held?m.d:0),126,104,m.held?1:b?2:0);
      if(g.t<10&&!m.held&&!b&&!f)v.label("누른 만큼 멀리",240,H*.89,H>950?29:22);
      v.hud(m.points+" / "+m.need+"점    ·    "+Object.keys(m.bag).length+"/5종    ·    "+Math.ceil(end-m.t)+"초");
    };
    const draw=g.draw;
    g.draw=function(v){H=v.h;live=true;draw(v);};
    return g;
  });
  const start=MissionTemplates.lab_mudthrow;
  MissionTemplates.lab_mudthrow=function(api,cfg){
    start(api,cfg);
    const canvas=api.area.querySelector(".kit-canvas");
    const press=canvas.onpointerdown,drag=canvas.onpointermove,cancel=canvas.onpointercancel;
    let owner=null;
    canvas.onpointercancel=null;
    canvas.onpointerdown=function(e){
      if(owner!==null||K.paused||document.hidden||e.button!==0)return;
      press.call(canvas,e);
      owner=e.pointerId;held=true;
    };
    canvas.onpointermove=function(e){if(e.pointerId===owner)drag.call(canvas,e);};
    canvas.addEventListener("pointerup",function(e){
      if(e.pointerId===owner){owner=null;held=false;}
    });
    function reset(){
      owner=null;held=false;space=false;cancelCharge=true;
      cancel.call(canvas);
      ["ArrowLeft","ArrowRight"].forEach(key=>document.dispatchEvent(new KeyboardEvent("keyup",{key,code:key})));
    }
    function abort(e){if(e.pointerId===owner)reset();}
    canvas.addEventListener("pointercancel",abort);
    canvas.addEventListener("lostpointercapture",abort);
    function key(e){
      if(e.type==="keydown"&&(e.key==="Escape"||e.key==="p"||e.key==="P"||e.key==="ㅔ")){reset();return;}
      if(e.type==="keyup"){if(e.code==="Space")space=false;return;}
      if(e.code==="Space"&&!e.repeat&&!K.paused&&!document.hidden&&e.target.tagName!=="BUTTON"){
        e.preventDefault();space=true;
      }
    }
    function pauseClick(e){if(e.target.closest(".pause-btn, .pause-go"))reset();}
    for(const [node,type,fn,capture] of [[document,"keydown",key,true],[document,"click",pauseClick,true],
      [window,"blur",reset,false],[document,"visibilitychange",reset,false],[document,"keyup",key,true]]){
      node.addEventListener(type,fn,capture);api.cleanup(()=>node.removeEventListener(type,fn,capture));
    }
    api.cleanup(reset);
  };
})(LabKit,MissionKit);
