-- Arena da Arrematacao - reset seguro para iniciar o piloto na Semana 1.
--
-- Use este arquivo uma unica vez, antes de divulgar/redivulgar a versao publica.
-- Ele preserva os personagens fixos e zera apenas progresso, XP e feedbacks do piloto.

update public.profiles
set xp = 0
where id in ('seed-andre', 'seed-enzo', 'seed-leticia', 'seed-eliz', 'seed-luca');

update public.weekly_progress
set
  content_done = false,
  study_done = false,
  practice_done = false,
  consolidation_done = false,
  quiz_score = 0,
  updated_at = now()
where user_id in ('seed-andre', 'seed-enzo', 'seed-leticia', 'seed-eliz', 'seed-luca');

delete from public.mentor_feedbacks
where user_id in ('seed-andre', 'seed-enzo', 'seed-leticia', 'seed-eliz', 'seed-luca');

do $$
begin
  if to_regclass('public.real_mission_submissions') is not null then
    delete from public.real_mission_submissions
    where user_id in ('seed-andre', 'seed-enzo', 'seed-leticia', 'seed-eliz', 'seed-luca');
  end if;
end $$;
