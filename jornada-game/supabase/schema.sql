-- Arena da Arrematacao - modo online compartilhado sem login.
-- Execute este arquivo no SQL Editor do Supabase antes de publicar a app.
--
-- Observacao de seguranca:
-- este MVP usa participantes fixos e anon key publica. Qualquer pessoa com o
-- link pode clicar em qualquer personagem. Para a turma piloto isso preserva a
-- experiencia simples; depois podemos trocar por login/codigo individual.

create table if not exists public.profiles (
  id text primary key,
  email text not null,
  display_name text not null,
  role text not null default 'player' check (role in ('mentor', 'player')),
  journey_start_date date not null default current_date,
  avatar_path text not null,
  character_name text not null,
  character_role text not null,
  character_trait text not null,
  character_motto text not null,
  xp integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weekly_progress (
  id bigint generated always as identity primary key,
  user_id text not null references public.profiles(id) on delete cascade,
  track text not null check (track in ('leilao', 'house_flipping')),
  week integer not null check (week between 1 and 8),
  content_done boolean not null default false,
  study_done boolean not null default false,
  practice_done boolean not null default false,
  consolidation_done boolean not null default false,
  quiz_score integer not null default 0 check (quiz_score between 0 and 100),
  updated_at timestamptz not null default now(),
  unique (user_id, track, week)
);

create table if not exists public.mentor_feedbacks (
  id bigint generated always as identity primary key,
  user_id text not null references public.profiles(id) on delete cascade,
  week integer not null check (week between 1 and 8),
  text text not null,
  updated_at timestamptz not null default now(),
  unique (user_id, week)
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch
before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists trg_weekly_progress_touch on public.weekly_progress;
create trigger trg_weekly_progress_touch
before update on public.weekly_progress
for each row execute function public.touch_updated_at();

drop trigger if exists trg_mentor_feedbacks_touch on public.mentor_feedbacks;
create trigger trg_mentor_feedbacks_touch
before update on public.mentor_feedbacks
for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.weekly_progress enable row level security;
alter table public.mentor_feedbacks enable row level security;

drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
on public.profiles
for select
to anon, authenticated
using (true);

drop policy if exists "profiles_public_insert" on public.profiles;
create policy "profiles_public_insert"
on public.profiles
for insert
to anon, authenticated
with check (true);

drop policy if exists "profiles_public_update" on public.profiles;
create policy "profiles_public_update"
on public.profiles
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "progress_public_read" on public.weekly_progress;
create policy "progress_public_read"
on public.weekly_progress
for select
to anon, authenticated
using (true);

drop policy if exists "progress_public_insert" on public.weekly_progress;
create policy "progress_public_insert"
on public.weekly_progress
for insert
to anon, authenticated
with check (true);

drop policy if exists "progress_public_update" on public.weekly_progress;
create policy "progress_public_update"
on public.weekly_progress
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "feedback_public_read" on public.mentor_feedbacks;
create policy "feedback_public_read"
on public.mentor_feedbacks
for select
to anon, authenticated
using (true);

drop policy if exists "feedback_public_insert" on public.mentor_feedbacks;
create policy "feedback_public_insert"
on public.mentor_feedbacks
for insert
to anon, authenticated
with check (true);

drop policy if exists "feedback_public_update" on public.mentor_feedbacks;
create policy "feedback_public_update"
on public.mentor_feedbacks
for update
to anon, authenticated
using (true)
with check (true);

drop policy if exists "feedback_public_delete" on public.mentor_feedbacks;
create policy "feedback_public_delete"
on public.mentor_feedbacks
for delete
to anon, authenticated
using (true);
