"use client";

/**
 * components/profile/sticker-writer.tsx — "Put your code on a sticker" (Profile).
 * OWNER: Front end · Created by Dang (branch main)
 *
 * Most school IDs can be read but not written, and their serial number isn't in our
 * database, so tapping a plain ID gives "unknown code". A blank NTAG sticker (stuck on the
 * back of the ID or the lanyard) fixes that: this writes your PeerLink code onto it with
 * hooks/use-nfc.ts → writeCode(). Front end only: no API or database change.
 * Phones that can't write NFC (iPhone, laptops) just see how it works.
 */
import { Nfc } from "lucide-react";
import { useState } from "react";
import { useNfc } from "@/hooks/use-nfc";
import { Button } from "@/components/shared/button";
import { FeedbackNote } from "@/components/motion/feedback-note";
import { TextSwap } from "@/components/motion/text-swap";

export function StickerWriter({ code }: { code: string }) {
  const nfc = useNfc(() => {}); // only used to write here
  const [waiting, setWaiting] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const canWrite = nfc.status !== "unsupported";

  const write = async () => {
    setMsg(null);
    setWaiting(true);
    const res = await nfc.writeCode(code);
    setWaiting(false);
    setMsg({ ok: res.ok, text: res.message });
  };

  return (
    <section aria-labelledby="sticker-title" className="rounded-3xl border border-line bg-card p-5">
      <h2 id="sticker-title" className="flex items-center gap-2 font-display text-[1.25rem]">
        <Nfc className="size-5 text-maroon" aria-hidden="true" /> Put your code on a sticker
      </h2>
      <p className="mt-2 text-[15px]">
        Stick a blank NFC sticker (NTAG213/215) on your ID or lanyard and write your code{" "}
        <span className="whitespace-nowrap font-mono font-bold">{code}</span> onto it. Classmates then tap the sticker to get your profile.
      </p>
      {canWrite ? (
        <>
          <Button className="mt-4 w-full" onClick={write} disabled={waiting}>
            <TextSwap text={waiting ? "Hold the sticker to your phone…" : "Write to a sticker"} />
          </Button>
          <p role="status" aria-live="polite" className="empty:hidden">
            {msg && <FeedbackNote ok={msg.ok} text={msg.text} className="mt-3" />}
          </p>
        </>
      ) : (
        <p className="mt-3 rounded-xl bg-canvas p-3 text-sm text-muted">
          Writing a sticker needs Chrome on an Android phone. Open PeerLink there to do it.
        </p>
      )}
    </section>
  );
}
