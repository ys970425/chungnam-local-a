/* =========================================================
   스토리 미션 자료 (3차 작업) — 지역별 3판 설정, 사실 카드, 퀴즈, 엔딩 글
   모든 글은 이 파일에서만 고칩니다. [지역 자료]에 있는 문장만 쓰고,
   새 사실을 지어내지 않습니다.

   한 지역 모양
   window.MISSIONS.지역ID = {
     storyTitle : 지역 상단 제목(예: "예산의 세 보물 밝히기")
     intro      : 인트로 한 줄
     panoramaBg : 파노라마에 쓸 배경 에셋 ID(assets/img/manifest.js)
     rounds: [
       {
         title   : 판 이름
         howto   : 방법 한 줄
         template: "catch" | "stairs" | ... (js/mission/templates/*.js)
         config  : 틀에 넘길 설정(틀마다 모양이 다름)
         fact    : 사실 카드 문장([지역 자료] 문장 그대로/거의 그대로)
         quiz    : { q, choices:[보기 4개], answer:(choices의 번호, 0부터), explain }
                   (6차) 보기는 4개. 정답은 승인된 사실만, 오답은 그럴듯하지만 틀린 것.
       }, ...
     ],
     ending: { story, more:[장소 카드] }
       장소 카드(6차) = { title, text(한 줄), img(관문 그림·미니 에셋 ID), pos(그림의 어느 부분), url, src(누리집 이름) }
       url 은 군청·시청·국가유산청·공식 관광 누리집만. tools/check_links.py 로 열리는지 확인.
   }
   ========================================================= */
window.MISSIONS = window.MISSIONS || {};

/* 8차: 난이도 기본값(levels 가 없는 판 — 초안 10개 시군 — 에 씀). 판마다 값은 각 판의 levels 에서 고침 */
window.LEVEL_DEFAULT = {
  beginner: { start: 0, cap: 0.5, easyMul: 1.5 },
  normal: { start: 0, cap: 1, easyMul: 1 },
  hard: { start: 0.3, cap: 1.15, easyMul: 0.5 }
};

