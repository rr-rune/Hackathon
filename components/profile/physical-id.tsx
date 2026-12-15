"use client";

/**
 * components/profile/physical-id.tsx — "Physical School ID (NFC Tools)" on My Profile.
 * OWNER: Front end · Created by Dang (branch main)
 *
 * 1. Link your ID: paste the Serial number NFC Tools shows on its Read tab and save it
 *    (POST /api/me/card). After that, anyone who taps or pastes your ID's serial gets you.
 *    Works for school IDs Chrome can't read itself (MIFARE Classic).
 * 2. Write a tag: copy your personal tap link and write it with NFC Tools → Write → URL / URI.
 *    Any Android phone that taps that tag opens PeerLink on your profile.
 */
import { ClipboardPaste, Copy, Nfc } from "lucide-react";
import { useEffect, useState } from "react";
import { getCardStatus, linkCard, unlinkCard, type CardStatus } from "@/lib/api";
import { parseNfcPayload, tapLinkFor } from "@/lib/nfc";
import { readCopiedId } from "@/hooks/use-nfc-tools";
import { Button } from "@/components/shared/button";
import { FeedbackNote } from "@/components/motion/feedback-note";
import { TextSwap } from "@/components/motion/text-swap";

export function PhysicalId({ studentId, code }: { studentId: string; code: string }) {
  const [status, setStatus] = useState<{ id: string; card: CardStatus } | null>(null);
  const card = status?.id === studentId ? status.card : null;
  const [serial, setSerial] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState("");

  useEffect(() => {
    let alive = true;
    getCardStatus().then((res) => {
      if (alive) setStatus({ id: studentId, card: res.ok && res.data ? res.data : { linked: false, ready: false } });
    });
    return () => {
      alive = false;
    };
  }, [studentId]);

  // The link needs this site's address, which only the browser knows.
  useEffect(() => {
    const t = setTimeout(() => setLink(tapLinkFor(window.location.origin, code)), 0);
    return () => clearTimeout(t);
  }, [code]);

  const save = async (raw: string) => {
    setMsg(null);
    const p = parseNfcPayload(raw);
    if (p?.kind !== "uid") {
      setMsg({ ok: false, text: "That doesn't look like a serial number. Copy it from NFC Tools' Read tab, like 04:85:C8:5A:40:2B:80." });
      return;
    }
    setBusy(true);
    const res = await linkCard(p.value);
    setBusy(false);
    if (res.ok) {
      setStatus({ id: studentId, card: { linked: true, ready: true } });
      setSerial("");
      setMsg({ ok: true, text: "Saved. Classmates who tap or paste this ID now get your profile." });
    } else setMsg({ ok: false, text: res.message });
  };

  const paste = async () => {
    const res = await readCopiedId();
    if ("error" in res) return setMsg({ ok: false, text: res.error });
    setSerial(res.payload.value);
    save(res.payload.value);
  };

  const unlink = async () => {
    const res = await unlinkCard();
    if (res.ok) {
      setStatus({ id: studentId, card: { linked: false, ready: true } });
      setMsg({ ok: true, text: "Unlinked. You can save a different ID now." });
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="physical-id" aria-labelledby="physical-id-title" className="scroll-mt-24 rounded-3xl border border-line bg-card p-5">
      <h2 id="physical-id-title" className="flex items-center gap-2 font-display text-[1.25rem]">
        <Nfc className="size-5 text-maroon" aria-hidden="true" /> Physical School ID (NFC Tools)
      </h2>

      {/* 1. Link the ID's serial number */}
      <p className="mt-2 text-[15px]">
        {card?.linked
          ? "Your school ID is linked. A classmate who taps it gets your profile."
          : "Open NFC Tools → Read, hold your ID to the phone, long-press Serial number to copy it, then paste it here."}
      </p>
      {card && !card.ready && (
        <p className="mt-2 rounded-xl bg-canvas p-3 text-sm text-muted">ID linking isn&rsquo;t switched on for this server yet.</p>
      )}
      <form
        className="mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          save(serial);
        }}
      >
        <label htmlFor="id-serial" className="block font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted">
          Serial number
        </label>
        <input
          id="id-serial"
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
          placeholder="04:85:C8:5A:40:2B:80"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          className="mt-1.5 min-h-12 w-full rounded-xl border border-field bg-card px-3 font-mono text-base font-bold uppercase tracking-wider"
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button type="button" variant="secondary" className="min-h-12" onClick={paste} disabled={busy}>
            <ClipboardPaste className="size-5" aria-hidden="true" /> Paste from NFC Tools
          </Button>
          <Button type="submit" className="min-h-12" disabled={busy || !serial.trim()}>
            <TextSwap text={busy ? "Saving…" : "Save Physical ID"} />
          </Button>
        </div>
        <p role="status" aria-live="polite" className="empty:hidden">
          {msg && <FeedbackNote ok={msg.ok} text={msg.text} className="mt-3" />}
        </p>
        {card?.linked && (
          <button type="button" onClick={unlink} className="mt-2 min-h-11 text-sm font-semibold text-maroon underline underline-offset-2">
            Unlink this ID
          </button>
        )}
      </form>

      {/* 2. Write a tag with NFC Tools */}
      <div className="mt-5 border-t border-line pt-4">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted">Write a tag with NFC Tools</p>
        <p className="mt-1.5 break-all rounded-xl bg-canvas p-3 font-mono text-sm">{link || "…"}</p>
        <Button type="button" variant="secondary" className="mt-2 min-h-12 w-full" onClick={copyLink} disabled={!link}>
          <Copy className="size-5" aria-hidden="true" /> <TextSwap text={copied ? "Copied" : "Copy Link for NFC Tools"} />
        </Button>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>Open NFC Tools → Write → Add a record.</li>
          <li>Choose URL / URI and paste the link.</li>
          <li>Tap Write and hold a writable tag to the phone.</li>
        </ol>
      </div>
    </section>
  );
}
