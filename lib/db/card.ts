// lib/db/card.ts — helpers for linking a school ID card (students.card_uid).
// Used by app/api/me/card (link/unlink) and app/api/students/by-code (tap lookup).

/**
 * true when students.card_uid doesn't exist yet (supabase/card-link.sql not run).
 * Postgres says 42703 for reads/filters; PostgREST says PGRST204 for writes.
 */
export function isMissingColumn(err: { code?: string } | null | undefined): boolean {
  return err?.code === "42703" || err?.code === "PGRST204";
}

/** Web NFC gives serials like "04:a2:3f:91:6b:2c:80". Stored in capitals, like nfc_code. */
export function cleanCardUid(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const uid = raw.trim().toUpperCase();
  return /^[0-9A-F]{2}(:[0-9A-F]{2}){3,15}$/.test(uid) ? uid : null;
}
