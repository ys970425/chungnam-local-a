# AGENTS.md

충남 지역화 입문 게임(정적 사이트, file:// 로 엶). 자세한 것은 docs/인계서.md, 규칙 원본은 docs/공통안내.md, 작업 기록은 docs/보고서.md.

- 금지: 파이프(|), 2>&1, node -e, python -c, PATH 수정, 서버 띄우기, git, npm. python 은 tools\ 스크립트 파일로만.
- 이 폴더 밖 파일 금지. helpy\ 는 읽기만.
- Supabase: anon 키만, a_ 표만, 확인은 ?test=1 (실제 저장 금지).
- 그림은 그리지 않음(GPT 그림 자르기·투명·픽셀 정리·크기만). 깃발·지도는 공식 규격으로 코드 그림.
- 종교 시설·폭력 행동 금지, 사실 지어내기 금지, 출처는 보고서에.
- 실험 게임: lab.html?lab=1 (js/lab/), 검사 `python tools\lab_check.py 이름`.
- 확인: tests.html, `python tools\run_tests.py`, `python tools\check_js.py`, `python tools\shots.py`.
- 보고는 확인함 / 코드만 봄 / 미확인 으로 나눔.
- 배포: https://ys970425.github.io/chungnam-local-a/ (GitHub Pages, main). 다시 배포는 지시받았을 때만: `python tools\deploy_check.py` → git add·commit·push. 자세한 것은 docs/인계서.md 7.
