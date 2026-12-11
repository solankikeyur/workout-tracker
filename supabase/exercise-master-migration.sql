-- Canonical exercise catalog and ID mappings.
-- Safe to run on a brand-new project or after phase1-migration.sql.
-- In Authentication > Providers, enable Anonymous sign-ins before using the app.

create table if not exists public.app_state (
  user_id uuid primary key references auth.users(id) default auth.uid(),
  routines jsonb not null default '[]'::jsonb,
  sessions jsonb not null default '[]'::jsonb,
  exercises jsonb not null default '[]'::jsonb,
  active_workout jsonb,
  updated_at timestamptz not null default now()
);

-- Covers projects where app_state was created by an earlier app version.
alter table public.app_state add column if not exists routines jsonb not null default '[]'::jsonb;
alter table public.app_state add column if not exists sessions jsonb not null default '[]'::jsonb;
alter table public.app_state add column if not exists exercises jsonb not null default '[]'::jsonb;
alter table public.app_state add column if not exists active_workout jsonb;
alter table public.app_state add column if not exists updated_at timestamptz not null default now();
alter table public.app_state enable row level security;
drop policy if exists "own app state" on public.app_state;
create policy "own app state" on public.app_state for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.exercises (
  user_id uuid not null references auth.users(id) default auth.uid(),
  id text not null,
  name text not null,
  normalized_name text not null,
  muscle_group text,
  is_custom boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  unique (user_id, normalized_name)
);

alter table public.exercises enable row level security;
drop policy if exists "own exercises" on public.exercises;
create policy "own exercises" on public.exercises for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Future normalized writes can reference the same canonical ID. These legacy
-- tables are optional because the current app persists the normalized data in app_state.
do $$
begin
  if to_regclass('public.template_exercises') is not null then
    alter table public.template_exercises add column if not exists exercise_id text;
  end if;
  if to_regclass('public.session_sets') is not null then
    alter table public.session_sets add column if not exists exercise_id text;
  end if;
end $$;
