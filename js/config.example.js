/* =========================================================
   Supabase 설정 예시
   1) 이 파일을 복사해서 같은 폴더에 config.js 로 저장
   2) 아래 두 값을 Supabase 대시보드(Project Settings → API)의 값으로 바꾸기
      - SUPABASE_URL      : Project URL
      - SUPABASE_ANON_KEY : anon public 키 (공개용)
   ※ service_role 키(관리자 키)는 절대 넣지 마세요.
   ※ config.js 가 없으면 순위판·후기는 "잠시 점검 중"으로 나오고 게임은 그대로 됩니다.
   ========================================================= */
window.A_CONFIG = {
  SUPABASE_URL: "https://프로젝트ID.supabase.co",
  SUPABASE_ANON_KEY: "여기에-anon-public-키"
};
