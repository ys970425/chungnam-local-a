/* 실험 게임을 진짜 입력(키보드·포인터)만으로 끝까지 해 봄. 사람 흉내: 늦은 반응·흔들리는 손·가끔 실수. python tools/lab_full.py 게임 */
await sleep(1500);
win.requestAnimationFrame=function(){return 0};await sleep(100);   // 화면 루프는 멈추고 아래 go() 로만 시간을 보냄
var KK=win.MissionKit,L=win.LabKit,g=(win.location.search.match(/[?&]g=(\w+)/)||[])[1],sk=+((win.location.search.match(/sk=([\d.]+)/)||[])[1]||1),rnd=L.rng(sk*100|0);
var c=doc.querySelector('.kit-canvas'),n=0,log2=[];
function done(){return doc.querySelector('.big-score')}
function hud(){return [].map.call(doc.querySelectorAll('.hud-text'),function(e){return e.textContent}).join(' | ')}
async function go(sec){for(var i=Math.round(sec*60);i-->0&&!done();){if(!KK.paused)KK._fn(1/60);if(++n%60===0)await sleep(1000);if(n%10===0&&doc.querySelector('.kit-canvas'))c.getContext('2d').getImageData(0,0,1,1)}}
function pe(t,x,y){var r=c.getBoundingClientRect();c.dispatchEvent(new win.PointerEvent(t,{bubbles:true,pointerId:1,clientX:r.left+x*r.width,clientY:r.top+y*r.height}))}
function key(k,d){doc.dispatchEvent(new win.KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}))}
function near(){return (rnd()+rnd()+rnd()-1.5)/1.5}   // -1~1 가운데가 많은 흔들림
var last='';
if(g==='lily'){var AR={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'},hit=[];while(!done()&&n<60*100){var G=L.G,real=G.go,w=null;G.go=function(d){w=d;return true};if(!G.over)G.bot();G.go=real;if(w){key(AR[w],1);key(AR[w],0)}var h0=G.hearts,r0=G.r,k0=G.lane(G.r).k;await go((0.3+rnd()*0.2)*sk);if(G.hearts<h0)hit.push(Math.round(G.T)+'초 '+r0+'→'+G.r+'칸 '+G.lane(G.r).k);last=G.best+'칸 하트 '+G.hearts+' 열쇠 '+G.keys+' 시간 '+G.T.toFixed(0)}log('다친 곳:',hit.join(', '))}
if(g==='shop'){var X={garlic:0.1,peeled:0.24,braid:0.38},wrong=0;async function drag(x,y,x1,y1){pe('pointerdown',x,y);for(var q=1;q<=6;q++){pe('pointermove',x+(x1-x)*q/6,y+(y1-y)*q/6);await go(0.06*sk)}pe('pointerup',x1,y1);await go(0.18*sk)}
while(!done()&&n<60*110){G=L.G;var b=-1;G.slots.forEach(function(q,i){if(q&&!q.out&&!(q.in>0)&&(b<0||q.left<G.slots[b].left))b=i});if(b<0){await go(0.2);continue}var o=G.slots[b];await go(0.5*sk);for(var k in o.need)for(var i=0;i<o.need[k];i++){var kk=k;if(rnd()<0.04*sk){kk='garlic';}await drag(X[kk],0.84,0.665,0.84)}if(['garlic','peeled','braid'].some(function(q){return(G.basket[q]||0)!==(o.need[q]||0)})){wrong++;key('Backspace',1);key('Backspace',0);await go(0.4);continue}await drag(0.875,0.84,0.665,0.84);await drag(0.665,0.84,0.22+0.28*b,0.6);last='판 손님 '+G.served+' 떠난 손님 '+G.lost+' '+G.coins+'냥 잘못 담음 '+wrong}}
if(g==='water'){await go(0.1);var t0=0,np=0,redo=0,cur=null;while(!done()&&n<60*110){G=L.G;if(G!==cur){if(cur)log2.push((np)+'번 '+((n-t0)/60).toFixed(0)+'초(다시 그음 '+redo+')');cur=G;np++;t0=n;redo=0;await go(2.5*sk)}if(G.done){await go(0.2);continue}
 var ord=G.pi===4?[0,2,1]:G.p.sol.map(function(_,i){return i}),k=ord.findIndex(function(f){return G.f[f].n<G.need});if(k<0){await go(0.2);continue}
 key('Backspace',1);key('Backspace',0);var st=[[]];G.p.sol[k].forEach(function(p){if(p)st[st.length-1].push(p);else st.push([])});var J=1.6*sk;for(var a=0;a<st.length;a++){var P=st[a].map(function(p){return [p[0]+near()*J,p[1]+near()*J]});pe('pointerdown',P[0][0]/100,P[0][1]/100);for(i=1;i<P.length;i++)for(var q=1;q<=12;q++){pe('pointermove',(P[i-1][0]+(P[i][0]-P[i-1][0])*q/12)/100,(P[i-1][1]+(P[i][1]-P[i-1][1])*q/12)/100);await go(0.04*sk)}pe('pointerup',0.5,0.5)}
 var f=G.f[ord[k]],b0=f.n,t1=n;await go(2.5);while(!done()&&L.G===G&&f.n<G.need&&n-t1<60*14){b0=f.n;await go(1.2);if(f.n===b0)break}if(f.n<G.need)redo++;last=np+'번째 문제 '+G.f.map(function(f){return f.n}).join('/')}log(log2.join(' · '))}
if(g==='loom'){G=L.G;var N=G.C.notes;N.forEach(function(q){q.e=near()*0.11*sk;q.sk=rnd()<0.03*sk});while(!done()&&n<60*80){await go(1/60);var t=G.T;N.forEach(function(q){if(q.sk||q.p2===2)return;if(!q.p2&&t>=q.t+q.e){q.p2=1;key('dfjk'[q.l],1);q.u=t+(q.d?q.d+near()*0.1:0.07)}else if(q.p2===1&&t>=q.u){q.p2=2;key('dfjk'[q.l],0)}});last=JSON.stringify(G.cnt)+' 최고 연속 '+G.best}}
await go(0.1);await sleep(2500);
log(g,win.Level?win.Level.get():'','솜씨',sk,'→',last,'· 끝',!!done(),(done()||{}).textContent||hud(),'· '+(n/60).toFixed(0)+'초');return '';
