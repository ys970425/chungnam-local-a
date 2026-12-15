// 실제 포인터 이벤트로 사람처럼(흔들리며) 따라 그려 봄
await sleep(1500);
var O = win.MissionTemplates.oldflag, K = win.MissionKit, cv = doc.querySelector(".kit-canvas"), R = cv.getBoundingClientRect();
var id = K.lastFlags[0], f = K.OLD_FLAGS[id], T = O.targetCells(id);
var btn = {}; doc.querySelectorAll(".oldflag-tools .btn").forEach(b => btn[b.textContent.trim()] = b);
var W = R.width, H = R.height, kx = W/1672, ky = H/941, P = {x:262*kx,y:158*ky,w:1130*kx,h:676*ky};
var bw = Math.min(P.w*.6, P.h*.76*f.asp), bx = P.x+P.w*.665-bw/2, by = P.y+P.h*.5-bw/f.asp/2;
function ev(t,x,y){ cv.dispatchEvent(new win.PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,pointerType:"mouse",clientX:R.left+x,clientY:R.top+y})); }
function J(){ return (Math.random()-.5)*bw*0.008; }
function line(a,b){ var n=8; ev("pointerdown",a[0]+J(),a[1]+J()); for(var i=1;i<=n;i++) ev("pointermove",a[0]+(b[0]-a[0])*i/n+J(),a[1]+(b[1]-a[1])*i/n+J()); ev("pointerup",b[0],b[1]); }
var cs = bw/T.W, t0 = performance.now(), n = 0;
function fill(cls, name, wname, inset, step){ btn[name].click(); btn[wname].click();
  for (var j=inset;j<T.H;j+=step){ var run=-1; for (var i=0;i<=T.W;i++){ var on = i<T.W && T.cells[j*T.W+i]===cls; if(on&&run<0) run=i; if(!on&&run>=0){ if(i-run>inset*1.5) { line([bx+(run+inset)*cs,by+(j+.5)*cs],[bx+(i-inset)*cs,by+(j+.5)*cs]); n++; } run=-1; } } } }
fill("e", f.eumOk[0]==="b"?"파랑":"검정","보통",1,3); fill("r","빨강","보통",1,3);
fill("g", f.gwaeOk[0]==="b"?"파랑":"검정","가늘게",0,1);
var ms = performance.now()-t0;
btn["되돌리기"].click(); btn["되돌리기"].click();
await sleep(300);
btn["다 그렸어요"].click(); await sleep(1500);
return { id:id, strokes:n, ms:Math.round(ms), score: doc.querySelector(".hud6").textContent };
