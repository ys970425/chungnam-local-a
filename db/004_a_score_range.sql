-- =====================================================================
-- 004: a_scores 점수 상한 늘리기(0~300 → 0~5000)
-- 이유: 3차 작업에서 '지역별 게임 1개'를 '스토리 미션'(3판, 판마다 최대 1000점
--       + 퀴즈 보너스 100점)으로 바꿔, 지역 하나의 최대 점수가 3300점이 됨.
-- Supabase SQL Editor 에서 사람이 실행합니다. 001 ~ 003 을 먼저 실행한 뒤에 실행하세요.
-- =====================================================================

alter table public.a_scores
  drop constraint if exists a_scores_score_check;

alter table public.a_scores
  add constraint a_scores_score_check check (score between 0 and 5000);
