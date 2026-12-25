await sleep(1500);
var d = win.document, p = d.querySelector(".mission-intro .panorama-stage"), f = d.querySelector(".mission-intro .intro-foot"), b = d.querySelector(".mission-intro .btn.primary");
var r = p ? p.getBoundingClientRect() : null, q = f ? f.getBoundingClientRect() : null, s = b ? b.getBoundingClientRect() : null;
log(JSON.stringify({ w: win.innerWidth, h: win.innerHeight, img: r && [Math.round(r.width), Math.round(r.height), Math.round(r.top)], foot: q && [Math.round(q.top), Math.round(q.bottom)], btnBottom: s && Math.round(s.bottom), out: !!(s && s.bottom > win.innerHeight) }));
return "";
