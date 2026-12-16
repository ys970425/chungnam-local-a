# AGENTS.md

충남 지역화 입문 게임(정적 사이트, file:// 로 엶). 자세한 것은 docs/인계서.md, 규칙 원본은 docs/공통안내.md, 작업 기록은 docs/보고서.md.

## 협업 규칙 (Claude Code · Codex 가 같이 일함, 2026-12-16 부터)
> 이 부분은 AGENTS.md 와 docs/인계서.md 맨 위에 똑같이 있음. 고칠 때는 두 곳을 같이 고침. 다른 문서(docs/공통안내.md 등)의 옛 명령 규칙과 다르면 이 부분이 먼저임.

### 누가 무엇을
- 시작하기 전에 docs/인계서.md 의 **"오늘 담당"** 표를 보고, 그날 누가 어느 게임·파일을 맡는지 적음.
- **같은 파일을 두 AI 가 동시에 고치지 않음.** 표에서 다른 AI 가 맡은 파일이면 고치지 말고 사용자에게 알림.
- 여러 게임이 같이 쓰는 파일(js/mission/engine.js, js/mission/templates/kit.js·kit6.js, js/lab/labkit.js, css/mission.css, data/missions.js)은 맡는다고 따로 적은 쪽만 고침.

### Claude Code (사용자 컴퓨터, 윈도우)
- 작업 전에 `git pull`. **충돌이 나면 멈추고 보고**(혼자 풀지 않음).
- git 은 init, add, commit, remote, push, pull, status, log 만(보기만 하는 git diff 도 안 됨). push 는 지시받았을 때만.
- 금지 명령: 파이프(|), 2>&1, node -e, python -c, PATH 수정, 서버 띄우기, npm, 이 폴더 밖 파일 읽기. python 은 tools 안 스크립트 파일로만.
- 규칙을 어기면 그 자리에서 docs/보고서.md 에 적음.

### Codex (클라우드 작업 공간)
- **main 에 바로 올리지 않음. 새 브랜치 + PR 로만.** Merge 는 사용자가 함.
- Merge 하면 GitHub Pages 에 바로 배포됨. 그래서 PR 을 내기 전에 `python3 tools/deploy_check.py` 를 돌리고 결과를 PR 에 적음.
- 예외(클라우드 작업 공간 안에서만): ① 검사용 로컬 서버 `python3 -m http.server` 를 써도 됨 ② git 을 브랜치·커밋·PR 용으로 써도 됨 ③ 명령의 길은 `tools\...` 대신 `tools/...` 처럼 / 로 바꿔 씀.
- 이 세 가지 말고는 Claude Code 의 금지 명령을 똑같이 지킴.
- 저장소에 없는 것: `assets/assets/inbox`(그림 원본은 사용자 컴퓨터에만 있음), `helpy`, `docs/shots`. 문서에 이 길이 나와도 열 수 없는 것이 맞음.
- **새 그림이 필요하면 직접 그리지 말고 "필요한 그림 목록"으로 보고함**(그림 이름 · 쓰는 게임과 자리 · 크기와 비율 · 투명 여부 · 장 수).
- 도구: `python3 tools/check_js.py` 는 `docs/shots` 폴더를 먼저 만들어야 돌아감(`mkdir -p docs/shots`). `run_tests.py`·`shots.py`·`fps.py`·`lab_check.py` 처럼 화면을 여는 도구는 윈도우 크롬만 찾으므로 그대로는 안 됨 → 로컬 서버로 `tests.html?test=1` 과 그 화면을 열어 봄. 못 해 본 것은 "미확인"으로 적음.

### 두 AI 공통
- **금지 소재**(퀴즈 오답·그림·글에도): 종교 시설·성지·순교, 무덤, 전쟁, 근현대 인물(광복 1945년 이후에 활동한 인물. 광복 이전 인물까지만 씀), 폭력(쏘기·때리기·터뜨리기 같은 행동).
- **사실을 지어내지 않음.** 공식 누리집에서 확인한 것만 쓰고, 출처(상세 페이지)를 docs/보고서.md 에 적음.
- **퀴즈 규칙 7개**(사용자가 준 원문)
  - ① 오답은 정답과 같은 종류(장소면 장소, 특산물이면 특산물)
  - ② 정답은 딱 하나(오답이 사실상 맞는 말이면 안 됨)
  - ③ 문제·이름 속에 답이 보이면 안 됨
  - ④ 같은 지역 안 문제 중복 금지
  - ⑤ 종교 시설은 보기에도 쓰지 않음
  - ⑥ 3~4학년이 아는 낱말
  - ⑦ 출처는 시군 홈 첫 화면이 아니라 세부 페이지. 그리고 지어낸 이름 금지.
- **사진은 공공누리 제1유형만.** 출처를 카드에 적음.
- **그림은 직접 그리지 않음**(코드·SVG·다른 AI 로 만들기도 안 됨). GPT 그림의 자르기·투명 처리·픽셀 정리·크기 조절만. 깃발·지도처럼 공식 규격·자료가 있는 모양만 코드로 정확히 그림.
- **실제 Supabase 저장 금지.** 화면을 열 때는 언제나 주소에 `?test=1`. anon 키만 쓰고 service_role 은 절대 넣지 않음. a_ 로 시작하는 표만.
- 개인 정보(이름·메일·컴퓨터 사용자 이름)를 코드·문서·커밋·PR 에 적지 않음. 제작자 표기는 "myoLab(산쌤)".
- force push·reset --hard·rebase·기록 삭제 금지.
- 게임 규칙을 마음대로 바꾸지 않음. 바꿀 것이 있으면 제안으로 적음.
- **보고는 "확인함 / 코드만 봄 / 미확인"으로 나눔.** 해 보지 않은 것을 확인했다고 적지 않음.

## 그 밖에
- 이 폴더 밖 파일 금지. helpy\ 는 읽기만.
- Supabase: anon 키만, a_ 표만, 확인은 ?test=1 (실제 저장 금지).
- 그림은 그리지 않음(GPT 그림 자르기·투명·픽셀 정리·크기만). 깃발·지도는 공식 규격으로 코드 그림.
- 종교 시설·폭력 행동 금지, 사실 지어내기 금지, 출처는 보고서에.
- 실험 게임: lab.html?lab=1 (js/lab/), 검사 `python tools\lab_check.py 이름`.
- 확인: tests.html, `python tools\run_tests.py`, `python tools\check_js.py`, `python tools\shots.py`.
- 보고는 확인함 / 코드만 봄 / 미확인 으로 나눔.
- 배포: https://ys970425.github.io/chungnam-local-a/ (GitHub Pages, main). 다시 배포는 지시받았을 때만: `python tools\deploy_check.py` → git add·commit·push(main 은 Claude Code 만, Codex 는 PR). 자세한 것은 docs/인계서.md 7.
