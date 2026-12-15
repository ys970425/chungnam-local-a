-- =====================================================================
-- 002: 권한(RLS)
-- 익명(anon, 학생): 점수·후기·신고 "추가"와 점수·후기 "읽기"만. 수정·삭제 불가
--                  숨긴 후기(hidden = true)는 읽을 수 없음
-- 관리자(a_admins 에 있는 로그인 사용자): 후기 전체 읽기, 숨김/복구(hidden 수정), 완전 삭제, 신고 읽기
-- =====================================================================

alter table public.a_scores  enable row level security;
alter table public.a_reviews enable row level security;
alter table public.a_reports enable row level security;
alter table public.a_admins  enable row level security;

-- 기본 권한을 먼저 모두 거두고 필요한 것만 줌
revoke all on public.a_scores, public.a_reviews, public.a_reports, public.a_admins from anon, authenticated;

grant select, insert on public.a_scores  to anon, authenticated;
grant select, insert on public.a_reviews to anon, authenticated;
grant insert         on public.a_reports to anon, authenticated;
grant update (hidden), delete on public.a_reviews to authenticated;
grant select, delete on public.a_reports to authenticated;
grant select on public.a_admins to authenticated;

-- 관리자 확인 함수
create or replace function public.a_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.a_admins where user_id = auth.uid());
$$;
revoke all on function public.a_is_admin() from public;
grant execute on function public.a_is_admin() to anon, authenticated;

-- ---------------- 점수 ----------------
drop policy if exists a_scores_read on public.a_scores;
create policy a_scores_read on public.a_scores
  for select to anon, authenticated using (true);

drop policy if exists a_scores_add on public.a_scores;
create policy a_scores_add on public.a_scores
  for insert to anon, authenticated
  with check (created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');

-- ---------------- 후기 ----------------
drop policy if exists a_reviews_read on public.a_reviews;
create policy a_reviews_read on public.a_reviews
  for select to anon, authenticated
  using (hidden = false or public.a_is_admin());

drop policy if exists a_reviews_add on public.a_reviews;
create policy a_reviews_add on public.a_reviews
  for insert to anon, authenticated
  with check (hidden = false
              and created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');

drop policy if exists a_reviews_admin_update on public.a_reviews;
create policy a_reviews_admin_update on public.a_reviews
  for update to authenticated
  using (public.a_is_admin()) with check (public.a_is_admin());

drop policy if exists a_reviews_admin_delete on public.a_reviews;
create policy a_reviews_admin_delete on public.a_reviews
  for delete to authenticated
  using (public.a_is_admin());

-- ---------------- 신고 ----------------
drop policy if exists a_reports_add on public.a_reports;
create policy a_reports_add on public.a_reports
  for insert to anon, authenticated with check (true);

drop policy if exists a_reports_admin_read on public.a_reports;
create policy a_reports_admin_read on public.a_reports
  for select to authenticated using (public.a_is_admin());

drop policy if exists a_reports_admin_delete on public.a_reports;
create policy a_reports_admin_delete on public.a_reports
  for delete to authenticated using (public.a_is_admin());

-- ---------------- 관리자 목록 ----------------
drop policy if exists a_admins_self on public.a_admins;
create policy a_admins_self on public.a_admins
  for select to authenticated using (user_id = auth.uid());
