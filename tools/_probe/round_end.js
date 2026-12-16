/* 지역 판을 가상 시간으로 끝까지 흐르게 두고 판이 끝나 다음 화면으로 가는지, 오류가 없는지 봄. 주소 #m=round1&bot=1 */
var t0=Date.now(),gone=false;await sleep(1500);
while(Date.now()-t0<170000&&!gone){await sleep(500);gone=!doc.querySelector('.panel.play')}
var t=Math.round((Date.now()-t0)/1000);await sleep(2500);var p=doc.querySelector('.panel');return (gone?'끝남 ':'안 끝남 ')+t+'초 | '+(p?p.innerText.replace(/\s+/g,' ').slice(0,70):'판 없음');
