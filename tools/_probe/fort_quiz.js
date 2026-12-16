/* 우물 문제 확인: 우물 앞에 세우고 → 창이 뜨는지 → 틀린 답(그 보기만 지워짐) → 맞는 답 → 우물이 사라지고 시간이 다시 가는지 */
await sleep(2500); var L=win.LabKit,P=L.G,M=L.GM,n=M.n,w=M.well[0],o=[w-1,w+1,w-n,w+n].filter(function(z){return !M.w[z]})[0];
P.x=o%n+0.5;P.y=((o/n)|0)+0.5;P.a=Math.atan2(((w/n)|0)+.5-P.y,w%n+.5-P.x);
P.x+=Math.cos(P.a)*.2;P.y+=Math.sin(P.a)*.2;
for(var i=0;i<60&&!doc.querySelector(".lab-quiz");i++){if(win.MissionKit._fn)win.MissionKit._fn(1/60);await sleep(50);}
var q=doc.querySelector('.lab-quiz');log('창 '+!!q+' 멈춤 '+win.MissionKit.paused+' 문제 '+q.querySelector('h2').textContent);
if(/shot=1/.test(win.location.search))return 'ok';
var b=[].slice.call(q.querySelectorAll('button')),r=/3곳|조선|겨울|생강|6월/;b.filter(function(e){return !r.test(e.textContent)})[0].click();log('틀림: '+q.querySelector('.lab-quiz-res').textContent);
b.filter(function(e){return r.test(e.textContent)})[0].click();log('맞음: '+q.querySelector('.lab-quiz-res').textContent);await sleep(2600);
log('창 남음 '+!!doc.querySelector('.lab-quiz')+' 멈춤 '+win.MissionKit.paused);return 'ok';