window.MISSIONS.cheonan = {
  storyTitle: "삼거리 장터 살리기",
  intro: "조용해진 삼거리 장터! 호두를 나르고, 호두과자를 굽고, 태극기를 완성해 장터를 다시 살려 보자!",
  panoramaBg: "gate_cheonan",

  rounds: [
    {
      title: "삼거리 배달 대작전",
      howto: "보부상 토끼를 움직여 호두를 모은 뒤(초급 2개·중급 3개·고급 4개), ★ 반짝이는 길(서울·경상도·전라도) 끝으로 배달해요. 배달할수록 짐 줄이 길어지고 빨라져요.",
      template: "snake",
      // 9차 [3]: 설명 판넬(규칙 한 줄 · 누르면 무엇이 되는지 3칸 · 나오는 물건)
      guide: { rule: "호두를 모아 반짝이는 길 끝으로 배달해요!", steps: [{ ctl: ["arrows"], t: "가는 방향 바꾸기" }, { ctl: ["▲ ▼ ◀ ▶"], t: "아래 단추로 방향 바꾸기" }, { ctl: ["arrows"], t: "벽·짐에 부딪히지 않기" }],
        items: [{ img: "walnut", t: "호두 +10" }, { img: "signpost", t: "길 끝 = 배달" }, { img: "rabbit_peddler", t: "보부상 토끼" }] },
      factImgs: ["signpost", "rabbit_peddler", "jige_bundle"],
      config: { durationSec: 50, need: 3 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 57, need: 2 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 50, need: 3 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 45, need: 4 }
      },
      fact: "천안삼거리는 서울·경상도·전라도로 가는 길이 갈라지던 곳이에요.",
      quiz: {
        q: "천안삼거리는 어디로 가는 길이 갈라지던 곳일까요?",
        choices: ["서울·경상도·전라도", "서울·강원도·전라도", "서울·경상도·강원도", "평안도·함경도·황해도"],
        answer: 0,
        explain: "천안삼거리는 서울·경상도·전라도로 가는 길이 갈라지던 곳이에요.",
        hint: "서울에서 남쪽으로 내려가는 길이에요. 강원도로 가는 길은 아니에요."
      },
      // 12-26 헬피 16차 천안 3·4(천안삼거리공원)·5·6(성성호수공원). 2번(세 갈래 길)은 위 문제와 같아 뺌. 출처는 docs/보고서.md
      quizAlt: [
        { q: "천안삼거리공원 곳곳에 있어 이 공원을 대표하는 나무는 무엇일까요?", choices: ["은행나무", "대나무", "소나무", "능수버들"], answer: 3, explain: "천안삼거리공원 곳곳에는 능수버들이 있어요.", hint: "가지가 머리카락처럼 아래로 길게 늘어져요." },   // 12-26 사용자: 소나무도 답이 될 수 있어 문제를 바꿈
        { q: "천안삼거리공원 연못가에 있는 누각은 무엇일까요?", choices: ["영남루", "공북루", "금서루", "진남루"], answer: 0, explain: "천안삼거리공원 연못가에는 영남루가 있어요.", hint: "누각 이름의 첫소리가 ㅇㄴㄹ이에요." },
        { q: "성성호수공원은 원래 무엇을 하던 곳일까요?", choices: ["소금을 만들던 곳", "배를 만들던 곳", "농사에 쓸 물을 모아 두던 곳", "기차가 서던 곳"], answer: 2, explain: "원래 농업용 저수지였던 업성저수지를 생태공원으로 바꾸었어요.", hint: "논에 대려고 둑으로 막아 둔 곳이었어요." },
        { q: "성성호수공원에 사는 금개구리는 어떤 동물일까요?", choices: ["바다에 사는 동물", "멸종 위기 동물", "사막에 사는 동물", "하늘을 나는 동물"], answer: 1, explain: "성성호수공원에는 멸종 위기의 금개구리와 맹꽁이가 살아요.", hint: "사라질까 걱정해 보호하는 동물이에요." }
      ]
    },
    {
      title: "호두과자 리듬",
      howto: "반죽·팥·호두·굽기 재료가 4줄로 내려와요. 고리에 닿을 때 그 줄을 눌러요(D·F·J·K). 순서는 매번 달라요.",
      template: "rhythm",
      guide: { rule: "재료가 고리에 닿을 때 그 줄을 눌러요!", steps: [{ ctl: ["D", "F", "J", "K"], t: "그 줄 누르기" }, { ctl: ["tap"], t: "줄을 직접 누르기" }, { ctl: ["D", "K"], t: "두 줄은 같이 누르기" }],
        items: [{ img: "mold_dough", t: "반죽" }, { img: "walnut", t: "호두" }, { img: "mold_baked", t: "8번 맞히면 호두과자" }] },
      factImgs: ["mold_baked", "walnut", "mold_dough"],
      config: { durationSec: 40 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 46 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 40 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 36 }
      },
      fact: "천안 호두과자는 1930년대 천안역 근처에서 시작되었어요.",
      quiz: {
        q: "천안 호두과자는 언제쯤 시작되었을까요?",
        choices: ["1930년대", "1880년대", "1970년대", "2000년대"],
        answer: 0,
        explain: "천안 호두과자는 1930년대 천안역 근처에서 시작되었어요.",
        hint: "철도역 근처에서 팔기 시작한 지 90여 년쯤 됐어요."
      },
      // 12-26 헬피 16차 천안 7·8(광덕산)·10(아라리오조각광장). 1번(호두과자 1930년대)은 위 문제와 같아 뺌. 9번은 이름 속 '조각'이 답이라 뺌(규칙 ③)
      quizAlt: [
        { q: "광덕산의 높이는 얼마일까요?", choices: ["100m", "1,800m", "3,000m", "699m"], answer: 3, explain: "광덕산은 높이 699m예요.", hint: "700m보다 딱 1m 낮아요." },
        { q: "광덕산은 어느 계절에 경관이 아름다울까요?", choices: ["봄·여름·가을·겨울 모두", "봄만", "겨울만", "여름만"], answer: 0, explain: "광덕산은 사계절 경관이 아름다운 명산이에요.", hint: "일 년 내내 등산객이 찾는 산이에요." },
        { q: "아라리오조각광장에 설치된 작품은 몇 점일까요?", choices: ["2점", "280점", "8점", "28점"], answer: 3, explain: "조각 작품 28점이 설치되어 있어요.", hint: "서른보다 두 개 적은 수만큼 놓여 있어요." }
      ]
    },
    {
      title: "옛 태극기 따라 그리기",
      howto: "옛 태극기를 잘 보고 붓으로 똑같이 따라 그려요. 태극의 모양과 색, 네 귀퉁이의 괘를 잘 살펴봐요. 한 판에 2장을 그려요. 초급은 흐린 선을 따라 그리고, 고급은 10초 동안 보고 나서 기억해서 그려요.",
      guide: { rule: "옛 태극기를 보고 똑같이 따라 그려요!", steps: [{ ctl: ["drag"], t: "붓으로 그리기" }, { ctl: ["1", "2", "3"], t: "빨강·파랑·검정" }, { ctl: ["Z"], t: "되돌리기" }],
        items: [{ img: "v10_brush_red", t: "색과 굵기 고르기" }, { img: "draw:denny", t: "태극과 네 괘 잘 보기" }, { img: "v10_fx_petals", t: "닮을수록 높은 점수" }] },
      template: "oldflag",   // 10차 [5]: 만세 태극기 그리기(flagdraw) → 옛 태극기 따라 그리기
      factImgs: ["draw:oldflag"],   // 방금 그린 깃발 2장(engine.js 사실 카드가 이름·때·보관 기관을 함께 보여 줌)
      config: { durationSec: 180, flagSec: 90 },
      levels: {   // outline = 밑그림 진하기, lookSec = 본보기를 보는 시간(그 뒤 가림), flagSec = 한 장 시간, timeLimit false = 시간 제한 없음
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, timeLimit: false, outline: 0.38 },
        normal: { start: 0, cap: 1, easyMul: 1, flagSec: 90 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, flagSec: 80, lookSec: 10 }
      },
      // 국가유산포털: 김구 서명문·한국광복군 서명문·남상락 자수·불원복 태극기의 소재지 = 충남 천안시 동남구 목천읍 독립기념관
      fact: "천안에 있는 독립기념관에서는 옛 태극기를 여러 장 간직하고 있어요. 옛날에는 태극기의 태극과 괘 모양이 조금씩 달랐어요.",
      // quizBy "flag": 방금 그린 깃발의 문제를 냄(engine.js). 문제 그림에서는 글자를 뺌
      quizBy: "flag",
      quiz:
        { flag: "denny", img: "draw:denny", q: "이 태극기의 이름은 무엇일까요?", choices: ["데니 태극기", "불원복 태극기", "대한민국 임시의정원 태극기", "남상락 자수 태극기"], answer: 0, explain: "데니 태극기예요. 1890년 이전에 만들어진 것으로 보이고, 국립중앙박물관에 있어요.", hint: "이 태극기를 간직했던 미국 사람의 이름이 붙었어요." },
      quizAlt: [
        { flag: "kimgu", img: "draw:kimgu", q: "이 태극기의 이름은 무엇일까요?", choices: ["김구 서명문 태극기", "데니 태극기", "대한민국 임시의정원 태극기", "뉴욕 월도프 아스토리아 호텔 게양 태극기"], answer: 0, explain: "김구 서명문 태극기예요. 1941년에 만들어졌고, 독립기념관에 있어요.", hint: "독립운동가가 글을 쓰고 자기 이름을 적은 태극기예요." },
        { flag: "bulwonbok", img: "draw:bulwonbok", q: "이 태극기의 이름은 무엇일까요?", choices: ["불원복 태극기", "데니 태극기", "김구 서명문 태극기", "한국광복군 서명문 태극기"], answer: 0, explain: "불원복 태극기예요. 1907년에 만들어졌고, 독립기념관에 있어요.", hint: "'머지않아 나라를 되찾는다'는 뜻의 한자 세 글자가 적혀 있어요." },
        { flag: "uijeongwon", img: "draw:uijeongwon", q: "이 태극기의 이름은 무엇일까요?", choices: ["대한민국 임시의정원 태극기", "불원복 태극기", "남상락 자수 태극기", "김구 서명문 태극기"], answer: 0, explain: "대한민국 임시의정원 태극기예요. 일제 강점기에 만들어졌고, 대한민국역사박물관에 있어요.", hint: "지금의 국회처럼 모여서 회의하던 곳의 이름이 붙었어요." },
        { flag: "waldorf", img: "draw:waldorf", q: "이 태극기의 이름은 무엇일까요?", choices: ["뉴욕 월도프 아스토리아 호텔 게양 태극기", "데니 태극기", "한국광복군 서명문 태극기", "대한민국 임시의정원 태극기"], answer: 0, explain: "뉴욕 월도프 아스토리아 호텔 게양 태극기예요. 1930년대에 만들어졌고, 국회기록원에 있어요.", hint: "미국의 큰 도시에서 손님들이 묵는 건물에 걸렸던 태극기예요." },
        { flag: "namsangrak", img: "draw:namsangrak", q: "이 태극기의 이름은 무엇일까요?", choices: ["남상락 자수 태극기", "김구 서명문 태극기", "불원복 태극기", "뉴욕 월도프 아스토리아 호텔 게양 태극기"], answer: 0, explain: "남상락 자수 태극기예요. 1919년에 만들어졌고, 독립기념관에 있어요.", hint: "실과 바늘로 수를 놓아 만든 태극기예요." },
        { flag: "kwangbok", img: "draw:kwangbok", q: "이 태극기의 이름은 무엇일까요?", choices: ["한국광복군 서명문 태극기", "대한민국 임시의정원 태극기", "남상락 자수 태극기", "데니 태극기"], answer: 0, explain: "한국광복군 서명문 태극기예요. 1945년에 만들어졌고, 독립기념관에 있어요.", hint: "나라를 되찾으려던 군인들이 이름과 글을 남긴 태극기예요." }
      ]
    }
  ],

  ending: {
    story: "오늘 삼거리 장터를 다시 살렸어요. 천안삼거리는 서울·경상도·전라도로 가는 길이 갈라지던 곳이에요. 천안 호두과자는 1930년대 천안역 근처에서 시작되었어요. 그리고 유관순은 1919년 아우내장터(병천) 만세운동에 앞장섰어요.",
    more: [
      { title: "천안삼거리공원", text: "오늘날의 공원이에요. 옛날 천안삼거리는 서울·경상도·전라도 길이 갈라지던 곳이었어요.", img: "gate_cheonan", pos: "15% 55%", url: "https://www.cheonan.go.kr/tour/sub01_11_01.do", src: "천안시 문화관광 · 천안명소" },
      { title: "독립기념관", text: "나라의 독립을 위해 힘쓴 사람들의 이야기와 자료를 볼 수 있어요.", img: "gate_cheonan", pos: "50% 40%", url: "https://i815.or.kr/2018/tour/info.do", src: "독립기념관 관람안내" },
      { title: "유관순열사사적지", text: "유관순 열사를 기리는 사적지와 기념관이 있어요.", img: "gate_cheonan", pos: "85% 55%", url: "https://www.cheonan.go.kr/yugwansun/sub03_01.do", src: "천안시 유관순열사기념관" },
      { title: "직산현 관아", text: "조선 시대 직산현의 관청 건물이 남아 있어요.", img: "mini_cheonan", pos: "50% 50%", url: "https://heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=21&ccbaAsno=00420000&ccbaCtcd=34&ccbaCpno=2113400420000", src: "국가유산청 국가유산포털" }
    ]
  }
};

