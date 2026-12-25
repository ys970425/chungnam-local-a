await sleep(2500); var d=win.document, b=d.querySelector(".lang-btn"), st=b?win.getComputedStyle(b).display:"없음";
log("게임 중 언어 단추: "+st);
var p=d.querySelector(".pause-btn"); if(!p){log("일시정지 단추 없음");return "";}
p.click(); await sleep(400); var L=d.querySelector(".pause-lang"); log("메뉴 언어 단추: "+(L?L.textContent:"없음"));
if(L){L.click(); await sleep(400); log("바꾼 뒤 lang="+d.documentElement.lang+" 단추="+L.textContent+" 제목="+(d.querySelector(".pause-panel h2")||{}).textContent); L.click(); await sleep(200); log("되돌림 lang="+d.documentElement.lang);}
return "";
