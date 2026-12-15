-- =====================================================================
-- PeerLink demo seed: the same people, skills and orgs as lib/mock-data.ts,
-- so live mode and mock mode run the Section 8 demo identically.
-- All names and codes are fictional. No real student data.
--
-- Fixed ids so the seed is repeatable. "on conflict do nothing" makes it safe
-- to re-run. To restore the demo starting state (Ana 3, Ben 3 credits,
-- no Ana/Ben sessions): run reset.sql → schema.sql → seed.sql.
-- =====================================================================

-- Students (everyone starts with 3 credits, Section 3 rule 3)
insert into public.students (id, name, program, year_level, bio, interests, nfc_code, credits) values
  ('a0000000-0000-4000-8000-000000000001', 'Ana Reyes', 'BS Computer Science', 2,
   'Loves automating boring stuff with Python. Wants to make her projects look as good as they work.',
   array['Hackathons','UI Design','Coffee chats'], 'ANA-2401', 3),
  ('a0000000-0000-4000-8000-000000000002', 'Ben Santos', 'BS Computer Science', 3,
   'Designs app screens in Figma for org pubs. Trying to learn enough Python to build what he designs.',
   array['UI Design','Photography','Hackathons'], 'BEN-2402', 3),
  ('a0000000-0000-4000-8000-000000000003', 'Carla Dizon', 'BS Entertainment & Multimedia Computing', 3,
   'Edits org event videos in Premiere and DaVinci. Happy to show shortcuts that save hours.',
   array['Film','Photography','Music'], 'CAR-2403', 3),
  ('a0000000-0000-4000-8000-000000000004', 'Dan Mercado', 'BS Information Technology', 4,
   'Builds full-stack web apps with Next.js. Struggling with Discrete Math proofs, send help.',
   array['Web Dev','Gaming','Hackathons'], 'DAN-2404', 3),
  ('a0000000-0000-4000-8000-000000000005', 'Elle Manalang', 'BS Mathematics', 2,
   'Tutors Calculus and Discrete Math for fun. Wants to learn to build a personal site.',
   array['Puzzles','Coffee chats','Music'], 'ELL-2405', 3),
  ('a0000000-0000-4000-8000-000000000006', 'Franco Lansang', 'BS Entertainment & Multimedia Computing', 1,
   'Shoots portraits and campus events. Wants to learn video editing for reels.',
   array['Photography','Film','Gaming'], 'FRA-2406', 3)
on conflict do nothing;

-- Skills (student number → name, type)
insert into public.skills (student_id, name, type)
select ('a0000000-0000-4000-8000-00000000000' || n)::uuid, name, type
from (values
  (1, 'Python', 'teach'), (1, 'Git & GitHub', 'teach'), (1, 'Figma', 'want'),          -- Ana
  (2, 'Figma', 'teach'),  (2, 'Python', 'want'),        (2, 'Photography', 'want'),    -- Ben
  (3, 'Video Editing', 'teach'), (3, 'Figma', 'teach'), (3, 'Calculus', 'want'),       -- Carla
  (4, 'Next.js', 'teach'), (4, 'Python', 'teach'),      (4, 'Discrete Math', 'want'),  -- Dan
  (5, 'Calculus', 'teach'), (5, 'Discrete Math', 'teach'), (5, 'HTML & CSS', 'want'),  -- Elle
  (6, 'Photography', 'teach'), (6, 'Video Editing', 'want')                            -- Franco
) as t(n, name, type)
on conflict do nothing;

-- One open request between two non-demo students (Elle teaches Dan), so the
-- Sessions screen isn't empty. No credits moved; Ana and Ben stay at 3.
insert into public.sessions (id, teacher_id, learner_id, skill_name, status, scheduled_at, location, created_at) values
  ('e0000000-0000-4000-8000-000000000001',
   'a0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000004',
   'Discrete Math', 'requested', '2026-12-15T08:00:00Z', 'HAU Library 2F', '2026-12-14T06:00:00Z')
on conflict do nothing;

-- Orgs
insert into public.orgs (id, name, short_name, description, recruiting_skills, logo_url) values
  ('c0000000-0000-4000-8000-000000000001', 'League of Outstanding Programmers', 'LOOP',
   'Builds and ships student projects together every semester.',
   array['Next.js','Python','Figma'], '/orgs/loop.png'),
  ('c0000000-0000-4000-8000-000000000002', 'College Student Council – School of Computing', 'CSC-SOC',
   'School of Computing student council. Runs events like MINDCRAFT.',
   array['Video Editing','Photography'], '/orgs/csc-soc.png'),
  ('c0000000-0000-4000-8000-000000000003', 'Code Geeks', 'CG',
   'Peer coding sessions, study jams, and hackathon teams.',
   array['Figma','Video Editing'], '/orgs/code-geeks.png')
on conflict do nothing;