window.MISSIONS.asan = {
  storyTitle: "온양 행궁 행차 준비",
  intro: "임금님 행차를 준비하는 아산! 온천 김을 타고 오르고, 돌담길에서 볏짚을 모으고, 과녁을 맞혀 보자!",
  panoramaBg: "gate_asan",

  rounds: [
    {
      title: "온천 김 점프",
      howto: "토끼가 김 구름을 밟으면 저절로 튀어 올라요. ◀ ▶ 로 움직여 높이높이! 방패를 잡으면 3초 동안 떨어지지 않고, 날개 신을 잡으면 높이 솟구쳐요. 10초 뒤부터 김 구름이 작아지고 움직여요.",
      template: "jump",
      guide: { rule: "김 구름을 밟고 높이높이 올라가요!", steps: [{ ctl: ["lr"], t: "왼쪽·오른쪽 움직이기" }, { ctl: ["tap"], t: "누른 쪽으로 가기" }, { ctl: ["lr"], t: "구름 위에 내리면 저절로 점프" }],
        items: [{ img: "steam_big", t: "김 구름 발판" }, { img: "v12_fort_shield", t: "보호막 3초" }, { img: "v12_gf_item_boots", t: "높이뛰기" }] },   // 12-23 [2-1]: 아이템 그림은 v13 이 오면 바꿈
      factImgs: ["hotspring", "steam_big", "steam_small"],
      config: { durationSec: 40, itemEvery: 6 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 40, itemEvery: 4 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 40, itemEvery: 6 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 40, itemEvery: 9 }
      },
      fact: "세종 등 조선의 임금들이 온양온천에 행차했고, 그곳에 온양행궁이 있었어요.",
      quiz: {
        // 10차 [6]: 문제 속 '온양온천'이 답 '온양행궁'을 알려 주던 것을 고침. 뜻: 한국민족문화대백과 행재소(행궁) encykorea.aks.ac.kr/Article/E0062836
        // 2026-12-19: 헬피 7차 퀴즈점검 — '향교·서원'(제사 공간)을 보기에서 빼고, 어려운 낱말 '행궁'을 '임시 궁궐'로(helpy/7차/퀴즈점검.md 의 고친 문제)
        q: "임금이 궁궐을 떠나 잠시 머물던 곳은 어디일까요?",
        choices: ["임시 궁궐", "시장", "학교", "여관"],
        answer: 0,
        explain: "임금이 궁궐을 떠나 잠시 머물던 임시 궁궐을 행궁이라고 해요. 아산에는 온양행궁이 있었어요.",
        hint: "왕이 사는 집과 같은 곳인데, 잠깐만 쓰던 곳이에요."
      },
      // 12-26 헬피 16차 아산 3·4(온양온천·행궁)·5·6(신정호수). 출처는 docs/보고서.md
      quizAlt: [
        { q: "세종이 온양온천을 찾은 까닭은 무엇일까요?", choices: ["눈병을 치료하려고", "사냥을 하려고", "공부를 하려고", "노래를 부르려고"], answer: 0, explain: "세종은 1433년 눈병을 치료하려고 온양을 찾았어요.", hint: "1433년 세종이 고치려 한 병은 보는 것과 관련 있어요." },
        { q: "온양행궁에는 무엇이 있었을까요?", choices: ["경기장", "극장", "온천욕을 하는 탕실", "도서관"], answer: 2, explain: "온양행궁에는 온천욕을 할 수 있는 탕실이 있었어요.", hint: "행궁 안에는 따뜻한 물에 몸을 담그는 방이 있었어요." },
        { q: "신정호수는 몇 년에 만들어졌을까요?", choices: ["1950년", "1926년", "2000년", "1890년"], answer: 1, explain: "신정호수는 1926년에 만들어진 인공호수예요.", hint: "2026년에 딱 100살이 된 호수예요." },
        { q: "신정호수에서 볼 수 있는 것은 무엇일까요?", choices: ["높은 등대", "케이블카", "해저 터널", "음악분수공원"], answer: 3, explain: "신정호수에는 음악분수공원이 있어요.", hint: "노래에 맞춰 물줄기가 춤추는 곳이 있어요." }
      ]
    },
    {
      title: "외암마을 돌담 미로",
      howto: "돌담길에서 볏짚을 모두 모은 뒤 초가집으로 가요. 닭은 10초 뒤 깨어나 쫓아와요!",
      template: "maze",
      guide: { rule: "볏짚을 모두 모아 초가집으로 가요!", steps: [{ ctl: ["arrows"], t: "골목 걷기" }, { ctl: ["tap"], t: "누른 쪽으로 걷기" }, { ctl: ["arrows"], t: "닭은 피하기" }],
        items: [{ img: "straw_gold", t: "볏짚 +40" }, { img: "thatch_roof", t: "초가집 +150" }, { img: "chicken_1", t: "닭 -30" }] },
      factImgs: ["stonewall", "thatch_roof", "straw_gold"],
      config: { durationSec: 50, straw: 6 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 57, chicks: 1, chickRatio: 0.6 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 50, chicks: 2, chickRatio: 0.75 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 45, chicks: 3, chickRatio: 0.9 }
      },
      fact: "아산 외암마을은 국가민속문화유산이고, 지금도 사람이 살아요. 돌담이 유명해요.",
      quiz: {
        q: "아산 외암마을에 대해 맞는 것은?",
        choices: ["지금도 사람이 사는 마을이에요", "사람은 모두 떠나고 빈집만 남은 마을이에요", "바닷가 항구 마을이에요", "요즘 새로 지은 놀이공원이에요"],
        answer: 0,
        explain: "외암마을은 국가민속문화유산이고, 지금도 사람이 살아요. 돌담이 유명해요.",
        hint: "빈집만 남은 곳이 아니라 주민이 실제로 살고 있어요."
      },
      // 9차 [11]: 같은 라운드에서 번갈아 나오는 문제(국가유산청 국가유산포털 '아산 외암마을' 설명에서 확인)
      quizAlt: [
        {
          q: "외암마을이라는 이름은 어디에서 왔을까요?",
          choices: ["이간이 지은 호 '외암'에서", "임금님이 내려 준 상 이름에서", "바닷가 항구 이름에서", "새로 지은 놀이공원 이름에서"],
          answer: 0,
          explain: "이정의 6대손 이간이 호를 '외암'이라 지은 뒤, 마을 이름도 '외암'이라 불렀다고 전해요.",
          hint: "마을 이름은 옛 학자가 지은 또 다른 이름에서 왔어요."
        },
        {
          q: "외암마을을 지나 흐르는 냇물은 어느 산에서 시작될까요?",
          choices: ["설화산", "한라산", "백두산", "지리산"],
          answer: 0,
          explain: "외암마을은 설화산 기슭에 있고, 설화산에서 시작된 냇물이 마을을 지나며 멋진 정원을 이루어요.",
          hint: "산 이름의 첫소리가 ㅅㅎㅅ이에요."
        },
        // 12-26 헬피 16차 아산 1·2(외암마을)·9·10(지중해마을)
        { q: "외암마을은 얼마나 오랜 역사를 간직했을까요?", choices: ["100년", "500년", "1,000년", "50년"], answer: 1, explain: "외암마을은 500년 역사를 간직한 마을이에요.", hint: "100년의 다섯 배쯤 되는 세월을 간직했어요." },
        { q: "외암마을은 무엇이라고 불릴까요?", choices: ["살아있는 바다 마을", "살아있는 꽃 마을", "살아있는 기차 마을", "살아있는 민속박물관"], answer: 3, explain: "외암마을은 살아있는 민속박물관이라고 불려요.", hint: "옛 집과 생활 모습을 그대로 지닌 채 사람이 사는 곳이에요." },
        { q: "지중해마을은 몇 동의 건물로 이루어져 있을까요?", choices: ["16동", "66동", "660동", "6동"], answer: 1, explain: "지중해마을은 66동의 건물로 이루어져 있어요.", hint: "60보다 여섯 동 더 많은 건물이 모여 있어요." },
        { q: "지중해마을 건물의 특징은 무엇일까요?", choices: ["빨간 지붕과 검은 벽", "초록 지붕과 노란 벽", "유리 벽", "파란 지붕과 하얀 벽"], answer: 3, explain: "지중해마을 건물은 파란 지붕과 하얀 벽이 특징이에요.", hint: "지붕은 맑은 하늘빛, 벽은 구름빛이에요." }
      ]
    },
    {
      title: "국궁 과녁",
      howto: "화면 위 바람 글씨(← 바람 2)를 보고, ◀ ▶ 로 바람 반대쪽을 겨눈 뒤 활 놓기(스페이스·화면 누르기). 화살 15발, 5발마다 과녁이 멀어지고 바람이 세져요.",
      template: "archery",
      guide: { rule: "바람 반대쪽을 겨누고 과녁 가운데를 맞혀요!", steps: [{ ctl: ["lr"], t: "겨누는 곳 옮기기" }, { ctl: ["space"], t: "활 놓기" }, { ctl: ["tap"], t: "화면 눌러 활 놓기" }],
        items: [{ img: "target", t: "가운데 10점" }, { img: "wind_flag_1", t: "바람 보기" }, { img: "arrow", t: "화살 15발" }] },
      factImgs: ["target", "bow", "arrow"],
      config: { durationSec: 40 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 46 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 40 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 36 }
      },
      fact: "아산은 이순신 장군 집안의 터전이며, 현충사가 있어요.",
      quiz: {
        q: "이순신 장군을 기억하려고 만든, 아산에 있는 곳은 어디일까요?",
        choices: ["현충사", "추사고택", "독립기념관", "해미읍성"],
        answer: 0,
        explain: "아산은 이순신 장군 집안의 터전이며, 현충사가 있어요.",
        hint: "첫소리가 ㅎㅊㅅ이에요."
      },
      // 12-26 헬피 16차 아산 7·8(영인산자연휴양림)
      quizAlt: [
        { q: "영인산자연휴양림의 넓이는 얼마일까요?", choices: ["39만 평", "3만 평", "390만 평", "9만 평"], answer: 0, explain: "영인산자연휴양림의 넓이는 39만 평이에요.", hint: "40만 평에서 1만 평이 모자라요." },
        { q: "영인산자연휴양림에서 묵을 수 있는 곳은 무엇일까요?", choices: ["바다 호텔", "기차 객실", "숲속의 집", "동굴"], answer: 2, explain: "영인산자연휴양림에는 ‘숲속의 집’이 있어요.", hint: "나무 사이에 지은 숙소에서 잘 수 있어요." }
      ]
    }
  ],

  ending: {
    story: "오늘 임금님 행차 준비를 모두 마쳤어요. 세종 등 조선의 임금들이 온양온천에 행차했고, 그곳에 온양행궁이 있었어요. 아산 외암마을은 국가민속문화유산이고 지금도 사람이 살며, 돌담이 유명해요. 그리고 아산은 이순신 장군 집안의 터전이며, 현충사가 있어요.",
    more: [
      { title: "현충사", text: "이순신 장군을 기리는 곳이에요.", photo: "assets/img/places/asan_hyeonchungsa.jpg", photoBy: "아산시", img: "gate_asan", pos: "80% 50%", url: "https://hcs.khs.go.kr/html/HtmlPage.do?pg=%2Fn_hcs%2Fintro%2Fintro01.jsp&mn=HCS_04_01", src: "국가유산청 현충사관리소" },
      { title: "외암마을", text: "돌담길이 이어진, 지금도 사람이 사는 옛 마을이에요.", photo: "assets/img/places/asan_oeam.jpg", photoBy: "아산시", img: "gate_asan", pos: "20% 55%", url: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=18%2C02360000%2C34&pageNo=1_1_1_0", src: "국가유산청 국가유산포털" },
      { title: "곡교천 은행나무길", text: "가을이면 노란 은행나무 길이 펼쳐져요.", photo: "assets/img/places/asan_gokgyo.jpg", photoBy: "아산시", img: "mini_asan", pos: "50% 50%", url: "https://www.asan.go.kr/main/", src: "아산시청 누리집" }
    ]
  }
};

