/* 프레임을 직접 돌려 끝까지(카트·베틀처럼 실제 시계·소리 시계를 쓰는 판) */
await sleep(1800);var now=win.performance.now(),off=0;win.requestAnimationFrame=function(){return 0};await sleep(50);
var t=0,gone=false,hud='';while(t<200&&!gone){for(var i=0;i<60;i++){try{win.MissionKit._fn(1/60)}catch(e){return '오류 '+e}}t++;await sleep(20);var h=doc.querySelector('.panel.play');gone=!h;if(h&&t%15==0)log(t+'초',h.innerText.replace(/\s+/g,' ').slice(20,110))}
await sleep(2500);var p=doc.querySelector('.panel');return (gone?'끝남 ':'안 끝남 ')+t+'초 | '+p.innerText.replace(/\s+/g,' ').slice(0,70);
