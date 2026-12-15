/**
 * lib/nfc.ts — one reader for everything a tap can hand us.
 * OWNER: Front end · Created by Dang (branch main)
 *
 * Used by the Tap screen, My Profile, demo mode (lib/api.ts) and the server lookup
 * (app/api/students/by-code, app/api/me/card), so it has no browser- or server-only imports.
 *
 * A "tap" can arrive as:
 *   - a typed code ............ "ben-2402", "DEMO-BEN"
 *   - a serial number ......... "04:85:c8:5a:40:2b:80" (Chrome's NDEFReader, or NFC Tools' Read tab)
 *   - a PeerLink link ......... "https://…/tap?code=BEN-2402" or "…/tap?uid=04:A2:19:8B"
 *                               (written to a tag with NFC Tools → Write → URL / URI)
 */

/** Strips colons, hyphens and spaces and uppercases: "04:85:c8" → "0485C8", "ben-01" → "BEN01". */
export function normalizeCode(raw: string): string {
  return raw.replace(/[\s:-]/g, "").toUpperCase();
}

/** true when the text looks like a chip's serial number (hex bytes, 4–16 of them). */
export function isSerial(raw: string): boolean {
  const hex = normalizeCode(raw);
  return /^[0-9A-F]+$/.test(hex) && hex.length >= 8 && hex.length <= 32 && hex.length % 2 === 0
    // a serial copied from NFC Tools has colons; bare hex must at least contain a digit
    && (/:/.test(raw) || /[0-9]/.test(hex));
}

export type NfcPayload = {
  /** What to look up, trimmed and uppercased but still with its hyphens ("BEN-2402"). */
  value: string;
  /** Same value with separators removed, for loose matching ("BEN2402", "0485C85A"). */
  normalized: string;
  /** "uid" = a chip serial number; "code" = a PeerLink code. */
  kind: "uid" | "code";
};

/**
 * Turns whatever was tapped, pasted or typed into something to look up.
 * Links: ?code= wins, then ?uid=. Returns null for empty or unreadable input.
 */
export function parseNfcPayload(raw: string | null | undefined): NfcPayload | null {
  let text = (raw ?? "").trim();
  if (!text) return null;

  // A link (from a tag written with NFC Tools, or pasted): take its ?code= or ?uid=.
  if (/^https?:\/\//i.test(text) || /^[\w.-]+\.[a-z]{2,}\/\S*\?/i.test(text)) {
    try {
      const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
      const code = url.searchParams.get("code")?.trim();
      const uid = url.searchParams.get("uid")?.trim();
      if (code) text = code;
      else if (uid) return payload(uid, "uid");
      else return null; // a link, but not a PeerLink tap link
    } catch {
      return null;
    }
  }

  // NFC Tools sometimes copies "Serial number: 04:85:…" — keep only the value.
  text = text.replace(/^serial\s*number\s*:?\s*/i, "").trim();
  if (!text || text.length > 64) return null;
  return payload(text, isSerial(text) ? "uid" : "code");
}

function payload(text: string, kind: NfcPayload["kind"]): NfcPayload {
  return { value: text.trim().toUpperCase(), normalized: normalizeCode(text), kind };
}

/** The link a tag should carry so any Android phone opens this student's profile. */
export function tapLinkFor(origin: string, code: string): string {
  return `${origin.replace(/\/$/, "")}/tap?code=${encodeURIComponent(code)}`;
}
