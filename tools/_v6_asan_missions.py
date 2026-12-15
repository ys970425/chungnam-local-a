# 아산 미션 자료의 틀 설정을 6차 틀에 맞게 바꿈(한 번 쓰는 도구)
import io, os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "missions.js")
t = io.open(p, encoding="utf-8").read()
reps = [
 ('  panoramaBg: "bg_asan",', '  panoramaBg: "gate_asan",'),
 ('''      howto: "토끼가 김 구름을 밟으면 저절로 튀어 올라요. ◀ ▶ 로 움직여 온양행궁까지 올라가요. 물방울은 보너스!",
      template: "jump",
      factImgs: ["asan_hotspring", "asan_steam", "asan_bucket"],
      config: {
        durationSec: 75,
        goal: 7000,
        goalName: "온양행궁",
        bg: "bg_asan",
        poolImg: "asan_hotspring",
        dropImg: "asan_waterdrop",
        steamImg: "asan_steam"
      },''', '''      howto: "토끼가 김 구름을 밟으면 저절로 튀어 올라요. ◀ ▶ 로 움직여 높이높이! 10초 뒤부터 김 구름이 작아지고 움직여요.",
      template: "jump",
      factImgs: ["hotspring", "steam_big", "steam_small"],
      config: { durationSec: 60 },'''),
 ('''      template: "maze",
      factImgs: ["asan_stonewall", "asan_thatched_house", "asan_straw_rope"],
      config: {
        durationSec: 75,
        straw: 5,
        bg: "bg_asan",
        wallImg: "asan_stonewall",
        itemImg: "asan_straw_rope",
        goalImg: "asan_thatched_house"
      },''', '''      template: "maze",
      factImgs: ["stonewall", "thatch_roof", "straw_gold"],
      config: { durationSec: 75, straw: 6 },'''),
 ('''      howto: "깃발로 바람을 보고, ◀ ▶ 로 바람 반대쪽을 겨눈 뒤 쏘기! 화살 15발, 5발마다 과녁이 멀어져요.",
      template: "archery",
      factImgs: ["asan_tile_house"],
      config: { durationSec: 80, arrows: 15, bg: "bg_asan" },''', '''      howto: "깃발로 바람을 보고, 바람 반대쪽을 겨눈 뒤 활을 놓아요(끌었다 떼기·스페이스). 바람과 손 떨림이 점점 세져요.",
      template: "archery",
      factImgs: ["target", "bow", "arrow"],
      config: { durationSec: 60 },'''),
 ('howto: "돌담길에서 볏짚을 모두 모은 뒤 초가집으로 가요. 돌아다니는 닭은 피해요!"', 'howto: "돌담길에서 볏짚을 모두 모은 뒤 초가집으로 가요. 닭은 10초 뒤 깨어나 쫓아와요!"'),
]
for a, b in reps:
    if a not in t:
        print("없음:", a[:40]); continue
    t = t.replace(a, b, 1)
io.open(p, "w", encoding="utf-8", newline="").write(t)
print("ok")
