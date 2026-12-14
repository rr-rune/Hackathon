"use client";

/**
 * hooks/use-nfc.ts — reads a student ID / NFC sticker with Web NFC.
 * OWNER: Front end · Created by Dang in Part 2 (branch frontend)
 *
 * Web NFC (the NDEFReader API) only exists in Chrome on Android, on an HTTPS page
 * (or localhost). Everywhere else we report "unsupported" and the page leans on the
 * always-visible "Enter code" field (CLAUDE.md Section 3 rule 1).
 *
 * What we read from a tag, in order of preference:
 *   1. a text record written on the sticker (e.g. "BEN-2402"), or
 *   2. the tag's serial number (e.g. "04:a2:3f:..."), which can be stored as nfc_code.
 * Reading a tag only gives us this identifier. It is not a password (Section 5).
 *
 * status: idle → scanning → (read → idle) | unsupported | blocked | error
 */
import { useCallback, useEffect, useRef, useState } from "react";

// Web NFC isn't in TypeScript's built-in DOM types yet, so we describe the bits we use.
type NdefRecord = { recordType: string; encoding?: string; data?: DataView };
type NdefReadingEvent = { serialNumber: string; message: { records: NdefRecord[] } };
type NdefReader = {
  scan: (opts?: { signal?: AbortSignal }) => Promise<void>;
  onreading: ((e: NdefReadingEvent) => void) | null;
  onreadingerror: (() => void) | null;
};
declare global {
  interface Window {
    NDEFReader?: new () => NdefReader;
  }
}

export type NfcStatus = "idle" | "scanning" | "unsupported" | "blocked" | "error";

/** Why NFC can't run here, in plain words, or null if it can. */
export function nfcUnavailableReason(): string | null {
  if (typeof window === "undefined") return null;
  if (!window.NDEFReader) return "This phone or browser can't read NFC. Web NFC works in Chrome on Android.";
  if (!window.isSecureContext) return "NFC needs a secure (https://) page. Open the deployed PeerLink link instead.";
  return null;
}

/** Pulls the student code out of a tag: a text record first, else the serial number. */
function codeFromTag(e: NdefReadingEvent): string {
  for (const r of e.message?.records ?? []) {
    if (r.recordType === "text" && r.data) {
      const text = new TextDecoder(r.encoding || "utf-8").decode(r.data).trim();
      if (text) return text;
    }
  }
  return e.serialNumber;
}

export function useNfc(onCode: (code: string) => void) {
  // Checked once on arrival (no permission needed), so laptops and iPhones are told
  // straight away to use the code field instead of pressing a button that can't work.
  const [status, setStatus] = useState<NfcStatus>(() => (nfcUnavailableReason() ? "unsupported" : "idle"));
  const [reason, setReason] = useState<string | null>(() => nfcUnavailableReason());
  const abort = useRef<AbortController | null>(null);
  const onCodeRef = useRef(onCode);
  useEffect(() => {
    onCodeRef.current = onCode; // always call the latest handler
  });

  const stop = useCallback(() => {
    abort.current?.abort();
    abort.current = null;
    setStatus((s) => (s === "scanning" ? "idle" : s));
  }, []);

  const start = useCallback(async () => {
    const why = nfcUnavailableReason();
    if (why || !window.NDEFReader) {
      setReason(why);
      setStatus("unsupported");
      return;
    }
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    try {
      const reader = new window.NDEFReader();
      // Chrome shows its own "Allow NFC?" prompt the first time.
      await reader.scan({ signal: controller.signal });
      setStatus("scanning");
      reader.onreading = (e) => {
        controller.abort(); // one tap is enough
        abort.current = null;
        setStatus("idle");
        onCodeRef.current(codeFromTag(e));
      };
      reader.onreadingerror = () => {
        setReason("That tag couldn't be read. Hold it still against the back of the phone and try again.");
        setStatus("error");
      };
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "AbortError") return;
      if (name === "NotAllowedError") {
        setReason("NFC permission was blocked. Allow NFC for this site in Chrome settings, or enter the code below.");
        setStatus("blocked");
      } else {
        setReason("NFC is turned off or busy. Turn on NFC in Android settings, or enter the code below.");
        setStatus("error");
      }
    }
  }, []);

  // Stop listening when the page closes.
  useEffect(() => () => abort.current?.abort(), []);

  return { status, reason, start, stop };
}
