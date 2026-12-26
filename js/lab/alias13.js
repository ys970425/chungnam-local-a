/* 12-25: 코덱스 게임이 부르는 v13_ 이름 중 그림이 아직 없는 것 → 이미 있는 맞는 그림으로 잇기(사용자 지시 4)
 * 게임의 art(v,이름,…)가 v13_<이름> 이 manifest 에 없으면 여기 [그림 ID, 칸 수] 를 씀. v13 그림이 오면 저절로 v13 을 씀.
 * 여기 없는 이름은 그대로 이름 자리표시(docs/보고서.md "아직 그림 없는 이름" 표). */
window.V13_ALIAS = {
  // 보령 진흙 과녁: 12차 그림 그대로
  mud_tgt_crab: ["v12_mud_tgt_crab", 1],
  mud_tgt_kijogae: ["v12_mud_tgt_kijogae", 1],
  mud_tgt_gim: ["v12_mud_gim", 1],
  // 12-25 밤 [17]: 보령 진흙 던지기 나머지 — 10·12차 그림(칸마다 다른 그림이면 [그림들], 1)
  mud_tgt_oyster: ["v12_mud_shells", 1],   // 굴 그림이 없어 조개 더미로 임시(필요그림_목록)
  mud_bg: ["v10_mud_festival_bg", 1],
  mud_bonus: ["v10_balloon_red", 1],
  mud_ball: ["v10_mud_ball", 1],
  mud_splat: ["v10_mud_splat", 1],
  mud_star: ["v12_mud_sparkle", 1],
  mud_ring: ["v10_ring_yellow", 1],
  mud_arrow: ["v12_mt_arrow_s", 1],   // 왼쪽을 보는 그림 → 게임에서 뒤집어 그림
  mud_hand: [["v10_hand_hold", "v10_hand_hold", "v10_hand_throw"], 1],
  // 금산 인삼 상자 배달(소코반): 상자 = 인삼 상자, 바닥 = 창고 바닥, 배달원 = 기준 토끼
  soko_box: ["v12_rg_crate_2", 1],
  soko_floor: ["v10_tex_floor", 1],
  soko_player: ["v10_wj_rabbit_stand", 1],
  // 보령 바닷속: 그물
  dive_net: ["v12_gf_net", 1],
  // 부여 꽃잎: 꽃잎·토끼
  petals_drop: ["v10_fx_petals", 1],
  petals_rabbit: ["v10_cr_rabbit_up", 1]   // 12-26 선생님 의견: 뒷모습
};
/* 게임의 art() 가 부름: 있으면 [id, count], 없으면 null */
window.v13Alias = function (name) {
  var M = window.ASSET_MANIFEST || {};
  if (M["v13_" + name]) return null;
  var a = (window.V13_ALIAS || {})[name];
  if (a && Array.isArray(a[0])) return a[0].every(function (id) { return M[id]; }) ? a : null;
  return a && M[a[0]] ? a : null;
};
