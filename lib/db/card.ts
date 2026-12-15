// lib/db/card.ts — helpers for linking a school ID card (students.card_uid).
// Used by app/api/me/card (link/unlink) and app/api/students/by-code (tap lookup).
import { parseNfcPayload } from "@/lib/nfc";

/**
 * true when students.card_uid doesn't exist yet (supabase/card-link.sql not run).
 * Postgres says 42703 for reads/filters; PostgREST says PGRST204 for writes.
 */
export function isMissingColumn(err: { code?: string } | null | undefined): boolean {
  return err?.code === "42703" || err?.code === "PGRST204";
}

/**
 * A serial number as we store it: separators removed, capitals ("0485C85A402B80").
 * Accepts "04:85:c8:…" from Chrome or NFC Tools, bare hex, or a PeerLink ?uid= link.
 */
export function cleanCardUid(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const p = parseNfcPayload(raw);
  return p?.kind === "uid" ? p.normalized : null;
}

/** Both ways a serial may be stored: "0485C85A" and the older "04:85:C8:5A". */
export function cardUidForms(normalized: string): string[] {
  return [normalized, normalized.match(/../g)?.join(":") ?? normalized];
}
