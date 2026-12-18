/* 태안 · 꽃지의 비밀 사진첩 */
(function(){
  "use strict";
  const card = {
  "extraGame": true,
  "soft": "taean",
  "title": "꽃지의 비밀 사진첩",
  "icon": "v12_mud_shells",
  "rule": "사진 속 숨은 물건을 찾아요!",
  "how": "목록의 물건을 사진에서 눌러요. 확대경을 켜고 보고 싶은 곳을 누르면 두 배로 보여요. 틀리면 3초 동안 확대경을 못 써요.",
  "fact": "꽃지 앞바다의 할미바위와 할아비바위 사이로 지는 노을이 유명해요.",
  "pending": {},
  "steps": [
    [
      "tap",
      "목록 확인"
    ],
    [
      "tap",
      "확대경 켜기"
    ],
    [
      "tap",
      "숨은 물건 선택"
    ]
  ],
  "items": [
    [
      "v10_sea_gull_1",
      "갈매기"
    ],
    [
      "v12_mud_shells",
      "조개껍데기"
    ],
    [
      "v10_sea_sailboat",
      "돛단배"
    ]
  ]
};
  LabKit.playfield("hidden",card,"v12_mud_shells v10_sea_gull_1 v10_sea_sailboat gate_taean v12_mud_crab v10_gi_basket v10_bird_magpie_1 v10_cr_ducks v10_balloon_red v10_cr_key v10_gi_coin v10_fx_sparkle_gold",function(lv,rng){
    const g={t:0},total=6+lv*2,limit=[105,90,75][lv],found=new Set();
    // 꽃지 입구 원화의 하늘, 바위, 해안, 울타리, 풀숲에 맞춘 위치.
    const objects=[
      ["v10_sea_gull_1",0.44,0.137],["v12_mud_shells",0.16,0.87],
      ["v10_sea_sailboat",0.75,0.358],["v12_mud_crab",0.84,0.79],
      ["v10_gi_basket",0.327,0.514],["v10_bird_magpie_1",0.139,0.236],
      ["v10_cr_ducks",0.405,0.405],["v10_balloon_red",0.928,0.21],
      ["v10_cr_key",0.59,0.515],["v10_gi_coin",0.056,0.56]
    ].slice(0,total);
    let lens=false,zoom=null,lock=0,next=2,h=660,flash=0,last=-1;
    function layout(){return {top:(h-506)*0.58,height:506};}
    function select(i){
      lens=false;zoom=null;
      if(i<0||found.has(i)){lock=3;return;}
      found.add(i);last=i;flash=0.65;
    }
    g.step=function(dt,key){
      g.t+=dt;lock=Math.max(0,lock-dt);flash=Math.max(0,flash-dt);
      const p=key.click,area=layout();
      
      if(p){
        if(p.y>h-(h>900?142:59)){
          if(!lock){lens=!lens;zoom=null;}
        }else if(p.y>=area.top && p.y<area.top+area.height){
          const x=p.x,y=p.y-area.top;
          if(lens&&!zoom)zoom={x:Math.max(225,Math.min(675,x)),y:Math.max(126.5,Math.min(379.5,y))};
          else{
            const u=zoom?zoom.x+(x-450)/2:x,v=zoom?zoom.y+(y-253)/2:y;
            select(objects.findIndex((o,i)=>!found.has(i)&&Math.hypot(u-o[1]*900,v-o[2]*506)<[50,43,37][lv]));
          }
        }
      }
      if(found.size===total||g.t>=limit){
        g.done=true;g.win=found.size===total;g.points=Math.round(found.size/total*1000);
        g.result=found.size+"개 발견! "+card.fact;
      }
    };
    g.bot=function(noise){
      if(g.t<next)return {};
      next=g.t+(noise?4+4*rng():4);
      const i=objects.findIndex((_,i)=>!found.has(i));
      const o=objects[i];
      return {click:{x:o[1]*900+(noise&&rng()<0.22?74:0),y:layout().top+o[2]*506}};
    };
    // 원본의 투명도만 이용해 목록용 실루엣을 한 번씩 만든다.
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
      h=v.h;const area=layout(),t=area.top,c=v.c,phone=h>900;
      v.back("gate_taean");v.box(0,0,900,h,"#0d2443eb");
      c.save();c.beginPath();c.rect(0,t,900,506);c.clip();
      if(zoom){c.translate(450,t+253);c.scale(2,2);c.translate(-zoom.x,-t-zoom.y);}
      v.pic("gate_taean",450,t+253,900,506);
      objects.forEach(([id,x,y],i)=>{
        if(!found.has(i))v.pic(id,x*900,t+y*506,[65,52,41][lv],null,[1,0.94,0.84][lv]);
        else if(last===i&&flash)v.pic("v10_fx_sparkle_gold",x*900,t+y*506,110-80*flash,null,flash/0.65);
      });
      c.restore();
      const rows=phone?2:1,cols=Math.ceil(total/rows);
      objects.forEach(([id],i)=>{
        const x=450+(i%cols-(cols-1)/2)*Math.min(146,842/cols);
        const y=t-(phone?75+114*Math.floor(i/cols):31);
        if(found.has(i))v.label("✓",x,y,phone?52:30,"#83f6ab");
        else{
          if(lv===2){
            const box=phone?100:48,im=silhouette(id);
            v.box(x-box/2,y-box/2,box,box,"#fff1ce");
            if(im)c.drawImage(im,x-box/2,y-box/2,box,box);
          }else v.pic(id,x,y,phone?92:46,phone?88:44);
        }
      });
      const z=phone?1.45:1;
      v.label("꽃지 사진첩     "+found.size+" / "+total+"     "+Math.max(0,Math.ceil(limit-g.t))+"초",450,Math.max(16,(t-(phone?218:56))/2),22*z,"#fff1b4");
      const by=h-(phone?82:34);
      if(phone)v.label("그림에서 위 물건을 찾아보세요",450,(by+t+506)/2,30);
      v.box(165,by-24*z,570,48*z,lock?"#663945":"#166768");
      v.label(lock?"확대경 대기 "+Math.ceil(lock)+"초":zoom?"확대 끝내기":lens?"확대할 곳을 눌러요":"확대경  ×2",450,by,23*z);
    };
    return g;
  });
})();
