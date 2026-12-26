/* =====================================================================
   충남 14칸 지역 정보 — 이 파일 하나만 고치면 화면 내용이 바뀝니다.
   ---------------------------------------------------------------------
   ※ 고칠 때 지킬 것
   1) 따옴표("...") 안의 글자만 고치세요. 쉼표(,)와 중괄호({ })는 지우지 마세요.
   2) 사실 문장은 조사·확인한 자료에 있는 문장만 쓰세요. 새로 지어내지 마세요.
   3) 고친 뒤 index.html 을 더블클릭해서 지도가 그대로 나오는지 보세요.
      지도가 통째로 안 나오면 쉼표나 따옴표가 빠진 것입니다.
   4) tests.html 을 열면 14칸·활성 12칸이 맞는지 자동으로 검사합니다.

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
        fact: "광천 토굴새우젓은 2024년 국가중요어업유산 제15호로 지정되었어요. 토굴은 1년 내내 13~15℃ 안팎이에요."
      },
      {
        title: "한우",
        icon: "hongseong_hanwoo",
        inGame: "3판: 한우 목장 달리기",
        fact: "홍성 사람들은 들판에서 소를 키워 왔어요."
      }
    ],
    oh: "광천 토굴은 1년 내내 13~15℃ 안팎이에요.",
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

  /* ───────── 13차에 연 8곳과 준비 중 2곳(청양·논산계룡, active: false) ─────────
     나중에 열 때: active 를 true 로 바꾸고, color·gameName·intro·topics·oh·more·links 를
     위 4곳처럼 채우세요. 자료가 없으면 빈칸("")으로 두세요. */

  {
    id: "gongju",
    name: "공주",
    active: true,   // 12-25 다시 엶: 코덱스 새 게임 gateflag·roast·ferry 연결
    color: "#B5793A",
    gameName: "공주 공산성과 고마나루 이야기",
    intro: "공주는 백제의 왕성 공산성이 있고, 알밤으로 유명한 고장이에요. 고마나루에는 곰 이야기가 전해져요!",
    topics: [
      { title: "공산성", icon: "v13_gate_bg", inGame: "1판: 공산성 수문장 깃발 놀이", fact: "공산성은 금강 가에 있는 백제 왕성이고, 성벽이 2.6km 이어져요. 금서루에서는 옛 수문병 교대식을 재현해요." },
      { title: "군밤축제", icon: "v13_chestnut_bg", inGame: "2판: 군밤 장인", fact: "공주에서는 겨울에 군밤축제가 열려요." },
      { title: "고마나루", icon: "v13_ferry_bg", inGame: "3판: 고마나루 나룻배 사공", fact: "고마나루는 금강가에 소나무 숲이 있는 옛 강나루예요." }
    ],
    oh: "공주 공산성에는 성문이 동서남북 네 곳에 있어요.",
    more: [
      { title: "공주한옥마을", text: "한옥에서 자고 전통문화를 체험하는 곳" },
      { title: "국립공주박물관", text: "백제 유물과 국보를 볼 수 있는 곳" },
      { title: "금강", text: "공주를 지나 흐르는 강" }
    ],
    links: [{ label: "공주 문화관광", url: "https://www.gongju.go.kr/tour/sub01_01_02.do" }],
    caution: "무령왕릉(무덤)·절·성당은 다루지 않음."
  },
  {
    id: "boryeong",
    name: "보령",
    active: true,
    color: "#4C9BD4",
    gameName: "보령 여름 바다 축제",
    intro: "보령은 여름이면 머드축제가 열리고, 오천항의 키조개와 무창포 바닷길이 이름난 바닷가 고장이에요!",
    topics: [
      { title: "머드축제", icon: "v10_mud_ball", inGame: "1판: 진흙 던지기", fact: "보령 대천해수욕장에서는 여름에 머드축제가 열려요." },
      { title: "오천항 키조개", icon: "v12_mud_kijogae", inGame: "2판: 오천항 키조개 잠수", fact: "보령 오천항은 키조개로 알려져 있어요." },
      { title: "무창포 바닷길", icon: "v12_mud_crab", inGame: "3판: 무창포 갯벌 기억왕", fact: "보령 무창포에서는 썰물 때 바닷길이 드러나요." }
    ],
    oh: "보령 대천해수욕장에서는 여름에 머드축제가 열려요.",
    more: [
      { title: "천북굴", text: "보령을 대표하는 맛 가운데 하나" },
      { title: "주꾸미", text: "보령을 대표하는 맛 가운데 하나" },
      { title: "꽃게", text: "크기와 맛으로 이름난 보령 해산물" }
    ],
    links: [{ label: "보령시청 관광명소", url: "https://www.brcn.go.kr/prog/attraction/tour/sub01_07/view.do?attractionCode=6" }],
    caution: "진흙은 사람이 아니라 물건 과녁에만 던짐."
  },
  {
    id: "seosan",
    name: "서산",
    active: true,
    color: "#6FA85B",
    gameName: "서산 읍성 마을 나들이",
    intro: "서산은 해미읍성에서 6쪽마늘 축제가 열리고, 천수만에 철새가 찾아오는 고장이에요!",
    topics: [
      { title: "해미읍성", icon: "v10_fp_flag_red", inGame: "1판: 읍성 탐험", fact: "서산 6쪽마늘 축제는 6월에 해미읍성에서 열려요." },
      { title: "6쪽마늘", icon: "v12_gar_garlic", inGame: "2판: 마늘밭 동물 잡기", fact: "서산에서는 6쪽마늘 축제가 열려요." },
      { title: "천수만 철새", icon: "mini_seosan", inGame: "3판: 천수만 철새 무리 날기", fact: "겨울이 되면 서산 천수만에 철새가 많이 찾아와요." }
    ],
    oh: "서산 생강은 전국 생산량의 33%를 차지해요.",
    more: [
      { title: "서산 생강", text: "전국 생산량의 33%를 차지하는 특산물" },
      { title: "감태", text: "추운 겨울 바다에서 뜯는 해조류" },
      { title: "서산 뜸부기쌀", text: "천수만 물로 기른 쌀" }
    ],
    links: [{ label: "서산시 문화관광", url: "https://www.seosan.go.kr/tour/index.do" }],
    caution: "해미읍성의 박해(종교) 이야기는 다루지 않음."
  },
  {
    id: "dangjin",
    name: "당진",
    active: false,   // 12-26 선생님 의견: 지도에서 닫음(준비 중). 게임 파일은 그대로 둠
    color: "#E8894A",
    gameName: "당진 해맞이 마을 잔치",
    intro: "당진은 왜목마을에서 해돋이와 해넘이를 볼 수 있고, 해나루쌀과 합덕제로 알려진 고장이에요!",
    topics: [
      { title: "해나루쌀", icon: "v12_gar_sack", inGame: "1판: 해나루 쌀 선별소", fact: "해나루쌀은 당진의 대표 농산물이에요." },
      { title: "왜목마을", icon: "v10_sea_fish", inGame: "2판: 왜목마을 낚시왕", fact: "당진 왜목마을에서는 해돋이와 해넘이를 볼 수 있고 갯바위 낚시도 할 수 있어요." },
      { title: "합덕제", icon: "v12_irr_drop", inGame: "3판: 합덕제 풍년 주사위", fact: "합덕제는 조선 3대 저수지 중 하나이고, 세계 관개시설물 유산에 올랐어요." }
    ],
    oh: "당진 삽교호 관광지는 호수와 바다를 한 번에 즐길 수 있는 곳이에요.",
    more: [
      { title: "기지시줄다리기", text: "유네스코 인류무형유산이 된 줄다리기" },
      { title: "면천읍성 남문", text: "옛 모습이 잘 남아 있는 문" },
      { title: "기지시줄다리기박물관", text: "줄다리기를 배우고 알아보는 곳" }
    ],
    links: [{ label: "당진시 문화관광", url: "https://www.dangjin.go.kr/tour/sub03_01_06.do" }],
    caution: "심훈·필경사는 다루지 않음(사용자 지시)."
  },
  {
    id: "geumsan",
    name: "금산",
    active: true,
    color: "#8BB04A",
    gameName: "금산 인삼 장날",
    intro: "금산은 1,500년 동안 인삼을 길러 왔고, 인삼과 약초를 사고파는 시장이 있는 고장이에요!",
    topics: [
      { title: "인삼밭", icon: "v10_road_ginseng_bed", inGame: "1판: 카트 레이싱", fact: "금산의 전통 인삼 농업은 2018년에 세계중요농업유산이 되었어요." },
      { title: "수삼·백삼·홍삼", icon: "v12_rg_ginseng", inGame: "2판: 인삼밭 지킴이", fact: "수삼은 말리지 않은 인삼, 백삼은 익히지 않고 말린 인삼, 홍삼은 쪄서 말린 인삼이에요." },
      { title: "인삼·약령시장", icon: "v12_rg_crate_1", inGame: "3판: 인삼 장터 배송왕", fact: "금산에는 인삼·약초가 거래되는 시장이 있어요." }
    ],
    oh: "금산의 전통 인삼 농업은 2018년에 세계중요농업유산이 되었어요.",
    more: [
      { title: "금산세계인삼축제", text: "인삼 캐기를 해 볼 수 있는 축제" },
      { title: "금산인삼관", text: "인삼을 배우고 알아보는 곳" },
      { title: "금산수삼센터", text: "수삼이 모이는 큰 시장" }
    ],
    links: [{ label: "금산군 문화관광", url: "https://www.geumsan.go.kr/tour/html/sub02/020607.html" }],
    caution: "인삼의 치료 효과를 장담하지 말 것."
  },
  {
    id: "buyeo",
    name: "부여",
    active: true,
    color: "#C77FA8",
    gameName: "부여 궁남지 노래 이야기",
    intro: "부여는 서동 이야기가 전해지는 궁남지와, 백제 왕궁을 다시 세운 백제문화단지가 있는 고장이에요!",
    topics: [
      { title: "궁남지", icon: "v12_cr_lily_big", inGame: "1판: 연못 건너기", fact: "부여 궁남지에서는 7월에 서동연꽃축제가 열려요." },
      { title: "백제문화단지", icon: "v10_wj_goal", inGame: "2판: 성벽 오르기", fact: "백제문화단지는 백제 왕궁을 다시 세운 곳이에요." },
      { title: "서동 이야기", icon: "v10_cr_lotus", inGame: "3판: 궁남지 꽃잎의 춤", fact: "부여 궁남지에는 서동과 선화공주 이야기가 전해져요." }
    ],
    oh: "부여 백제문화단지는 17년 동안 만들었어요.",
    more: [
      { title: "굿뜨래 국화전시회", text: "가을에 궁남지에서 열리는 전시회" },
      { title: "부여서동연꽃축제", text: "여름에 궁남지에서 열리는 축제" }
    ],
    links: [{ label: "부여문화관광", url: "https://www.buyeo.go.kr/html/tour/info/info_010103.html" }],
    caution: "낙화암·왕릉·절터는 다루지 않음. 부소산성·국립부여박물관은 헬피 검증에서 출처가 맞지 않아 쓰지 않음."
  },
  {
    id: "seocheon",
    name: "서천",
    active: true,
    color: "#C9545E",
    gameName: "서천 모시 마을 이야기",
    intro: "서천은 고운 한산모시를 짜 온 고장이에요. 모시는 땀을 잘 흡수하고 시원해서 여름옷으로 좋아요!",
    topics: [
      { title: "한산모시", icon: "v12_cloth_5", inGame: "1판: 베틀 리듬", fact: "서천 한산모시짜기는 2011년 유네스코 인류무형유산이 되었어요." },
      { title: "모시 만들기", icon: "v10_ramie_1", inGame: "2판: 모시 한 필의 여행", fact: "한산모시는 모시째기, 모시삼기, 모시날기, 모시매기를 거쳐 베틀로 짜요." },
      { title: "금강하구 철새", icon: "v10_fp_goose_1", inGame: "3판: 쉿! 철새 관찰단", fact: "서천 금강하구에는 겨울 철새가 많이 찾아와요." }
    ],
    oh: "서천 한산모시짜기는 2011년 유네스코 인류무형유산이 되었어요.",
    more: [
      { title: "모시풀", text: "모시를 만드는 풀. 껍질을 벗겨 실을 만들어요" },
      { title: "모시 짜는 날", text: "한 필을 짜는 데 4~5일이 걸려요" }
    ],
    links: [{ label: "서천군 문화관광", url: "https://www.seocheon.go.kr/tour/sub01_04_01_03.do" }],
    caution: "헬피 검증에서 출처를 못 찾은 신성리 갈대밭·마량리 동백나무 숲·한산모시관은 쓰지 않음."
  },
  {
    id: "cheongyang",
    name: "청양",
    active: true,   // 12-23 열림(새 게임 3개: js/lab/cy_*.js, 그림 v13_cy_* 는 GPT 주문 중 → 오기 전엔 이름만 적힌 자리표시)
    color: "#E0604A",
    gameName: "청양 고추 장터 이야기",
    intro: "청양은 청양고추와 구기자로 이름난 고장이에요. 천장호에는 황룡과 호랑이 이야기가 전해지는 출렁다리가 있어요!",
    topics: [
      { title: "청양 구기자", icon: "v13_cy_gugija", inGame: "1판: 특산물 그림자 맞추기", fact: "청양은 전국에서 구기자를 가장 많이 생산하는 곳이에요." },
      { title: "천장호 출렁다리", icon: "v13_cy_snd_bridge", inGame: "2판: 천장호 소리 기억", fact: "천장호 출렁다리에는 황룡과 호랑이 이야기가 전해져요." },
      { title: "청양고추", icon: "v13_cy_pepper", inGame: "3판: 장터 무게 저울", fact: "청양고추는 칠갑산 주변 산간계곡과 일교차가 큰 기후에서 잘 자라요." }
    ],
    oh: "칠갑산은 높이 561m의 도립공원이에요.",
    more: [
      { title: "고운식물원", text: "8,600여 종의 식물을 기르는 큰 식물원" },
      { title: "우산성", text: "백제 때 쌓은 성" }
    ],
    links: [{ label: "청양군 문화관광 · 특산품", url: "https://www.cheongyang.go.kr/tour/sub05_07.do" }],
    caution: "출렁다리 길이 숫자는 자료마다 달라 쓰지 않음. 사실은 헬피 7차 소재_청양에서 '확인'된 것만."
  },
  {
    id: "taean",
    name: "태안",
    active: true,
    color: "#D9B36A",
    gameName: "태안 바닷가 탐험",
    intro: "태안은 꽃지 바다에 할미·할아비 바위가 서 있고, 신두리에 큰 모래 언덕이 있는 고장이에요!",
    topics: [
      { title: "신두리 해안사구", icon: "v10_fx_dust", inGame: "1판: 모래바람 대소동", fact: "신두리 해안사구는 바람에 날린 모래가 쌓여 만들어진 모래언덕이에요." },
      { title: "천일염", icon: "v10_wj_gem", inGame: "2판: 소금 결정 데굴데굴", fact: "천일염은 바닷물을 햇볕에 말려 만드는 소금이에요." },
      { title: "할미·할아비 바위", icon: "v10_sea_sailboat", inGame: "3판: 꽃지의 비밀 사진첩", fact: "태안 꽃지에는 할미바위와 할아비바위가 있어요." }
    ],
    oh: "태안 꽃지해수욕장에는 길이가 3km나 되는 넓은 모래밭이 있어요.",
    more: [
      { title: "천리포수목원", text: "1만 6천여 종의 식물을 기르는 수목원" },
      { title: "태안해안국립공원", text: "우리나라에 하나뿐인 해안형 국립공원" },
      { title: "안면도 자연휴양림", text: "소나무 숲에서 산책할 수 있는 곳" }
    ],
    links: [{ label: "태안군청 오감관광", url: "https://taean.go.kr/prog/tursmCn/tour/sub02_03/view.do?cntno=33&contentTypeCode=TC002" }],
    caution: "모래 언덕(천연기념물) 위를 밟고 달리는 모습으로 만들지 말 것."
  },
  {
    id: "nonsan_gyeryong",   // 논산시 + 계룡시를 한 칸으로
    name: "논산계룡",
    active: true,   // 12-23 열림(새 게임 3개: js/lab/ns_*.js, 그림 v13_ns_* 는 GPT 주문 중 → 오기 전엔 이름만 적힌 자리표시)
    color: "#E8708E",
    gameName: "논산 탑정호 딸기 이야기",
    intro: "논산은 전국에서 딸기를 가장 많이 기르는 고장이에요. 탑정호에는 호수 위를 걷는 긴 출렁다리가 있어요!",
    topics: [
      { title: "탑정호", icon: "v13_ns_path_curve", inGame: "1판: 탑정호 산책길 잇기", fact: "탑정호에는 호수 위를 걷는 긴 출렁다리와 데크 산책로가 있어요." },
      { title: "논산 5품", icon: "v13_ns_jeotgal", inGame: "2판: 논산 5품 맞추기", fact: "논산 5품은 논산딸기, 강경젓갈, 상월고구마, 양촌곶감, 연산대추예요." },
      { title: "논산딸기", icon: "v13_ns_strawberry", inGame: "3판: 딸기 하우스 햇빛 열기", fact: "논산은 전국 최대 딸기 주산지예요." }
    ],
    oh: "논산에는 강경포구와 근대역사거리가 있어요.",
    more: [
      { title: "탑정호 수변데크", text: "물가를 따라 걷는 데크 산책로" },
      { title: "강경포구와 근대역사거리", text: "논산 강경에 있는 옛 포구와 거리" }
    ],
    links: [{ label: "논산시 문화관광 · 탑정호와 출렁다리", url: "https://www.nonsan.go.kr/tour/html/sub02/020203.html" }],
    caution: "계룡 사계고택·김장생은 헬피 7차에서 출처 문장을 못 찾아 쓰지 않음(계룡 사실은 확인된 것이 아직 없음). 관촉사(절)·황산벌(전쟁)은 다루지 않음."
  }

];

/* 지도 아래에 나오는 출처 문구(바꾸지 마세요) */
window.MAP_SOURCE = "지도: 통계청 2013 센서스용 행정구역경계(southkorea-maps 가공, 자유 이용)";
