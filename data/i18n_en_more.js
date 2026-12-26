/* data/i18n_en.js(코덱스 PR #49, 소스 f2e4f46) 뒤에 바뀌거나 새로 생긴 화면 글의 영어 (2026-12-25, Claude Code)
 * 같은 꼴: window.I18N_EN[키] = {ko, en}. 사실은 한국어 원문 그대로 옮김(새 사실 없음).
 * 빠진 글 찾기: python tools/i18n_missing.py */
(function (C) {
  var add = function (k, ko, en) { C["more." + k] = { file: "data/i18n_en_more.js", ko: ko, en: en }; };
  add("dangjin.r2.ring_rule", "찌가 쑥 잠기면 누르고, 초록 고리로 물고기를 끌어와요!", "Tap when the float sinks, then reel the fish in with the green ring!");
  add("dangjin.r2.ring_howto", "탭이나 스페이스로 찌를 던져요. 쑥 잠기면 눌러요. 누르면 고리가 위로, 떼면 아래로 가요. 다 끌어오면 흰 줄이 가운데일 때 눌러요. 관찰한 물고기는 놓아줘요.", "Tap or press Space to cast. Tap when the float sinks. Hold to raise the ring and release to lower it. Once the fish is close, tap when the white line is centered. Observe the fish, then release it.");
  add("dangjin.r2.ring_step1", "찌가 쑥 잠길 때 누르기", "Tap when the float sinks");
  add("dangjin.r2.ring_step2", "누르면 고리 위로 · 떼면 아래로", "Hold to raise the ring · Release to lower it");
  add("dangjin.r2.ring_step3", "흰 줄이 가운데일 때 누르기", "Tap when the white line is centered");
  // 공주(12-25 다시 열기)
  add("gongju.story", "공주 공산성과 고마나루 이야기", "Gongju: Gongsanseong Fortress and Gomanaru");
  add("gongju.intro", "공산성 성문에서 수문장 깃발 놀이를 하고, 겨울 장터에서 군밤을 굽고, 고마나루에서 나룻배를 저어 보자!", "Play the gatekeeper flag game at the Gongsanseong gate, roast chestnuts at the winter market, and row a ferry to Gomanaru!");
  add("gongju.end", "공산성 성문을 지키고, 군밤을 굽고, 고마나루까지 나룻배를 저었어요.", "We guarded the Gongsanseong gate, roasted chestnuts, and rowed a ferry all the way to Gomanaru.");
  add("gongju.r1.game", "1판: 공산성 수문장 깃발 놀이", "Round 1: Gongsanseong Gatekeeper Flag Game");
  add("gongju.r1.title", "공산성 수문장 깃발 놀이", "Gongsanseong Gatekeeper Flag Game");
  add("gongju.r1.fact.map", "공산성은 금강 가에 있는 백제 왕성이고, 성벽이 2.6km 이어져요. 금서루에서는 옛 수문병 교대식을 재현해요.", "Gongsanseong is a Baekje royal fortress by the Geumgang River, and its walls stretch 2.6 km. At Geumseoru, the old gate guard ceremony is reenacted.");
  add("gongju.r1.fact", "공산성은 금강 가에 있는 백제 왕성이고 성벽이 2.6km 이어져요. 공산성 금서루에서는 옛 수문병 교대식을 재현해요.", "Gongsanseong is a Baekje royal fortress by the Geumgang River, and its walls stretch 2.6 km. At Geumseoru in Gongsanseong, the old gate guard ceremony is reenacted.");
  add("gongju.r1.rule", "구령대로 깃발을 바꿔요. ‘말고’ 뒤를 잘 들어요!", "Change the flags as you are told. Listen carefully to what comes after ‘instead’!");
  add("gongju.r1.howto", "구령을 듣고 청기·백기를 올리거나 내려요. ‘말고’가 나오면 뒤에 나온 말대로 해요. 그대로라면 기다려요.", "Listen to the call and raise or lower the blue and white flags. If you hear ‘instead’, follow the words after it. If nothing changes, wait.");
  add("gongju.r2.game", "2판: 군밤 장인", "Round 2: Roasted Chestnut Master");
  add("gongju.r2.topic", "군밤축제", "Roasted Chestnut Festival");
  add("gongju.r2.fact", "공주에서는 겨울에 군밤축제가 열려요.", "Gongju holds a roasted chestnut festival in winter.");
  add("gongju.r2.howto", "빈 칸을 눌러 밤에 칼집을 내고, 한 번 더 눌러 구워요. 막대가 초록일 때 뒤집고, 다 익으면 봉지에 담아요. 너무 오래 두면 타요.", "Tap an empty spot to score a chestnut, then tap again to roast it. Flip it when the bar is green, and put it in a bag when it is done. If you leave it too long, it burns.");
  add("gongju.r2.q", "공주에서 겨울에 열리는 축제는 무엇일까요?", "Which festival is held in Gongju in winter?");
  add("gongju.r2.a", "군밤축제", "Roasted Chestnut Festival");
  add("gongju.r2.c3", "연꽃축제", "Lotus Festival");
  add("gongju.r3.game", "3판: 고마나루 나룻배 사공", "Round 3: Gomanaru Ferry Rower");
  add("gongju.r3.howto", "왼 노와 오른 노를 번갈아 저으면 앞으로 나가요. 한쪽을 더 저으면 방향이 바뀌어요. 나뭇가지를 피하고, 나루 앞에서 손을 떼고 멈춰요.", "Row the left and right oars in turn to move forward. Row one side more to turn. Avoid branches, and let go to stop in front of the ferry dock.");
  add("gongju.more1", "공산성 수문병 교대식", "Gongsanseong Gate Guard Ceremony");
  add("gongju.more1.text", "공산성 금서루에서는 옛 수문병 교대식을 재현해요.", "At Geumseoru in Gongsanseong, the old gate guard ceremony is reenacted.");
  add("gongju.more2", "겨울공주 군밤축제", "Winter Gongju Roasted Chestnut Festival");
  // 금산 2판(인삼밭 지킴이)
  add("geumsan.r2.game", "2판: 인삼밭 지킴이", "Round 2: Ginseng Field Guardian");
  add("geumsan.intro", "인삼밭 길을 카트로 달리고, 동물들로부터 인삼밭을 지키고, 장터에 인삼 상자를 배달하자!", "Race a kart along the ginseng field road, guard the field from animals, and deliver ginseng boxes to the market!");
  add("geumsan.end", "오늘 금산 인삼 장날을 준비했어요.", "Today we got ready for Geumsan’s ginseng market day.");
  add("geumsan.r2.howto", "아래에서 허수아비·울타리·물뿌리개를 고르고 번호 자리에 놓아요. 놓은 곳을 다시 누르면 강화돼요. 준비가 되면 출발을 눌러요. 동물은 다치지 않고 놀라서 돌아가요.", "Pick a scarecrow, fence or watering can below and place it on a numbered spot. Tap a placed one again to upgrade it. When you are ready, press Start. The animals are not hurt; they just get startled and go back.");
  add("td.tools", "허수아비·울타리·물뿌리개", "Scarecrow · Fence · Watering can");
  add("td.animals", "돌려보낼 동물", "Animals to send back");
  add("td.path", "인삼밭 길", "Ginseng field road");
  // 공주 게임 안내 칸
  add("gf.s1", "← 청기 · → 백기 바꾸기", "← blue · → white");
  add("gf.s2", "아래 단추 눌러 바꾸기", "Tap the buttons below");
  add("gf.s3", "‘말고’ 뒤를 잘 듣기", "Listen after ‘instead’");
  add("gf.i1", "공산성 성문", "Gongsanseong gate");
  add("gf.i2", "구령대로 깃발", "Flags as called");
  add("roast.s1", "칼집 → 굽기 → 뒤집기", "Score → roast → flip");
  add("roast.s2", "봉지에 담기", "Put in a bag");
  add("ferry.s1", "번갈아 저어 속도 내기", "Row in turn to speed up");
  add("ferry.s2", "나루 앞에서 손 떼기", "Let go at the dock");
  add("ferry.s3", "나뭇가지 피하기", "Avoid branches");
  // 그 밖의 안내 칸
  add("dune.s1", "낮은 모래는 점프", "Jump over low sand");
  add("dune.s2", "높은 모래는 숙이기", "Duck under high sand");
  add("dune.s3", "화면 단추로도 해요", "You can use the on-screen buttons too");
  add("lab.lr", "좌우로 움직이기", "Move left and right");
  add("lab.wrap", "화면 양옆은 이어져 있어요", "The left and right edges are connected");
  add("lab.steam", "김 구름", "Steam cloud");
  add("lab.cloud", "구름", "Cloud");
  add("lab.pick", "닿으면 줍기", "Touch to pick up");
  // 엔딩 끝말
  add("seosan.end", "마늘밭을 지키고 철새 무리를 모았어요.", "We guarded the garlic field and gathered a flock of migratory birds.");
  add("boryeong.end", "진흙을 던지고, 바닷속 키조개를 캐고, 갯벌 친구들의 짝도 찾았어요.", "We threw mud, dug up pen shells under the sea, and matched pairs of tidal flat friends.");
  add("dangjin.end", "오늘 당진 들판에 풍년이 들었어요.", "Today the fields of Dangjin had a rich harvest.");
  add("taean.end", "오늘 태안 바닷가에서 소금 결정을 모으고 사진첩도 채웠어요.", "Today we collected salt crystals on the Taean coast and filled the photo album.");
  add("buyeo.end", "오늘 부여에서 백제의 옛이야기를 만났어요.", "Today we met old stories of Baekje in Buyeo.");
  add("cheongyang.end", "청양 장터에서 고추와 구기자, 밤을 만났어요.", "At the Cheongyang market we met chili peppers, goji berries and chestnuts.");
  add("nonsan.end", "탑정호 산책길을 이어 걸으며 호수와 다리를 만났어요.", "We connected and walked the Tapjeongho trail and saw the lake and the bridge.");
  add("seocheon.end", "오늘 서천에서 고운 모시를 짜고 철새도 만났어요.", "Today in Seocheon we wove fine ramie cloth and met migratory birds.");
  // 12-25 아침 지시로 바꾼 보기
  add("cheongyang.r3.c1", "낮과 밤의 온도 차이가 큰 날씨", "Weather with a big temperature difference between day and night");
  add("nonsan.r1.c1", "출렁다리", "Suspension bridge");
  add("nonsan.r1.c2", "돌다리", "Stone bridge");
  add("nonsan.r1.c3", "징검다리", "Stepping stones");
  add("nonsan.r1.c4", "외나무다리", "Log bridge");
  add("ui.loading", "그림 불러오는 중…", "Loading pictures…");
  // 틀 문장({token} 안은 다시 번역)
  add("fmt.end", "끝!", "The End!");
  add("fmt.stars", "별 {n}개", "{n} stars");
  add("fmt.pic", "{name} 그림", "Picture: {name}");
  add("fmt.link", "{src} ↗", "{src} ↗");
  // 14곳 영어 검사(tools/_peek/i18n_all.py)에서 빠진 글
  add("fmt.quizN", "퀴즈 {a} / {b}", "Quiz {a} / {b}");
  add("fmt.orderN", "{n}번째 주문", "Order {n}");
  add("fmt.cells", "{n}칸", "{n} squares");
  add("fmt.shadows", "{n}개의 그림자를 찾아요", "Find {n} shadows");
  add("fmt.star", "★ {x}", "★ {x}");
  add("fmt.lane", "{x} 줄", "{x} lane");
  add("rhythm.d", "반죽 D", "Batter D");
  add("rhythm.f", "팥 F", "Red bean F");
  add("rhythm.j", "호두 J", "Walnut J");
  add("rhythm.k", "굽기 K", "Bake K");
  add("fmt.need", "그림 필요: {x}", "Picture needed: {x}");
  add("fmt.swaps", "남은 바꾸기 {n}번", "{n} swaps left");
  add("fmt.words", "낱말 {a}/{b}", "Words {a}/{b}");
  add("fmt.berry", "딸기 {n}개", "{n} strawberries");
  add("fmt.coins", "엽전 {n}", "{n} coins");
  add("towerdef.place", "빈 자리를 눌러 설치하세요", "Tap an empty spot to place");
  add("towerdef.how", "아래 도구 고르기 / 빈 자리에 놓기 · 다시 눌러 강화 / 출발 누르기", "Pick a tool below / Place it on an empty spot, tap again to upgrade / Press Start");
  add("towerdef.step2", "빈 자리에 놓기 · 다시 눌러 강화", "Place on an empty spot · tap again to upgrade");
  add("towerdef.info", "빈 자리에 놓기 · 놓은 도구를 누르면 강화", "Place on an empty spot · tap a placed tool to upgrade");
  add("towerdef.e1", "맨 앞 1마리 쫓기", "Chase the front animal");
  add("towerdef.e2", "4마리까지 느리게", "Slow up to 4");
  add("towerdef.e3", "4마리까지 쫓기", "Chase up to 4");
  add("towerdef.b1", "허수아비 30", "Scarecrow 30");
  add("towerdef.b2", "울타리 22", "Fence 22");
  add("towerdef.b3", "물뿌리개 38", "Sprinkler 38");
  add("soko.how", "화살표로 밀기 / 번호 같은 칸에 넣기 / 막히면 처음부터", "Push with arrows / Match the numbers / Start over if stuck");
  add("soko.s2", "번호 같은 칸에 넣기", "Match the numbers");
  add("soko.s3", "막히면 처음부터", "Start over if stuck");
  add("soko.s2b", "번호·색 같은 칸에 밀기", "Push to the same number and color");
  add("soko.reset", "처음부터", "Start over");
  add("soko.howto", "상자는 한 번에 하나씩 밀어요. 번호와 색이 같은 주문 칸에 넣어요. 막히면 ‘처음부터’를 눌러요. 5판을 다 배달하면 바로 끝나요.", "Push one crate at a time into the order spot with the same number and color. Press ‘Start over’ if stuck. Deliver all 5 rounds to finish right away.");
  add("fmt.soko", "{a}/{b}판   ·   배달 완료 {c}/{d}   ·   {n}초", "Round {a}/{b}   ·   Delivered {c}/{d}   ·   {n}s");
  add("towerdef.howto", "아래에서 허수아비·울타리·물뿌리개를 고르고 땅의 빈 자리(동그라미)에 놓아요. 놓은 곳을 다시 누르면 강화돼요. 준비가 되면 출발을 눌러요. 동물은 다치지 않고 놀라서 돌아가요.", "Pick a scarecrow, fence or sprinkler below and place it on an empty spot (circle) on the ground. Tap it again to upgrade. Press Start when ready. The animals aren't hurt — they just get startled and go back.");
  // 부여 2판 성벽 오르기(12-25 [16])
  add("wj.howto", "토끼가 벽의 돌 받침까지 내려와 서면 눌러요. 그러면 금화가 줄지어 놓인 무지개 길로 날아가요. 서둘러 누르면 너무 높이 날아 금화를 놓쳐요. 금화를 많이 모을수록 점수가 높아요. 위로 갈수록 빨라져요: 받침이 금방 무너지고, 벽 사이가 좁아지고, 움직이는 받침·떨어지는 돌·밤송이 가시가 나와요. 떨어지면 그 구간 처음부터 다시 해요.", "When the rabbit slides down to a stone ledge, tap. It flies along a rainbow of coins. Tap too early and you fly too high and miss the coins. More coins mean more points. It gets faster as you climb: ledges crumble quickly, the walls get closer, and moving ledges, falling rocks, and chestnut burrs appear. If you fall, you restart that section.");
  add("wj.i3", "밤송이 가시 피하기", "Avoid chestnut burrs");
  add("wj.i4", "떨어지는 돌 피하기", "Avoid falling rocks");
  add("wj.n1", "벽이 가까워져요", "The walls get closer");
  add("wj.n2", "벽이 멀어져요", "The walls move apart");
  add("wj.n3", "받침이 금방 무너져요", "Ledges crumble quickly");
  add("wj.n4", "더 빨라져요", "Faster now");
  add("wj.n5", "움직이는 받침", "Moving ledges");
  add("wj.n6", "떨어지는 돌 조심", "Watch for falling rocks");
  add("wj.n7", "밤송이 가시 조심", "Watch for chestnut burrs");
  add("wj.fall", "떨어졌어요! 이 구간 처음부터 다시", "You fell! Restart this section");
  add("wj.crack", "받침이 무너졌어요! 받침에 서면 바로 뛰어요", "The ledge crumbled! Jump as soon as you land");
  // 태안 2판 소금 데굴데굴(12-25 [19])
  add("tilt.howto", "방향키나 판 가운데에서 끌기로 기울여요. 손을 떼면 천천히 멈춰요. 물웅덩이를 피하고 통에 넣어요. 4단계부터는 번호 통을 1번부터 차례로 채우고, 통 하나에 기울이기 횟수가 정해져 있어요. 하늘빛 미끄럼 칸에서는 벽에 닿을 때까지 멈추지 않아요.", "Tilt with the arrow keys or by dragging from the middle of the board. Let go to slow down. Avoid puddles and get the salt into the barrel. From stage 4, fill the numbered barrels in order starting with 1, and each barrel has a tilt limit. On the light-blue slide tiles, you keep sliding until you hit a wall.");
  add("tilt.slide", "미끄럼 칸", "Slide tiles");
  add("tilt.next", "번 통 차례 · 미끄럼 칸 조심", " barrel next · Watch the slide tiles");
  add("tilt.order", "번 통부터 채워요!", " barrel first!");
  add("tilt.moves", "남은 기울이기 ", "Tilts left ");
  add("tilt.out", "기울이기를 다 썼어요 · 다시 출발", "Out of tilts · Start again");
  // 서산 2판 마늘밭(12-25 [20])
  add("gf.howto", "그물은 처음에 1칸만 펼쳐져요. 밭 여기저기에 나타나는 도구(그물 길이+1 · 그물 수+1 · 신발)를 주워 키워요. 짚단에 그물을 펼쳐도 도구가 나와요. 돌은 그물을 막고, 그물끼리 닿으면 함께 펼쳐져요. 고리가 사라지기 전에 동물에게 가요!", "Your net covers only 1 tile at first. Pick up tools that appear around the field (net length +1, net count +1, boots) to power up. Spreading a net on a haystack can also reveal tools. Rocks block nets, and nets that touch spread together. Reach the animal before the ring disappears!");
  add("gf.m1", "그물 길이 +1", "Net length +1");
  add("gf.m2", "빨라졌어요", "Faster!");
  add("gf.m3", "그물 수 +1", "Net count +1");
  // 서산 3판 철새(12-25 [21])
  add("birds.howto", "화면이나 스페이스를 톡톡 눌러 날갯짓해요. 친구와 높이를 맞추면 무리가 길어져요. 돌풍·눈구름·갈매기 떼·풍선 다발에 닿으면 맨 뒤 친구가 떠나요. 갈매기 떼는 위아래로 출렁이고 풍선은 아래에서 떠올라요. 뒤로 갈수록 피할 것이 많아져요. 세 마리를 이어서 모으면 순풍이 불어요.", "Tap the screen or Space to flap. Match a friend's height to grow your flock. Touch a gust, snow cloud, flock of gulls, or bunch of balloons and the last friend leaves. Gulls bob up and down, and balloons rise from below. More things to avoid appear later. Gather three in a row for a tailwind.");
  add("birds.hit", "에 부딪혔어요!  −1", " hit!  −1");
  add("birds.o1", "돌풍", "Gust");
  add("birds.o2", "눈구름", "Snow cloud");
  add("birds.o3", "갈매기 떼", "Flock of gulls");
  add("birds.o4", "풍선", "Balloons");
  // 보령 2판 잠수(12-25 [18])
  add("dive.school", "물고기 떼! 잠깐 느려져요", "School of fish! Slowed briefly");
  add("dive.bonus1", "배로 가져온 키조개 ", "Pen shells brought aboard ");
  add("dive.bonus2", "개! 남은 ", "! Time left ");
  add("dive.bonus3", "초 보너스 +", "s bonus +");
  add("dive.bonus4", "점", " pts");
  add("dive.howto", "방향키나 손가락으로 움직여요. 해파리와 그물을 피해 바닥에 잠깐 머물러요. 키조개를 두 개까지 담고 수면에 올라오면 숨도 다시 차요. 물고기 떼에 부딪히면 잠깐 느려져요. 목표 개수를 다 모으면 바로 끝나고 남은 시간만큼 점수를 더 받아요.", "Use the arrows or your finger. Avoid jellyfish and nets. Pause at the bottom to collect up to two pen shells. Surface to refill your air. Bumping into a school of fish slows you briefly. Collect the target number to finish right away and earn bonus points for the time left.");
  add("ns_pipes.start", "출발", "Start");
  add("ns_pipes.goal", "도착", "Goal");
  add("ns_pipes.hint", "여기서 출발 → 전망대까지 이어요", "Start here → connect to the lookout");
  add("fmt.ink", "먹물 {a}/{b}", "Ink {a}/{b}");
  add("fmt.straw", "볏짚 {a}/{b}", "Straw {a}/{b}");
  add("fmt.boost", "부스터 {a}/{b}", "Boost {a}/{b}");
  add("fmt.walnut", "호두 {a}/{b}", "Walnuts {a}/{b}");
  add("fmt.orders", "주문서 {a} / {b}", "Orders {a} / {b}");
  add("fmt.hearts", "하트 {n}개", "{n} hearts");
  add("fmt.keep", "보관: {x}", "Kept at: {x}");
  add("fmt.photo", "사진: {x}, 공공누리 제1유형", "Photo: {x}, KOGL Type 1");
  add("guide.kart", "← → 로 몰아요. 황금 인삼은 3초 무적!", "Steer with ← →. Golden ginseng makes you invincible for 3 seconds!");
  add("guide.snake", "방향키·밀기·단추로 움직여요. 호두 3개를 모으면 ★ 길 끝으로 배달!", "Move with the arrow keys, swipes or buttons. Collect 3 walnuts and deliver them to the end of a ★ road!");
  add("guide.snake2", "호두 3개를 모아 ★ 길로 배달해요!", "Collect 3 walnuts and deliver them along a ★ road!");
  add("guide.ink", "뿌리기 단추·스페이스·화면 누르기로 먹물을 뿌려요. 먹물은 6개, 천천히 다시 차요. 붉은 먹물 방울은 피해요!", "Spray ink with the spray button, Space, or by tapping the screen. You have 6 inks, and they refill slowly. Avoid the red ink drops!");
  // 12-26 서천 3판 관찰(새 그림: 어미 고니 3동작·풀숲)
  add("seocheon.r3.item.mother", "어미 고니(오른쪽 = 뒤돌아봄)", "Mother swan (right = looking back)");
  add("seocheon.r3.howto2", "왼쪽을 꾹 누르면(→) 탐방로를 걸어요. 어미 고니가 고개를 들면 오른쪽을 꾹 눌러(Space) 풀숲에 숨어요. 뒤돌아볼 때 들키면 기회가 줄어요. 관찰창에 도착하면 눌러서 사진을 찍어요.", "Hold the left side (→) to walk along the trail. When the mother swan lifts her head, hold the right side (Space) to hide in the grass. If she looks back and spots you, you lose a chance. At the viewing window, tap to take a photo.");
  // 당진 3판 · 합덕제 물길 내기
  add("dangjin.r3.water.title", "합덕제 물길 내기", "Hapdeokje Waterways");
  add("dangjin.r3.water.rule", "물길을 그려 모든 논에 물을 채워요!", "Draw waterways to fill every rice paddy!");
  add("dangjin.r3.water.how", "초급 3개, 중급 2개, 고급 1개까지 동시에 그려요. 물방울이 뜨는 논으로 이어요. 가득 찬 논에 더 흘러도 괜찮아요.", "Draw up to 3 channels on Beginner, 2 on Intermediate, or 1 on Advanced at a time. Lead water to the paddies marked with drops. Extra water in a full paddy is fine.");
  add("water.title", "논에 물길 내기", "Waterways to the Rice Paddies");
  add("water.draw", "물길을 이어 그려요", "Draw connected waterways");
  add("water.undo", "한 줄 취소", "Undo last line");
  add("water.undo_help", "마지막 물길만 지워요", "Erase just the last waterway");
  add("water.clear", "모두 지우기", "Erase all");
  add("water.keep", "채운 물은 남아요", "Water already in the paddies stays");
  add("water.needs", "물이 필요한 곳", "Needs water");
  add("water.full", "물이 찬 논", "Full paddy");
  add("water.gate", "수문", "Sluice gate");
  add("water.close_gate", "누르면 닫혀요", "Tap to close");
  add("water.open_gate", "누르면 열려요", "Tap to open");
  add("water.first", "선을 그어 물을 논으로 보내요!", "Draw a line to send water to the paddies!");
  add("water.first_gate", "물길을 긋고, 수문을 열어 딱 필요한 만큼만!", "Draw a channel and open the gate to let just enough water through!");
  add("water.undo_limit", "한 줄 취소 후 다시 그어요!", "Undo a line and draw again!");
  add("water.length_limit", "남은 길이가 부족해요!", "You don't have enough line left!");
  add("water.left", "{n}곳 남음", "{n} remaining");
  add("water.puzzle_done", "{n}번 문제 끝!", "Puzzle {n} complete!");
  add("water.puzzles_done", "{n}문제를 풀었어요!", "Puzzles solved: {n}!");
  add("water.all_full", "모든 논에 물을 채웠어요!", "You filled every rice paddy!");
  add("water.puzzle", "{n} / {total}번", "Puzzle {n} / {total}");
  add("water.length", "남은 길이 {n}%", "Line left: {n}%");
  add("water.channels", "물길 {n}/{max}", "Channels: {n}/{max}");
  add("water.start", "물길 {max}개로 논을 채워요. 다 찬 논은 그대로 두세요!", "Fill the paddies with up to {max} channels. Leave the full paddies as they are!");
  // 언어 단추
  add("ui.lang", "언어 바꾸기 / Change language", "Change language");
})(window.I18N_EN = window.I18N_EN || {});
