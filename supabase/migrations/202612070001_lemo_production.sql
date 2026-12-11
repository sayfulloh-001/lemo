create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user','admin')),
  coins integer not null default 120,
  unlocked_day integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.episodes (
  id text primary key,
  day integer not null check (day between 1 and 30),
  period text not null check (period in ('morning','evening')),
  title text not null,
  duration integer not null default 18,
  release_time text not null,
  video_url text,
  vocabulary text[] not null default '{}',
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(day, period)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  episode_id text not null references public.episodes(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique(user_id, episode_id)
);

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  coins integer not null check (coins >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.gift_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  gift_id uuid not null references public.gifts(id),
  phone text not null,
  status text not null default 'pending' check (status in ('pending','contacted','completed','cancelled')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();
create trigger episodes_updated_at before update on public.episodes for each row execute function public.handle_updated_at();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.episodes enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.gifts enable row level security;
alter table public.gift_orders enable row level security;

create policy "profiles read own" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "profiles update own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "episodes public read" on public.episodes for select using (is_published or public.is_admin());
create policy "episodes admin insert" on public.episodes for insert to authenticated with check (public.is_admin());
create policy "episodes admin update" on public.episodes for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "episodes admin delete" on public.episodes for delete to authenticated using (public.is_admin());

create policy "progress own read" on public.lesson_progress for select using (auth.uid() = user_id or public.is_admin());
create policy "progress own insert" on public.lesson_progress for insert to authenticated with check (auth.uid() = user_id);

create policy "gifts public read" on public.gifts for select using (is_active or public.is_admin());
create policy "gifts admin write" on public.gifts for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "orders own read" on public.gift_orders for select using (auth.uid() = user_id or public.is_admin());
create policy "orders own create" on public.gift_orders for insert to authenticated with check (auth.uid() = user_id);
create policy "orders admin update" on public.gift_orders for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('lemo-videos','lemo-videos',true) on conflict (id) do update set public = true;

create policy "public video read" on storage.objects for select using (bucket_id = 'lemo-videos');
create policy "admin video upload" on storage.objects for insert to authenticated with check (bucket_id = 'lemo-videos' and public.is_admin());
create policy "admin video update" on storage.objects for update to authenticated using (bucket_id = 'lemo-videos' and public.is_admin());
create policy "admin video delete" on storage.objects for delete to authenticated using (bucket_id = 'lemo-videos' and public.is_admin());

insert into public.episodes (id, day, period, title, duration, release_time, vocabulary)
select 'day-' || day || '-morning', day, 'morning', 'Kun ' || day || ': ertalabki dars', 18, '08:00', array['Resilience','Challenge','Focus']
from generate_series(1,30) day
on conflict (id) do nothing;

insert into public.episodes (id, day, period, title, duration, release_time, vocabulary)
select 'day-' || day || '-evening', day, 'evening', 'Kun ' || day || ': kechki dars', 16, '20:00', array['Patience','Growth','Balance']
from generate_series(1,30) day
on conflict (id) do nothing;

-- Google/Supabase signup paytida profilni avtomatik yaratish
drop trigger if exists on_auth_user_created_profile on auth.users;

drop function if exists public.handle_new_auth_user();
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    case when lower(coalesce(new.email, '')) = 'sayfulloh822@gmail.com' then 'admin' else 'user' end
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    role = excluded.role;
  return new;
end $$;

create trigger on_auth_user_created_profile
after insert or update of email on auth.users
for each row execute function public.handle_new_auth_user();

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert to authenticated
with check (auth.uid() = id);
