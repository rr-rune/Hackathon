-- =====================================================================
-- PeerLink: link the seeded demo students to real logins (Section 8 demo).
--
-- 1. Supabase dashboard → Authentication → Users → "Add user" → "Create new user",
--    tick "Auto Confirm User", and create:
--        ana@peerlink.demo   (Ana Reyes, ANA-2401)
--        ben@peerlink.demo   (Ben Santos, BEN-2402)
--    Pick any password and share it with whoever runs the demo.
-- 2. Run this file in the SQL Editor (after schema.sql and seed.sql).
-- Safe to re-run. Passwords live only in Supabase Auth, never in our tables.
-- =====================================================================
update public.students s
   set user_id = u.id
  from auth.users u
 where (s.nfc_code, lower(u.email)) in (('ANA-2401', 'ana@peerlink.demo'),
                                        ('BEN-2402', 'ben@peerlink.demo'));

-- Check: both rows should show an email.
select s.name, s.nfc_code, s.credits, u.email
  from public.students s
  left join auth.users u on u.id = s.user_id
 where s.nfc_code in ('ANA-2401', 'BEN-2402');
