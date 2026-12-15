-- =====================================================================
-- supabase/org-credits.sql — Dec 15, approved by rune.
-- Peer sessions no longer move credits (two friends could farm them).
-- Credits now come only from organizations (workshops / tutoring), which
-- the prototype shows as a demo on the Organizations page.
--
-- Run once in the Supabase SQL editor. It replaces confirm_session with the
-- same function minus the credit move: both sides confirming still marks the
-- session "completed", and creditsMoved is always false.
-- =====================================================================
drop function if exists public.confirm_session(uuid, uuid);
create function public.confirm_session(p_session_id uuid, p_student_id uuid)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  s sessions%rowtype;
begin
  -- 1. Lock this session row until we finish (a double tap waits, then sees the result).
  select * into s from sessions where id = p_session_id for update;
  if not found then
    return jsonb_build_object('code', 'SESSION_NOT_FOUND');
  end if;

  if s.status in ('completed', 'cancelled') then
    return jsonb_build_object('code', 'ALREADY_CONFIRMED');
  end if;

  -- 2. Record this person's confirmation.
  if p_student_id = s.teacher_id then
    if s.teacher_confirmed_at is not null then
      return jsonb_build_object('code', 'ALREADY_CONFIRMED');
    end if;
    s.teacher_confirmed_at := now();
  elsif p_student_id = s.learner_id then
    if s.learner_confirmed_at is not null then
      return jsonb_build_object('code', 'ALREADY_CONFIRMED');
    end if;
    s.learner_confirmed_at := now();
  else
    return jsonb_build_object('code', 'BAD_REQUEST');
  end if;

  -- 3. Both confirmed → completed. No credits move for peer sessions.
  if s.teacher_confirmed_at is not null and s.learner_confirmed_at is not null then
    s.status := 'completed';
  else
    s.status := case when s.teacher_confirmed_at is not null
                     then 'teacher_confirmed' else 'learner_confirmed' end;
  end if;

  update sessions
     set status = s.status,
         teacher_confirmed_at = s.teacher_confirmed_at,
         learner_confirmed_at = s.learner_confirmed_at
   where id = s.id
   returning * into s;

  return jsonb_build_object('code', 'OK', 'session', to_jsonb(s), 'creditsMoved', false);
end;
$$;

revoke execute on function public.confirm_session(uuid, uuid) from public, anon, authenticated;
grant  execute on function public.confirm_session(uuid, uuid) to service_role;
