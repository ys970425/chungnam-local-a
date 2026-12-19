/* =========================================================
   준비 중 10곳 기획 초안 (6차 7·8단계) — 지도에서는 잠겨 있음(regions.js active:false 그대로)
   - 미리보기: index.html?preview=1 또는 관리자 켬(이 기기) → 잠긴 고장 문을 열 수 있음
   - 판 안의 그림은 모두 회색 상자 "그림 필요: 이름"(새 그림 없음). 점수는 저장하지 않음.
   - 모든 사실은 공식 누리집(시·군청, 국가유산청)에서 확인한 것만. 확인 못 한 것은 unconfirmed 에 적고 쓰지 않음.
     출처 확인: tools/check_links.py tools/link_candidates_regions.txt (주소가 열리고 본문에 낱말이 있는지)
     → docs/shots/v6_links_regions.txt
   - 자세한 기획: docs/지역기획/<시군>.md, GPT 그림 주문: docs/지역기획/<시군>_GPT.md

   한 곳 모양
   REGIONS_DRAFT.지역ID = {
     name, storyTitle, intro,
     topics: [{ title, fact(아이용 한 줄), src:[{label,url}], check:"확인함"|"확인함(제목만)" }],
     unconfirmed: ["확인 못 해서 쓰지 않은 것"],
     rounds: [3판: { title, howto, template, config, fact, quiz, grayNames(틀 그림 ID → 필요한 그림 이름), grayWords(틀 낱말 → 이 지역 낱말) }],
     more: [장소 카드: { title, text, url, src }]
   }
   ========================================================= */
