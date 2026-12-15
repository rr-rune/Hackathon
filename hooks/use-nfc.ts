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
 *   1. a text record written on the sticker (e.g. "BEN-2402"),
 *   2. a PeerLink link on the sticker (".../tap?code=BEN-2402"), or
 *   3. the tag's serial number (e.g. "04:a2:3f:..."), which can be stored as nfc_code.
 * writeCode() puts both 1 and 2 on a blank NTAG sticker (Profile → "Put your code on a sticker"),
 * so any Android phone that taps it opens PeerLink on that person, even with the app closed.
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
  write: (
    message: { records: { recordType: string; data: string }[] },
    opts?: { signal?: AbortSignal; overwrite?: boolean },
  ) => Promise<void>;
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

/** The link a sticker carries: opens the Tap screen on this code. */
export function tapLink(code: string): string {
  return `${window.location.origin}/tap?code=${encodeURIComponent(code)}`;
}

/** Pulls the student code out of a tag: a text record, else a PeerLink link, else the serial number. */
function codeFromTag(e: NdefReadingEvent): string {
  const records = e.message?.records ?? [];
  for (const r of records) {
    if (r.recordType === "text" && r.data) {
      const text = new TextDecoder(r.encoding || "utf-8").decode(r.data).trim();
      if (text) return text;
    }
  }
  for (const r of records) {
    if (r.recordType === "url" && r.data) {
      try {
        const code = new URL(new TextDecoder().decode(r.data)).searchParams.get("code");
        if (code?.trim()) return code.trim();
      } catch {
        // not a link we understand; fall through to the serial number
      }
    }
  }
  return e.serialNumber ?? "";
}

/** Plain-words reason for a failed scan or write. */
function nfcErrorReason(err: unknown): { status: NfcStatus; reason: string } | null {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "AbortError") return null;
  if (name === "NotAllowedError")
    return { status: "blocked", reason: "NFC permission was blocked. Allow NFC for this site in Chrome settings, or enter the code below." };
  return { status: "error", reason: "NFC is turned off or busy. Turn on NFC in Android settings, or enter the code below." };
}

/** onCode gets the code read from the tag, plus the tag's raw serial number (for linking your own ID). */
export function useNfc(onCode: (code: string, serial: string) => void) {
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
      // Listen before scanning starts, so a card already on the phone isn't missed.
      reader.onreading = (e) => {
        controller.abort(); // one tap is enough
        if (abort.current === controller) abort.current = null;
        setStatus("idle");
        const code = codeFromTag(e);
        if (code) onCodeRef.current(code, e.serialNumber ?? "");
        else {
          setReason("That tag has nothing PeerLink can read. Enter the code below instead.");
          setStatus("error");
        }
      };
      reader.onreadingerror = () => {
        // Keep listening: the next tap may read fine.
        // Common with school IDs (MIFARE Classic / locked formats) that Chrome can't read.
        setReason("This ID uses a locked format. Scan it in the NFC Tools app, copy its Serial Number, and tap \u201cPaste from NFC Tools\u201d below.");
      };
      // Chrome shows its own "Allow NFC?" prompt the first time.
      await reader.scan({ signal: controller.signal });
      if (!controller.signal.aborted) {
        setReason(null);
        setStatus("scanning");
      }
    } catch (err) {
      const failed = nfcErrorReason(err);
      if (!failed) return;
      if (abort.current === controller) abort.current = null;
      setReason(failed.reason);
      setStatus(failed.status);
    }
  }, []);

  /**
   * Writes this student's code onto a blank or PeerLink sticker: a link first (Android opens
   * it straight from the home screen), then the plain code as text (what scan() reads).
   * Resolves true when written. School ID cards are usually locked and will fail here.
   */
  const writeCode = useCallback(async (code: string): Promise<{ ok: boolean; message: string }> => {
    const why = nfcUnavailableReason();
    if (why || !window.NDEFReader) return { ok: false, message: why ?? "This device can't write NFC." };
    abort.current?.abort(); // a phone can't scan and write at once
    const controller = new AbortController();
    abort.current = controller;
    setStatus("idle");
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      await new window.NDEFReader().write(
        { records: [{ recordType: "url", data: tapLink(code) }, { recordType: "text", data: code }] },
        { signal: controller.signal },
      );
      return { ok: true, message: `Done. Anyone who taps that sticker now gets your profile (${code}).` };
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "AbortError") return { ok: false, message: "No sticker was tapped in 20 seconds. Try again." };
      if (name === "NotAllowedError") return { ok: false, message: "NFC permission was blocked. Allow NFC for this site in Chrome settings." };
      return { ok: false, message: "That tag can't be written. School IDs are usually locked; use a blank NTAG sticker." };
    } finally {
      clearTimeout(timer);
      if (abort.current === controller) abort.current = null;
    }
  }, []);

  // Stop listening when the page closes or is hidden (Next keeps hidden pages alive,
  // so reset the label too, or it would still say "Scanning" with nothing listening).
  useEffect(
    () => () => {
      abort.current?.abort();
      abort.current = null;
      setStatus((s) => (s === "scanning" ? "idle" : s));
    },
    [],
  );

  return { status, reason, start, stop, writeCode };
}
