/* 궁남지 꽃잎의 춤 */
(function(){
  "use strict";
  var card={
  "extraGame": true,
  "pendingFact": "궁남지에서는 여름에 연꽃축제가 열려요.",
  "soft": "buyeo",
  "title": "궁남지 꽃잎의 춤",
  "icon": "v10_cr_lotus",
  "rule": "꽃잎과 물결을 피해 6단계를 버텨요!",
  "how": "상자 안에서 방향키나 손가락으로 움직여요. 반짝이는 예고선을 보고 틈으로 빠져나가요.",
  "steps": [
    [
      "arrows",
      "네 방향 이동"
    ],
    [
      "drag",
      "상자 안에서 끌기"
    ],
    [
      "tap",
      "빈 곳으로 피하기"
    ]
  ],
  "items": [
    [
      "v10_cr_lotus",
      "꽃잎 피하기"
    ],
    [
      "v12_irr_drop",
      "물결 피하기"
    ],
    [
      "v9_heart",
      "남은 기회"
    ]
  ]
};
  LabKit.playfield("petals",card,"gate_buyeo v12_cr_water v10_cr_lotus v12_irr_drop v10_fx_sparkle_big v10_cr_rabbit_down v9_heart",function(lv,rng){
    var tau=Math.PI*2, speed=[0.19,0.25,0.33][lv],gap=[1.23,0.94,0.72][lv];
    var warning=[1.65,1.05,0.55][lv],size=[1,0.93,1.04,0.89,0.96,0.87];
    var names=["꽃비","휘어지는 바람","활짝 핀 꽃","번지는 물결","나선 춤","빛의 교차"];
    var light=["#24164e66","#49255a77","#862e5166","#042d5788","#002d3d77","#693b5966"];
    var g={t:0,x:0,y:0.28,hp:lv?3:5},phase=-1,start=0,next=0,inv=0,shots=[],field;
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
        phase=stage;shots=[];start=g.t;next=start+warning;burst=0;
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
          g.hp--;inv=1.55;return false;
        }
        return Math.abs(p.x)<0.54 && Math.abs(p.y)<0.54;
      });
      if(!g.hp || g.t>=60){
        g.done=true;g.win=g.hp>0;g.points=g.win?900+20*g.hp:Math.floor(700*g.t/60);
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
      var c=v.c,h=v.h,s=Math.max(0,phase),x=450,y=h*0.55;
      var w=Math.min(730,h*0.68)*size[s],left=x-w/2,top=y-w/2;
      field={x:x,y:y,w:w};
      v.back("gate_buyeo");v.box(0,0,900,h,light[s]);
      v.box(left-5,top-5,w+10,w+10,"#fff2bc");
      v.box(left,top,w,w,"#142543");
      v.pic("v12_cr_water",x,y,w,w,0.24);
      c.save();c.beginPath();c.rect(left,top,w,w);c.clip();
      if(g.t-start<warning){
        c.strokeStyle="#ffea94";c.lineWidth=3;c.setLineDash([9,9]);
        c.beginPath();
        for(var i=0;i<8;i++){
          var a=i*tau/8,z=left+(i+0.5)*w/8;
          if(s<2 || s===5){
            c.moveTo(z,top);c.lineTo(z,top+w);
            if(s===5){c.moveTo(left,top+z-left);c.lineTo(left+w,top+z-left);}
          }else{c.moveTo(x,y);c.lineTo(x+w*Math.cos(a),y+w*Math.sin(a));}
        }
        c.stroke();
      }
      shots.forEach(function(p){
        v.pic(["v10_cr_lotus","v12_irr_drop","v10_fx_sparkle_big"][p.kind],x+w*p.x,y+w*p.y,w*0.072);
      });
      v.pic("v10_cr_rabbit_down",x+w*g.x,y+w*g.y,w*0.083,null,inv>0&&Math.floor(inv*9)%2?0.32:1);
      c.restore();
      v.hud((s+1)+" / 6    "+names[s]+"    ·    "+Math.ceil(60-g.t)+"초",g.hp);
      if(g.t-start<warning)v.label("예고  ·  "+names[s],450,y,w*0.065,"#fff0a1");
    };
    return g;
  });
})();
