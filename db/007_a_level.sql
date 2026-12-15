-- =====================================================================
-- 007: 점수에 난이도 칸 넣기(8차)
-- a_scores.level = 'beginner'(초급) / 'normal'(중급) / 'hard'(고급)
-- 화면 쪽: js/store.js (level 칸이 없으면 지금처럼 level 없이 저장·전체 순위)
-- 001 ~ 006 을 먼저 실행한 뒤에 Supabase SQL Editor 에서 실행합니다.
-- 이미 있는 점수(난이도를 고르기 전 기록)는 'normal' 로 봅니다.
-- =====================================================================

alter table public.a_scores
  add column if not exists level text not null default 'normal';

alter table public.a_scores
  drop constraint if exists a_scores_level_check;
alter table public.a_scores
  add constraint a_scores_level_check
  check (level in ('beginner', 'normal', 'hard'));

-- 난이도별 순위를 빠르게
create index if not exists a_scores_region_level_score_idx
  on public.a_scores (region, level, score desc, created_at asc);

-- 확인(선택):
-- select level, count(*) from public.a_scores group by level;
-- 아래 줄은 실패해야 정상입니다(없는 난이도).
-- insert into public.a_scores(region, nickname, score, level) values ('yesan', '토끼짱', 1, 'easy');
