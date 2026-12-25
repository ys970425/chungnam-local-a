/* 공산성 풍경 복원단 */
(function(){
  "use strict";
  const card={
    "title": "공산성 풍경 복원단",
    "extraGame": true,
    "soft": "gongju",
    "icon": "gate_gongju",
    "rule": "두 조각을 골라 자리를 바꿔 풍경을 완성해요!",
    "how": "원본을 보고 두 조각을 눌러 바꿔요. 초급은 번호 순서로, 고급은 같은 조각을 다시 눌러 오른쪽으로 돌려요.",
    "fact": "공산성은 금강 가에 있는 백제 왕성이고 성벽이 2.6km 이어져요.",
    "steps": [
      [
        "tap",
        "조각 하나 선택"
      ],
      [
        "tap",
        "다른 조각과 교환"
      ],
      [
        "tap",
        "고급은 한 번 더 눌러 회전"
      ]
    ],
    "items": [
      [
        "gate_gongju",
        "공주 풍경"
      ],
      [
        "puzzle_piece",
        "조각"
      ],
      [
        "v10_fx_sparkle",
        "제자리"
      ]
    ]
  };
  let held=false;
  LabKit.playfield("jigsaw",card,"gate_gongju puzzle_piece v10_fx_sparkle",function(lv,rng){
    const g={t:0},n=3+lv,limit=[100,125,190][lv];
    function shuffle(a){
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }
    const tiles=shuffle(Array.from({length:n*n},(_,i)=>({
      id:i,turn:lv===2?Math.floor(rng()*4):0,spin:0,from:i
    })));
    if(tiles.every((o,i)=>o.id===i))tiles.reverse();
    let h=660,selected=-1,preview=3,anim=0,think=0,solved=0;
    const correct=(o,i)=>o.id===i && o.turn===0;
    const count=()=>tiles.filter(correct).length;
    function board(){
      const w=Math.min(870,(h-170)*1.5),height=w/1.5;
      return {x:450-w/2,y:(h-height)/2-6,w:w/n,d:height/n};
    }
    function center(i){
      const {x,y,w,d}=board();
      return {x:x+(i%n+.5)*w,y:y+(Math.floor(i/n)+.5)*d};
    }
    function pick(i){
      if(selected<0){selected=i;return;}
      if(i===selected){
        if(lv===2){
          const o=tiles[i];
          o.turn=(o.turn+1)%4;o.spin=1;o.from=i;
        }
      }else{
        [tiles[i],tiles[selected]]=[tiles[selected],tiles[i]];
        tiles[i].from=selected;tiles[selected].from=i;
      }
      selected=-1;anim=.22;
    }
    g.step=function(dt,k){
      g.t+=dt;
      if(anim>0){
        anim=Math.max(0,anim-dt);
        if(!anim)tiles.forEach((o,i)=>{o.from=i;o.spin=0;});
      }
      if(count()===n*n)solved+=dt;
      if(solved>1.7 || (!solved && g.t>=limit)){
        g.win=!!solved;g.done=true;g.points=Math.round(count()*1000/(n*n));
        g.result=count()+"조각을 맞췄어요. "+card.fact;return;
      }
      if(solved || anim || !k.click)return;
      const {x,y,w,d}=board(),p=k.click;
      if(p.x>610 && p.y>h-(h>950?126:76)){preview=g.t+2;selected=-1;return;}
      if(preview>g.t)return;
      const a=Math.floor((p.x-x)/w),b=Math.floor((p.y-y)/d);
      if(a>=0 && a<n && b>=0 && b<n)pick(b*n+a);
      else selected=-1;
    };
    g.bot=function(noise){
      if(preview>g.t || solved || anim || (think-=1/60)>0)return {};
      think=noise?.85+rng()*.85:.43;
      let i=selected<0?tiles.findIndex((o,j)=>!correct(o,j)):tiles[selected].id;
      if(i<0)return {};
      if(noise && rng()<.055)i=Math.floor(rng()*tiles.length);
      return {click:center(i)};
    };
    g.draw=function(v){
      h=v.h;
      const {x,y,w,d}=board(),c=v.c,z=h>950?1.6:1;
      const im=MissionKit.image("gate_gongju");
      v.back("gate_gongju");v.box(0,0,900,h,"#102439df");
      v.hud("복원  "+count()+" / "+tiles.length+"     ·     "+Math.max(0,Math.ceil(limit-g.t))+"초");
      if(!im.ok)return;
      // 아래쪽의 단색 흙바닥은 덜어 내고 강과 성벽을 함께 담는다.
      const sw=im.width*.64/n,sh=im.height*.76/n,offset=im.width*.165;
      if(preview>g.t || solved>.25){
        c.drawImage(im,offset,0,sw*n,sh*n,x,y,w*n,d*n);
        v.label(solved?"풍경 복원 완료!":"원본을 기억해요   "+Math.ceil(preview-g.t),450,h-43*z,28*z);
        return;
      }

      const drawTile=(o,i)=>{
        const p=center(i),a=center(o.from),ease=(anim/.22)**2;
        const focus=i===selected;
        c.save();c.translate(p.x+(a.x-p.x)*ease,p.y+(a.y-p.y)*ease);
        v.box(-w/2+1,-d/2+1,w-2,d-2,focus?"#ffe056":correct(o,i)?"#73efd1":"#392d2b");
        c.save();c.scale(w-10,d-10);
        c.rotate((o.turn-o.spin*ease)*Math.PI/2);
        c.drawImage(im,offset+o.id%n*sw,Math.floor(o.id/n)*sh,sw,sh,-.5,-.5,1,1);
        c.restore();
        if(!lv){
          v.box(6-w/2,6-d/2,50,48,"#182738de");
          v.label(o.id+1,31-w/2,30-d/2,30);
        }
        c.restore();
      };
      tiles.forEach((o,i)=>{if(o.from===i)drawTile(o,i);});
      tiles.forEach((o,i)=>{if(o.from!==i)drawTile(o,i);});
      const info=["번호 순서로 두 조각을 교환","두 조각을 눌러 교환","같은 조각 두 번은 회전"][lv];
      v.label(info,310,h-43*z,24*z);
      v.box(618,h-74*z,260,62*z,"#35776d");
      v.label("원본 보기",748,h-43*z,26*z,"#fff4be");
    };
    return g;
  });
})();
