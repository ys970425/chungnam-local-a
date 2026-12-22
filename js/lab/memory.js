/* 무창포 갯벌 기억왕 */
(function(){
  "use strict";
  const card={
    "title": "무창포 갯벌 기억왕",
    "extraGame": true,
    "soft": "boryeong",
    "icon": "v12_mud_crab",
    "rule": "짝을 기억해 바닷물이 들어오기 전에 찾아요!",
    "how": "카드를 두 장씩 눌러요. 고급은 그림과 같은 모양의 그림자를 찾아요.",
    "fact": "보령 무창포에서는 썰물 때 바닷길이 드러나요.",
    "steps": [
      [
        "tap",
        "첫 카드 열기"
      ],
      [
        "tap",
        "다음 카드 열기"
      ],
      [
        "tap",
        "모든 짝 찾기"
      ]
    ],
    "items": [
      [
        "v12_mud_crab",
        "꽃게"
      ],
      [
        "v12_mud_shells",
        "조개껍데기"
      ],
      [
        "v12_mud_kijogae",
        "키조개"
      ]
    ]
  };
  let held=false;
  LabKit.playfield("memory",card,"v12_mud_crab v12_mud_shells v12_mud_kijogae v10_sea_fish v10_sea_sailboat v10_sea_gull_1 v12_mud_gim jellyfish v10_sea_foam gate_boryeong v10_sea_shallow",function(lv,rng){
    const g={t:0},pairs=4+2*lv,limit=[80,75,62][lv];
    const art=["v12_mud_crab","v12_mud_shells","v12_mud_kijogae","v10_sea_fish",
      "v10_sea_sailboat","v10_sea_gull_1","v12_mud_gim","jellyfish"];
    function shuffle(a){
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }
    const deck=shuffle(Array.from({length:pairs*2},(_,i)=>({
      id:art[i%pairs],shade:lv===2 && i>=pairs,done:false,flip:lv?0:1
    })));
    const preview=lv?0:5;
    let h=660,first=null,second=null,delay=0,found=0,tide=0,think=0;
    function layout(i){
      const w=Math.min(208,(h-153)/(pairs/2)*1.38),d=Math.min(223,(h-153)/(pairs/2));
      return {x:450+(i%4-1.5)*w,y:h/2+(Math.floor(i/4)+.5-pairs/4)*d,w:w-10,d:d-10};
    }
    g.step=function(dt,k){
      g.t+=dt;
      if(tide || g.t>=limit || found===pairs){
        tide+=dt;
        if(tide>2.2){
          g.done=true;g.win=found===pairs;g.points=Math.round(1000*found/pairs);
          g.result=found+"쌍을 찾았어요! "+card.fact;
        }
        return;
      }
      if(second){
        if((delay-=dt)<=0){
          if(first.id===second.id){first.done=second.done=true;found++;}
          first=second=null;
        }
      }else if(g.t>=preview && k.click){
        const item=deck.find((o,i)=>{
          const {x,y,w,d}=layout(i);
          return !o.done && o!==first && Math.abs(k.click.x-x)<w/2 && Math.abs(k.click.y-y)<d/2;
        });
        if(item){
          if(first){second=item;delay=first.id===item.id?.48:.94;}
          else first=item;
        }
      }
      for(const item of deck){
        const show=g.t<preview || item===first || item===second || item.done;
        item.flip=Math.max(0,Math.min(1,item.flip+(show?1:-1)*dt*6));
      }
    };
    const seen=new Map();
    g.bot=function(noise){
      if(tide || found===pairs)return {};
      for(const o of deck)if(o.flip===1&&!o.done)seen.set(o,o.id);
      if(second || g.t<preview || (think-=1/60)>0)return {};
      think=noise?1+rng()*.92:.68;
      const choices=deck.filter(o=>!o.done && o!==first);
      if(noise)for(const o of choices)if(rng()<.14)seen.delete(o);
      const match=choices.find(o=>seen.has(o) && (first?seen.get(o)===seen.get(first):
        choices.some(p=>p!==o && seen.get(p)===seen.get(o))));
      const chosen=match || choices.find(o=>!seen.has(o)) || choices[0];
      return {click:layout(deck.indexOf(chosen))};
    };
    const silhouettes=new Map();
    function silhouette(id){
      if(!silhouettes.has(id)){
        const im=MissionKit.image(id);
        if(!im.ok)return null;
        const canvas=document.createElement("canvas");
        canvas.width=canvas.height=112;
        const ctx=canvas.getContext("2d");
        ctx.drawImage(im,0,0,112,112);
        ctx.globalCompositeOperation="source-in";
        ctx.fillStyle="#20233b";ctx.fillRect(0,0,112,112);
        silhouettes.set(id,canvas);
      }
      return silhouettes.get(id);
    }

    g.draw=function(v){
      h=v.h;
      const z=h>950?1.3:1;
      v.back("gate_boryeong");v.box(0,0,900,h,"#142735a6");
      deck.forEach((item,i)=>{
        const {x,y,w,d}=layout(i),size=Math.min(w,d)*.8;
        const width=w*Math.abs(Math.cos(item.flip*Math.PI));
        const front=item.flip>.5,c=v.c;
        c.save();c.translate(x,y);c.scale(width/w,1);
        v.box(-w/2,-d/2,w,d,item.done?"#7adac1":"#efbb71");
        v.box(4-w/2,4-d/2,w-8,d-8,front?(item.done?"#b9ecda":"#fff3d0"):"#15546b");
        if(front){
          if(item.shade){
            const im=silhouette(item.id);
            if(im)c.drawImage(im,-size/2,-size/2,size,size);
          }else v.pic(item.id,0,0,size,size);
        }else v.label("?",0,1,Math.min(58,d*.58),"#fff3c2");
        c.restore();
      });
      v.hud("찾은 짝  "+found+" / "+pairs+"     ·     "+Math.max(0,Math.ceil(limit-g.t))+"초");
      const msg=g.t<preview?"자리를 기억해요  "+Math.ceil(preview-g.t):second?(first.id===second.id?"짝을 찾았어요!":"위치를 기억해요"):lv===2?"그림과 그림자를 한 쌍으로!":"같은 그림 두 장을 찾아요";
      v.box(0,h-66*z,900,66*z,"#122033eb");v.label(msg,450,h-33*z,27*z);
      if(tide){
        const top=h*(1-Math.min(1,tide/1.7));
        v.pic("v10_sea_shallow",450,top+h/2,900,h);
        v.pic("v10_sea_foam",450,top,920,105);
        v.box(0,h/2-48,900,96,"#112844dc");v.label("바닷물이 돌아와요!",450,h/2,36*z);
      }
    };
    return g;
  });
})();
