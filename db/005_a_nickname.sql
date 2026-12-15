-- =====================================================================
-- 005: 별명 규칙 바꾸기(6차)
-- 예전: '형용사 낱말 두자리숫자'(띄어쓰기 포함, 예: 고소한 호두 27)만 허용
-- 이제: 한글·영어·숫자만 2~8자(띄어쓰기 없음). 예: 명랑한사과84, 토끼짱, Rabbit7
--       화면 쪽 같은 규칙: js/common.js 의 Nick.check (금칙어·학교·긴 숫자는 화면에서 거름)
-- Supabase SQL Editor 에서 사람이 실행합니다. 001 ~ 004 를 먼저 실행한 뒤에 실행하세요.
-- 이미 저장된 예전 별명(띄어쓰기 있는 것)은 그대로 둡니다(not valid = 새로 들어오는 줄만 검사).
-- =====================================================================

alter table public.a_scores
  drop constraint if exists a_scores_nickname_check;
alter table public.a_scores
  add constraint a_scores_nickname_check
  check (nickname ~ '^[가-힣A-Za-z0-9]{2,8}$') not valid;

alter table public.a_reviews
  drop constraint if exists a_reviews_nickname_check;
alter table public.a_reviews
  add constraint a_reviews_nickname_check
  check (nickname ~ '^[가-힣A-Za-z0-9]{2,8}$') not valid;

-- 확인(선택): 아래 두 줄은 실패해야 정상입니다(띄어쓰기·9자).
-- insert into public.a_scores(region, nickname, score) values ('yesan', '고소한 호두 27', 1);
-- insert into public.a_scores(region, nickname, score) values ('yesan', '가나다라마바사아자', 1);
