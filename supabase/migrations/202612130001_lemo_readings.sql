-- Lemo Reading Section Migration (2026-12-13)
-- Adds curated reading articles with automatic word count, font style, and per-user read tracking.

create table if not exists public.readings (
  id text primary key,
  title text not null,
  summary text not null default '',
  level text not null default 'A1' check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  content text not null,
  word_count integer not null default 0,
  default_font text not null default 'serif',
  vocabulary_items jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists completed_readings jsonb not null default '[]'::jsonb;

alter table public.readings enable row level security;

drop policy if exists "readings public read" on public.readings;
create policy "readings public read" on public.readings
  for select using (is_published or public.is_admin());

drop policy if exists "readings admin write" on public.readings;
create policy "readings admin write" on public.readings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
