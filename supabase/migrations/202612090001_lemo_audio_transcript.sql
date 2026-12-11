-- Lemo Audio + Transcript Migration (2026-12-09)
-- Adds audio_url and transcript columns to episodes for Audio + Synced Reading lessons.

alter table public.episodes
  add column if not exists audio_url text,
  add column if not exists transcript text;
