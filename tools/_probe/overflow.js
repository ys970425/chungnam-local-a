// 28) 게임 화면이 창보다 높은지: 문서 높이 · #stage 상자 · 아래로 삐져나온 요소들
await sleep(3000);
var d=win.document,de=d.documentElement,b=d.body,st=d.getElementById("stage"),vh=win.innerHeight;
var r=st.getBoundingClientRect(),cs=win.getComputedStyle(st);
log("창 "+win.innerWidth+"x"+vh+" 문서 높이 "+Math.max(de.scrollHeight,b.scrollHeight)+" 넘침 "+(Math.max(de.scrollHeight,b.scrollHeight)-de.clientHeight));
log("#stage top "+r.top.toFixed(1)+" 높이 "+r.height.toFixed(1)+" 아래 "+r.bottom.toFixed(1)+" padding "+cs.paddingTop+"/"+cs.paddingBottom+" min-height "+cs.minHeight+" margin "+cs.marginTop+"/"+cs.marginBottom);
log("body margin "+win.getComputedStyle(b).margin+" class "+b.className);
var out=[];d.querySelectorAll("body *").forEach(function(e){var q=e.getBoundingClientRect();if(q.bottom>vh+0.5&&q.height>0&&win.getComputedStyle(e).position!=="fixed")out.push([q.bottom.toFixed(1),e.tagName+"."+(e.className&&e.className.baseVal===undefined?e.className:"").toString().slice(0,50)+"#"+e.id]);});
out.sort(function(a,b){return b[0]-a[0]});log("아래로 넘친 것 "+out.length+": "+JSON.stringify(out.slice(0,12)));
var ch=[];for(var i=0;i<st.children.length;i++){var c=st.children[i],q=c.getBoundingClientRect();ch.push(c.tagName+"."+c.className+" "+q.top.toFixed(0)+"~"+q.bottom.toFixed(0));}
log("#stage 자식: "+ch.join(" | "));
return "";
