"use client";

/**
 * hooks/use-nfc-tools.ts — working with the NFC Tools Android app (com.wakdev.wdnfc).
 * OWNER: Front end · Created by Dang (branch main)
 *
 * Many school IDs (MIFARE Classic) can't be read by Chrome's Web NFC, but NFC Tools
 * shows their Serial Number on its Read tab, and you can copy it. So:
 *   readCopiedId()   → reads the clipboard after a button press ("Paste from NFC Tools")
 *   useCopiedIdOnReturn() → when you switch back from NFC Tools, quietly checks the
 *                      clipboard and, if it holds a serial or tap link, offers it in one tap.
 * Everything goes through lib/nfc.ts parseNfcPayload, the same reader the server uses.
 */
import { useEffect, useState } from "react";
import { parseNfcPayload, type NfcPayload } from "@/lib/nfc";

/** Reads what was copied. Must run from a button press (browsers require it). */
export async function readCopiedId(): Promise<{ payload: NfcPayload } | { error: string }> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.readText)
    return { error: "This browser can't paste for us. Long-press the code field and choose Paste." };
  try {
    const text = await navigator.clipboard.readText();
    const payload = parseNfcPayload(text);
    if (!payload) return { error: "Nothing to use on the clipboard. In NFC Tools, long-press the Serial number to copy it, then try again." };
    return { payload };
  } catch {
    return { error: "Clipboard access was blocked. Allow it when Chrome asks, or long-press the code field and choose Paste." };
  }
}

/**
 * After you come back to this tab (from NFC Tools), returns a copied serial number or
 * tap link if the browser lets us read it without asking, else null. `dismiss` hides it.
 */
export function useCopiedIdOnReturn() {
  const [copied, setCopied] = useState<NfcPayload | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);

  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== "visible" || !navigator.clipboard?.readText) return;
      // Only ask when reading is already allowed, so returning never pops a permission prompt.
      try {
        const perm = await navigator.permissions?.query({ name: "clipboard-read" as PermissionName });
        if (perm && perm.state !== "granted") return;
        const payload = parseNfcPayload(await navigator.clipboard.readText());
        // Offer serial numbers and tap links only; random copied words are ignored.
        if (payload && (payload.kind === "uid" || /^[A-Z0-9]{2,8}-[A-Z0-9]{2,8}$/.test(payload.value))) setCopied(payload);
      } catch {
        // not allowed or not focused yet: the Paste button still works
      }
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);

  const offer = copied && copied.normalized !== dismissed ? copied : null;
  return { copied: offer, dismiss: () => setDismissed(copied?.normalized ?? null) };
}
