await sleep(2500);
var M = win.ASSET_MANIFEST || {};
log(JSON.stringify({ fn: typeof win.v13Alias, crab: win.v13Alias && win.v13Alias("mud_tgt_crab"), m12: M["v12_mud_tgt_crab"], m13: M["v13_mud_tgt_crab"], soko: win.v13Alias && win.v13Alias("soko_box") }));
var im = win.MissionKit.image("v12_mud_tgt_crab"); await sleep(800); log("ok=" + im.ok + " w=" + im.naturalWidth);
return "";
