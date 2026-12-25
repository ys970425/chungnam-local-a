// 28) 판 안쪽 상자들의 높이·여백
await sleep(3000);
var d=win.document;
function dump(e,depth){if(depth>4)return;for(var i=0;i<e.children.length;i++){var c=e.children[i],q=c.getBoundingClientRect(),s=win.getComputedStyle(c);if(!q.height)continue;
 log("  ".repeat(depth)+c.tagName+"."+String(c.className).slice(0,40)+" "+q.top.toFixed(0)+"~"+q.bottom.toFixed(0)+" h"+q.height.toFixed(0)+" m"+s.marginTop+"/"+s.marginBottom+" p"+s.paddingTop+"/"+s.paddingBottom+(s.position!=="static"?" pos:"+s.position:""));
 dump(c,depth+1);}}
dump(d.getElementById("stage"),0);
return "";
