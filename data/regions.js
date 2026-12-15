/* =====================================================================
   충남 14칸 지역 정보 — 이 파일 하나만 고치면 화면 내용이 바뀝니다.
   ---------------------------------------------------------------------
   ※ 고칠 때 지킬 것
   1) 따옴표("...") 안의 글자만 고치세요. 쉼표(,)와 중괄호({ })는 지우지 마세요.
   2) 사실 문장은 조사·확인한 자료에 있는 문장만 쓰세요. 새로 지어내지 마세요.
   3) 고친 뒤 index.html 을 더블클릭해서 지도가 그대로 나오는지 보세요.
      지도가 통째로 안 나오면 쉼표나 따옴표가 빠진 것입니다.
   4) tests.html 을 열면 14칸·활성 4칸이 맞는지 자동으로 검사합니다.

   ※ 각 칸의 항목 설명
   id        : 영어 이름표(주소창 game.html?region=이것). 바꾸지 마세요.
               지도 모양(assets/map/chungnam_map.js)과 짝이 맞아야 합니다.
   name      : 화면에 보이는 지역 이름
   active    : true = 게임 열림 / false = 회색, "준비 중"
   color     : 지도에서 칠할 색(활성 칸만 사용). css/style.css 의 색 이름과 같은 값
   gameName  : 게임 이름(지도 정보 카드와 게임 시작 화면에 나옴)
   intro     : 지역 한 문장 소개(정보 카드, 게임 시작 화면)
   topics    : 게임에 들어간 소재 2~3개
               title = 소재 이름 / inGame = 게임 속 어디에 나오는지(짧게)
               fact  = "게임 속 그것은 실제로 이래요"에 나오는 실제 설명
               note  = (있을 때만) "게임 속" 줄 아래 붙는 짧은 알림
               icon  = 게임 시작 화면에 미리 보여 줄 그림 에셋 ID
   oh        : 결과 화면 "오!" 사실 한 줄(위 fact 문장 안에서 골라 씀)
   more      : 더 알아보기(게임에 안 들어간 소재). title = 이름, text = 토막글
   links     : 누리집. label = 보이는 글자, url = 주소. 첫 번째가 공식 누리집
   caution   : 글을 고칠 때 조심할 점(화면에는 안 나옴. 고치는 사람에게 남기는 메모)
   ===================================================================== */

