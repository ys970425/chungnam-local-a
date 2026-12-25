# -*- coding: utf-8 -*-
"""헬피 16차 새 퀴즈(quizAlt)와 코덱스 영어 검토의 문장 틀(format.*)을 data/i18n_en.js 끝에 더함.
이미 같은 키가 있으면 건너뜀(여러 번 돌려도 같음). 사용: python tools/add_i18n16.py"""
import os, re, json, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
P = os.path.join(ROOT, "data", "i18n_en.js")

# (키 앞부분, 파일, [ (문제 ko, en), [(보기 ko, en) x4], (풀이 ko, en) ] ...)
M, V = "data/missions.js", "data/missions_v13.js"
Q = [
 ("cheonan.r1.quizAlt16", M, [
  [("천안삼거리공원에서 볼 수 있는 나무는 무엇일까요?", "Which tree can you see at Cheonan Samgeori Park?"),
   [("은행나무", "Ginkgo tree"), ("대나무", "Bamboo"), ("소나무", "Pine tree"), ("능수버들", "Weeping willow")],
   ("천안삼거리공원에는 능수버들이 있어요.", "Cheonan Samgeori Park has weeping willows.")],
  [("천안삼거리공원 연못가에 있는 누각은 무엇일까요?", "Which pavilion stands by the pond in Cheonan Samgeori Park?"),
   [("영남루", "Yeongnamru"), ("공북루", "Gongbungnu"), ("금서루", "Geumseoru"), ("진남루", "Jinnamru")],
   ("천안삼거리공원 연못가에는 영남루가 있어요.", "Yeongnamru stands by the pond in Cheonan Samgeori Park.")],
  [("성성호수공원은 원래 무엇을 하던 곳일까요?", "What was Seongseong Lake Park used for before it became a park?"),
   [("소금을 만들던 곳", "Making salt"), ("배를 만들던 곳", "Building boats"), ("농사에 쓸 물을 모아 두던 곳", "Storing water for farming"), ("기차가 서던 곳", "A train stop")],
   ("원래 농업용 저수지였던 업성저수지를 생태공원으로 바꾸었어요.", "Eopseong Reservoir, which once stored water for farming, was turned into an ecological park.")],
  [("성성호수공원에 사는 금개구리는 어떤 동물일까요?", "What kind of animal is the gold-spotted pond frog that lives in Seongseong Lake Park?"),
   [("바다에 사는 동물", "An animal that lives in the sea"), ("멸종 위기 동물", "An endangered animal"), ("사막에 사는 동물", "An animal that lives in the desert"), ("하늘을 나는 동물", "An animal that flies")],
   ("성성호수공원에는 멸종 위기의 금개구리와 맹꽁이가 살아요.", "Endangered gold-spotted pond frogs and narrow-mouthed toads live in Seongseong Lake Park.")]]),
 ("cheonan.r2.quizAlt16", M, [
  [("광덕산의 높이는 얼마일까요?", "How high is Gwangdeoksan Mountain?"), [],
   ("광덕산은 높이 699m예요.", "Gwangdeoksan Mountain is 699m high.")],
  [("광덕산은 어느 계절에 경관이 아름다울까요?", "In which season is Gwangdeoksan Mountain beautiful?"),
   [("봄·여름·가을·겨울 모두", "In all four seasons"), ("봄만", "Only in spring"), ("겨울만", "Only in winter"), ("여름만", "Only in summer")],
   ("광덕산은 사계절 경관이 아름다운 명산이에요.", "Gwangdeoksan is a famous mountain that is beautiful in every season.")],
  [("아라리오조각광장에 설치된 작품은 몇 점일까요?", "How many artworks are installed at Arario Sculpture Square?"),
   # "28점" 같은 보기는 점수 틀(format.points "{points} pts")에 걸리므로 낱말 그대로 등록(사전이 틀보다 먼저)
   [("2점", "2"), ("280점", "280"), ("8점", "8"), ("28점", "28")],
   ("조각 작품 28점이 설치되어 있어요.", "28 sculptures are installed there.")]]),
 ("asan.r1.quizAlt16", M, [
  [("세종이 온양온천을 찾은 까닭은 무엇일까요?", "Why did King Sejong visit Onyang Hot Springs?"),
   [("눈병을 치료하려고", "To treat his eye disease"), ("사냥을 하려고", "To go hunting"), ("공부를 하려고", "To study"), ("노래를 부르려고", "To sing songs")],
   ("세종은 1433년 눈병을 치료하려고 온양을 찾았어요.", "In 1433, King Sejong visited Onyang to treat his eye disease.")],
  [("온양행궁에는 무엇이 있었을까요?", "What was inside Onyang Haenggung, the king’s temporary palace?"),
   [("경기장", "A stadium"), ("극장", "A theater"), ("온천욕을 하는 탕실", "Hot spring bathing rooms"), ("도서관", "A library")],
   ("온양행궁에는 온천욕을 할 수 있는 탕실이 있었어요.", "Onyang Haenggung had rooms for hot spring baths.")],
  [("신정호수는 몇 년에 만들어졌을까요?", "In what year was Sinjeong Lake made?"),
   [("1950년", "1950"), ("1926년", "1926"), ("2000년", "2000"), ("1890년", "1890")],
   ("신정호수는 1926년에 만들어진 인공호수예요.", "Sinjeong Lake is a man-made lake built in 1926.")],
  [("신정호수에서 볼 수 있는 것은 무엇일까요?", "What can you see at Sinjeong Lake?"),
   [("높은 등대", "A tall lighthouse"), ("케이블카", "A cable car"), ("해저 터널", "An undersea tunnel"), ("음악분수공원", "A musical fountain park")],
   ("신정호수에는 음악분수공원이 있어요.", "Sinjeong Lake has a musical fountain park.")]]),
 ("asan.r2.quizAlt16", M, [
  [("외암마을은 얼마나 오랜 역사를 간직했을까요?", "How long is the history of Oeam Village?"),
   [("500년", "500 years"), ("1,000년", "1,000 years")],
   ("외암마을은 500년 역사를 간직한 마을이에요.", "Oeam Village has 500 years of history.")],
  [("외암마을은 무엇이라고 불릴까요?", "What is Oeam Village called?"),
   [("살아있는 바다 마을", "A living sea village"), ("살아있는 꽃 마을", "A living flower village"), ("살아있는 기차 마을", "A living train village"), ("살아있는 민속박물관", "A living folk museum")],
   ("외암마을은 살아있는 민속박물관이라고 불려요.", "Oeam Village is called a living folk museum.")],
  [("지중해마을은 몇 동의 건물로 이루어져 있을까요?", "How many buildings make up Jijunghae Village?"),
   [("16동", "16"), ("66동", "66"), ("660동", "660"), ("6동", "6")],
   ("지중해마을은 66동의 건물로 이루어져 있어요.", "Jijunghae Village is made up of 66 buildings.")],
  [("지중해마을 건물의 특징은 무엇일까요?", "What do the buildings in Jijunghae Village look like?"),
   [("빨간 지붕과 검은 벽", "Red roofs and black walls"), ("초록 지붕과 노란 벽", "Green roofs and yellow walls"), ("유리 벽", "Glass walls"), ("파란 지붕과 하얀 벽", "Blue roofs and white walls")],
   ("지중해마을 건물은 파란 지붕과 하얀 벽이 특징이에요.", "The buildings in Jijunghae Village have blue roofs and white walls.")]]),
 ("asan.r3.quizAlt16", M, [
  [("영인산자연휴양림의 넓이는 얼마일까요?", "How big is Yeonginsan Natural Recreation Forest?"),
   [("39만 평", "390,000 pyeong"), ("3만 평", "30,000 pyeong"), ("390만 평", "3.9 million pyeong"), ("9만 평", "90,000 pyeong")],
   ("영인산자연휴양림의 넓이는 39만 평이에요.", "Yeonginsan Natural Recreation Forest covers 390,000 pyeong (about 1.3 km²).")],
  [("영인산자연휴양림에서 묵을 수 있는 곳은 무엇일까요?", "Where can you stay at Yeonginsan Natural Recreation Forest?"),
   [("바다 호텔", "A sea hotel"), ("기차 객실", "A train cabin"), ("숲속의 집", "Forest cabins"), ("동굴", "A cave")],
   ("영인산자연휴양림에는 ‘숲속의 집’이 있어요.", "Yeonginsan Natural Recreation Forest has forest cabins.")]]),
 ("hongseong.r1.quizAlt16", M, [
  [("남당항 대하축제는 주로 언제 열릴까요?", "When is the Namdang Port Prawn Festival usually held?"),
   [("3~4월", "March–April"), ("12~1월", "December–January"), ("6~7월", "June–July"), ("9~10월", "September–October")],
   ("남당항 대하축제는 매년 9~10월경에 열려요.", "The Namdang Port Prawn Festival is held around September–October every year.")],
  [("죽도라는 이름은 왜 붙었을까요?", "How did Jukdo Island get its name?"),
   [("돌이 많아서", "It has many rocks"), ("배가 많아서", "It has many boats"), ("대나무가 많이 자라서", "Lots of bamboo grows there"), ("새가 많아서", "It has many birds")],
   ("죽도라는 이름은 대나무가 많이 자라서 붙었어요.", "Jukdo got its name because lots of bamboo grows there.")]]),
 ("hongseong.r2.quizAlt16", M, [
  [("광천 새우젓을 토굴에서 숙성하는 까닭은 무엇일까요?", "Why is Gwangcheon salted shrimp aged in caves?"),
   [("서늘한 온도를 유지하려고", "To keep it at a cool temperature"), ("햇빛을 많이 받으려고", "To get lots of sunlight"), ("바닷물이 들어오게 하려고", "To let seawater in"), ("냄새를 없애려고", "To get rid of the smell")],
   ("광천 새우젓은 서늘한 온도를 유지하려고 토굴에서 숙성해요.", "Gwangcheon salted shrimp is aged in caves to keep it at a cool temperature.")],
  [("홍주읍성 안에 있는 여하정은 어떤 모양일까요?", "What is Yeohajeong inside Hongjueupseong Fortress like?"),
   [("둥근 탑", "A round tower"), ("긴 다리", "A long bridge"), ("높은 성문", "A tall fortress gate"), ("6각형 수상정", "A six-sided pavilion on the water")],
   ("홍주읍성 안에는 6각형 수상정인 여하정이 있어요.", "Inside Hongjueupseong Fortress is Yeohajeong, a six-sided pavilion on the water.")],
  [("홍주읍성 안에 있는 동헌의 이름은 무엇일까요?", "What is the name of the old government office (dongheon) inside Hongjueupseong Fortress?"),
   [("여하정", "Yeohajeong"), ("안회당", "Anhoedang"), ("홍주아문", "Hongju Amun"), ("객사", "Gaeksa")],
   ("홍주읍성 안에는 동헌인 안회당이 있어요.", "Anhoedang is the old government office (dongheon) inside Hongjueupseong Fortress.")]]),
 ("hongseong.r3.quizAlt16", M, [
  [("용봉산의 높이는 얼마일까요?", "How high is Yongbongsan Mountain?"), [],
   ("용봉산의 높이는 381m예요.", "Yongbongsan Mountain is 381m high.")],
  [("용봉산이 ‘제2의 금강산’이라고 불리는 까닭은 무엇일까요?", "Why is Yongbongsan called ‘the second Geumgangsan’?"),
   [("바위와 기암괴석이 많아서", "It has many rocks and strangely shaped stones"), ("모래언덕이 넓어서", "It has wide sand dunes"), ("호수가 커서", "It has a big lake"), ("눈이 많이 와서", "It snows a lot")],
   ("용봉산은 바위가 많아 ‘제2의 금강산’이라고 불려요.", "Yongbongsan is called ‘the second Geumgangsan’ because it has so many rocks.")]]),
 ("yesan.r1.quizAlt16", M, [
  [("예당호 출렁다리의 길이는 얼마일까요?", "How long is Yedangho Suspension Bridge?"), [],
   ("예당호 출렁다리의 길이는 402m예요.", "Yedangho Suspension Bridge is 402m long.")],
  [("예당호 출렁다리 주탑은 무엇을 닮았을까요?", "What does the main tower of Yedangho Suspension Bridge look like?"),
   [("배가 지나가는 모양", "A passing boat"), ("꽃이 피는 모양", "A blooming flower"), ("기차가 달리는 모양", "A running train"), ("황새가 날개를 편 모양", "A stork spreading its wings")],
   ("주탑과 케이블이 황새가 날개를 편 모양을 닮았어요.", "The main tower and cables look like a stork spreading its wings.")],
  [("황새권역마을에서 볼 수 있는 생산 과정은 무엇일까요?", "What can you see being produced in the Stork Village area?"),
   [("바다에서 소금을 만드는 과정", "Salt being made from the sea"), ("공장에서 자동차를 만드는 과정", "Cars being made in a factory"), ("친환경 논에서 쌀을 만드는 과정", "Rice being grown in eco-friendly paddies"), ("산에서 꿀을 모으는 과정", "Honey being collected in the mountains")],
   ("황새권역마을에서는 친환경 논에서 쌀을 만드는 과정을 볼 수 있어요.", "In the Stork Village area, you can see rice being grown in eco-friendly paddies.")]]),
 ("yesan.r3.quizAlt16", M, [
  [("덕산온천은 얼마나 오랜 역사를 자랑할까요?", "How long is the history of Deoksan Hot Springs?"),
   [("60년 가까이", "Nearly 60 years"), ("600년 가까이", "Nearly 600 years"), ("6,000년 가까이", "Nearly 6,000 years"), ("6년 가까이", "Nearly 6 years")],
   ("덕산온천은 600년 가까운 역사를 자랑해요.", "Deoksan Hot Springs has a history of nearly 600 years.")],
  [("덕산온천의 물은 몇 도일까요?", "How hot is the water of Deoksan Hot Springs?"),
   [("29.6도", "29.6°C"), ("69.6도", "69.6°C"), ("89.6도", "89.6°C"), ("49.6도", "49.6°C")],
   ("덕산온천의 물은 49.6도예요.", "The water of Deoksan Hot Springs is 49.6°C.")]]),
 ("seosan.r1.quizAlt16", V, [
  [("해미읍성의 성곽 둘레는 얼마일까요?", "How long are the walls around Haemieupseong Fortress?"), [],
   ("해미읍성의 성곽 둘레는 1,800m예요.", "The walls of Haemieupseong Fortress are 1,800m around.")],
  [("해미읍성의 높이는 얼마일까요?", "How high are the walls of Haemieupseong Fortress?"), [],
   ("해미읍성의 높이는 5m예요.", "The walls of Haemieupseong Fortress are 5m high.")],
  [("해미읍성은 어떤 모양의 성일까요?", "What kind of fortress is Haemieupseong?"),
   [("산꼭대기에 쌓은 산성", "A mountain fortress built on a peak"), ("물 위에 만든 수성", "A water fortress built on water"), ("동굴 안에 만든 지하성", "An underground fortress in a cave"), ("평지에 쌓은 평성", "A flatland fortress built on level ground")],
   ("해미읍성은 평지에 쌓은 평성이에요.", "Haemieupseong is a fortress built on flat land.")]]),
 ("seosan.r2.quizAlt16", V, [
  [("서산 6쪽마늘은 나라에서 무엇으로 지정받았을까요?", "What has the government named Seosan 6-clove garlic?"),
   [("천연기념물", "A natural monument"), ("보물", "A national treasure"), ("지리적 특산품", "A geographical specialty product"), ("국립공원", "A national park")],
   ("서산 6쪽마늘은 지리적 특산품으로 지정받았어요.", "Seosan 6-clove garlic was named a geographical specialty product.")]]),
 ("seosan.r3.quizAlt16", V, [
  [("감태를 채취하기 좋은 계절은 언제일까요?", "When is the best season to gather gamtae?"), [],
   ("감태는 겨울에 채취해요.", "Gamtae is gathered in winter.")],
  [("감태는 어떤 생물일까요?", "What kind of living thing is gamtae?"),
   [("둥글고 단단한 나무", "A round, hard tree"), ("날개가 달린 곤충", "An insect with wings"), ("실처럼 가느다란 해초", "A thin, thread-like seaweed"), ("껍질이 두꺼운 조개", "A clam with a thick shell")],
   ("감태는 실처럼 가느다란 해초예요.", "Gamtae is a thin, thread-like seaweed.")],
  [("감태를 기르는 방법은 무엇일까요?", "How do people get gamtae?"),
   [("논에서 기른 뒤 말려요", "Grow it in rice paddies and dry it"), ("양식할 수 없어 자연에서 채취해요", "It can’t be farmed, so people gather it from nature"), ("공장에서 만들어요", "Make it in a factory"), ("바다에 씨를 뿌려 길러요", "Sow seeds in the sea and grow it")],
   ("감태는 양식할 수 없어 자연에서 채취해요.", "Gamtae can’t be farmed, so people gather it from nature.")]]),
 ("boryeong.r1.quizAlt16", V, [
  [("보령 머드는 무엇으로 만들까요?", "What is Boryeong mud made from?"),
   [("산에서 캔 돌", "Stones dug from mountains"), ("강가의 모래", "Sand from riverbanks"), ("들판의 흙", "Soil from fields"), ("바다 갯벌의 진흙", "Clay from the sea’s tidal flats")],
   ("보령 머드는 바다 갯벌의 진흙으로 만들어요.", "Boryeong mud is made from the clay of the sea’s tidal flats.")],
  [("대천해수욕장 한가운데에 있는 광장은 무엇일까요?", "Which square is in the middle of Daecheon Beach?"),
   [("노을광장", "Sunset Square"), ("머드광장", "Mud Square"), ("분수광장", "Fountain Square"), ("꽃광장", "Flower Square")],
   ("대천해수욕장 한가운데에는 머드광장이 있어요.", "Mud Square is in the middle of Daecheon Beach.")]]),
 ("boryeong.r2.quizAlt16", V, [
  [("키조개의 영양 특징은 무엇일까요?", "What is special about the nutrition of kijogae (pen shells)?"),
   [("지방이 아주 많아요", "They are very fatty"), ("단백질이 많고 칼로리가 낮아요", "They are high in protein and low in calories"), ("단백질이 거의 없어요", "They have almost no protein"), ("비타민이 전혀 없어요", "They have no vitamins at all")],
   ("키조개는 단백질이 많고 칼로리가 낮아요.", "Kijogae are high in protein and low in calories.")],
  [("오천항은 전국 키조개 생산량의 몇 퍼센트를 차지할까요?", "What percentage of Korea’s kijogae comes from Ocheon Port?"), [],
   ("오천항은 전국 키조개 생산량의 70%를 차지해요.", "Ocheon Port produces 70% of Korea’s kijogae.")]]),
 ("boryeong.r3.quizAlt16", V, [
  [("무창포 바닷길의 길이는 얼마일까요?", "How long is the Muchangpo Sea Road?"), [],
   ("무창포 바닷길의 길이는 1.5km예요.", "The Muchangpo Sea Road is 1.5km long.")],
  [("석탄박물관에는 전시품이 몇 점쯤 있을까요?", "About how many items are in the Coal Museum’s collection?"),
   [("380여 점", "About 380"), ("38,000여 점", "About 38,000"), ("3,800여 점", "About 3,800"), ("80여 점", "About 80")],
   ("석탄박물관에는 3,800여 점의 전시품이 있어요.", "The Coal Museum has about 3,800 items.")]]),
 ("cheongyang.r1.quizAlt16", V, [
  [("청양밤의 특징은 무엇일까요?", "What are Cheongyang chestnuts like?"),
   [("겨울에만 열림", "They grow only in winter"), ("씨가 없음", "They have no seeds"), ("매우 짬", "They are very salty"), ("맛이 달고 비타민 C가 많음", "They are sweet and rich in vitamin C")],
   ("청양밤은 맛이 달고 비타민 C가 풍부해요.", "Cheongyang chestnuts are sweet and rich in vitamin C.")],
  [("청양 표고버섯은 어디에서 기를까요?", "Where are Cheongyang shiitake mushrooms grown?"),
   [("건조한 땅", "On dry land"), ("칠갑산 청정지역", "In the clean nature of Chilgapsan Mountain"), ("높은 산꼭대기", "On high mountaintops"), ("넓은 바다", "In the wide sea")],
   ("청양 표고버섯은 칠갑산 청정지역에서 기른 버섯이에요.", "Cheongyang shiitake mushrooms are grown in the clean nature of Chilgapsan Mountain.")]]),
 ("cheongyang.r2.quizAlt16", V, [
  [("천장호 출렁다리는 2017년 당시 무엇이었을까요?", "What was special about Cheonjang Lake Suspension Bridge in 2017?"),
   [("국내에서 가장 짧은 출렁다리", "The shortest suspension bridge in Korea"), ("국내에서 가장 오래된 돌다리", "The oldest stone bridge in Korea"), ("국내에서 가장 높은 나무다리", "The tallest wooden bridge in Korea"), ("국내에서 가장 긴 출렁다리", "The longest suspension bridge in Korea")],
   ("천장호 출렁다리는 2017년 당시 국내에서 가장 긴 출렁다리였어요.", "In 2017, Cheonjang Lake Suspension Bridge was the longest suspension bridge in Korea.")],
  [("고운식물원이 기르는 식물은 몇 종쯤 될까요?", "About how many kinds of plants grow at Gowoon Botanical Garden?"),
   [("500종", "500 kinds"), ("10만 종", "100,000 kinds"), ("8,600여 종", "About 8,600 kinds"), ("100종", "100 kinds")],
   ("고운식물원은 8,600여 종의 식물을 기르는 곳이에요.", "Gowoon Botanical Garden grows about 8,600 kinds of plants.")],
  [("고운식물원이 돌보는 멸종위기 식물은 몇 종일까요?", "How many kinds of endangered plants does Gowoon Botanical Garden look after?"),
   [("35종", "35 kinds"), ("5종", "5 kinds"), ("350종", "350 kinds"), ("3종", "3 kinds")],
   ("고운식물원은 멸종위기 식물 35종을 돌보고 있어요.", "Gowoon Botanical Garden looks after 35 kinds of endangered plants.")]]),
 ("cheongyang.r3.quizAlt16", V, [
  [("청양고추·구기자 축제는 주로 언제 열릴까요?", "When is the Cheongyang Chili Pepper and Goji Berry Festival usually held?"),
   [("4~5월", "April–May"), ("8~9월", "August–September"), ("1~2월", "January–February")],
   ("청양에서는 8~9월에 고추·구기자 축제를 열어요.", "Cheongyang holds its chili pepper and goji berry festival in August–September.")],
  [("칠갑산의 높이는 얼마일까요?", "How high is Chilgapsan Mountain?"), [],
   ("칠갑산은 높이 561m의 산이에요.", "Chilgapsan Mountain is 561m high.")]]),
 # ---- 12-26 오후: 80개 목록으로 바뀌며 더해진 문제 ----
 ("hongseong.r1.quizAlt16b", M, [
  [("죽도에서 물이 빠지면 섬 둘레를 어떻게 지나갈 수 있을까요?", "When the tide goes out, how can you get around Jukdo Island?"),
   [("걸어서 지나갈 수 있어요", "You can walk around it"), ("배를 타고 지나갈 수 있어요", "You can go by boat"), ("수영해서 지나갈 수 있어요", "You can swim around it"), ("다리를 건너 지나갈 수 있어요", "You can cross a bridge")],
   ("죽도는 물이 빠지면 걸어서 돌아볼 수 있어요.", "When the tide goes out, you can walk around Jukdo.")]]),
 ("yesan.r1.quizAlt16b", M, [
  [("예산사과는 어느 나라로 수출했을까요?", "To which countries have Yesan apples been exported?"),
   [("대만·러시아·베트남", "Taiwan, Russia and Vietnam"), ("캐나다·멕시코·칠레", "Canada, Mexico and Chile"), ("이집트·케냐·남아공", "Egypt, Kenya and South Africa"), ("노르웨이·핀란드·스웨덴", "Norway, Finland and Sweden")],
   ("예산사과는 대만·러시아·베트남 등으로 수출했어요.", "Yesan apples have been exported to countries such as Taiwan, Russia and Vietnam.")]]),
 ("yesan.r2.quizAlt16", M, [
  [("보부상박물관에서 알 수 있는 것은 무엇일까요?", "What can you learn about at the Bobusang Museum?"),
   [("옛날 장터에서 물건을 팔던 일", "How people sold goods at markets long ago"), ("옛날 농사지어 곡식을 거두던 일", "How people farmed and harvested grain long ago"), ("옛날 물고기를 잡던 일", "How people caught fish long ago"), ("옛날 그릇을 만들던 일", "How people made bowls long ago")],
   ("보부상은 옛날 장터에서 물건을 사고팔던 상인이에요.", "Bobusang were traveling merchants who bought and sold goods at markets long ago.")]]),
 ("boryeong.r1.quizAlt16b", V, [
  [("대천해수욕장에서 우리나라 처음으로 생긴 것은 무엇일까요?", "What was the first of its kind in Korea at Daecheon Beach?"),
   [("해변조각공원", "A beach sculpture park"), ("바다 수영장", "A sea swimming pool"), ("모래 미끄럼틀", "A sand slide"), ("바다 도서관", "A sea library")],
   ("대천해수욕장에는 국내 최초의 해변조각공원이 있어요.", "Daecheon Beach has Korea’s first beach sculpture park.")]]),
 ("boryeong.r3.quizAlt16b", V, [
  [("석탄박물관에서 볼 수 있는 것은 무엇일까요?", "What can you see at the Coal Museum?"),
   [("광물과 화석", "Minerals and fossils"), ("자동차와 비행기", "Cars and airplanes"), ("인형과 장난감", "Dolls and toys"), ("옷과 신발", "Clothes and shoes")],
   ("석탄박물관에는 광물과 화석 등 3,800여 점의 전시품이 있어요.", "The Coal Museum has about 3,800 items, including minerals and fossils.")]]),
 ("seosan.r2.quizAlt16b", V, [
  [("서산 마늘 한 통에는 몇 쪽이 들어 있을까요?", "How many cloves are in one bulb of Seosan garlic?"),
   [("2~3쪽", "2–3 cloves"), ("6~8쪽", "6–8 cloves"), ("15~20쪽", "15–20 cloves"), ("30쪽 넘게", "More than 30 cloves")],
   ("서산 마늘은 한 통에 6~8쪽이 들어 있어요.", "One bulb of Seosan garlic has 6–8 cloves.")],
  [("서산 생강은 어떤 모양일까요?", "What is Seosan ginger like?"),
   [("통통하고 부드러워요", "Plump and tender"), ("작고 딱딱해요", "Small and hard"), ("길고 뾰족해요", "Long and pointy"), ("동글고 단단해요", "Round and firm")],
   ("서산 생강은 통통하고 부드러워요.", "Seosan ginger is plump and tender.")]]),
 ("geumsan.r1.quizAlt16", V, [
  [("월영산 출렁다리의 특징은 무엇일까요?", "What is special about Woryeongsan Suspension Bridge?"),
   [("난간이 없어요", "It has no railings"), ("바닥이 흙으로 되어 있어요", "Its floor is made of dirt"), ("길이가 5m예요", "It is 5m long"), ("주탑이 없어요", "It has no towers")],
   ("월영산 출렁다리는 주탑이 없는 출렁다리예요.", "Woryeongsan Suspension Bridge is a suspension bridge without towers.")],
  [("적벽강이라는 이름은 왜 붙었을까요?", "How did Jeokbyeokgang River get its name?"),
   [("푸른 물이 흘러서", "Its water is blue"), ("큰 배가 다녀서", "Big ships sail on it"), ("붉은색 바위벽이 있어서", "It has red rock cliffs"), ("모래가 하얘서", "Its sand is white")],
   ("적벽강은 붉은색 바위벽이 있어서 붙은 이름이에요.", "Jeokbyeokgang got its name from its red rock cliffs.")],
  [("적벽강 맞은편에는 무엇이 넓게 펼쳐져 있을까요?", "What spreads out across from the cliffs of Jeokbyeokgang River?"),
   [("자갈밭", "A pebble beach"), ("큰 바위", "Big rocks"), ("모래톱", "A sandbar"), ("작은 섬", "A small island")],
   ("적벽강 맞은편에는 물놀이하기 좋은 자갈밭이 있어요.", "Across from the cliffs is a wide pebble beach that is great for playing in the water.")]]),
 ("geumsan.r2.quizAlt16", V, [
  [("금산세계인삼축제는 주로 언제 열릴까요?", "When is the Geumsan World Ginseng Festival usually held?"),
   [("12월", "December")],
   ("금산세계인삼축제는 9~10월에 열려요.", "The Geumsan World Ginseng Festival is held in September–October.")]]),
 ("geumsan.r3.quizAlt16", V, [
  [("금산국제인삼시장에는 무엇이 많이 모일까요?", "What is gathered in large amounts at Geumsan International Ginseng Market?"),
   [("수삼", "Susam (fresh ginseng)"), ("백삼", "Baeksam (dried white ginseng)"), ("홍삼", "Hongsam (red ginseng)"), ("당귀", "Danggwi (angelica root)")],
   ("금산국제인삼시장에는 전국 백삼의 70~80%가 모여요.", "70–80% of Korea’s baeksam is gathered at Geumsan International Ginseng Market.")]]),
 ("dangjin.r1.quizAlt16", V, [
  [("당진에서는 해나루쌀로 무엇을 만들었을까요?", "What did Dangjin make with Haenaru rice?"),
   [("긴 가래떡", "A long rice cake stick"), ("큰 주먹밥", "A big rice ball"), ("작은 송편", "A small songpyeon"), ("둥근 빵", "A round bread")],
   ("당진에서는 해나루쌀로 긴 가래떡을 만들었어요.", "Dangjin made a very long garaetteok (rice cake stick) with Haenaru rice.")]]),
 ("dangjin.r2.quizAlt16", V, [
  [("왜목마을의 해안은 어느 방향을 향하고 있을까요?", "Which way does the coast of Waemok Village face?"),
   [("서쪽", "West"), ("남쪽", "South"), ("동쪽", "East"), ("북쪽", "North")],
   ("왜목마을 해안은 동쪽을 향하고 있어요.", "The coast of Waemok Village faces east.")],
  [("왜목마을 수변데크의 길이는 얼마일까요?", "How long is the waterside deck at Waemok Village?"), [],
   ("왜목마을에는 1.2km 수변데크가 있어요.", "Waemok Village has a 1.2km waterside deck.")],
  [("삽교호 관광지에서 함께 볼 수 있는 것은 무엇일까요?", "What can you see together at Sapgyoho Tourist Site?"),
   [("숲과 계곡", "Forests and valleys"), ("갯벌과 동굴", "Tidal flats and caves"), ("강과 폭포", "Rivers and waterfalls"), ("호수와 바다", "A lake and the sea")],
   ("삽교호 관광지에서는 호수와 바다를 함께 볼 수 있어요.", "At Sapgyoho Tourist Site, you can enjoy a lake and the sea together.")]]),
 ("dangjin.r3.quizAlt16", V, [
  [("합덕제 제방의 모양은 어떨까요?", "What shape is the embankment of Hapdeokje?"),
   [("짧은 직선 하나예요", "One short straight line"), ("곡선으로 길게 이어져요", "A long curving line"), ("동그란 탑 모양이에요", "A round tower"), ("나무로 만든 벽이에요", "A wall made of wood")],
   ("합덕제의 제방은 곡선으로 이루어져 있어요.", "The embankment of Hapdeokje is curved.")],
  [("기지시줄다리기 줄은 무엇으로 만들까요?", "What is the Gijisi Juldarigi tug-of-war rope made of?"),
   [("나무", "Wood"), ("쇠", "Iron"), ("볏짚", "Rice straw"), ("천", "Cloth")],
   ("기지시줄다리기 줄은 볏짚을 꼬아 만든 커다란 줄이에요.", "The Gijisi Juldarigi rope is a huge rope made by twisting rice straw.")]]),
]

