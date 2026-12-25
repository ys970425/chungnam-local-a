"""12-25 [23] 글자 상자 대신 있는 그림을 쓰는 코드(altArt)를 실험 게임 파일에 넣음 (Claude Code)
쓰는 법: python tools\\alt_patch.py  (이미 넣은 파일은 건너뜀)
그림을 새로 그리지 않음 — 있는 그림 ID 를 v13 이름에 이어 줄 뿐."""
import io, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORE = r'''  // 12-25 [23]: v13 그림이 오기 전에는 있는 그림으로(글자 상자 대신). 값 = 그림 ID 또는 [ID, 자를 x, y, 너비, 높이]. null = 그리지 않음(이름 글만)
  const ALT_IDS=[...new Set(Object.values(ALT).filter(Boolean).map(a=>[].concat(a)[0]))];
  function altArt(v,name,x,y,w,h,index,alpha){
    if(window.ASSET_MANIFEST["v13_"+name])return false;
    const key=(name+":"+index) in ALT?name+":"+index:name;if(!(key in ALT))return false;
    if(ALT[key]===null)return true;
    if(typeof ALT[key]==="function"){ALT[key](v,x,y,w,h,alpha);return true;}
    const a=[].concat(ALT[key]),im=window.ASSET_MANIFEST[a[0]]&&K.image(a[0]);if(!im||!im.ok)return false;
    const fw=(n,full)=>!n?full:n<=1?full*n:n,sx=a[1]||0,sy=a[2]||0,sw=fw(a[3],im.width),sh=fw(a[4],im.height),cover=/bg$/.test(name),s=cover?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh),c=v.c;
    c.save();c.globalAlpha=alpha;if(cover){c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();}
    c.imageSmoothingEnabled=s<1;c.drawImage(im,sx,sy,sw,sh,x-sw*s/2,y-sh*s/2,sw*s,sh*s);c.restore();return true;
  }
'''
DIE = 'function(v,x,y,w,h,alpha){v.c.save();v.c.globalAlpha=alpha;v.box(x-w/2,y-h/2,w,h,"#fff6dc");v.label("%s",x,y,Math.min(26,w/3),"#c06a10");v.c.restore();}'
ALTS = {
    "mosi": '{"mosi_bg":"v10_loom_bg","mosi_steps:0":null,"mosi_steps:1":null,"mosi_steps:2":null,"mosi_steps:3":null,"mosi_steps:4":null,"mosi_steps:5":null,"mosi_steps:6":null,"mosi_steps:7":"v10_loom_shuttle","mosi_steps:8":"v10_ramie_1"}',
    "birdwatch": '{"watch_bg":["v12_rg_bg_seocheon_run",0,40,600,520],"watch_mother":["v13_birds_flock",0,0,0.25,1],"watch_chick":["v13_birds_flock",0,0,0.25,1],"watch_cover":"v10_wj_hay","watch_rabbit":"v10_cr_rabbit_right"}',
    "harvest": '{"harvest_weather:0":' + (DIE % "맑음") + ',"harvest_weather:1":"v12_irr_drop","harvest_weather:2":"v10_px_cloud_1","harvest_weather:3":"v13_cy_snd_wind","harvest_weather:4":"v12_irr_field_dry","harvest_weather:5":"v12_irr_field_over",'
               '"harvest_field:0":"v12_irr_field_dry","harvest_field:1":"v12_irr_field_dry","harvest_field:2":"v12_irr_field_wet","harvest_field:3":"v12_irr_field_wet","harvest_field:4":"v12_irr_field_wet",'
               '"harvest_cards:0":"v10_irr_gate_open","harvest_cards:1":"v10_irr_gate","harvest_cards:2":"v10_irr_rock","harvest_cards:3":"v10_wj_hay","harvest_cards:4":"v10_tgt_scarecrow","harvest_cards:5":"v12_gar_sack"}',
    "memory": '{"memory_bg":function(v,x,y,w,h){const c=v.c,gr=c.createLinearGradient(0,y-h/2,0,y+h/2);gr.addColorStop(0,"#3f7f8f");gr.addColorStop(1,"#7a6448");c.fillStyle=gr;c.fillRect(x-w/2,y-h/2,w,h);},'
              '"memory_tide":function(v,x,y,w,h,alpha){const c=v.c;c.save();c.globalAlpha=.78*alpha;c.fillStyle="#2f86b8";c.fillRect(x-w/2,y-h/2,w,h);c.globalAlpha=alpha;c.fillStyle="#d8f1ff";c.fillRect(x-w/2,y-h/2,w,6);c.restore();},'
              '"memory_cards:0":"v12_mud_crab","memory_cards:1":"v12_mud_kijogae","memory_cards:2":"v12_mud_shells","memory_cards:3":"v12_mud_gim","memory_cards:4":"v12_mud_gim_bundle",'
              '"memory_cards:5":"v10_sea_gull_1","memory_cards:6":"v10_sea_fish","memory_cards:7":"v10_sea_sailboat","memory_cards:8":"v10_sea_fishboat","memory_cards:9":"jellyfish"}',
    "petals":'{"petals_bg":"v10_road_pond","petals_drop:0":"v10_cr_lotus","petals_drop:1":"v10_fx_petals","petals_drop:2":"v10_cr_lily_flower","petals_rabbit":"v10_cr_rabbit_right"}',
}
for name, alt in ALTS.items():
    p = os.path.join(ROOT, "js", "lab", name + ".js")
    s = io.open(p, encoding="utf-8").read()
    if "function altArt(" in s:
        print("건너뜀", name); continue
    head = "  function art(v,name,x,y,w,h,index=0,alpha=1){\n"
    assert s.count(head) == 1, name
    s = s.replace(head, "  const ALT=" + alt + ";\n" + CORE + head + "    if(altArt(v,name,x,y,w,h,index,alpha))return;\n")
    old = 'Object.keys(sheets).map(s=>"v13_"+s).join(" ")'
    assert s.count(old) == 1, name
    s = s.replace(old, 'Object.keys(sheets).map(s=>"v13_"+s).concat(ALT_IDS).join(" ")')
    io.open(p, "w", encoding="utf-8", newline="").write(s)
    print("넣음", name)
