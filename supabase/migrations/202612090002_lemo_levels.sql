-- Lemo Course Levels Migration (2026-12-09)
-- Adds A1, A2, B1, B2, C1, C2 section grouping to episodes.

alter table public.episodes
  add column if not exists level text not null default 'A1'
  check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'));
