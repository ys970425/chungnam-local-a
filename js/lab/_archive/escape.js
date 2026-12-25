/* 금산 · 인삼 상인의 비밀 창고 */
(function(){
  "use strict";
  const card = {
  "extraGame": true,
  "soft": "geumsan",
  "title": "인삼 상인의 비밀 창고",
  "icon": "v10_fp_chest",
  "rule": "수삼·백삼·홍삼을 찾아 창고 자물쇠를 열어요!",
  "how": "금산 인삼·약초 시장의 작은 방에 갇혔어요. 수삼, 백삼, 홍삼을 찾아 설명 카드를 맞추고, 상자 문양과 자물쇠를 풀어 문을 열어요. 30초가 지나면 힌트가 열려요.",
  "fact": "수삼은 말리지 않은 인삼, 백삼은 익히지 않고 말린 인삼, 홍삼은 쪄서 말린 인삼이에요.",
  "source": "helpy/7차/방탈출_금산_글.md · 사실확인_새게임.md 4·5 (금산군 문화관광 인삼종류·인삼약령시장)",
  "steps": [
    [
      "tap",
      "상자 조사"
    ],
    [
      "tap",
      "설명 짝 맞추기"
    ],
    [
      "tap",
      "번호 누르기"
    ]
  ],
  "items": [
    [
      "v12_rg_ginseng",
      "인삼"
    ],
    [
      "v10_fp_chest",
      "문양"
    ],
    [
      "v10_cr_key",
      "자물쇠"
    ]
  ]
};
  LabKit.playfield("escape",card,"v10_fp_chest v12_rg_ginseng v10_cr_key bg_cheonan_bakery v12_rg_crate_1 v10_gi_star v10_cr_lotus v10_gi_coin v10_cr_lily_small v10_gi_bojagi",function(lv,rng){
    let targets=[];
    function button(v,id,x,y,w,h,label,active=false,size=26){
      const c=v.c;
      c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,14);
      c.fillStyle=active?"#9c501d":"#192846ed";c.fill();
      c.lineWidth=active?5:3;c.strokeStyle=active?"#fff588":"#edc885";c.stroke();
      if(label)v.label(label,x,y,size,active?"#fff39a":"#fff8ec");
      targets.push({id,x,y,w,h});
    }
    function hit(p){
      if(!p)return null;
      const b=targets.find(b=>Math.abs(p.x-b.x)<=b.w/2 && Math.abs(p.y-b.y)<=b.h/2);
      return b?b.id:null;
    }
    function shuffle(a){
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }

    const g={t:0},limit=[180,150,120][lv],num=3+lv;
    const loot=shuffle(Array.from({length:12},(_,i)=>i<num?"v12_rg_ginseng":["v10_gi_coin","v10_gi_bojagi","v10_cr_key"][i%3]));
    const pairs=[["수삼","말리지 않은 인삼"],["백삼","익히지 않고 말린 인삼"],["홍삼","쪄서 말린 인삼"]];
    const signs=["v10_gi_star","v10_cr_lotus","v10_gi_coin","v10_cr_lily_small","v10_cr_key"].slice(0,num);
    const order=shuffle(signs.map((_,i)=>i)),nums=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,num);
    const right=shuffle([0,1,2]),seen=new Set(),matched=new Set(),collected=new Set();
    let phase=0,start=0,chosen=-1,input="",hint=false,notice="",until=0,next=2,penalty=0;
    const code=order.map(i=>nums[i]).join("");
    function stage(){phase++;start=g.t;hint=false;chosen=-1;notice="";until=0;}
    function wrong(){
      notice="다시 살펴보세요";until=g.t+1;penalty+=lv+1;
    }
    function act(id){
      if(id==="hint" && g.t-start>=30){hint=true;return;}
      if(typeof id!=="number" || id<0)return;
      if(!phase){
        if(seen.has(id))return;
        seen.add(id);
        if(loot[id]==="v12_rg_ginseng")collected.add(id);
        if(collected.size===num){collected.clear();stage();}
      }else if(phase===1){
        if(id<3){if(!matched.has(id))chosen=id;}
        else if(chosen!==-1 && !matched.has(right[id-3])){
          if(right[id-3]===chosen){matched.add(chosen);chosen=-1;}
          else wrong();
          if(matched.size===3)stage();
        }
      }else if(phase===2){
        if(id===order[collected.size])collected.add(id);
        else if(!collected.has(id))wrong();
        if(collected.size===num)stage();
      }else{
        if(id===0){input=input.slice(0,-1);return;}
        input+=id;
        if(input===code)stage();
        else if(input.length===num){input="";wrong();}
      }
    }
    g.step=function(dt,key){
      g.t+=dt;
      act(key.action===undefined?hit(key.click):key.action);
      if(phase===4 || g.t+penalty>=limit){
        g.done=true;g.win=phase===4;g.points=g.win?Math.max(700,1000-penalty*6):phase*180;
        g.result=(g.win?"문이 열리고 금산 인삼·약초 시장으로 나왔어요! ":"시간이 다 됐어요. ")+card.fact;
      }
    };
    // 가려진 인삼은 위치를 읽지 않고 왼쪽부터 한 칸씩 조사한다.
    g.bot=function(noise){
      if(g.t<next)return {};
      next=g.t+(noise?3+rng()*3:2.5);
      let a;
      if(!phase)a=loot.findIndex((_,i)=>!seen.has(i));
      if(phase===1)a=chosen<0?[0,1,2].find(i=>!matched.has(i)):3+right.indexOf(chosen);
      if(phase===2)a=order[collected.size];
      if(phase===3)a=+code[input.length];
      if(noise && phase && rng()<0.13)a=phase===3?1+Math.floor(rng()*9):Math.floor(rng()*3);
      return {action:a};
    };
    g.draw=function(v){
      const h=v.h,z=h>950?1.32:1,p=Math.min(phase,3);
      targets=[];v.back("bg_cheonan_bakery");v.box(0,0,900,h,"#36193266");
      v.hud((p+1)+" / 4     "+["숨은 인삼","설명 카드","상자 문양","자물쇠"][p]+"     "+Math.max(0,Math.ceil(limit-g.t-penalty))+"초",0);
      const help=["다음 상자는 "+(loot.findIndex((x,i)=>x==="v12_rg_ginseng"&&!seen.has(i))+1)+"번","말리지 않은 것, 말린 것, 쪄서 말린 것을 구별하세요","빛나는 상자부터 눌러요","비밀번호  "+code];
      const prompt=["상자를 열어 인삼 찾기   "+collected.size+" / "+num,"설명 카드 짝 맞추기: 왼쪽을 고르고 오른쪽 짝을 눌러요","위 문양 차례로 상자를 열어요","문양 순서대로 숫자를 눌러요"];
      v.box(25,h*0.125,850,h*0.11,"#341f24de");
      v.label(until>g.t?notice:hint?help[p]:prompt[p],450,h*0.18,26*z,"#ffecac");
      if(!p){
        loot.forEach((img,i)=>{
          const x=150+i%4*200,y=h*(0.36+0.19*Math.floor(i/4));
          button(v,i,x,y,175,h*0.17,"",collected.has(i));
          v.pic(seen.has(i)?img:"v12_rg_crate_1",x,y,Math.min(135,h*0.146));
          v.label(String(i+1),x-60,y-h*0.045,21*z);
        });
      }else if(p===1){
        v.label("안내판: "+card.fact,450,h*0.845,17*z,"#fff6cf");
        pairs.forEach((a,i)=>{
          const y=h*(0.36+i*0.19);
          button(v,i,235,y,400,h*0.14,(matched.has(i)?"✓ ":"")+a[0],chosen===i||matched.has(i),24*z);
          button(v,i+3,665,y,400,h*0.14,(matched.has(right[i])?"✓ ":"")+pairs[right[i]][1],matched.has(right[i]),24*z);
        });
      }else{
        order.forEach((i,j)=>v.pic(signs[i],450+(j-(num-1)/2)*96,h*0.31,48*z,48*z));
        signs.forEach((im,i)=>{
          const x=450+(i-(num-1)/2)*160,y=h*(p===2?0.56:0.435);
          if(p===2){
            button(v,i,x,y,148,h*0.26,"",collected.has(i)||hint&&i===order[collected.size]);
            v.pic("v10_fp_chest",x,y+14,118);
          }
          v.pic(im,x-22,y-(p===2?36:0),48*z,48*z);
          if(p===3||collected.has(i))v.label(String(nums[i]),x+33,y,32*z);
        });
        if(p===3){
          v.label(input.padEnd(num,"_").split("").join("  "),450,h*0.54,33*z);
          for(let i=0;i<10;i++)button(v,(i+1)%10,130+i%5*160,h*(0.65+Math.floor(i/5)*0.125),142,h*0.106,i===9?"지우기":String(i+1),false,26*z);
        }
      }
      const left=Math.max(0,Math.ceil(start+30-g.t));
      button(v,"hint",450,h*0.92,350,54*z,left?"힌트까지 "+left+"초":"힌트 보기",!left,24*z);
    };
    return g;
  });
})();
