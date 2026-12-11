-- Lemo Complete Production Migration (2026-12-08)
-- Extends initial schema for: dynamic days (>30), structured vocabulary,
-- per-episode stage locking, admin-managed tests, daily active analytics,
-- gift image storage, and Sayfulloh822@gmail.com admin privileges.

-- 1. Allow episodes beyond day 30 (e.g., day 31, 32, ...)
alter table public.episodes drop constraint if exists episodes_day_check;
alter table public.episodes add constraint episodes_day_check check (day >= 1);

alter table public.episodes
  add column if not exists vocabulary_items jsonb not null default '[]'::jsonb;

-- 2. Extend profiles with active lesson lock, learned words, and daily tracking
alter table public.profiles
  alter column coins set default 0;

alter table public.profiles
  add column if not exists active_episode_id text,
  add column if not exists active_stage text not null default 'idle',
  add column if not exists learned_words jsonb not null default '[]'::jsonb,
  add column if not exists language text not null default 'UZ',
  add column if not exists theme text not null default 'light',
  add column if not exists onboarded boolean not null default false,
  add column if not exists last_active_date date;

-- Ensure Sayfulloh822@gmail.com is admin in profiles & trigger
update public.profiles
set role = case when lower(email) = 'sayfulloh822@gmail.com' then 'admin' else role end;

-- 3. Track per-lesson progress and completion timestamps
alter table public.lesson_progress
  add column if not exists stage text not null default 'completed',
  add column if not exists learned_word_keys text[] not null default '{}',
  add column if not exists updated_at timestamptz not null default now();

-- 4. Admin-managed Tests & user attempts
create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  day integer not null default 1 check (day >= 1),
  question text not null,
  options jsonb not null default '[]'::jsonb,
  correct_index integer not null default 0 check (correct_index >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  test_id uuid not null references public.tests(id) on delete cascade,
  selected_index integer not null,
  is_correct boolean not null,
  created_at timestamptz not null default now(),
  unique(user_id, test_id)
);

-- 5. Daily active user visits for admin analytics
create table if not exists public.daily_visits (
  user_id uuid not null references public.profiles(id) on delete cascade,
  visit_date date not null default current_date,
  created_at timestamptz not null default now(),
  primary key (user_id, visit_date)
);

-- 6. Enrich gift_orders with snapshot fields for admin clarity
alter table public.gift_orders
  add column if not exists gift_name text,
  add column if not exists coins_spent integer not null default 0;

-- 7. RLS policies for new tables
alter table public.tests enable row level security;
alter table public.test_attempts enable row level security;
alter table public.daily_visits enable row level security;

drop policy if exists "tests public read" on public.tests;
create policy "tests public read" on public.tests
  for select using (is_active or public.is_admin());

drop policy if exists "tests admin write" on public.tests;
create policy "tests admin write" on public.tests
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "attempts own read" on public.test_attempts;
create policy "attempts own read" on public.test_attempts
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "attempts own insert" on public.test_attempts;
create policy "attempts own insert" on public.test_attempts
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "visits own read" on public.daily_visits;
create policy "visits own read" on public.daily_visits
  for select using (auth.uid() = user_id or public.is_admin());

-- 8. Storage bucket for gift images
insert into storage.buckets (id, name, public)
values ('lemo-media', 'lemo-media', true)
on conflict (id) do update set public = true;

drop policy if exists "public media read" on storage.objects;
create policy "public media read" on storage.objects
  for select using (bucket_id = 'lemo-media');

drop policy if exists "admin media write" on storage.objects;
create policy "admin media write" on storage.objects
  for all to authenticated using (bucket_id = 'lemo-media' and public.is_admin())
  with check (bucket_id = 'lemo-media' and public.is_admin());

-- 9. Seed starter gifts & tests if empty
insert into public.gifts (name, coins, image_url, is_active)
select name, coins, null, true
from (values
  ('Lemo Planner', 15),
  ('Smart Bottle', 25),
  ('Coffee Card', 10),
  ('Sound Buds', 45)
) as starter(name, coins)
where not exists (select 1 from public.gifts limit 1);

insert into public.tests (day, question, options, correct_index, is_active)
select day, question, options::jsonb, correct_index, true
from (values
  (1, '“Resilience” so‘zi nimani anglatadi?', '["Qiyinchilikdan keyin tiklanish kuchi", "Tez taslim bo‘lish", "Vaqtni behuda sarflash"]', 0),
  (1, '“Consistency” ning eng to‘g‘ri ma’nosi qaysi?', '["Bir martalik harakat", "Doimiylik va izchillik", "Shoshqaloqlik"]', 1),
  (2, '“Mindset” qaysi ma’noda ishlatiladi?', '["Fikrlash tarzi", "Jismoniy kuch", "Tasodifiy omad"]', 0)
) as starter_tests(day, question, options, correct_index)
where not exists (select 1 from public.tests limit 1);
