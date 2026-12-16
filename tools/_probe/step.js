/* 판을 #ff 만큼 당긴 뒤 주소의 st=초 만큼 더 돌리고 멈춤(찍기용) */
await sleep(1500);win.requestAnimationFrame=function(){return 0};await sleep(100);
var s=+((win.location.search.match(/st=([\d.]+)/)||[])[1]||2),i;for(i=0;i<s*60;i++)win.MissionKit._fn(1/60);await sleep(300);return 'ok';
