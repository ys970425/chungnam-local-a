/* 천안 1판 방향 전환 재기: 누른 때부터 실제로 그 방향으로 칸을 옮기기까지. 앞뒤 코드 모두에서 되게 진짜 키만 쓰고, 토끼가 그려진 자리(K.spr 부름)를 봄 */
await sleep(1500);
win.requestAnimationFrame=function(){return 0};await sleep(100);
var K=win.MissionKit,pos=null,spr=K.spr;K.spr=function(c,im,x,y,w,h,o){if(o&&o.name==='rabbit_peddler')pos=[x,y+w/1.25*0.15];return spr.apply(this,arguments)};
function key(k){doc.dispatchEvent(new win.KeyboardEvent('keydown',{key:k,bubbles:true}));doc.dispatchEvent(new win.KeyboardEvent('keyup',{key:k,bubbles:true}))}
var fr=0;async function go(n){while(n-->0){if(!K.paused)K._fn(1/60);if(++fr%60===0)await sleep(1)}}
async function head(){var a=pos.slice();await go(1);var d=[pos[0]-a[0],pos[1]-a[1]];return Math.abs(d[0])>Math.abs(d[1])?(d[0]>0?'R':'L'):Math.abs(d[1])>0.01?(d[1]>0?'D':'U'):'-'}
await go(5);var one=[],two=0,n2=0,A={U:'ArrowUp',D:'ArrowDown',L:'ArrowLeft',R:'ArrowRight'};
for(var i=0;i<24;i++){ await go(20+i%14);var h=await head();if(h==='-')continue;
  var W=win.innerWidth,r=doc.querySelector('.kit-canvas').getBoundingClientRect(),t=(h==='R'||h==='L')?(pos[1]>r.height/2?'U':'D'):(pos[0]>r.width/2?'L':'R');
  key(A[t]);var c=0;while(c<40&&await head()!==t)c++;one.push(c+1) }
for(i=0;i<24;i++){ await go(20+i%14);h=await head();if(h==='-')continue;r=doc.querySelector('.kit-canvas').getBoundingClientRect();
  var a=(h==='R'||h==='L')?(pos[1]>r.height/2?'U':'D'):(pos[0]>r.width/2?'L':'R'),b={R:'L',L:'R',U:'D',D:'U'}[h];   // ㄷ자로 돌기: 옆 → 반대
  key(A[a]);await go(3);key(A[b]);var sa=0,sb=0;for(c=0;c<50&&!sb;c++){var q=await head();if(q===a)sa=1;if(sa&&q===b)sb=1}n2++;if(sb)two++; }
var s=one.slice().sort(function(x,y){return x-y});
return '한 번 꺾기(1/60초 장수): 가운데 '+s[s.length>>1]+' · 가장 늦음 '+s[s.length-1]+' · 평균 '+(s.reduce(function(x,y){return x+y},0)/s.length).toFixed(1)+' ('+s.length+'번) / 빠르게 두 번 → 둘 다 꺾임 '+two+'/'+n2;
