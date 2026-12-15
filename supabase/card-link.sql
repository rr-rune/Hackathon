-- supabase/card-link.sql — lets each student link their school ID card (NFC serial number).
-- Run once in Supabase → SQL Editor. Safe to run again.
-- Adds one nullable column; nothing else changes. nfc_code stays the short typed code
-- (BEN-2402, K7QX2M…), so the manual "Enter code" field and iPhones keep working.
alter table public.students add column if not exists card_uid text unique;

-- Undo (only if you need to remove the feature):
-- alter table public.students drop column card_uid;
