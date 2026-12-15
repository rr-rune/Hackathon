-- =====================================================================
-- PeerLink database schema (CLAUDE.md Section 5)
-- OWNER: Back end (Pau)
--
-- How to use: Supabase dashboard → SQL Editor → paste this file → Run.
-- Then run supabase/seed.sql for the demo data.
-- Safe to re-run: tables/indexes use "if not exists", the function uses
-- "create or replace". (On an OLD database, table-level CHECKs written
-- inline below only apply if the table is created fresh. To fully rebuild,
-- run supabase/reset.sql first.)
--
-- Security model, in one sentence:
--   The browser never talks to these tables. Only our Next.js API routes do,
--   using the service-role key (server-only). RLS is switched ON with NO
--   policies, so the public anon key can read/write nothing at all.
-- =====================================================================

create extension if not exists pgcrypto; -- gen_random_uuid()

-- ---------------------------------------------------------------------
-- students
-- ---------------------------------------------------------------------
create table if not exists public.students (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(trim(name)) > 0),
  program     text,
  year_level  int  check (year_level between 1 and 6),
  bio         text,
  interests   text[] not null default '{}',
  -- nfc_code identifies a student (tag serial or short manual code). It is NOT a password.
  -- Stored in UPPER CASE so lookups are case-insensitive and still use the unique index.
  nfc_code    text not null unique check (nfc_code = upper(nfc_code)),
  -- Section 3 rule 3: everyone starts with 3; can never go negative.
  credits     int  not null default 3 check (credits >= 0),
  created_at  timestamptz not null default now()
);

-- Optional link to a Supabase Auth account (only used when REQUIRE_LOGIN=true).
-- Nullable, so seeded demo students work without an account.
alter table public.students
  add column if not exists user_id uuid unique references auth.users(id) on delete set null;

-- ---------------------------------------------------------------------
-- skills  ("can teach" / "want to learn")
-- ---------------------------------------------------------------------
create table if not exists public.skills (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students(id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  type        text not null check (type in ('teach', 'want'))
);

-- Section 5: unique(student_id, name, type). We compare names case-insensitively,
-- so "Figma" and "figma" count as the same skill (same rule as the front-end mock).
-- This index also serves "all skills of student X" lookups (student_id is first).
create unique index if not exists skills_unique_per_student
  on public.skills (student_id, type, lower(name));

-- ---------------------------------------------------------------------
-- sessions  (two-sided confirmation, never deleted: cancelled = status)
-- ---------------------------------------------------------------------
create table if not exists public.sessions (
  id                    uuid primary key default gen_random_uuid(),
  teacher_id            uuid not null references public.students(id),
  learner_id            uuid not null references public.students(id),
  skill_name            text not null check (length(trim(skill_name)) > 0),
  status                text not null default 'requested'
                        check (status in ('requested','teacher_confirmed','learner_confirmed','completed','cancelled')),
  teacher_confirmed_at  timestamptz,
  learner_confirmed_at  timestamptz,
  scheduled_at          timestamptz,
  location              text,
  created_at            timestamptz not null default now(),
  check (teacher_id <> learner_id)
);

-- GET /api/sessions?studentId= filters by teacher OR learner.
create index if not exists sessions_teacher_idx on public.sessions (teacher_id, created_at desc);
create index if not exists sessions_learner_idx on public.sessions (learner_id, created_at desc);

-- One OPEN request per (teacher, learner, skill). Stops double-tap duplicates.
-- Completed/cancelled sessions don't count, so you can book the same skill again later.
create unique index if not exists sessions_one_open_request
  on public.sessions (teacher_id, learner_id, lower(skill_name))
  where status in ('requested', 'teacher_confirmed', 'learner_confirmed');

-- ---------------------------------------------------------------------
-- orgs
-- ---------------------------------------------------------------------
create table if not exists public.orgs (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  description        text not null default '',
  recruiting_skills  text[] not null default '{}',
  -- Display-only extras the front end already reads (all optional):
  short_name         text,
  logo_url           text,
  apply_url          text
);

-- ---------------------------------------------------------------------
-- Row Level Security: ON, with no policies = deny everything for anon/authenticated.
-- The service-role key used by app/api/* bypasses RLS by design.
-- (If the browser ever needs direct reads, add a narrow SELECT policy then,
--  e.g. using ((select auth.uid()) = user_id) for "my own row".)
-- ---------------------------------------------------------------------
alter table public.students enable row level security;
alter table public.skills   enable row level security;
alter table public.sessions enable row level security;
alter table public.orgs     enable row level security;

-- =====================================================================
-- confirm_session: the ONLY place credits move (Section 3 rules 2 & 3).
--
-- Everything below runs in one transaction. Row locks (FOR UPDATE) make a
-- double tap or two people confirming at the same instant safe: the second
-- call waits, then sees the first call's result, so credits can never move twice.
--
-- Returns JSON, never raises for expected cases:
--   { code: 'OK', session: {...}, creditsMoved: true|false }
--   { code: 'SESSION_NOT_FOUND' | 'ALREADY_CONFIRMED' | 'BAD_REQUEST' | 'INSUFFICIENT_CREDITS' }
-- =====================================================================
-- Drop first: an older version returned a table, and Postgres can't change a
-- function's return type with "create or replace".
drop function if exists public.confirm_session(uuid, uuid);
create function public.confirm_session(p_session_id uuid, p_student_id uuid)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  s sessions%rowtype;
  v_learner_credits int;
begin
  -- 1. Lock this session row until we finish.
  select * into s from sessions where id = p_session_id for update;
  if not found then
    return jsonb_build_object('code', 'SESSION_NOT_FOUND');
  end if;

  if s.status in ('completed', 'cancelled') then
    return jsonb_build_object('code', 'ALREADY_CONFIRMED');
  end if;

  -- 2. Record this person's confirmation (in memory for now).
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
    return jsonb_build_object('code', 'BAD_REQUEST'); -- not part of this session
  end if;

  -- 3. Both sides confirmed? Move exactly one credit.
  if s.teacher_confirmed_at is not null and s.learner_confirmed_at is not null then
    -- Lock both students in a fixed order (by id) so two sessions can't deadlock.
    perform 1 from students where id in (s.teacher_id, s.learner_id) order by id for update;

    -- Re-check credits NOW (they may have spent them on another session since requesting).
    select credits into v_learner_credits from students where id = s.learner_id;
    if v_learner_credits < 1 then
      return jsonb_build_object('code', 'INSUFFICIENT_CREDITS'); -- nothing was written
    end if;

    update students set credits = credits + 1 where id = s.teacher_id;
    update students set credits = credits - 1 where id = s.learner_id;
    s.status := 'completed';
  else
    s.status := case when s.teacher_confirmed_at is not null
                     then 'teacher_confirmed' else 'learner_confirmed' end;
  end if;

  -- 4. Save the session and return it.
  update sessions
     set status = s.status,
         teacher_confirmed_at = s.teacher_confirmed_at,
         learner_confirmed_at = s.learner_confirmed_at
   where id = s.id
   returning * into s;

  return jsonb_build_object(
    'code', 'OK',
    'session', to_jsonb(s),
    'creditsMoved', s.status = 'completed'
  );
end;
$$;

-- Only the server (service role) may call it. By default Postgres lets PUBLIC
-- execute functions, which would let anyone with the anon key move credits.
revoke execute on function public.confirm_session(uuid, uuid) from public, anon, authenticated;
grant  execute on function public.confirm_session(uuid, uuid) to service_role;
