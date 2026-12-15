await sleep(1500);
var KK=win.MissionKit;async function go(ms){for(var n=Math.round(ms/16.7);n-->0;){if(!KK.paused)KK._fn(1/60);if(n%6==0)doc.querySelector(".kit-canvas").getContext("2d").getImageData(0,0,1,1)}await sleep(1)}
await go(50);
var c=doc.querySelector('.kit-canvas'),g=(win.location.search.match(/g=(\w+)/)||[])[1];
function hud(){return [].map.call(doc.querySelectorAll('.hud-text'),function(e){return e.textContent}).join(' | ')}
function pe(t,x,y){var r=c.getBoundingClientRect();c.dispatchEvent(new win.PointerEvent(t,{bubbles:true,pointerId:1,clientX:r.left+x*r.width,clientY:r.top+y*r.height}))}
function key(k,d){doc.dispatchEvent(new win.KeyboardEvent(d?'keydown':'keyup',{key:k,bubbles:true}))}
var a=hud();
if(g==='kart'||g==='lily'||g==='fort'){for(var i=0;i<8;i++){key(i%3?'ArrowUp':'ArrowRight',1);await go(300);key(i%3?'ArrowUp':'ArrowRight',0);await go(60)}}
if(g==='mud')for(i=0;i<5;i++){pe('pointermove',0.3+i*0.1,0.5);pe('pointerdown',0.3+i*0.1,0.5);await go(300+i*150);pe('pointerup',0.3+i*0.1,0.5);await go(1200)}
if(g==='walljump')for(i=0;i<14;i++){key(' ',1);key(' ',0);await go(230)}
if(g==='shop'){var G=win.LabKit.G,X={garlic:0.1,peeled:0.24,braid:0.38};for(var m=0;m<2;m++){await go(1500);var sl=G.slots.findIndex(function(q){return q&&!q.out}),o=G.slots[sl];for(var k in o.need)for(i=0;i<o.need[k];i++){pe('pointerdown',X[k],0.84);for(var q=1;q<6;q++)pe('pointermove',X[k]+(0.665-X[k])*q/5,0.84);pe('pointerup',0.665,0.84);await go(150)}pe('pointerdown',0.875,0.84);pe('pointerup',0.875,0.84);await go(200);log('바구니',JSON.stringify(G.basket),'주문',JSON.stringify(o.need),'싼',G.wrapped,'자리',sl);pe('pointerdown',0.665,0.84);pe('pointermove',0.22+0.28*sl,0.6);pe('pointerup',0.22+0.28*sl,0.6);await go(1300)}}
if(g==='fort'){G=win.LabKit.G;log('자리',G.x.toFixed(2),G.y.toFixed(2),'보는 쪽',G.a.toFixed(2))}
if(g==='water'){pe('pointerdown',0.57,0.45);for(i=1;i<=12;i++)pe('pointermove',0.57-0.23*i/12,0.45+0.21*i/12);pe('pointerup',0.34,0.66);await go(6000)}
if(g==='loom')for(i=0;i<40;i++){var k='dfjk'[i%4];key(k,1);await go(90);key(k,0)}
var b=hud(); log(g,'처음:',a,' → 조작 뒤:',b);
key('p',1);await sleep(200);var pz=!!doc.querySelector('.pause-veil'),h1=hud();await go(1500);var same=h1===hud();doc.querySelector('.pause-go').click();await sleep(200);
log('  멈춤',pz,'멈춘 동안 그대로',same,'다시 시작',!doc.querySelector('.pause-veil'));
doc.querySelector('.force-next').click();await sleep(400);log('  건너뛰기 →',doc.body.getAttribute('data-scr'),(doc.querySelector('.big-score')||{}).textContent);return '';
