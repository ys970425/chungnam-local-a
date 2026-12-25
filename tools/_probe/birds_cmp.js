await sleep(1500);
// 서산 철새 난이도 비교: 서툰 봇(noise=1) × 씨앗 20개, 단계별 평균 점수·부딪힘·성공 수
var S=[0,1,2].map(function(){return {pts:0,hit:0,win:0};});
for(var s=1;s<=20;s++){win.LabKit.checks.birds(1,s*97).forEach(function(r){var o=S[r.lv];o.pts+=r.points;o.hit+=(r.dbg&&r.dbg.hit.length)||0;o.win+=r.ok?1:0;});}
S.forEach(function(o,lv){log("lv"+lv+" 평균점수 "+Math.round(o.pts/20)+" 평균부딪힘 "+(o.hit/20).toFixed(2)+" 성공 "+o.win+"/20");});
var p=win.LabKit.checks.birds(0);p.forEach(function(r){log("봇(정확) lv"+r.lv+" "+r.points+" 부딪힘 "+((r.dbg&&r.dbg.hit.length)||0));});
return "";
