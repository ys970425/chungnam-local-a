// 한우 달리기: 초·중·고 × 화면비 3가지 × 60판을 bot 으로 끝까지
await sleep(300);
var R=win.MissionTemplates.runner,rd=win.MISSIONS.hongseong.rounds[2],o=[];
['beginner','normal','hard'].forEach(function(lv){var c=Object.assign({},rd.config,rd.levels[lv]);win.MissionKit.LV=c;
 [0.5,0.9,1.25,1.6].forEach(function(ra){var bad=0,h=0,d=0,j=0,b=0,vm=0,cl=0,sc=0,fb=99;for(var i=0;i<60;i++){var p=R.plan(c,ra);if(!p.ok)bad++;h+=p.hits;d+=p.ducks;j+=p.jumps;b+=p.birds;vm=Math.max(vm,p.ratioMax);cl=Math.max(cl,p.clusterMax);sc+=p.score;if(p.firstBird)fb=Math.min(fb,p.firstBird)}
 log(lv+' H/W '+ra+': 못 깨는 판 '+bad+'/60, 부딪힘 '+h+', 뛰기 '+(j/60).toFixed(1)+' 숙이기 '+(d/60).toFixed(1)+' 새 '+(b/60).toFixed(1)+' 첫 새 '+fb+'초, 최고속도 '+vm+'배, 연속 '+cl+', 점수 '+Math.round(sc/60))})});return 'ok'
