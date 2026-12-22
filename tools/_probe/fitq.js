await sleep(2500); var d=win.document, b=d.querySelector(".win10 .win-body"), r=b.getBoundingClientRect(), out=[];
out.push("body h="+Math.round(r.height)+" client="+b.clientHeight+" scroll="+b.scrollHeight+" top="+Math.round(r.top));
[].slice.call(b.children).forEach(function(k){var q=k.getBoundingClientRect(); out.push(k.className+" zoom="+k.style.zoom+" top="+Math.round(q.top)+" h="+Math.round(q.height));});
var p=d.querySelector(".win10"); out.push("panel h="+Math.round(p.getBoundingClientRect().height)+" cs.height="+getComputedStyle(p).height+" maxh="+getComputedStyle(p).maxHeight);
return out.join("\n");
