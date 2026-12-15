// 첫 화면 그림 1px = 화면 몇 px 인지 잰 표
await sleep(4500);
var P=win.PX_SIZES,o=[];
function add(n,e,name){if(!e)return;var r=e.offsetWidth;o.push(n+' | '+P[name][0]+'x'+P[name][1]+' | '+(r/P[name][0]).toFixed(2));}
doc.querySelectorAll('.town').forEach(function(t){var id=t.dataset.region;add('mini '+id,t.querySelector('.town-mini'),'mini_'+id);add('flag '+id,t.querySelector('.town-flag'),'flag_'+id)});
add('seal',doc.querySelector('.lock-pin'),'seal_red');add('sound',doc.querySelector('#sound-btn img'),'ui_sound_on');
doc.querySelectorAll('.deco').forEach(function(d){var m=/px_(\w+)\.png/.exec(d.src)[1];add(m,d,m)});
doc.querySelectorAll('.gull').forEach(function(d){var m=/px_(\w+)\.png/.exec(d.src)[1];add(m,d,m)});
add('cloud_1',doc.querySelector('.cloud.c1'),'cloud_1');
var f=doc.querySelector('.map-board').clientWidth/1000;
['pLand','pHanji'].forEach(function(i){var n=i=='pLand'?'tex_land':'hanji_tile';o.push(n+' | '+P[n]+' | '+(doc.getElementById(i).getAttribute('width')*f/P[n][0]).toFixed(2))});
o.push('나무판 테두리 '+win.getComputedStyle(doc.documentElement).getPropertyValue('--plq-s')+' /26; 책상 '+doc.body.style.backgroundSize+' /418; 바다 '+win.getComputedStyle(doc.querySelector('.sea-cv')).width);
o.forEach(function(l){log(l)});return '끝';
