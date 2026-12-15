-- =====================================================================
-- 003: 후기 보호 장치
-- 1) 같은 별명은 1분에 후기 1개 (기기 정보를 저장하지 않으므로 별명 기준.
--    화면 쪽에서도 같은 기기 1분에 1개를 따로 막음)
-- 2) 금칙어가 들어간 후기 막기(화면 쪽 목록과 같은 기본 낱말)
-- 3) 신고가 3번 쌓이면 자동으로 숨김(관리자가 admin.html 에서 복구 가능)
-- =====================================================================

create or replace function public.a_reviews_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  squeezed text;
begin
  -- 1) 1분에 1개
  if exists (
    select 1 from public.a_reviews
    where nickname = new.nickname and created_at > now() - interval '1 minute'
  ) then
    raise exception 'a_rate_limit' using errcode = 'P0001';
  end if;

  -- 2) 금칙어(띄어쓰기·기호를 뺀 뒤 검사)
  squeezed := regexp_replace(lower(new.body), '[^0-9a-z가-힣ㄱ-ㅎㅏ-ㅣ]', '', 'g');
  if squeezed ~ '(씨발|시발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|개새|새끼|지랄|ㅈㄹ|존나|졸라|ㅈㄴ|미친|닥쳐|꺼져|등신|찐따|엿먹|느금|니애미|애미|애비|fuck|shit)' then
    raise exception 'a_banned_word' using errcode = 'P0001';
  end if;

  -- 3) 학교·반 정보처럼 보이는 글
  if new.body ~ '초등학교|[0-9]\s*학년\s*[0-9]+\s*반' then
    raise exception 'a_private_info' using errcode = 'P0001';
  end if;

  new.hidden := false;
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists a_reviews_guard_trg on public.a_reviews;
create trigger a_reviews_guard_trg
  before insert on public.a_reviews
  for each row execute function public.a_reviews_guard();

-- 점수: 서버 시각으로 덮어씀
create or replace function public.a_scores_stamp()
returns trigger
language plpgsql
as $$
begin
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists a_scores_stamp_trg on public.a_scores;
create trigger a_scores_stamp_trg
  before insert on public.a_scores
  for each row execute function public.a_scores_stamp();

-- 신고 3번이면 자동 숨김
create or replace function public.a_reports_autohide()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.a_reports where review_id = new.review_id) >= 3 then
    update public.a_reviews set hidden = true where id = new.review_id;
  end if;
  return new;
end;
$$;

drop trigger if exists a_reports_autohide_trg on public.a_reports;
create trigger a_reports_autohide_trg
  after insert on public.a_reports
  for each row execute function public.a_reports_autohide();

-- 트리거 함수는 직접 호출하지 못하게
revoke all on function public.a_reviews_guard() from public, anon, authenticated;
revoke all on function public.a_scores_stamp() from public, anon, authenticated;
revoke all on function public.a_reports_autohide() from public, anon, authenticated;
