/* 12-25: 코덱스 게임이 부르는 v13_ 이름 중 그림이 아직 없는 것 → 이미 있는 맞는 그림으로 잇기(사용자 지시 4)
 * 게임의 art(v,이름,…)가 v13_<이름> 이 manifest 에 없으면 여기 [그림 ID, 칸 수] 를 씀. v13 그림이 오면 저절로 v13 을 씀.
 * 여기 없는 이름은 그대로 이름 자리표시(docs/보고서.md "아직 그림 없는 이름" 표). */
window.V13_ALIAS = {
  // 보령 진흙 과녁: 12차 그림 그대로
  mud_tgt_crab: ["v12_mud_tgt_crab", 1],
  mud_tgt_kijogae: ["v12_mud_tgt_kijogae", 1],
  mud_tgt_gim: ["v12_mud_gim", 1],
  // 금산 인삼 상자 배달(소코반): 상자 = 인삼 상자, 바닥 = 창고 바닥, 배달원 = 기준 토끼
  soko_box: ["v12_rg_crate_2", 1],
  soko_floor: ["v10_tex_floor", 1],
  soko_player: ["v10_wj_rabbit_stand", 1],
  // 보령 바닷속: 그물
  dive_net: ["v12_gf_net", 1],
  // 부여 꽃잎: 꽃잎·토끼
  petals_drop: ["v10_fx_petals", 1],
  petals_rabbit: ["v10_cr_rabbit_right", 1]
};
/* 게임의 art() 가 부름: 있으면 [id, count], 없으면 null */
window.v13Alias = function (name) {
  var M = window.ASSET_MANIFEST || {};
  if (M["v13_" + name]) return null;
  var a = (window.V13_ALIAS || {})[name];
  return a && M[a[0]] ? a : null;
};
