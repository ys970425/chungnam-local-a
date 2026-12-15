# 홍성 미션 자료를 6차 틀에 맞게 바꿈(한 번 쓰는 도구)
import io, os, re
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "missions.js")
t = io.open(p, encoding="utf-8").read()
a = t.index("window.MISSIONS.hongseong")
seg = t[a:]
# 1판: catch → seashoot (config 블록 통째로)
s1 = seg.index('      title: "남당항 그물",')
f1 = seg.index('      fact: "홍성 남당항', s1)
seg = seg[:s1] + '''      title: "남당항 바다 지키기",
      howto: "배를 움직여요. 물대포 물은 저절로 나가요. 쓰레기는 물로 치우고, 해파리는 물로 밀어내고, 대하·새조개는 배로 받아 그물에 담아요!",
      template: "seashoot",
      factImgs: ["daeha", "saejogae", "boat"],
      config: { durationSec: 60 },
''' + seg[f1:]
s2 = seg.index('      template: "stack",')
f2 = seg.index('      fact: "광천 토굴새우젓', s2)
seg = seg[:s2] + '''      template: "stack",
      factImgs: ["jar_3", "jar_4", "bg_hongseong_cave"],
      config: { durationSec: 80 },
''' + seg[f2:]
seg = seg.replace('howto: "항아리 블록을 돌리고 옮겨 토굴 한 줄을 가득 채워요. 여러 줄을 한꺼번에 채우면 점수가 더 커요!"',
                  'howto: "항아리 블록을 돌리고(↑) 옮겨(←→) 한 줄을 가득 채워요. 다음 블록을 보고, C로 보관할 수 있어요. 점점 빨라져요!"', 1)
s3 = seg.index('      template: "runner",')
f3 = seg.index('      fact: "홍성 사람들은', s3)
seg = seg[:s3] + '''      template: "runner",
      factImgs: ["cow_run_1", "hay", "fence"],
      config: { durationSec: 60 },
''' + seg[f3:]
seg = seg.replace('howto: "소가 저절로 달려요. 울타리와 건초 더미가 오면 뛰어넘어요! 길게 누르면 더 높이 뛰어요."',
                  'howto: "소가 저절로 달려요. 울타리·건초 더미는 뛰어넘고 웅덩이도 조심! 길게 누르면 더 높이 뛰어요. 점점 빨라져요."', 1)
seg = seg.replace('  panoramaBg: "bg_hongseong",', '  panoramaBg: "gate_hongseong",', 1)
t = t[:a] + seg
io.open(p, "w", encoding="utf-8", newline="").write(t)
print("ok")
