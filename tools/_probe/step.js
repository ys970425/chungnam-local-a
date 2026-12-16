/* 판을 주소의 step=초 만큼 더 돌리고 멈춰 찍기(끝 연출 확인용). 헤드리스는 새 캔버스 장면을 화면에 안 올릴 때가 있어 그림으로 바꿔 덮음. &end=1 이면 판을 바로 끝냄(L.stop 이 있는 게임) */
await sleep(1500);win.requestAnimationFrame=function(){return 0};win.setTimeout=function(){return 0};await sleep(100);
if(/&end=1/.test(win.location.search))win.LabKit.stop();
var c=doc.querySelector('.kit-canvas'),s=+((win.location.search.match(/&step=([\d.]+)/)||[])[1]||2),i;for(i=0;i<s*60;i++){win.MissionKit._fn(1/60);c.getContext('2d').getImageData(0,0,1,1)}
var m=doc.createElement('img'),r=c.getBoundingClientRect();m.src=c.toDataURL();m.style.cssText='position:fixed;z-index:99;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';doc.body.appendChild(m);await sleep(300);return 'ok';
