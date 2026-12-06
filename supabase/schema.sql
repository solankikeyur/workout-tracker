-- Run this in the Supabase SQL editor before enabling cloud sync.
create table public.workout_templates (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) not null default auth.uid(),
  title text not null, weekday smallint, notes text, created_at timestamptz default now()
);
create table public.template_exercises (
  id uuid primary key default gen_random_uuid(), template_id uuid references public.workout_templates(id) on delete cascade not null,
  name text not null, muscle_group text, position smallint not null, target_sets smallint default 3, target_reps text
);
create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) not null default auth.uid(),
  template_id uuid references public.workout_templates(id) on delete set null, started_at timestamptz default now(), completed_at timestamptz, notes text
);
create table public.session_sets (
  id uuid primary key default gen_random_uuid(), session_id uuid references public.workout_sessions(id) on delete cascade not null,
  exercise_name text not null, set_number smallint not null, weight_kg numeric(6,2), reps smallint, completed boolean default false, created_at timestamptz default now()
);
alter table public.workout_templates enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.template_exercises enable row level security;
alter table public.session_sets enable row level security;
create policy "own templates" on public.workout_templates for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own sessions" on public.workout_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "template exercises through own template" on public.template_exercises for all using (exists(select 1 from public.workout_templates t where t.id = template_id and t.user_id = auth.uid())) with check (exists(select 1 from public.workout_templates t where t.id = template_id and t.user_id = auth.uid()));
create policy "sets through own session" on public.session_sets for all using (exists(select 1 from public.workout_sessions s where s.id = session_id and s.user_id = auth.uid())) with check (exists(select 1 from public.workout_sessions s where s.id = session_id and s.user_id = auth.uid()));

-- One private state record per anonymous Supabase user; no login screen required.
create table if not exists public.app_state (
  user_id uuid primary key references auth.users(id) default auth.uid(),
  routines jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now()
);
alter table public.app_state enable row level security;
create policy "own app state" on public.app_state for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table public.app_state add column if not exists sessions jsonb not null default '[]'::jsonb;
