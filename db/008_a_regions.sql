-- 13차: 새로 연 지역의 점수·후기도 저장되게 지역 목록을 14칸 모두로 넓힘
-- Supabase > SQL Editor 에 붙여 넣고 Run (한 번만. 다시 돌려도 괜찮음). a_ 표만 바꿈. 들어 있는 점수·후기는 그대로.
alter table public.a_scores  drop constraint if exists a_scores_region_check;
alter table public.a_scores  add  constraint a_scores_region_check  check (region in
  ('cheonan','asan','yesan','hongseong','seosan','geumsan','boryeong','dangjin','taean','buyeo','gongju','seocheon','cheongyang','nonsan_gyeryong'));
alter table public.a_reviews drop constraint if exists a_reviews_region_check;
alter table public.a_reviews add  constraint a_reviews_region_check check (region in
  ('cheonan','asan','yesan','hongseong','seosan','geumsan','boryeong','dangjin','taean','buyeo','gongju','seocheon','cheongyang','nonsan_gyeryong'));

-- 확인: 두 줄이 나오고 안에 seosan 이 보이면 됨
select conname, pg_get_constraintdef(oid) from pg_constraint where conname in ('a_scores_region_check','a_reviews_region_check');
