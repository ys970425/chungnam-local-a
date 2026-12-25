var d=win.document.documentElement,b=win.document.body,worst=0,info="";
for(var i=0;i<40;i++){await sleep(300);var sw=Math.max(d.scrollWidth,b.scrollWidth)-d.clientWidth,sh=Math.max(d.scrollHeight,b.scrollHeight)-d.clientHeight;
 if(sw>worst||sh>worst){worst=Math.max(sw,sh);var cv=win.document.querySelector("canvas");info="가로 넘침 "+sw+" 세로 넘침 "+sh+(cv?" 캔버스 "+cv.getBoundingClientRect().width.toFixed(0)+"×"+cv.getBoundingClientRect().height.toFixed(0)+" 왼쪽 "+cv.getBoundingClientRect().left.toFixed(0):"");}}
log("가장 많이 넘친 것: "+(info||"없음"));return "";