# 코덱스 영어 검토(docs/영어검토_코덱스.md) 1~5행: 지역 이름이 붙은 한 문장을 틀로 등록
FORMS = [
 ("format.comingSoon", "js/home_map.js", "L99", "{region} 지역은 준비 중이에요. 곧 열려요!", "{region} is coming soon!"),
 ("format.mapLocked", "js/home_map.js", "L120", "{region} 준비 중", "{region} (coming soon)"),
 ("format.roundOnly", "js/game-frame.js", "L119", "{round}판", "Round {round}"),
 ("format.realStory", "js/game-frame.js", "L333", "수고했어요! 이제 진짜 {region} 이야기를 볼까요?", "Well done! Ready for the real story of {region}?"),
 ("format.moreHere", "js/game-frame.js", "L343", "게임에는 안 나왔지만, {region}에는 이런 것도 있어요.", "There’s more to explore in {region} beyond the game!"),
]

t = open(P, encoding="utf-8").read()
have_keys = set(re.findall(r'^\s*"([^"]+)":\s*\{', t, re.M))
have_ko = set(json.loads(m) for m in re.findall(r'"ko":("(?:[^"\\]|\\.)*")', t))
n = max(int(x) for x in re.findall(r'"n":(\d+)', t))
rows = []
def rec(key, f, src, ko, en):
    global n
    if key in have_keys: return
    n += 1
    rows.append('  %s: {"n":%d,"file":%s,"source":%s,"ko":%s,"en":%s}' % (
        json.dumps(key, ensure_ascii=False), n, json.dumps(f), json.dumps(src, ensure_ascii=False),
        json.dumps(ko, ensure_ascii=False), json.dumps(en, ensure_ascii=False)))
skipped = 0
for pre, f, qs in Q:
    for i, (qq, ch, ex) in enumerate(qs, 1):
        base = "%s.%d" % (pre, i)
        rec(base + ".q", f, "helpy/16차", qq[0], qq[1])
        for j, (ko, en) in enumerate(ch, 1):
            if ko in have_ko: skipped += 1; continue   # 이미 영어가 있는 낱말(앞의 것이 쓰임)
            rec("%s.choices.%d" % (base, j), f, "helpy/16차", ko, en)
        rec(base + ".explain", f, "helpy/16차", ex[0], ex[1])
for key, f, src, ko, en in FORMS:
    rec(key, f, src, ko, en)
if rows:
    i = t.rstrip().rfind("};")
    head = t[:i].rstrip()
    t = head + ",\n" + ",\n".join(rows) + "\n};\n"
    open(P, "w", encoding="utf-8", newline="\r\n").write(t)   # 이 파일은 CRLF
print("더함", len(rows), "· 이미 있던 보기", skipped)
