-- Run this in Supabase SQL Editor for the Phase 1 + 3 tracker update.
-- In Authentication > Providers, enable Anonymous sign-ins first.
create table if not exists public.app_state (
  user_id uuid primary key references auth.users(id) default auth.uid(),
  routines jsonb not null default '[]'::jsonb,
  sessions jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now()
);
alter table public.app_state add column if not exists sessions jsonb not null default '[]'::jsonb;
alter table public.app_state enable row level security;
drop policy if exists "own app state" on public.app_state;
create policy "own app state" on public.app_state for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