window.MISSIONS.hongseong = {
  storyTitle: "광천 새우젓 장 열기",
  intro: "곧 장이 열려요! 남당항에서 해산물을 받고, 토굴에 항아리를 쌓고, 목장을 달려 장 열 준비를 하자!",
  panoramaBg: "gate_hongseong",

  rounds: [
    {
      title: "남당항 바다 지키기",
      howto: "배를 움직여요. 물대포 물은 저절로 나가요. 쓰레기는 물로 치우고, 해파리는 물로 밀어내고, 대하·새조개는 배로 받아 그물에 담아요!",
      template: "seashoot",
      guide: { rule: "쓰레기는 물로 치우고, 대하·새조개는 배로 받아요!", steps: [{ ctl: ["arrows"], t: "배 움직이기" }, { ctl: ["tap"], t: "누른 쪽으로 배 옮기기" }, { ctl: ["arrows"], t: "물은 저절로 나가요" }],
        items: [{ img: "daeha", t: "대하 받기" }, { img: "saejogae", t: "새조개 받기" }, { img: "can", t: "쓰레기 치우기" }, { img: "jellyfish", t: "해파리 밀어내기" }] },
      factImgs: ["daeha", "saejogae", "boat"],
      config: { durationSec: 40 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 46 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 40 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 36 }
      },
      fact: "홍성 남당항은 대하와 새조개로 알려져 있어요.",
      quiz: {
        q: "홍성 남당항은 무엇으로 알려져 있을까요?",
        choices: ["대하와 새조개", "사과와 배", "호두와 팥", "인삼과 대추"],
        answer: 0,
        explain: "홍성 남당항은 대하와 새조개로 알려져 있어요."
      },
      // 12-26 헬피 16차 홍성 3(남당항 대하축제)·9·10(죽도). 4번은 문제 속 '대하축제'가 답 '맨손으로 대하 잡기'를 알려 줘서 뺌(규칙 ③)
      quizAlt: [
        { q: "남당항 대하축제는 주로 언제 열릴까요?", choices: ["3~4월", "12~1월", "6~7월", "9~10월"], answer: 3, explain: "남당항 대하축제는 매년 9~10월경에 열려요." },
        { q: "죽도라는 이름은 왜 붙었을까요?", choices: ["돌이 많아서", "배가 많아서", "대나무가 많이 자라서", "새가 많아서"], answer: 2, explain: "죽도라는 이름은 대나무가 많이 자라서 붙었어요." },
        { q: "죽도에서 물이 빠지면 섬 둘레를 어떻게 지나갈 수 있을까요?", choices: ["걸어서 지나갈 수 있어요", "배를 타고 지나갈 수 있어요", "수영해서 지나갈 수 있어요", "다리를 건너 지나갈 수 있어요"], answer: 0, explain: "죽도는 물이 빠지면 걸어서 돌아볼 수 있어요." }
      ]
    },
    {
      title: "토굴 항아리 쌓기",
      howto: "항아리 블록을 돌리고(↑) 옮겨(←→) 한 줄을 가득 채워요. 다음 블록을 보고, C로 보관할 수 있어요. 점점 빨라져요!",
      template: "stack",
      guide: { rule: "항아리 블록으로 한 줄을 가득 채워요!", steps: [{ ctl: ["lr"], t: "옮기기" }, { ctl: ["↑"], t: "돌리기" }, { ctl: ["↓"], t: "빨리 내리기" }],
        items: [{ img: "v10_onggi_brown", t: "옹기 블록" }, { img: "v10_onggi_brown_crack", t: "한 줄 채우면 깨져요 +100" }] },
      factImgs: ["jar_3", "bg_hongseong_cave"],
      config: { durationSec: 53 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 61 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 53 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 48 }
      },
      // 12-26 사용자: 홍성군청 https://www.hongseong.go.kr/kor/sub05_0603.do "13~15℃의 일정한 온도와 85% 이상의 습도" → 14~15℃ 를 13~15℃ 로
      fact: "광천 토굴새우젓은 2024년 국가중요어업유산 제15호로 지정되었어요. 토굴은 1년 내내 13~15℃ 안팎이에요.",
      quiz: {
        q: "광천 토굴은 1년 내내 몇 도 안팎일까요?",
        choices: ["13~15℃", "3~5℃", "23~25℃", "33~35℃"],
        answer: 0,
        explain: "광천 토굴은 1년 내내 13~15℃ 안팎이에요."
      },
      // 12-26 헬피 16차 홍성 2(토굴 새우젓)·7·8(홍주읍성). 1번(토굴 온도)은 위 문제와 같아 뺌
      quizAlt: [
        // 정답·풀이는 사용자가 고쳐 줌(출처 = 위 홍성군청 주소)
        { q: "광천 새우젓을 토굴에서 숙성하는 까닭은 무엇일까요?", choices: ["온도와 습도를 일정하게 지키려고", "햇빛을 많이 받으려고", "바닷물이 들어오게 하려고", "냄새를 없애려고"], answer: 0, explain: "토굴은 온도와 습도가 일정해서 새우젓이 맛있게 익어요." },
        { q: "홍주읍성 안에 있는 여하정은 어떤 모양일까요?", choices: ["둥근 탑", "긴 다리", "높은 성문", "6각형 수상정"], answer: 3, explain: "홍주읍성 안에는 6각형 수상정인 여하정이 있어요." },
        { q: "홍주읍성 안에 있는 동헌의 이름은 무엇일까요?", choices: ["여하정", "안회당", "홍주아문", "객사"], answer: 1, explain: "홍주읍성 안에는 동헌인 안회당이 있어요." }
      ]
    },
    {
      title: "한우 목장 달리기",
      howto: "소가 저절로 달려요. 울타리·건초·바위·웅덩이와 낮은 새는 뛰어넘고(길게 누르면 더 높이), 높은 새는 ↓로 숙여요. 황금 워낭은 3초 무적, 여물은 점수! 새는 15초 뒤부터 와요.",
      template: "runner",
      guide: { rule: "뛰어넘고 숙이며 끝까지 달려요!", steps: [{ ctl: ["space"], t: "뛰기(길게 = 높이)" }, { ctl: ["down"], t: "숙이기(높은 새)" }, { ctl: ["tap"], t: "화면 눌러 뛰기" }],
        items: [{ img: "v10_item_bell", t: "워낭 = 3초 무적" }, { img: "v10_item_feed", t: "여물 +30" }, { img: "v10_bird_magpie_2", t: "새는 피하기" }] },
      factImgs: ["v10_cow_run_1", "v10_obs_hay", "v10_obs_fence"],
      config: { durationSec: 40, speedMax: 1.5, cluster: 2 },   // 8차: 시간 3분의 2
      levels: {   // 9차 [8]: speedMax = 처음 속도의 최대 배수, cluster = 연속 장애물 최대 개수(1 = 없음). 판 시간 끝까지 달리면 성공
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 40, speedMax: 1.3, cluster: 1, birdP: 0.3 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 40, speedMax: 1.5, cluster: 2, birdP: 0.4 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 40, speedMax: 1.8, cluster: 3, birdP: 0.5 }
      },
      fact: "홍성 사람들은 들판에서 소를 키워 왔어요.",
      quiz: {
        q: "홍성 사람들은 들판에서 무엇을 키워 왔을까요?",
        choices: ["소", "낙타", "순록", "캥거루"],
        answer: 0,
        explain: "홍성 사람들은 들판에서 소를 키워 왔어요."
      },
      // 12-26 헬피 16차 홍성 5·6(용봉산)
      quizAlt: [
        { q: "용봉산의 높이는 얼마일까요?", choices: ["318m", "831m", "381m", "138m"], answer: 2, explain: "용봉산의 높이는 381m예요." },
        { q: "용봉산이 ‘제2의 금강산’이라고 불리는 까닭은 무엇일까요?", choices: ["바위와 기암괴석이 많아서", "모래언덕이 넓어서", "호수가 커서", "눈이 많이 와서"], answer: 0, explain: "용봉산은 바위가 많아 ‘제2의 금강산’이라고 불려요." }
      ]
    }
  ],

  ending: {
    story: "오늘 광천 새우젓 장을 활짝 열었어요. 홍성 남당항은 대하와 새조개로 알려져 있어요. 광천 토굴새우젓은 2024년 국가중요어업유산 제15호로 지정되었고, 토굴은 1년 내내 13~15℃ 안팎이에요. 그리고 홍성 사람들은 들판에서 소를 키워 왔어요.",
    more: [
      { title: "남당항", text: "대하와 새조개로 알려진 바닷가 항구예요.", img: "gate_hongseong", pos: "20% 55%", url: "https://www.hongseong.go.kr/prog/tursmCn/tour/sub01_0202/view.do?cntNo=13", src: "홍성군 문화관광" },
      { title: "광천 토굴새우젓", text: "토굴에서 새우젓을 익혀요. 가을에 축제가 열려요.", photo: "assets/img/places/hs_gwangcheon.jpg", photoBy: "충남문화관광재단", img: "gate_hongseong", pos: "80% 50%", url: "https://www.hongseong.go.kr/prog/tursmCn/tour/sub03_02/view.do?cntNo=42", src: "홍성군 문화관광 · 축제" },
      { title: "용봉산", text: "바위가 아름다운 산이에요.", img: "mini_hongseong", pos: "50% 50%", url: "https://www.hongseong.go.kr/prog/tursmCn/tour/sub01_0103/view.do?cntNo=3", src: "홍성군 문화관광" }
    ]
  }
};