window.REGIONS = [

  /* ───────── 1차 제작 4곳 (active: true) ───────── */

  {
    id: "cheonan",
    name: "천안",
    active: true,
    color: "#A47148",            // 호두 갈색
    gameName: "삼거리 장터 살리기",
    intro: "천안삼거리는 서울·경상도·전라도로 가는 길이 갈라지던 곳이고, 호두과자가 시작된 고장이에요!",
    topics: [
      {
        title: "천안삼거리",
        icon: "cheonan_signpost",
        inGame: "1판: 삼거리 스네이크 - 호두를 모아 서울·경상도·전라도 길로 배달",
        fact: "천안삼거리는 서울·경상도·전라도로 가는 길이 갈라지던 곳이에요."
      },
      {
        title: "호두과자",
        icon: "cheonan_hodugwaja",
        inGame: "2판: 호두과자 리듬 굽기",
        note: "게임을 위해 단순하게 만든 순서예요.",   // 사람이 정한 문장(2차 지시 결정 3)
        fact: "천안 호두과자는 1930년대 천안역 근처에서 시작되었어요."
      },
      {
        title: "유관순",
        icon: "common_taegukgi",
        inGame: "3판: 태극기 맞추기",
        fact: "유관순은 1919년 아우내장터(병천) 만세운동에 앞장섰어요."
      }
    ],
    oh: "천안 호두과자는 1930년대 천안역 근처에서 시작되었어요.",
    more: [
      { title: "천안흥타령춤축제", text: "세계 여러 나라 사람들이 춤과 공연을 선보이는 축제" },
      { title: "병천순대", text: "옛 장터에서 시작된 순대 음식 문화" },
      { title: "독립기념관", text: "독립을 위해 힘쓴 사람들의 이야기와 자료" },
      { title: "천안배", text: "지리적표시 등록 특산물" },
      { title: "직산현 관아", text: "조선 시대 관청 건물" }
    ],
    links: [
      { label: "천안시 누리집", url: "https://www.cheonan.go.kr/kor.do" },
      { label: "천안시 문화관광", url: "https://www.cheonan.go.kr/tour.do" }    ],
    caution: "모든 호두과자가 천안산 호두로 만들어진다고 쓰지 말 것. 옛 삼거리와 오늘날 공원을 구분할 것."
  },

  {
    id: "asan",
    name: "아산",
    active: true,
    color: "#7EC8E3",            // 온천 하늘색
    gameName: "온양 행궁 행차 준비",
    intro: "아산은 조선의 임금들이 행차한 온양온천과 돌담으로 유명한 외암마을이 있고, 이순신 장군 집안의 터전인 고장이에요!",
    topics: [
      {
        title: "온양온천·온양행궁",
        icon: "asan_hotspring",
        inGame: "1판: 온천 김 점프",
        fact: "세종 등 조선의 임금들이 온양온천에 행차했고, 그곳에 온양행궁이 있었어요."
      },
      {
        title: "외암마을",
        icon: "asan_thatched_house",
        inGame: "2판: 외암마을 돌담 미로",
        fact: "아산 외암마을은 국가민속문화유산이고, 지금도 사람이 살아요. 돌담이 유명해요."
      },
      {
        title: "이순신·현충사",
        icon: "asan_tile_house",
        inGame: "3판: 국궁 과녁",
        fact: "아산은 이순신 장군 집안의 터전이며, 현충사가 있어요."
      }
    ],
    oh: "아산 외암마을은 지금도 사람이 사는 마을이에요.",
    more: [
      { title: "곡교천 은행나무길", text: "가을이면 황금빛 터널, 은행나무는 아산의 시목" },
      { title: "온양민속박물관", text: "조상들의 옷과 농기구" },
      { title: "신정호정원", text: "사람이 만든 호수와 정원" },
      { title: "아산맑은쌀", text: "아산의 쌀 브랜드" },
      { title: "도고온천·아산온천", text: "온양온천과 함께 아산의 3대 온천" }
    ],
    links: [
      { label: "아산시 누리집", url: "https://www.asan.go.kr/main/" }    ],
    caution: "이순신은 서울에서 태어났으므로 아산을 출생지라고 쓰지 말 것. 온천의 치료 효과를 장담하지 말 것. 외암마을을 사람이 안 사는 전시 마을처럼 쓰지 말 것. 거북선은 장식 모형으로만."
  },

  {
    id: "yesan",
    name: "예산",
    active: true,
    color: "#D9534F",            // 사과 빨강
    gameName: "예산의 세 보물 밝히기",
    intro: "예산은 사과가 자라고, 추사 김정희의 옛집 추사고택이 있으며, 윤봉길 선생의 고향이에요!",
    // 3차: '지역별 게임 1개'에서 '스토리 미션'(data/missions.js)으로 바뀌어, 아래 topics는
    // 이제 첫 화면 카드 미리보기(index.html)에만 쓰임. 실제 세 판 글·사실·퀴즈는 missions.js에 있음
    topics: [
      {
        title: "사과",
        icon: "yesan_apple",
        inGame: "1판: 떨어지는 사과 받기",
        fact: "예산사과는 지리적표시 등록 특산물이에요."
      },
      {
        title: "추사 김정희",
        icon: "yesan_pencil",
        inGame: "2판: 추사 붓길 오르기",
        fact: "추사 김정희의 옛집 추사고택이 예산에 있어요. 대표 작품으로 세한도가 있어요."
      },
      {
        title: "윤봉길",
        icon: "yesan_dokbon",
        inGame: "3판: 『농민독본』 글자 받기",
        fact: "윤봉길은 예산 덕산 출신으로, 고향에서 농민들에게 글을 가르치고 『농민독본』을 썼어요."
      }
    ],
    oh: "사과 모양의 전망대도 볼 수 있어요.",
    more: [
      { title: "예당호·출렁다리", text: "넓은 호수 위의 출렁다리와 음악분수" },
      { title: "추사 김정희", text: "예산에서 태어난 조선 시대 학자로 추사체를 완성" },
      { title: "의좋은 형제", text: "서로 아끼며 살았다고 전해지는 형제 이야기" },
      { title: "예산상설시장", text: "여러 가지 먹거리와 생활용품을 만날 수 있는 시장으로, 예산의 맛을 즐기려는 사람들이 찾아오는 곳" }
    ],
    links: [
      { label: "예산군 누리집", url: "https://www.yesan.go.kr/kor.do" },
      { label: "예산군 문화관광", url: "https://www.yesan.go.kr/tour/index.do" }    ],
    caution: "예산상설시장 설명은 2차 지시에서 받은 문장(사람이 정함). 3차 지시로 실제 게임은 data/missions.js의 스토리 미션(사과 받기·추사 붓길·농민독본 글자 받기)으로 바뀜 — 위 topics는 첫 화면 카드 미리보기에만 씀."
  },

  {
    id: "hongseong",
    name: "홍성",
    active: true,
    color: "#3D7EA6",            // 바다 파랑
    gameName: "광천 새우젓 장 열기",
    intro: "홍성 남당항은 대하와 새조개로 알려져 있고, 광천에는 토굴새우젓이 있으며, 들판에서 소를 키워 온 고장이에요!",
    topics: [
      {
        title: "남당항",
        icon: "hongseong_daeha",
        inGame: "1판: 남당항 그물",
        fact: "홍성 남당항은 대하와 새조개로 알려져 있어요."
      },
      {
        title: "광천 토굴새우젓",
        icon: "hongseong_onggi",
        inGame: "2판: 토굴 항아리 쌓기",
        fact: "광천 토굴새우젓은 2024년 국가중요어업유산 제15호로 지정되었어요. 토굴은 1년 내내 14~15℃ 안팎이에요."
      },
      {
        title: "한우",
        icon: "hongseong_hanwoo",
        inGame: "3판: 한우 목장 달리기",
        fact: "홍성 사람들은 들판에서 소를 키워 왔어요."
      }
    ],
    oh: "광천 토굴은 1년 내내 14~15℃ 안팎이에요.",
    more: [
      { title: "광천김", text: "토굴새우젓과 함께 홍성을 대표하는 특산물" },
      { title: "김좌진", text: "홍성에서 태어난 독립운동가" },
      { title: "한용운", text: "홍성에서 태어난 독립운동가이자 시인" },
      { title: "용봉산", text: "바위가 아름다운 산" }
    ],
    links: [
      { label: "홍성군 누리집", url: "https://www.hongseong.go.kr" },
      { label: "홍성군 문화관광", url: "https://www.hongseong.go.kr/tour/" }    ],
    caution: "대하와 새우젓용 작은 새우는 다른 것. 독립운동가는 뜻과 기념으로만 소개."
  },

  /* ───────── 준비 중 10곳 (active: false) ─────────
     나중에 열 때: active 를 true 로 바꾸고, color·gameName·intro·topics·oh·more·links 를
     위 4곳처럼 채우세요. 자료가 없으면 빈칸("")으로 두세요. */

  { id: "gongju",          name: "공주",     active: false },
  { id: "boryeong",        name: "보령",     active: false },
  { id: "seosan",          name: "서산",     active: false },
  { id: "dangjin",         name: "당진",     active: false },
  { id: "geumsan",         name: "금산",     active: false },
  { id: "buyeo",           name: "부여",     active: false },
  { id: "seocheon",        name: "서천",     active: false },
  { id: "cheongyang",      name: "청양",     active: false },
  { id: "taean",           name: "태안",     active: false },
  { id: "nonsan_gyeryong", name: "논산계룡", active: false }  // 논산시 + 계룡시를 한 칸으로

];

/* 지도 아래에 나오는 출처 문구(바꾸지 마세요) */
window.MAP_SOURCE = "지도: 통계청 2013 센서스용 행정구역경계(southkorea-maps 가공, 자유 이용)";
