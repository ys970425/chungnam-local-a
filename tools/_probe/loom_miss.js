var L=win.LabKit; for(var i=0;i<40&&!(L&&L.G);i++){await sleep(250);L=win.LabKit;}
if(!L||!L.G){log("베틀 시뮬레이션을 못 찾음");return "";}
var K=win.MissionKit,d=win.document; await sleep(1500);
log("paused="+K.paused+" waiting="+K.waiting+" veil="+!!d.querySelector(".pause-veil")+" ready="+!!d.querySelector(".ready-veil, .kit-ready, .ready"));
var G=L.G; log("첫 실뭉치 "+G.C.notes[0].t.toFixed(2)+"초");
for(var k=0;k<7;k++){await sleep(1000);log((k+1)+"초 뒤: T="+G.T.toFixed(2)+" miss="+G.cnt.miss+" paused="+K.paused);}
return "";