window.REGIONS_DRAFT = {

  dangjin: {
    name: "당진",
    storyTitle: "당진 해맞이 마을 잔치",
    intro: "왜목마을에 해가 떠요! 해맞이 하늘을 오르고, 면천읍성 골목을 지나, 상록수 글자를 모아 보자!",
    topics: [
      { title: "왜목마을 해넘이·해맞이", fact: "당진 왜목마을에서는 해넘이·해맞이 축제가 열려요.",
        src: [{ label: "당진시 문화관광 · 왜목마을해넘이해맞이축제", url: "https://www.dangjin.go.kr/prog/tursmCn/tour/sub04_01_15/view.do?cntno=130" }], check: "확인함" },
      { title: "면천읍성", fact: "당진 면천에는 옛 성인 면천읍성이 있어요.",
        src: [{ label: "당진시 문화관광 · 면천 레트로여행", url: "https://www.dangjin.go.kr/tour/sub03_01_06.do" }], check: "확인함" },
      { title: "심훈과 필경사(광복 이전 인물)", fact: "심훈은 당진 필경사에서 소설 『상록수』를 썼어요.",
        src: [{ label: "당진시 문화관광 · 필경사", url: "https://www.dangjin.go.kr/prog/tursmCn/tour/sub02_02_05/view.do?cntno=125" },
              { label: "국가유산포털 · 당진필경사", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?pageNo=1_1_2_0&ccbaCpno=2333401070000" }], check: "확인함" }
    ],
    unconfirmed: ["면천 두견주(국가무형유산이라는 안내는 있으나 술이라 초등 3~4학년 대상에서 뺌)", "필경사를 지은 해(1932년·1934년으로 자료마다 다름 — 쓰지 않음)"],
    rounds: [
      { title: "왜목마을 해맞이 점프", template: "jump", config: { durationSec: 60 },
        howto: "구름을 밟고 높이높이 올라 해를 맞이해요. 10초 뒤부터 구름이 작아지고 움직여요.",
        fact: "당진 왜목마을에서는 해넘이·해맞이 축제가 열려요.",
        quiz: { q: "당진 왜목마을에서 열리는 축제는?", choices: ["해넘이·해맞이 축제", "머드축제", "인삼축제", "6쪽마늘축제"], answer: 0, explain: "당진 왜목마을에서는 해넘이·해맞이 축제가 열려요." },
        grayNames: { bg_asan_steam: "bg_dangjin_sunrise(해 뜨는 바다 하늘)", steam_big: "cloud_step_big", steam_small: "cloud_step_small", hotspring: "sea_wave_bottom" },
        grayWords: { "김 구름": "구름" } },
      { title: "면천읍성 골목 미로", template: "maze", config: { durationSec: 75, straw: 6 },
        howto: "읍성 골목에서 깃발을 모두 모은 뒤 성문으로 가요. 거위는 10초 뒤 깨어나 쫓아와요!",
        fact: "당진 면천에는 옛 성인 면천읍성이 있어요.",
        quiz: { q: "당진 면천에 있는 옛 성의 이름은?", choices: ["면천읍성", "해미읍성", "공산성", "부소산성"], answer: 0, explain: "당진 면천에는 옛 성인 면천읍성이 있어요." },
        grayNames: { tex_land: "tex_town_ground", stonewall: "town_wall", stone_pillar: "town_wall_post", straw_gold: "flag_small", thatch_roof: "town_gate", chicken_1: "goose_1", chicken_2: "goose_2" },
        grayWords: { "볏짚": "깃발", "초가집": "성문", "닭이 깨어났어요! 꼬꼬댁!": "거위가 깨어났어요! 꽥꽥!", "닭은": "거위는", "닭": "거위" } },
      { title: "상록수 글자 모으기", template: "inkshoot", config: { words: ["상록수", "필경사", "심훈"], durationSec: 60 },
        howto: "먹물을 뿌려 낱말에 들어가는 글자만 맞혀 모아요. 다른 글자를 맞히면 점수가 깎여요.",
        fact: "심훈은 당진 필경사에서 소설 『상록수』를 썼어요.",
        quiz: { q: "심훈이 당진 필경사에서 쓴 소설은?", choices: ["상록수", "소나기", "운수 좋은 날", "메밀꽃 필 무렵"], answer: 0, explain: "심훈은 당진 필경사에서 소설 『상록수』를 썼어요." },
        grayNames: { bg_yesan_night: "bg_dangjin_pilgyeongsa(초가 서재와 밤하늘)", ink_drop: "ink_drop", ink_splat: "ink_splat", lantern: "lantern" },
        grayWords: {} }
    ],
    more: [
      { title: "왜목마을", text: "해넘이·해맞이 축제가 열리는 바닷가 마을이에요.", url: "https://www.dangjin.go.kr/prog/tursmCn/tour/sub04_01_15/view.do?cntno=130", src: "당진시 문화관광" },
      { title: "필경사", text: "심훈이 『상록수』를 쓴 집이에요.", url: "https://www.dangjin.go.kr/prog/tursmCn/tour/sub02_02_05/view.do?cntno=125", src: "당진시 문화관광" },
      { title: "면천읍성", text: "당진 면천에 있는 옛 성이에요.", url: "https://www.dangjin.go.kr/tour/sub03_01_06.do", src: "당진시 문화관광" }
    ]
  },

  seosan: {
    name: "서산",
    storyTitle: "서산 읍성 마을 나들이",
    intro: "해미읍성 골목을 지나, 6쪽마늘 상자를 쌓고, 철새와 함께 하늘을 올라 보자!",
    topics: [
      { title: "해미읍성", fact: "서산 해미읍성은 성벽이 잘 남아 있는 옛 읍성이에요.",
        src: [{ label: "서산시 문화관광 · 서산9경", url: "https://www.seosan.go.kr/tour/contents.do?key=5972" }], check: "확인함" },
      { title: "서산 6쪽마늘", fact: "서산에서는 6쪽마늘 축제가 열려요.",
        src: [{ label: "서산시 문화관광 · 서산6쪽마늘축제", url: "https://www.seosan.go.kr/tour/contents.do?key=6099" }], check: "확인함" },
      { title: "천수만 철새", fact: "겨울이 되면 서산 천수만에 철새가 많이 찾아와요.",
        src: [{ label: "서산시 문화관광 · 서산버드랜드", url: "https://www.seosan.go.kr/tour/contents.do?key=964" }], check: "확인함" }
    ],
    unconfirmed: ["해미읍성과 관련된 종교 박해(순교) 이야기 — 지시에 따라 다루지 않음", "서산 마애여래삼존상 — 종교 유산이라 뺌"],
    rounds: [
      { title: "해미읍성 깃발 미로", template: "maze", config: { durationSec: 75, straw: 6 },
        howto: "읍성 안 골목에서 깃발을 모두 모아 성문으로 가요. 거위는 10초 뒤 깨어나 쫓아와요!",
        fact: "서산 해미읍성은 성벽이 잘 남아 있는 옛 읍성이에요.",
        quiz: { q: "서산에 있는, 성벽이 잘 남아 있는 옛 읍성은?", choices: ["해미읍성", "면천읍성", "공산성", "부소산성"], answer: 0, explain: "서산 해미읍성은 성벽이 잘 남아 있는 옛 읍성이에요." },
        grayNames: { tex_land: "tex_fortress_ground", stonewall: "fortress_wall", stone_pillar: "fortress_post", straw_gold: "flag_small", thatch_roof: "fortress_gate", chicken_1: "goose_1", chicken_2: "goose_2" },
        grayWords: { "볏짚": "깃발", "초가집": "성문", "닭이 깨어났어요! 꼬꼬댁!": "거위가 깨어났어요! 꽥꽥!", "닭은": "거위는", "닭": "거위" } },
      { title: "6쪽마늘 상자 쌓기", template: "stack", config: { durationSec: 80 },
        howto: "마늘 상자 블록을 돌리고(↑) 옮겨(←→) 한 줄을 가득 채워요. 다음 블록을 보고, C로 보관할 수 있어요. 점점 빨라져요!",
        fact: "서산에서는 6쪽마늘 축제가 열려요.",
        quiz: { q: "서산에서 축제가 열리는 특산물은?", choices: ["6쪽마늘", "인삼", "청양고추", "한산모시"], answer: 0, explain: "서산에서는 6쪽마늘 축제가 열려요." },
        grayNames: { bg_hongseong_cave: "bg_seosan_storehouse", jar_1: "garlic_box_1", jar_2: "garlic_box_2", jar_3: "garlic_box_3", jar_4: "garlic_box_4" },
        grayWords: { "토굴이 가득": "창고가 가득", "토굴 안": "창고 안", "14~15℃": "", "새우젓이 잘 익겠어요": "마늘을 잘 모았어요", "항아리": "마늘 상자" } },
      { title: "천수만 철새 하늘 오르기", template: "jump", config: { durationSec: 60 },
        howto: "구름을 밟고 철새처럼 높이 올라요. 10초 뒤부터 구름이 작아지고 움직여요.",
        fact: "겨울이 되면 서산 천수만에 철새가 많이 찾아와요.",
        quiz: { q: "겨울이 되면 서산 천수만에 많이 찾아오는 것은?", choices: ["철새", "펭귄", "북극곰", "낙타"], answer: 0, explain: "겨울이 되면 서산 천수만에 철새가 많이 찾아와요." },
        grayNames: { bg_asan_steam: "bg_seosan_bay_sky(겨울 바다 하늘·새 떼)", steam_big: "cloud_step_big", steam_small: "cloud_step_small", hotspring: "bay_water_bottom" },
        grayWords: { "김 구름": "구름" } }
    ],
    more: [
      { title: "해미읍성", text: "성벽이 잘 남아 있는 옛 읍성이에요.", url: "https://www.seosan.go.kr/tour/contents.do?key=5972", src: "서산시 문화관광 · 서산9경" },
      { title: "서산6쪽마늘축제", text: "서산의 6쪽마늘을 만나는 축제예요.", url: "https://www.seosan.go.kr/tour/contents.do?key=6099", src: "서산시 문화관광" },
      { title: "서산버드랜드", text: "천수만을 찾는 철새를 알아보는 곳이에요.", url: "https://www.seosan.go.kr/tour/contents.do?key=964", src: "서산시 문화관광" }
    ]
  },

  taean: {
    name: "태안",
    storyTitle: "태안 바닷가 모래 언덕 탐험",
    intro: "신두리 모래 언덕을 달리고, 꽃지 바다를 지키고, 바닷가 보물을 모아 보자!",
    topics: [
      { title: "신두리 해안사구", fact: "태안 신두리 해안사구는 천연기념물이에요.",
        src: [{ label: "국가유산포털 · 천연기념물 태안 신두리 해안사구", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=16%2C04310000%2C34&pageNo=1_1_1_0" }], check: "확인함(제목만)" },
      { title: "꽃지 할미·할아비 바위(전설)", fact: "꽃지 할미·할아비 바위는 명승이에요. 서로를 기다리다 바위가 되었다는 이야기가 전해져요.",
        src: [{ label: "국가유산포털 · 명승 안면도 꽃지 할미 할아비 바위", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=15%2C00690000%2C34&pageNo=1_1_1_0" },
              { label: "태안군청 오감관광 · 해수욕장(꽃지)", url: "https://taean.go.kr/prog/tursmCn/tour/sub02_03/view.do?cntno=33&contentTypeCode=TC002" }], check: "확인함" }
    ],
    unconfirmed: ["안면송(조선 왕실 목재) — 군지 페이지 주소가 다른 내용으로 열려 확인 못 함", "태안 마애삼존불 — 종교 유산이라 뺌"],
    rounds: [
      { title: "신두리 모래 언덕 달리기", template: "runner", config: { durationSec: 60 },
        howto: "토끼가 저절로 달려요. 모래 둔덕·바위를 뛰어넘어요. 길게 누르면 더 높이 뛰어요.",
        fact: "태안 신두리 해안사구는 천연기념물이에요.",
        quiz: { q: "태안 신두리 해안사구는 무엇으로 지정되었을까요?", choices: ["천연기념물", "세계문화유산", "국가무형유산", "지리적표시 특산물"], answer: 0, explain: "태안 신두리 해안사구는 천연기념물이에요." },
        grayNames: { bg_hongseong_ranch: "bg_taean_dunes", cow_run_1: "hero_run_1", cow_run_2: "hero_run_2", cow_jump: "hero_jump_side", fence: "sand_mound", hay: "beach_rock" },
        grayWords: { "울타리·건초를": "모래 둔덕·바위를" } },
      { title: "꽃지 바다 지키기", template: "seashoot", config: { durationSec: 60 },
        howto: "배를 움직여요. 물은 저절로 나가요. 쓰레기는 물로 치우고, 해파리는 밀어내고, 꽃게·조개는 배로 받아요!",
        fact: "꽃지 할미·할아비 바위는 명승이에요. 서로를 기다리다 바위가 되었다는 이야기가 전해져요.",
        quiz: { q: "꽃지 바닷가에 있는 두 바위의 이름은?", choices: ["할미·할아비 바위", "신두리 해안사구", "천장호 출렁다리", "마량리 동백나무 숲"], answer: 0, explain: "꽃지에는 할미·할아비 바위가 있고, 명승이에요." },
        grayNames: { bg_hongseong_sea: "bg_taean_kkotji_sea", daeha: "crab", saejogae: "clam" },
        grayWords: { "새조개": "조개", "대하": "꽃게" } },
      { title: "바닷가 조개껍데기 줍기", template: "orchard", config: { durationSec: 60, easySec: 10, rampSec: 40 },
        howto: "모래밭을 돌아다니며 조개껍데기를 주워요. 게는 피해요. 방향키나 화면을 눌러 움직여요.",
        fact: "꽃지 할미·할아비 바위는 명승이에요.",
        quiz: { q: "꽃지 할미·할아비 바위는 어떤 국가유산일까요?", choices: ["명승", "사적", "천연기념물", "국보"], answer: 0, explain: "꽃지 할미·할아비 바위는 명승이에요." },
        grayNames: { bg_yesan_orchard: "bg_taean_beach_top", apple: "shell", apple_gold: "shell_gold", apple_bug: "crab_walk" },
        grayWords: { "벌레 사과가 기어 와요!": "게가 걸어와요!", "앗, 벌레 사과!": "앗, 게!", "황금 사과": "황금 조개", "벌레 사과": "게", "사과": "조개껍데기" } }
    ],
    more: [
      { title: "신두리 해안사구", text: "바닷가에 넓게 펼쳐진 모래 언덕이에요.", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=16%2C04310000%2C34&pageNo=1_1_1_0", src: "국가유산청 국가유산포털" },
      { title: "꽃지 할미·할아비 바위", text: "이야기가 전해지는 두 바위예요.", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=15%2C00690000%2C34&pageNo=1_1_1_0", src: "국가유산청 국가유산포털" },
      { title: "꽃지해수욕장", text: "할미·할아비 바위가 보이는 바닷가예요.", url: "https://taean.go.kr/prog/tursmCn/tour/sub02_03/view.do?cntno=33&contentTypeCode=TC002", src: "태안군청 오감관광" }
    ]
  },

  boryeong: {
    name: "보령",
    storyTitle: "보령 여름 바다 축제",
    intro: "대천 바닷가에 축제가 열려요! 머드 리듬을 타고, 오천항 키조개를 받고, 해변을 달려 보자!",
    topics: [
      { title: "대천해수욕장 머드축제", fact: "보령 대천해수욕장에서는 여름에 머드축제가 열려요.",
        src: [{ label: "보령시청 관광명소 · 축제(머드)", url: "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=10" },
              { label: "보령시청 관광명소 · 대천해수욕장", url: "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=6" }], check: "확인함" },
      { title: "오천항 키조개", fact: "보령 오천항은 키조개로 알려져 있어요.",
        src: [{ label: "보령시청 관광명소 · 오천항", url: "https://www.brcn.go.kr/prog/attraction/tour/sub01_02/view.do?attractionCode=8" }], check: "확인함" }
    ],
    unconfirmed: ["충청수영성 — 보령시 상세 주소가 '에러 페이지'로 열려 확인 못 함(다음에 다시 찾기)", "갈매못성지 — 종교·순교 관련이라 뺌", "성주사지 — 절터라 뺌"],
    rounds: [
      { title: "머드축제 리듬", template: "rhythm", config: { durationSec: 60 },
        howto: "머드·물총·공·춤 네 줄로 내려와요. 고리에 닿을 때 그 줄을 눌러요(D·F·J·K).",
        fact: "보령 대천해수욕장에서는 여름에 머드축제가 열려요.",
        quiz: { q: "보령 대천해수욕장에서 여름에 열리는 축제는?", choices: ["머드축제", "인삼축제", "6쪽마늘축제", "해넘이·해맞이 축제"], answer: 0, explain: "보령 대천해수욕장에서는 여름에 머드축제가 열려요." },
        grayNames: { bg_cheonan_bakery: "bg_boryeong_mud_beach", mold_dough: "mud_ball", mold_redbean: "water_gun", walnut: "beach_ball", mold_baked: "mud_dance" },
        grayWords: { "호두과자": "머드 놀이", "반죽": "머드", "팥": "물총", "호두": "공", "굽기": "춤" } },
      { title: "오천항 키조개 받기", template: "seashoot", config: { durationSec: 60 },
        howto: "배를 움직여요. 물은 저절로 나가요. 쓰레기는 물로 치우고, 해파리는 밀어내고, 키조개·물고기는 배로 받아요!",
        fact: "보령 오천항은 키조개로 알려져 있어요.",
        quiz: { q: "보령 오천항은 무엇으로 알려져 있을까요?", choices: ["키조개", "호두", "사과", "인삼"], answer: 0, explain: "보령 오천항은 키조개로 알려져 있어요." },
        grayNames: { bg_hongseong_sea: "bg_boryeong_ocheon_sea", daeha: "kijogae", saejogae: "fish" },
        grayWords: { "새조개": "물고기", "대하": "키조개" } },
      { title: "대천 해변 달리기", template: "runner", config: { durationSec: 60 },
        howto: "토끼가 저절로 달려요. 모래성·파도를 뛰어넘어요. 길게 누르면 더 높이 뛰어요.",
        fact: "보령 대천해수욕장에서는 여름에 머드축제가 열려요.",
        quiz: { q: "머드축제가 열리는 보령의 해수욕장은?", choices: ["대천해수욕장", "꽃지해수욕장", "왜목마을", "남당항"], answer: 0, explain: "보령 대천해수욕장에서 머드축제가 열려요." },
        grayNames: { bg_hongseong_ranch: "bg_boryeong_daecheon_beach", cow_run_1: "hero_run_1", cow_run_2: "hero_run_2", cow_jump: "hero_jump_side", fence: "sand_castle", hay: "small_wave" },
        grayWords: { "울타리·건초를": "모래성·파도를" } }
    ],
    more: [
      { title: "보령머드축제", text: "대천해수욕장에서 여름에 열리는 축제예요.", url: "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=10", src: "보령시청 관광명소" },
      { title: "대천해수욕장", text: "넓은 모래밭이 있는 바닷가예요.", url: "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=6", src: "보령시청 관광명소" },
      { title: "오천항", text: "키조개로 알려진 항구예요.", url: "https://www.brcn.go.kr/prog/attraction/tour/sub01_02/view.do?attractionCode=8", src: "보령시청 관광명소" }
    ]
  },

  seocheon: {
    name: "서천",
    storyTitle: "서천 모시 마을 이야기",
    intro: "한산모시를 짜고, 신성리 갈대밭을 지나, 마량리 동백꽃을 모아 보자!",
    topics: [
      { title: "한산모시짜기", fact: "서천 한산모시짜기는 국가무형유산이에요.",
        src: [{ label: "서천군 문화관광 · 한산모시", url: "https://www.seocheon.go.kr/tour/sub01_04_01_03.do" }], check: "확인함" },
      { title: "신성리 갈대밭", fact: "서천 신성리에는 넓은 갈대밭이 있어요.",
        src: [{ label: "서천군 문화관광 · 신성리 갈대밭", url: "https://www.seocheon.go.kr/tour/sub01_10_01.do" }], check: "확인함" },
      { title: "마량리 동백나무 숲", fact: "서천 마량리 동백나무 숲은 천연기념물이에요.",
        src: [{ label: "국가유산포털 · 천연기념물 서천 마량리 동백나무 숲", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?pageNo=1_1_2_0&ccbaCpno=1363401690000" },
              { label: "서천군 문화관광 · 동백", url: "https://www.seocheon.go.kr/tour/sub01_09_01.do" }], check: "확인함" }
    ],
    unconfirmed: ["한산모시짜기 유네스코 인류무형유산 등재 — 이번에 공식 페이지로 확인 못 함(쓰지 않음)"],
    rounds: [
      { title: "한산모시 베 짜기 리듬", template: "rhythm", config: { durationSec: 60 },
        howto: "실·북·바디·감기 네 줄로 내려와요. 고리에 닿을 때 그 줄을 눌러요(D·F·J·K).",
        fact: "서천 한산모시짜기는 국가무형유산이에요.",
        quiz: { q: "서천 한산에서 전해 오는 국가무형유산은?", choices: ["한산모시짜기", "강강술래", "판소리", "줄타기"], answer: 0, explain: "서천 한산모시짜기는 국가무형유산이에요." },
        grayNames: { bg_cheonan_bakery: "bg_seocheon_loom_room", mold_dough: "ramie_thread", mold_redbean: "loom_shuttle", walnut: "loom_reed", mold_baked: "ramie_cloth_roll" },
        grayWords: { "호두과자": "모시", "반죽": "실", "팥": "북", "호두": "바디", "굽기": "감기" } },
      { title: "신성리 갈대밭 미로", template: "maze", config: { durationSec: 75, straw: 6 },
        howto: "갈대밭 길에서 갈대꽃을 모두 모은 뒤 출구로 가요. 게는 10초 뒤 깨어나 쫓아와요!",
        fact: "서천 신성리에는 넓은 갈대밭이 있어요.",
        quiz: { q: "서천 신성리에 넓게 펼쳐진 것은?", choices: ["갈대밭", "사과밭", "인삼밭", "녹차밭"], answer: 0, explain: "서천 신성리에는 넓은 갈대밭이 있어요." },
        grayNames: { tex_land: "tex_reed_path", stonewall: "reed_wall", stone_pillar: "reed_clump", straw_gold: "reed_flower", thatch_roof: "reed_exit_sign", chicken_1: "crab_1", chicken_2: "crab_2" },
        grayWords: { "볏짚": "갈대꽃", "초가집": "출구", "닭이 깨어났어요! 꼬꼬댁!": "게가 깨어났어요! 집게집게!", "닭은": "게는", "닭": "게" } },
      { title: "마량리 동백꽃 줍기", template: "orchard", config: { durationSec: 60, easySec: 10, rampSec: 40 },
        howto: "동백나무 숲을 돌아다니며 동백꽃을 주워요. 가시덤불은 피해요. 방향키나 화면을 눌러 움직여요.",
        fact: "서천 마량리 동백나무 숲은 천연기념물이에요.",
        quiz: { q: "서천 마량리 동백나무 숲은 어떤 국가유산일까요?", choices: ["천연기념물", "사적", "명승", "국보"], answer: 0, explain: "서천 마량리 동백나무 숲은 천연기념물이에요." },
        grayNames: { bg_yesan_orchard: "bg_seocheon_camellia_top", apple: "camellia", apple_gold: "camellia_gold", apple_bug: "thorn_bush" },
        grayWords: { "벌레 사과가 기어 와요!": "가시덤불이 다가와요!", "앗, 벌레 사과!": "앗, 가시!", "황금 사과": "황금 동백", "벌레 사과": "가시덤불", "잘 익은 사과": "동백꽃", "사과": "동백꽃" } }
    ],
    more: [
      { title: "한산모시관", text: "한산모시짜기를 알아보는 곳이에요.", url: "https://www.seocheon.go.kr/tour/sub01_04_01_03.do", src: "서천군 문화관광" },
      { title: "신성리 갈대밭", text: "넓은 갈대밭을 걸을 수 있어요.", url: "https://www.seocheon.go.kr/tour/sub01_10_01.do", src: "서천군 문화관광" },
      { title: "마량리 동백나무 숲", text: "천연기념물 동백나무 숲이에요.", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?pageNo=1_1_2_0&ccbaCpno=1363401690000", src: "국가유산청 국가유산포털" }
    ]
  },

  cheongyang: {
    name: "청양",
    storyTitle: "청양 매운 고추 장터",
    intro: "청양고추와 구기자를 따고, 천장호 출렁다리를 달리고, 황룡처럼 하늘로 올라 보자!",
    topics: [
      { title: "청양고추·구기자", fact: "청양고추와 구기자는 청양의 특산물이에요. 축제도 열려요.",
        src: [{ label: "청양군 문화관광 · 특산품", url: "https://www.cheongyang.go.kr/tour/sub05_07.do" },
              { label: "청양군 문화관광 · 청양고추구기자축제", url: "https://www.cheongyang.go.kr/tour/sub03_01_01.do" }], check: "확인함" },
      { title: "천장호 출렁다리 황룡·호랑이(전설)", fact: "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요.",
        src: [{ label: "청양군 문화관광 · 천장호 출렁다리", url: "https://www.cheongyang.go.kr/tour/sub01_01_03.do" },
              { label: "청양군 · 천장호 이야기", url: "https://www.cheongyang.go.kr/tour/sub06_02.do" }], check: "확인함" }
    ],
    unconfirmed: ["출렁다리 길이(207m) — 자료마다 기록·인증 시점이 달라 쓰지 않음", "칠갑산 — 이번에 공식 출처를 따로 확인하지 않음"],
    rounds: [
      { title: "청양고추·구기자 따기", template: "orchard", config: { durationSec: 60, easySec: 10, rampSec: 40 },
        howto: "밭을 돌아다니며 고추와 구기자를 따요. 벌레 고추는 피해요. 방향키나 화면을 눌러 움직여요.",
        fact: "청양고추와 구기자는 청양의 특산물이에요. 축제도 열려요.",
        quiz: { q: "청양을 대표하는 특산물 두 가지는?", choices: ["청양고추와 구기자", "사과와 배", "인삼과 대추", "대하와 새조개"], answer: 0, explain: "청양고추와 구기자는 청양의 특산물이에요." },
        grayNames: { bg_yesan_orchard: "bg_cheongyang_field_top", apple: "red_pepper", apple_gold: "gugija", apple_bug: "pepper_bug" },
        grayWords: { "벌레 사과가 기어 와요!": "벌레 고추가 기어 와요!", "앗, 벌레 사과!": "앗, 벌레 고추!", "황금 사과": "구기자", "벌레 사과": "벌레 고추", "잘 익은 사과": "빨간 고추", "사과": "고추" } },
      { title: "천장호 출렁다리 달리기", template: "runner", config: { durationSec: 60 },
        howto: "토끼가 저절로 달려요. 다리 틈·돌멩이를 뛰어넘어요. 길게 누르면 더 높이 뛰어요.",
        fact: "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요.",
        quiz: { q: "천장호 출렁다리에 전해지는 이야기에 나오는 동물은?", choices: ["황룡과 호랑이", "곰과 여우", "거북과 토끼", "학과 사슴"], answer: 0, explain: "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요." },
        grayNames: { bg_hongseong_ranch: "bg_cheongyang_bridge_lake", cow_run_1: "hero_run_1", cow_run_2: "hero_run_2", cow_jump: "hero_jump_side", fence: "bridge_gap", hay: "pebble" },
        grayWords: { "울타리·건초를": "다리 틈·돌멩이를" } },
      { title: "황룡 따라 하늘 오르기", template: "jump", config: { durationSec: 60 },
        howto: "구름을 밟고 황룡처럼 높이 올라요. 10초 뒤부터 구름이 작아지고 움직여요.",
        fact: "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요.",
        quiz: { q: "청양에서 열리는, 특산물 이름이 붙은 축제는?", choices: ["청양고추구기자축제", "머드축제", "인삼축제", "6쪽마늘축제"], answer: 0, explain: "청양에서는 청양고추구기자축제가 열려요." },
        grayNames: { bg_asan_steam: "bg_cheongyang_dragon_sky", steam_big: "cloud_step_big", steam_small: "cloud_step_small", hotspring: "lake_bottom" },
        grayWords: { "김 구름": "구름" } }
    ],
    more: [
      { title: "천장호 출렁다리", text: "황룡과 호랑이 이야기가 전해지는 다리예요.", url: "https://www.cheongyang.go.kr/tour/sub01_01_03.do", src: "청양군 문화관광" },
      { title: "청양 특산품", text: "청양고추와 구기자를 알아봐요.", url: "https://www.cheongyang.go.kr/tour/sub05_07.do", src: "청양군 문화관광" },
      { title: "청양고추구기자축제", text: "청양의 특산물로 여는 축제예요.", url: "https://www.cheongyang.go.kr/tour/sub03_01_01.do", src: "청양군 문화관광" }
    ]
  },

  gongju: {
    name: "공주",
    storyTitle: "공주 고마나루 알밤 이야기",
    intro: "공산성 성벽 길을 지나고, 공주 알밤을 줍고, 고마나루 글자를 모아 보자!",
    topics: [
      { title: "공산성(백제역사유적지구)", fact: "공주 공산성은 세계유산 백제역사유적지구에 들어 있어요.",
        src: [{ label: "공주 문화관광 · 공산성(공주의 세계유산)", url: "https://www.gongju.go.kr/tour/sub01_01_02.do" }], check: "확인함" },
      { title: "고마나루(전설)", fact: "공주 고마나루는 명승이에요. '고마'는 곰의 옛말이에요.",
        src: [{ label: "국가유산포털 · 명승 공주 고마나루", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1353400210000" }], check: "확인함(제목만) — '고마=곰' 은 국가유산청 글 검색 요약으로 확인" },
      { title: "공주 밤", fact: "공주는 밤(알밤)으로 알려져 있어요.",
        src: [{ label: "공주시 농업기술센터 · 공주쌀/공주밤", url: "https://www.gongju.go.kr/farming/sub03_01_01.do" }], check: "확인함" }
    ],
    unconfirmed: ["곰나루 전설의 자세한 줄거리(슬픈 결말) — 초등 3~4학년용으로 다루지 않음", "공산성의 백제 멸망 때 이야기 — 전쟁 이야기라 다루지 않음", "마곡사 — 절이라 뺌"],
    rounds: [
      { title: "공산성 성벽 길", template: "maze", config: { durationSec: 75, straw: 6 },
        howto: "성벽 길에서 깃발을 모두 모아 성문으로 가요. 거위는 10초 뒤 깨어나 쫓아와요!",
        fact: "공주 공산성은 세계유산 백제역사유적지구에 들어 있어요.",
        quiz: { q: "공주 공산성이 들어 있는 세계유산은?", choices: ["백제역사유적지구", "수원 화성", "한국의 갯벌", "제주 화산섬과 용암동굴"], answer: 0, explain: "공주 공산성은 세계유산 백제역사유적지구에 들어 있어요." },
        grayNames: { tex_land: "tex_fortress_ground", stonewall: "baekje_wall", stone_pillar: "baekje_wall_post", straw_gold: "flag_small", thatch_roof: "gongsan_gate", chicken_1: "goose_1", chicken_2: "goose_2" },
        grayWords: { "볏짚": "깃발", "초가집": "성문", "닭이 깨어났어요! 꼬꼬댁!": "거위가 깨어났어요! 꽥꽥!", "닭은": "거위는", "닭": "거위" } },
      { title: "공주 알밤 줍기", template: "orchard", config: { durationSec: 60, easySec: 10, rampSec: 40 },
        howto: "밤나무 숲을 돌아다니며 알밤을 주워요. 밤송이 가시는 피해요. 방향키나 화면을 눌러 움직여요.",
        fact: "공주는 밤(알밤)으로 알려져 있어요.",
        quiz: { q: "공주에서 많이 나는 특산물은?", choices: ["밤", "사과", "마늘", "키조개"], answer: 0, explain: "공주는 밤(알밤)으로 알려져 있어요." },
        grayNames: { bg_yesan_orchard: "bg_gongju_chestnut_top", apple: "chestnut", apple_gold: "chestnut_gold", apple_bug: "chestnut_burr" },
        grayWords: { "벌레 사과가 기어 와요!": "밤송이가 굴러와요!", "앗, 벌레 사과!": "앗, 밤송이 가시!", "황금 사과": "황금 알밤", "벌레 사과": "밤송이", "잘 익은 사과": "알밤", "사과": "알밤" } },
      { title: "고마나루 글자 모으기", template: "inkshoot", config: { words: ["고마나루", "공산성", "알밤"], durationSec: 60 },
        howto: "먹물을 뿌려 낱말에 들어가는 글자만 맞혀 모아요. 다른 글자를 맞히면 점수가 깎여요.",
        fact: "공주 고마나루는 명승이에요. '고마'는 곰의 옛말이에요.",
        quiz: { q: "공주 고마나루의 '고마'는 무엇의 옛말일까요?", choices: ["곰", "호랑이", "말", "소"], answer: 0, explain: "'고마'는 곰의 옛말이에요." },
        grayNames: { bg_yesan_night: "bg_gongju_gomanaru_night", ink_drop: "ink_drop", ink_splat: "ink_splat", lantern: "lantern" },
        grayWords: {} }
    ],
    more: [
      { title: "공산성", text: "세계유산 백제역사유적지구에 들어 있는 성이에요.", url: "https://www.gongju.go.kr/tour/sub01_01_02.do", src: "공주 문화관광" },
      { title: "고마나루", text: "명승으로 지정된 강가 나루예요.", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1353400210000", src: "국가유산청 국가유산포털" },
      { title: "공주 밤", text: "공주의 특산물 밤을 알아봐요.", url: "https://www.gongju.go.kr/farming/sub03_01_01.do", src: "공주시 농업기술센터" }
    ]
  },

  buyeo: {
    name: "부여",
    storyTitle: "부여 궁남지 노래 이야기",
    intro: "궁남지에 전해지는 서동 이야기! 노래 리듬을 맞추고, 부소산성 숲길을 지나, 글자를 모아 보자!",
    topics: [
      { title: "궁남지 서동과 선화공주(전설)", fact: "부여 궁남지에는 서동과 선화공주 이야기가 전해져요.",
        src: [{ label: "부여문화관광 · 설화와 전설", url: "https://www.buyeo.go.kr/_prog/history/index.php?mode=V&mode2=H04&mng_no=28&site_dvs_cd=tour&menu_dvs_cd=0305" },
              { label: "부여문화관광 · 궁남지사계(부여10경)", url: "https://www.buyeo.go.kr/html/tour/info/info_010103.html" }], check: "확인함" },
      { title: "궁남지(백제 연못)", fact: "궁남지는 백제 때 만든 연못이에요.",
        src: [{ label: "한국관광공사 대한민국 구석구석 · 궁남지(헬피 7차 확인)", url: "https://korean.visitkorea.or.kr/detail/rem_detail.do?cotid=0a7d89ec-a35c-4650-83b5-9ae6f0c98f15" }], check: "확인함" },
      { title: "부소산성", fact: "부여 부소산성은 사적이에요.",
        src: [{ label: "국가유산포털 · 사적 부여 부소산성", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=13%2C00050000%2C34&pageNo=1_1_1_0" }], check: "확인함(제목만)" }
    ],
    unconfirmed: ["낙화암 이야기 — 죽음과 전쟁 이야기라 다루지 않음", "정림사지·고란사 — 절이라 뺌", "궁남지 연꽃 — 이번에 공식 출처로 따로 확인하지 않음"],
    rounds: [
      { title: "서동요 리듬", template: "rhythm", config: { durationSec: 60 },
        howto: "북·장구·징·손뼉 네 줄로 내려와요. 고리에 닿을 때 그 줄을 눌러요(D·F·J·K).",
        fact: "부여 궁남지에는 서동과 선화공주 이야기가 전해져요.",
        quiz: { q: "부여 궁남지에 전해지는 이야기의 두 주인공은?", choices: ["서동과 선화공주", "견우와 직녀", "해님과 달님", "흥부와 놀부"], answer: 0, explain: "부여 궁남지에는 서동과 선화공주 이야기가 전해져요." },
        grayNames: { bg_cheonan_bakery: "bg_buyeo_gungnamji_stage", mold_dough: "drum_buk", mold_redbean: "drum_janggu", walnut: "gong_jing", mold_baked: "hands_clap" },
        grayWords: { "호두과자": "노래 마디", "반죽": "북", "팥": "장구", "호두": "징", "굽기": "손뼉" } },
      { title: "부소산성 숲길 미로", template: "maze", config: { durationSec: 75, straw: 6 },
        howto: "숲길에서 솔방울을 모두 모은 뒤 성문으로 가요. 다람쥐는 10초 뒤 깨어나 쫓아와요!",
        fact: "부여 부소산성은 사적이에요.",
        quiz: { q: "부여 부소산성은 어떤 국가유산일까요?", choices: ["사적", "명승", "천연기념물", "국가무형유산"], answer: 0, explain: "부여 부소산성은 사적이에요." },
        grayNames: { tex_land: "tex_forest_path", stonewall: "forest_hedge", stone_pillar: "pine_trunk", straw_gold: "pinecone", thatch_roof: "busosan_gate", chicken_1: "squirrel_1", chicken_2: "squirrel_2" },
        grayWords: { "볏짚": "솔방울", "초가집": "성문", "닭이 깨어났어요! 꼬꼬댁!": "다람쥐가 깨어났어요! 찍찍!", "닭은": "다람쥐는", "닭": "다람쥐" } },
      { title: "궁남지 글자 모으기", template: "inkshoot", config: { words: ["궁남지", "서동", "부소산성"], durationSec: 60 },
        howto: "먹물을 뿌려 낱말에 들어가는 글자만 맞혀 모아요. 다른 글자를 맞히면 점수가 깎여요.",
        fact: "궁남지는 백제 때 만든 연못이에요.",
        quiz: { q: "궁남지는 어느 나라 때 만든 연못일까요?", choices: ["백제", "신라", "고려", "조선"], answer: 0, explain: "궁남지는 백제 때 만든 연못이에요." },
        grayNames: { bg_yesan_night: "bg_buyeo_gungnamji_night", ink_drop: "ink_drop", ink_splat: "ink_splat", lantern: "lantern" },
        grayWords: {} }
    ],
    more: [
      { title: "궁남지", text: "서동 이야기가 전해지는 백제 연못이에요.", url: "https://www.buyeo.go.kr/html/tour/info/info_010103.html", src: "부여문화관광 · 부여10경" },
      { title: "부소산성", text: "사적으로 지정된 산성이에요.", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=13%2C00050000%2C34&pageNo=1_1_1_0", src: "국가유산청 국가유산포털" },
      { title: "백제문화단지", text: "백제 옛 모습을 다시 지어 놓은 곳이에요.", url: "https://www.buyeo.go.kr/html/tour/info/info_01020106.html", src: "부여문화관광" }
    ]
  },

  nonsan_gyeryong: {
    name: "논산계룡",
    storyTitle: "논산·계룡 호숫가 공부길",
    intro: "탑정호 출렁다리를 달리고, 사계고택 돌계단을 올라, 글자를 모아 보자!",
    topics: [
      { title: "탑정호 출렁다리", fact: "논산 탑정호에는 긴 출렁다리가 있어요.",
        src: [{ label: "논산시 문화관광 · 탑정호와 출렁다리(논산11경)", url: "https://www.nonsan.go.kr/tour/html/sub02/020203.html" }], check: "확인함" },
      { title: "사계고택과 김장생(광복 이전 인물)", fact: "계룡 사계고택은 조선 시대 학자 김장생이 말년을 보낸 곳이에요.",
        src: [{ label: "계룡시 문화관광 · 사계고택(계룡9경)", url: "https://www.gyeryong.go.kr/tour/html/sub02/0204.html" },
              { label: "국가유산포털 · 계룡 사계고택", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2333401900000" }], check: "확인함" }
    ],
    unconfirmed: ["돈암서원(세계유산 한국의 서원) — 논산시 페이지가 시간 초과로 열리지 않아 이번엔 쓰지 않음", "논산 딸기 — 공식 페이지에서 특산물 문장을 확인하지 못함", "관촉사 — 절이라 뺌", "황산벌 — 전쟁 이야기라 뺌"],
    rounds: [
      { title: "탑정호 출렁다리 달리기", template: "runner", config: { durationSec: 60 },
        howto: "토끼가 저절로 달려요. 다리 틈·돌멩이를 뛰어넘어요. 길게 누르면 더 높이 뛰어요.",
        fact: "논산 탑정호에는 긴 출렁다리가 있어요.",
        quiz: { q: "논산 탑정호에 있는 것은?", choices: ["출렁다리", "갈대밭", "동백나무 숲", "해안사구"], answer: 0, explain: "논산 탑정호에는 긴 출렁다리가 있어요." },
        grayNames: { bg_hongseong_ranch: "bg_nonsan_tapjeong_lake", cow_run_1: "hero_run_1", cow_run_2: "hero_run_2", cow_jump: "hero_jump_side", fence: "bridge_gap", hay: "pebble" },
        grayWords: { "울타리·건초를": "다리 틈·돌멩이를" } },
      { title: "사계고택 돌계단 오르기", template: "stairs", config: { word: ["김", "장", "생"], goalSteps: 250 },
        howto: "방향 바꾸기·오르기 단추로 돌계단을 올라요. '김·장·생' 세 글자를 모으면 부스터!",
        fact: "계룡 사계고택은 조선 시대 학자 김장생이 말년을 보낸 곳이에요.",
        quiz: { q: "김장생이 말년을 보낸 사계고택이 있는 곳은?", choices: ["계룡", "공주", "보령", "태안"], answer: 0, explain: "사계고택은 계룡에 있어요." },
        grayNames: { bg_yesan_brushpath: "bg_gyeryong_stone_steps", brush_step_1: "stone_step_1", brush_step_2: "stone_step_2", brush_step_3: "stone_step_3" },
        grayWords: { "붓길 끝까지 올라갔어요! 세한도 완성!": "돌계단 끝까지 올라갔어요!", "붓길": "돌계단", "세한도": "사계고택" } },
      { title: "사계고택 글자 모으기", template: "inkshoot", config: { words: ["김장생", "사계고택", "계룡"], durationSec: 60 },
        howto: "먹물을 뿌려 낱말에 들어가는 글자만 맞혀 모아요. 다른 글자를 맞히면 점수가 깎여요.",
        fact: "계룡 사계고택은 조선 시대 학자 김장생이 말년을 보낸 곳이에요.",
        quiz: { q: "계룡 사계고택에서 말년을 보낸 조선 시대 학자는?", choices: ["김장생", "김정희", "정약용", "이황"], answer: 0, explain: "계룡 사계고택은 조선 시대 학자 김장생이 말년을 보낸 곳이에요." },
        grayNames: { bg_yesan_night: "bg_gyeryong_sagye_house_night", ink_drop: "ink_drop", ink_splat: "ink_splat", lantern: "lantern" },
        grayWords: {} }
    ],
    more: [
      { title: "탑정호 출렁다리", text: "호수 위를 걸어서 건너는 긴 다리예요.", url: "https://www.nonsan.go.kr/tour/html/sub02/020203.html", src: "논산시 문화관광 · 논산11경" },
      { title: "사계고택", text: "김장생이 말년을 보낸 옛집이에요.", url: "https://www.gyeryong.go.kr/tour/html/sub02/0204.html", src: "계룡시 문화관광 · 계룡9경" },
      { title: "계룡 사계고택(국가유산)", text: "충청남도 기념물로 지정된 옛집이에요.", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2333401900000", src: "국가유산청 국가유산포털" }
    ]
  },

  geumsan: {
    name: "금산",
    storyTitle: "금산 인삼 장날",
    intro: "인삼밭에서 인삼을 캐고, 인삼 상자를 쌓고, 축제 장단을 맞춰 보자!",
    topics: [
      { title: "금산 인삼", fact: "금산은 인삼으로 유명하고, 인삼 시장이 있어요.",
        src: [{ label: "금산군 문화관광 · 인삼·약령시장", url: "https://www.geumsan.go.kr/tour/html/sub02/020607.html" },
              { label: "금산군 문화관광 · 금산인삼관", url: "https://www.geumsan.go.kr/tour/html/sub02/020502.html" }], check: "확인함" },
      { title: "금산 인삼 농업(세계농업유산)", fact: "금산 인삼 농업은 세계농업유산이에요.",
        src: [{ label: "금산군 문화관광 · 신비의 영약, 인삼", url: "https://www.geumsan.go.kr/tour/html/sub01/010401.html" }], check: "확인함" },
      { title: "금산인삼축제", fact: "금산에서는 인삼축제가 열려요.",
        src: [{ label: "금산군 문화관광 · 금산세계인삼축제", url: "https://www.geumsan.go.kr/tour/html/sub03/030102.html" }], check: "확인함" }
    ],
    unconfirmed: ["개삼터(인삼을 처음 길렀다는 이야기) — 이번에 공식 페이지로 확인하지 않음", "칠백의총 — 전쟁 희생자 묘역이라 뺌", "보석사 — 절이라 뺌"],
    rounds: [
      { title: "인삼밭 수확", template: "orchard", config: { durationSec: 60, easySec: 10, rampSec: 40 },
        howto: "인삼밭을 돌아다니며 인삼을 캐요. 두더지는 피해요. 방향키나 화면을 눌러 움직여요.",
        fact: "금산은 인삼으로 유명하고, 인삼 시장이 있어요.",
        quiz: { q: "금산을 대표하는 특산물은?", choices: ["인삼", "사과", "마늘", "키조개"], answer: 0, explain: "금산은 인삼으로 유명해요." },
        grayNames: { bg_yesan_orchard: "bg_geumsan_ginseng_field_top", apple: "ginseng", apple_gold: "ginseng_gold", apple_bug: "mole" },
        grayWords: { "벌레 사과가 기어 와요!": "두더지가 다가와요!", "앗, 벌레 사과!": "앗, 두더지!", "황금 사과": "황금 인삼", "벌레 사과": "두더지", "잘 익은 사과": "인삼", "사과": "인삼" } },
      { title: "인삼 상자 쌓기", template: "stack", config: { durationSec: 80 },
        howto: "인삼 상자 블록을 돌리고(↑) 옮겨(←→) 한 줄을 가득 채워요. 다음 블록을 보고, C로 보관할 수 있어요. 점점 빨라져요!",
        fact: "금산 인삼 농업은 세계농업유산이에요.",
        quiz: { q: "금산 인삼 농업은 어떤 유산일까요?", choices: ["세계농업유산", "세계문화유산", "국가무형유산", "천연기념물"], answer: 0, explain: "금산 인삼 농업은 세계농업유산이에요." },
        grayNames: { bg_hongseong_cave: "bg_geumsan_market_storehouse", jar_1: "ginseng_box_1", jar_2: "ginseng_box_2", jar_3: "ginseng_box_3", jar_4: "ginseng_box_4" },
        grayWords: { "토굴이 가득": "창고가 가득", "토굴 안": "창고 안", "14~15℃": "", "새우젓이 잘 익겠어요": "인삼 상자를 잘 쌓았어요", "항아리": "인삼 상자" } },
      { title: "인삼축제 장단", template: "rhythm", config: { durationSec: 60 },
        howto: "북·장구·꽹과리·징 네 줄로 내려와요. 고리에 닿을 때 그 줄을 눌러요(D·F·J·K).",
        fact: "금산에서는 인삼축제가 열려요.",
        quiz: { q: "금산에서 인삼의 역사와 재배를 알아볼 수 있는 곳은?", choices: ["금산인삼관", "독립기념관", "추사고택", "현충사"], answer: 0, explain: "금산인삼관에서 인삼 이야기를 알아볼 수 있어요." },
        grayNames: { bg_cheonan_bakery: "bg_geumsan_festival_stage", mold_dough: "drum_buk", mold_redbean: "drum_janggu", walnut: "gong_kkwaenggwari", mold_baked: "gong_jing" },
        grayWords: { "호두과자": "장단", "반죽": "북", "팥": "장구", "호두": "꽹과리", "굽기": "징" } }
    ],
    more: [
      { title: "금산인삼관", text: "인삼의 역사와 재배를 알아보는 곳이에요.", url: "https://www.geumsan.go.kr/tour/html/sub02/020502.html", src: "금산군 문화관광" },
      { title: "금산 인삼·약령시장", text: "인삼과 약초를 만나는 시장이에요.", url: "https://www.geumsan.go.kr/tour/html/sub02/020607.html", src: "금산군 문화관광" },
      { title: "금산세계인삼축제", text: "금산 인삼으로 여는 축제예요.", url: "https://www.geumsan.go.kr/tour/html/sub03/030102.html", src: "금산군 문화관광" }
    ]
  }
};

/* ---------- 초안 → 회색 상자 미션(MISSIONS[id], draft:true) ---------- */
(function () {
  "use strict";
  var D = window.REGIONS_DRAFT;
  window.MISSIONS = window.MISSIONS || {};
  Object.keys(D).forEach(function (id) {
    var d = D[id];
    if (window.MISSIONS[id] && !window.MISSIONS[id].draft) return;   // 정식 미션이 있으면 건드리지 않음
    var facts = d.rounds.map(function (r) { return r.fact; }).filter(function (f, i, a) { return a.indexOf(f) === i; });
    window.MISSIONS[id] = {
      draft: true,
      storyTitle: d.storyTitle,
      intro: d.intro,
      panoramaBg: "gate_" + id,                // 아직 없음(그림 필요)
      grayNames: { gate: "gate_" + id },
      rounds: d.rounds.map(function (r, i) {
        return {
          title: r.title, howto: r.howto, template: r.template, config: r.config,
          fact: r.fact, quiz: r.quiz, grayNames: r.grayNames, grayWords: r.grayWords,
          factImgs: ["draft_" + id + "_fact" + (i + 1)]   // 없음 → 이름이 적힌 빈 칸
        };
      }),
      ending: {
        story: "오늘 " + d.name + ((d.name.charCodeAt(d.name.length - 1) - 0xAC00) % 28 ? "을" : "를") + " 둘러봤어요. " + facts.join(" "),
        more: d.more.map(function (m) { return { title: m.title, text: m.text, url: m.url, src: m.src, img: "draft_" + id + "_place" }; })
      }
    };
    // 지도·게임 틀이 쓰는 칸(색·이름)만 채움. active 는 그대로 false
    (window.REGIONS || []).forEach(function (r) {
      if (r.id !== id) return;
      if (!r.color) r.color = "#8E8E8E";
      if (!r.gameName) r.gameName = d.storyTitle;
    });
  });
})();