window.MISSIONS.yesan = {
  storyTitle: "예산의 세 보물 밝히기",
  intro: "예산에 숨어 있는 세 가지 보물 - 사과, 세한도, 농민독본을 찾아보자!",
  panoramaBg: "gate_yesan",

  rounds: [
    {
      title: "사과 수확 러시",
      howto: "과수원을 돌아다니며 잘 익은 사과를 따요. 벌레 사과는 피해요. 방향키나 화면을 눌러 움직여요.",
      template: "orchard",
      guide: { rule: "잘 익은 사과를 따고, 벌레 사과는 피해요!", steps: [{ ctl: ["arrows"], t: "토끼 걷기" }, { ctl: ["tap"], t: "누른 곳으로 걷기" }, { ctl: ["arrows"], t: "사과에 닿으면 따기" }],
        items: [{ img: "apple", t: "사과 +25" }, { img: "apple_gold", t: "황금 사과 +80" }, { img: "apple_bug", t: "벌레 사과 -40" }] },
      factImgs: ["apple", "apple_gold", "v10_apple_basket"],
      config: { durationSec: 40, easySec: 10, rampSec: 40 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 46 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 40 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 36 }
      },
      fact: "예산사과는 지리적표시 등록 특산물이에요.",
      quiz: {
        // 10차 [6]: 정답 속에 문제 낱말(등록·특산물)이 보이고 오답의 종류가 달랐던 것을 고침
        q: "예산에서 나는 과일 가운데, 나라에 이름이 등록된 특산물은 무엇일까요?",
        choices: ["사과", "귤", "바나나", "망고"],
        answer: 0,
        explain: "예산사과는 지리적표시 등록 특산물이에요. 지리적표시는 그 지역의 자연환경이나 사람들의 솜씨 덕분에 품질이 좋고 유명해진 특산물이 바로 그 지역에서 났다는 것을 알려 주는 표시예요."
      },
      // 12-26 헬피 16차 예산 1·2(예당호 출렁다리 — 출처 https://www.yesan.go.kr/bridge/sub01_03_01.do)·7(예산사과 수출).
      //  3번(천연기념물 새 = 황새)은 보기 '두루미'도 천연기념물이라 정답이 둘이 되어 뺌(규칙 ②). 4번(황새권역마을 쌀)은 공식 누리집 근거가 없어 뺌(사용자)
      quizAlt: [
        { q: "예산사과는 어느 나라로 수출했을까요?", choices: ["대만·러시아·베트남", "캐나다·멕시코·칠레", "이집트·케냐·남아공", "노르웨이·핀란드·스웨덴"], answer: 0, explain: "예산사과는 대만·러시아·베트남 등으로 수출했어요." },
        { q: "예당호 출렁다리의 길이는 얼마일까요?", choices: ["204m", "402m", "640m", "1,002m"], answer: 1, explain: "예당호 출렁다리의 길이는 402m예요." },
        { q: "예당호 출렁다리 주탑은 무엇을 닮았을까요?", choices: ["배가 지나가는 모양", "꽃이 피는 모양", "기차가 달리는 모양", "황새가 날개를 편 모양"], answer: 3, explain: "주탑과 케이블이 황새가 날개를 편 모양을 닮았어요." }
      ]
    },
    {
      title: "추사 붓길",
      howto: "방향 바꾸기·오르기 단추로 붓 자국 계단을 올라요. '세·한·도' 세 글자를 모으면 부스터! 떨어지면 하트가 하나 줄고 그 자리에서 다시 올라요.",
      template: "stairs",
      guide: { rule: "붓 자국 계단을 올라요. 세·한·도를 모으면 부스터!", steps: [{ ctl: ["→", "space"], t: "오르기" }, { ctl: ["←"], t: "방향 바꾸기" }, { ctl: ["tap"], t: "왼쪽 = 바꾸기, 오른쪽 = 오르기" }],
        items: [{ img: "brush_step_1", t: "붓 자국 계단" }, { img: "ui_square", t: "글자 모으기" }, { img: "ui_heart", t: "하트 = 기회" }] },
      factImgs: ["scroll_frame", "brush_step_1", "inkstone"],
      config: { word: ["세", "한", "도"], goalSteps: 167, lives: 3 },   // 8차: 시간 3분의 2
      levels: {   // 8차: 난이도. 9차 [7]: lives = 하트(기회) 수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, goalSteps: 120, drainMul: 0.75, lives: 5 },
        normal: { start: 0, cap: 1, easyMul: 1, goalSteps: 167, drainMul: 1, lives: 3 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, goalSteps: 220, drainMul: 1.3, lives: 3 }
      },
      fact: "추사 김정희의 옛집 추사고택이 예산에 있어요. 대표 작품으로 세한도가 있어요.",
      quiz: {
        q: "추사 김정희의 대표 작품은 무엇일까요?",
        choices: ["세한도", "몽유도원도", "인왕제색도", "금강전도"],
        answer: 0,
        explain: "추사 김정희의 대표 작품으로 세한도가 있어요."
      },
      // 12-26 헬피 16차 예산 10(보부상박물관 — 옛 문화). 9번(내포보부상촌)은 문제 속 '보부상'이 답에 그대로 있어 뺌(규칙 ③)
      quizAlt: [
        { q: "보부상박물관에서 알 수 있는 것은 무엇일까요?", choices: ["옛날 장터에서 물건을 팔던 일", "옛날 농사지어 곡식을 거두던 일", "옛날 물고기를 잡던 일", "옛날 그릇을 만들던 일"], answer: 0, explain: "보부상은 옛날 장터에서 물건을 사고팔던 상인이에요." }
      ]
    },
    {
      title: "먹물 글자 뿌리기",
      howto: "뿌리기 단추(스페이스·화면 누르기)로 먹물을 뿌려 낱말에 들어가는 글자만 맞혀요. 먹물은 개수가 정해져 있고 천천히 다시 차요. 틀린 글자가 떨어뜨리는 먹물 방울은 피해요!",
      template: "inkshoot",
      guide: { rule: "낱말에 들어가는 글자에만 먹물을 뿌려요!", steps: [{ ctl: ["lr"], t: "토끼 옮기기" }, { ctl: ["space"], t: "먹물 뿌리기" }, { ctl: ["tap"], t: "누른 쪽에 뿌리기" }],
        items: [{ img: "ui_square", t: "글자판" }, { img: "ink_drop", t: "먹물 방울은 피하기" }, { img: "books", t: "낱말 완성" }] },
      factImgs: ["books", "ink_drop", "lantern"],
      config: { words: ["농민독본", "윤봉길", "덕산"], durationSec: 40,   // 8차: 시간 3분의 2
        // 8차: 낱말을 완성하면 보여 줄 뜻 한 줄 — 아래 fact 문장(윤봉길은 예산 덕산 출신으로, 고향에서 농민들에게 글을 가르치고 『농민독본』을 썼어요)에서만 뽑음
        meanings: { "농민독본": "윤봉길이 고향 농민들에게 글을 가르치며 쓴 책", "윤봉길": "예산 덕산 출신, 고향 농민들에게 글을 가르쳤어요", "덕산": "윤봉길의 고향(예산 덕산)" } },
      levels: {   // 8차: 난이도(초급·중급·고급). start·cap = 어려움 곡선의 시작·끝(0~1, 1 넘으면 더 어려움), easyMul = 처음 쉬운 시간 배수
        beginner: { start: 0, cap: 0.5, easyMul: 1.5, durationSec: 46, inkMax: 8, inkRefill: 0.9, dropRate: 0.05 },
        normal: { start: 0, cap: 1, easyMul: 1, durationSec: 40, inkMax: 6, inkRefill: 1.3, dropRate: 0.4 },
        hard: { start: 0.3, cap: 1.15, easyMul: 0.5, durationSec: 36, inkMax: 5, inkRefill: 1.8, dropRate: 1 }
      },
      fact: "윤봉길은 예산 덕산 출신으로, 고향에서 농민들에게 글을 가르치고 『농민독본』을 썼어요.",
      quiz: {
        q: "윤봉길 선생이 고향 농민들에게 가르친 것은 무엇일까요?",
        choices: ["글", "노래", "춤", "그림"],
        answer: 0,
        explain: "윤봉길은 고향에서 농민들에게 글을 가르치고 『농민독본』을 썼어요."
      },
      // 12-26 헬피 16차 예산 5·6(덕산온천 — 이 판의 낱말 '덕산'). 사용자가 공식 누리집과 맞춰 고쳐 줌:
      //  역사 = https://www.yesan.go.kr/prog/trrsrt/tour/sub02_01_10/view.do?trrsrtNo=15 , 온도 = https://korean.visitkorea.or.kr/detail/rem_detail.do?cotid=9a881a8e-f3fb-4477-a87c-f5360c9a945e
      quizAlt: [
        { q: "덕산온천은 언제부터 알려졌을까요?", choices: ["50~60년 전", "500~600년 전", "5,000~6,000년 전", "5~6년 전"], answer: 1, explain: "덕산온천은 500~600년 전부터 알려졌어요." },
        { q: "덕산온천의 물은 몇 도일까요?", choices: ["약 29도", "약 69도", "약 89도", "약 49도"], answer: 3, explain: "덕산온천의 물은 뜨거울 때 약 49도예요." }
      ]
    }
  ],

  ending: {
    story: "오늘 예산에서 세 가지 보물을 모두 찾았어요. 예산사과는 지리적표시 등록 특산물이에요. 추사 김정희의 옛집 추사고택이 예산에 있고, 대표 작품으로 세한도가 있어요. 예산 덕산 출신인 윤봉길은 고향에서 농민들에게 글을 가르치고 『농민독본』을 썼어요.",
    more: [
      { title: "추사고택", text: "추사 김정희의 옛집이에요.", img: "gate_yesan", pos: "50% 45%", url: "https://www.yesan.go.kr/prog/trrsrt/tour/sub02_01_03/view.do?trrsrtNo=8", src: "예산군 문화관광 · 예산10경" },
      { title: "예당호 출렁다리", text: "넓은 호수 위를 걸어서 건너는 출렁다리예요.", photo: "assets/img/places/ys_yedang.jpg", photoBy: "충청남도", img: "mini_yesan", pos: "50% 50%", url: "https://yesan.go.kr/bridge/sub03_02.do", src: "예산군 예당호출렁다리" }
    ]
  }
};
