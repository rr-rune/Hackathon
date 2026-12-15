-- =====================================================================
-- PeerLink: wipe the PeerLink tables so schema.sql can rebuild them fresh.
-- DANGER: deletes all PeerLink data. Use only on the demo database,
-- e.g. before the pitch, then run schema.sql and seed.sql.
-- (Supabase Auth accounts in auth.users are NOT touched.)
-- =====================================================================
drop function if exists public.confirm_session(uuid, uuid);
drop table if exists public.sessions;
drop table if exists public.skills;
drop table if exists public.orgs;
drop table if exists public.students;
