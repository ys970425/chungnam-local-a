-- =====================================================================
-- 006: 설정 표(a_settings) — 관리자 "강제 진행 단추 켜기/끄기"를 모든 기기가 알 수 있게
-- Supabase 프로젝트 chungnam-local → SQL Editor 에서 사람이 실행합니다. (001~005 다음)
-- 학생(anon): 읽기만. 관리자(a_admins 에 있는 로그인 사용자): 추가·수정.
-- 표가 없거나 연결이 안 되면 게임은 이 기기 설정(localStorage)으로 동작합니다.
-- =====================================================================

create table if not exists public.a_settings (
  key         text        primary key check (key ~ '^[a-z_]{1,40}$'),
  value       jsonb       not null,
  updated_at  timestamptz not null default now()
);

alter table public.a_settings enable row level security;

revoke all on public.a_settings from anon, authenticated;
grant select on public.a_settings to anon, authenticated;
grant insert, update on public.a_settings to authenticated;

drop policy if exists a_settings_read on public.a_settings;
create policy a_settings_read on public.a_settings
  for select to anon, authenticated using (true);

drop policy if exists a_settings_admin_add on public.a_settings;
create policy a_settings_admin_add on public.a_settings
  for insert to authenticated with check (public.a_is_admin());

drop policy if exists a_settings_admin_update on public.a_settings;
create policy a_settings_admin_update on public.a_settings
  for update to authenticated using (public.a_is_admin()) with check (public.a_is_admin());

-- 처음 값: 강제 진행 꺼짐
insert into public.a_settings (key, value) values ('force_next', 'false'::jsonb)
on conflict (key) do nothing;
