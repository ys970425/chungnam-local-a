-- =====================================================================
-- 001: 표 만들기 (점수, 후기, 신고, 관리자)
-- Supabase 프로젝트 chungnam-local → SQL Editor 에서 사람이 실행합니다.
-- 모든 객체 이름은 a_ 로 시작합니다. 다른 이름의 표는 건드리지 않습니다.
-- 저장하지 않는 것: 실명, 기기 정보, IP
-- 실행 순서: 001 → 002 → 003
-- =====================================================================

-- 지역 ID(게임이 열린 4곳)
-- 지역을 늘릴 때는 아래 CHECK 목록에 추가하는 새 SQL 파일(004_...)을 만드세요.

-- ---------------------------------------------------------------------
-- 점수
-- ---------------------------------------------------------------------
create table if not exists public.a_scores (
  id          bigint generated always as identity primary key,
  region      text        not null check (region in ('cheonan', 'asan', 'yesan', 'hongseong')),
  -- 별명: "형용사 낱말 두자리숫자" 꼴만 허용(자유 글 금지 → 실명이 들어갈 틈을 줄임)
  nickname    text        not null check (nickname ~ '^[가-힣]{1,6} [가-힣]{1,6} [1-9][0-9]$'),
  score       integer     not null check (score between 0 and 300),
  created_at  timestamptz not null default now()
);

create index if not exists a_scores_region_score_idx on public.a_scores (region, score desc, created_at);

-- ---------------------------------------------------------------------
-- 후기(별점 1~5 + 100자)
-- ---------------------------------------------------------------------
create table if not exists public.a_reviews (
  id          bigint generated always as identity primary key,
  region      text        not null check (region in ('cheonan', 'asan', 'yesan', 'hongseong')),
  nickname    text        not null check (nickname ~ '^[가-힣]{1,6} [가-힣]{1,6} [1-9][0-9]$'),
  stars       smallint    not null check (stars between 1 and 5),
  body        text        not null check (char_length(btrim(body)) between 1 and 100),
  hidden      boolean     not null default false,   -- 숨김 칸: true 면 학생 화면에 안 보임
  created_at  timestamptz not null default now(),
  -- 전화번호처럼 보이는 글 막기(010-1234-5678, 01012345678, 010 1234 5678 등)
  constraint a_reviews_no_phone check (body !~ '0[1-9][0-9]?[^0-9가-힣]{0,2}[0-9]{3,4}[^0-9가-힣]{0,2}[0-9]{4}'),
  -- 숫자 7개 이상 이어 쓰기 막기
  constraint a_reviews_no_long_digits check (body !~ '[0-9]{7,}')
);

create index if not exists a_reviews_region_idx on public.a_reviews (region, created_at desc);

-- ---------------------------------------------------------------------
-- 신고
-- ---------------------------------------------------------------------
create table if not exists public.a_reports (
  id          bigint generated always as identity primary key,
  review_id   bigint      not null references public.a_reviews (id) on delete cascade,
  created_at  timestamptz not null default now()
);

create index if not exists a_reports_review_idx on public.a_reports (review_id);

-- ---------------------------------------------------------------------
-- 관리자 목록(이 표에 있는 로그인 사용자만 후기 숨김·복구·삭제 가능)
-- 사람이 Supabase Auth 에서 관리자 계정을 만든 뒤, 그 사용자 id 를 직접 넣습니다.
--   insert into public.a_admins (user_id) values ('사용자-uuid');
-- ---------------------------------------------------------------------
create table if not exists public.a_admins (
  user_id     uuid primary key,
  created_at  timestamptz not null default now()
);
