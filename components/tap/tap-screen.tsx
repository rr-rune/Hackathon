"use client";

/**
 * components/tap/tap-screen.tsx — the Tap / Connect screen (CLAUDE.md Section 7).
 * OWNER: Front end · Created by Dang in Part 2 (branch frontend)
 *
 * Phone first, one main action: "Start scanning".
 *   1. A tap (Web NFC via hooks/use-nfc.ts) or a typed code gives us a student code.
 *   2. getStudentByCode(code)          → who is it?           (GET /api/students/by-code/[code])
 *   3. connectStudents(me, them)       → profiles + overlap   (POST /api/connect)
 *   4. Show one of the results: matched · no overlap yet · unknown code · network error.
 * Devices without NFC simply see the code field (no warning banner).
 * The registrar-style "Enter code" field is always on screen (Section 3 rule 1).
 */
import {
  CircleSlash,
  KeyRound,
  Loader2,
  RotateCcw,
  SearchX,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { ClipboardPaste } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  connectStudents,
  getCardStatus,
  getStudentByCode,
  linkCard,
  unlinkCard,
  type CardStatus,
  requestSession,
  type Match,
  type Student,
} from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useNfc } from "@/hooks/use-nfc";
import { readCopiedId, useCopiedIdOnReturn } from "@/hooks/use-nfc-tools";
import { Button } from "@/components/shared/button";
import { ContactlessMark } from "@/components/shared/graphics";
import { MiniPass } from "@/components/shared/mini-pass";
import { firstName } from "@/components/home/match-reason";
import { MatchNote } from "@/components/shared/match-note";
import { PageHeader } from "@/components/shared/page-header";
import { ClearableInput } from "@/components/motion/clearable-input";
import { SuccessCheck } from "@/components/motion/success-check";
import { TextSwap } from "@/components/motion/text-swap";
import { useShake } from "@/components/motion/use-shake";

type Result =
  | { kind: "none" }
  | { kind: "loading"; code: string }
  | { kind: "matched" | "no-overlap"; other: Student; match: Match }
  | { kind: "unknown"; code: string; message: string }
  | { kind: "network" };

export function TapScreen() {
  const { me: maybeMe, people, refresh, live } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists
  const params = useSearchParams();
  const codeInput = useRef<HTMLInputElement>(null);

  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result>({ kind: "none" });
  const [requestMsg, setRequestMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [requesting, setRequesting] = useState(false);

  /** Steps 2–4: look the code up, connect, and pick the result state. */
  const lookup = async (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    setRequestMsg(null);
    setResult({ kind: "loading", code: value });
    const found = await getStudentByCode(value);
    if (!found.ok || !found.data) {
      if (found.code === "SERVER_ERROR") return setResult({ kind: "network" });
      return setResult({
        kind: "unknown",
        code: value,
        message:
          found.code !== "STUDENT_NOT_FOUND"
            ? found.message
            : value.includes(":") // a school ID's serial, not a typed code
              ? "That ID isn\u2019t linked to anyone yet. Its owner can link it on My Profile."
              : "",
      });
    }
    if (found.data.student.id === me.id)
      return setResult({
        kind: "unknown",
        code: value,
        message: "That’s your own ID. Tap a classmate’s instead.",
      });
    const res = await connectStudents({
      studentAId: me.id,
      studentBId: found.data.student.id,
    });
    if (!res.ok || !res.data) {
      if (res.code === "SERVER_ERROR") return setResult({ kind: "network" });
      return setResult({ kind: "unknown", code: value, message: res.message });
    }
    const { match, studentB } = res.data;
    setResult({
      kind: match.score > 0 ? "matched" : "no-overlap",
      other: studentB,
      match,
    });
  };

  /* ---------- Step 1: link your own ID before tapping anyone else's ---------- */
  // null = still checking. ready:false = the server hasn't switched ID linking on
  // (supabase/card-link.sql not run yet), so tapping works as before.
  // Kept with the student it belongs to, so switching accounts never shows the last one's status.
  const [cardState, setCardState] = useState<{ id: string; status: CardStatus } | null>(null);
  const card = cardState?.id === me.id ? cardState.status : null;
  const setCard = (status: CardStatus) => setCardState({ id: me.id, status });
  const [cardMsg, setCardMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    let alive = true;
    const id = me.id;
    getCardStatus().then((res) => {
      if (alive) setCardState({ id, status: res.ok && res.data ? res.data : { linked: false, ready: false } });
    });
    return () => {
      alive = false;
    };
  }, [me.id]);
  const mustLink = card !== null && card.ready && !card.linked;

  const linkMine = async (serial: string) => {
    setCardMsg(null);
    if (!serial) return setCardMsg({ ok: false, text: "That card has no serial number we can save. Try your school ID." });
    const res = await linkCard(serial);
    if (res.ok) {
      setCard({ linked: true, ready: true });
      setCardMsg({ ok: true, text: "Done. Now tap a classmate\u2019s ID to see what you can swap." });
    } else setCardMsg({ ok: false, text: res.message });
  };

  const unlinkMine = async () => {
    const res = await unlinkCard();
    if (res.ok) {
      setCard({ linked: false, ready: true });
      setCardMsg(null);
      setResult({ kind: "none" });
    }
  };

  // One reader, two jobs: before linking it reads YOUR card; after, a classmate's.
  const nfc = useNfc((tagCode, serial) => (mustLink ? linkMine(serial) : lookup(tagCode)));

  /* ---------- NFC Tools: paste a copied Serial Number or tap link ---------- */
  const [pasteMsg, setPasteMsg] = useState<string | null>(null);
  const lookupCopied = (value: string) => {
    setPasteMsg(null);
    setCode(value);
    lookup(value);
  };
  const pasteFromNfcTools = async () => {
    const res = await readCopiedId();
    if ("error" in res) {
      setPasteMsg(res.error);
      codeInput.current?.focus();
      return;
    }
    lookupCopied(res.payload.value);
  };
  const returned = useCopiedIdOnReturn();

  // Unknown code → the code field shakes once (the message below says why).
  const [shakeRef, shake] = useShake();
  useEffect(() => {
    if (result.kind === "unknown") shake();
  }, [result, shake]);

  // On phones the result lands below the fold: bring it into view when it arrives.
  const resultBox = useRef<HTMLElement>(null);
  useEffect(() => {
    if (result.kind === "none" || result.kind === "loading") return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultBox.current?.scrollIntoView({
      block: "nearest",
      behavior: still ? "auto" : "smooth",
    });
  }, [result]);

  // Opened from a PeerLink sticker (/tap?code=BEN-2402): look that person up straight away,
  // then drop ?code= from the address so a refresh doesn't tap them again.
  const linkedCode = params.get("code") ?? params.get("uid"); // NFC Tools tags carry either
  const handledLink = useRef<string | null>(null);
  useEffect(() => {
    if (!linkedCode || handledLink.current === linkedCode) return;
    handledLink.current = linkedCode;
    const clean = linkedCode.trim().toUpperCase();
    setCode(clean);
    lookup(clean); // lib/api.ts reads codes, serials and links alike
    window.history.replaceState(null, "", "/tap");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per link, not per render
  }, [linkedCode]);

  // Opened from the pass's "Enter Code" button → put the cursor in the field.
  const focusCode = params.get("enter") === "code";

  const request = async (other: Student, skillName: string) => {
    setRequesting(true); // blocks double taps from creating two sessions
    const res = await requestSession({
      teacherId: other.id,
      learnerId: me.id,
      skillName,
    });
    setRequesting(false);
    setRequestMsg({
      ok: res.ok,
      text: res.ok
        ? `Requested. ${firstName(other.name)} will see your ${skillName} request in Sessions.`
        : res.message,
    });
    if (res.ok) refresh();
  };

  // Practice tap for laptops and iPhones: uses the best overlap among classmates.
  const practice =
    people.find(
      (p) => p.id !== me.id && p.name.toLowerCase().startsWith("ben"),
    ) ?? people.find((p) => p.id !== me.id);
  const showPractice = nfc.status === "unsupported" || live === false;
  const scanning = nfc.status === "scanning";
  const noNfc = nfc.status === "unsupported";

  /* ---------- 1. The reader ---------- */
  const readerSection = (
    <section
      aria-labelledby="reader-title"
      className={
        noNfc
          ? "rounded-3xl border border-line bg-card p-4"
          : "card-tactile rounded-3xl border border-line bg-card p-5 sm:p-6"
      }
    >
      {mustLink ? (
        <div className={noNfc ? "" : "text-center"}>
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-maroon">Step 1 of 2</p>
          <h2 id="reader-title" className="mt-1 font-display text-[1.25rem]">
            Link your ID first
          </h2>
          <p className="mt-1 text-[15px] text-muted">
            {noNfc
              ? "Linking needs Chrome on an Android phone. Open PeerLink there, or enter a classmate\u2019s code below."
              : "Scan your own school ID once. After that, a classmate who taps your ID gets your profile."}
          </p>
          <p className="mt-1 text-sm">
            Chrome can&rsquo;t read your ID?{" "}
            <Link href="/profile#physical-id" className="font-semibold text-maroon underline underline-offset-2">
              Link it with NFC Tools on My Profile
            </Link>
          </p>
        </div>
      ) : (
        <h2 id="reader-title" className="sr-only">
          NFC reader
        </h2>
      )}
      {/* The big "waiting for a tap" picture only where a tap can actually happen */}
      {!noNfc && (
        <div className="relative mx-auto grid h-44 w-full max-w-xs place-items-center">
          {/* Dashed outline of an ID card waiting to be tapped */}
          <div
            aria-hidden="true"
            className={`absolute h-32 w-52 -rotate-6 rounded-2xl border-2 border-dashed ${scanning ? "border-maroon" : "border-field"} transition-colors`}
          >
            <div className="lanyard-slot absolute left-1/2 top-2 h-2 w-10 -translate-x-1/2 rounded-full" />
          </div>
          <span className="relative grid size-20 place-items-center">
            <span
              className={`relative grid size-20 place-items-center rounded-full ${scanning ? "bg-maroon text-gold-200" : "bg-maroon-50 text-maroon"}`}
            >
              <ContactlessMark className="size-10" />
            </span>
          </span>
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        className={
          noNfc ? "text-[15px]" : "mt-2 min-h-12 text-center text-[15px]"
        }
      >
        {scanning && (
          <>
            <p className="font-semibold">
              {mustLink
                ? "Scanning. Hold YOUR ID to the back of your phone."
                : "Scanning. Hold their ID to the back of your phone."}
            </p>
            {nfc.reason && <p className="mt-1 text-muted">{nfc.reason}</p>}
          </>
        )}
        {nfc.status === "idle" && !cardMsg && !mustLink && (
          <p className="text-muted">Ready when you are.</p>
        )}
        {cardMsg && !scanning && (
          <p className={cardMsg.ok ? "font-semibold text-teach-fg" : "font-semibold text-maroon"}>{cardMsg.text}</p>
        )}
        {(nfc.status === "blocked" || nfc.status === "error") && (
          <p className="text-muted">
            {nfc.reason ?? "NFC couldn\u2019t start. Use the code below instead."}
          </p>
        )}
      </div>

      {/* No scan button on devices that can't scan: the code field below becomes the main action. */}
      {scanning ? (
        <Button variant="secondary" className="mt-3 w-full" onClick={nfc.stop}>
          Stop scanning
        </Button>
      ) : nfc.status !== "unsupported" ? (
        <Button className="mt-3 min-h-12 w-full text-base" onClick={nfc.start}>
          <ContactlessMark className="size-5" />{" "}
          {mustLink ? "Scan my ID" : nfc.status === "idle" ? "Start scanning" : "Try scanning again"}
        </Button>
      ) : null}
      {card?.linked && !scanning && (
        <p className={`mt-3 text-sm text-muted ${noNfc ? "" : "text-center"}`}>
          Your ID is linked.{" "}
          <button type="button" onClick={unlinkMine} className="font-semibold text-maroon underline underline-offset-2">
            Unlink
          </button>
        </p>
      )}
    </section>
  );

  /* ---------- 2. Registrar-style manual code (always visible) ---------- */
  const codeSection = (
    <section
      aria-labelledby="code-title"
      className={`rounded-3xl border border-line bg-card p-5 sm:p-6 ${noNfc ? "card-tactile" : ""}`}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(code.toUpperCase()); // codes are printed in capitals on the pass
        }}
      >
        <h2
          id="code-title"
          className="flex items-center gap-2 font-display text-xl"
        >
          <KeyRound className="size-5 text-maroon" aria-hidden="true" /> Enter
          code
        </h2>
        <label
          htmlFor="tap-code"
          className="mt-3 block font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted"
        >
          Student tap code
        </label>
        <div ref={shakeRef} className="mt-1.5 flex gap-2">
          <ClearableInput
            ref={codeInput}
            id="tap-code"
            onClear={() => setCode("")}
            clearLabel="Clear code"
            aria-invalid={result.kind === "unknown" || undefined}
            autoFocus={focusCode}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={practice?.nfc_code ?? "BEN-2402"}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="tap-code-hint"
            className={`min-h-12 w-full rounded-xl border bg-card px-3 font-mono text-lg font-bold tracking-wider uppercase transition-colors ${
              result.kind === "unknown" ? "border-maroon ring-2 ring-maroon/20" : "border-field"
            }`}
          />
          <Button
            type="submit"
            className="min-h-12"
            disabled={!code.trim() || result.kind === "loading"}
          >
            <TextSwap text={result.kind === "loading" ? "Looking up…" : "Connect"} />
          </Button>
        </div>
        <p id="tap-code-hint" className="mt-1.5 text-sm text-muted">
          Their tap code, or the Serial number NFC Tools shows for their ID.
        </p>
        {returned.copied && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-gold/15 p-3 text-sm">
            <span>Copied from NFC Tools:</span>
            <span className="font-mono font-bold">{returned.copied.value}</span>
            <Button
              type="button"
              className="min-h-11"
              onClick={() => {
                lookupCopied(returned.copied!.value);
                returned.dismiss();
              }}
            >
              Use copied ID
            </Button>
            <button type="button" onClick={returned.dismiss} className="min-h-11 px-2 font-semibold text-muted underline underline-offset-2">
              Not now
            </button>
          </div>
        )}
        <Button type="button" variant="secondary" className="mt-3 min-h-12 w-full text-base" onClick={pasteFromNfcTools}>
          <ClipboardPaste className="size-5" aria-hidden="true" /> Paste from NFC Tools
        </Button>
        <p role="status" aria-live="polite" className="empty:hidden">
          {pasteMsg && <span className="mt-2 block text-sm font-semibold text-maroon">{pasteMsg}</span>}
        </p>
      </form>
      {showPractice && practice && (
        <p className="mt-3 text-sm text-muted">
          No NFC on this device?{" "}
          <button
            type="button"
            onClick={() => lookup(practice.nfc_code)}
            className="inline-flex min-h-11 items-center text-left font-semibold text-maroon underline underline-offset-4"
          >
            Practice with {firstName(practice.name)}&rsquo;s code (
            {practice.nfc_code})
          </button>
        </p>
      )}
    </section>
  );

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <PageHeader
        eyebrow="Tap / Connect"
        title="Tap a classmate’s ID"
        sub="Hold their HAU ID or PeerLink sticker to the back of your phone. You’ll both see what you can teach each other."
      />

      {/* Phones that can scan: reader first, then the code field.
          Devices without NFC: just the code field, no warning. */}
      {noNfc ? (
        codeSection
      ) : (
        <>
          {readerSection}
          {codeSection}
        </>
      )}

      {/* ---------- 3. Result ---------- */}
      <section
        ref={resultBox}
        aria-live="polite"
        aria-label="Tap result"
        className="scroll-mb-28 empty:hidden"
      >
        {result.kind === "loading" && (
          <p className="flex items-center gap-2 rounded-2xl border border-line bg-card p-4 text-[15px]">
            <Loader2
              className="size-5 animate-spin text-maroon"
              aria-hidden="true"
            />{" "}
            Looking up{" "}
            <span className="font-mono font-bold">{result.code}</span>…
          </p>
        )}

        {result.kind === "unknown" && (
          <div className="flex items-start gap-3 rounded-2xl bg-maroon-50 p-4">
            <SearchX
              className="mt-0.5 size-5 shrink-0 text-maroon"
              aria-hidden="true"
            />
            <p className="text-[15px]">
              {result.message ? (
                <>
                  <strong>Can&rsquo;t connect.</strong> {result.message}
                </>
              ) : (
                <>
                  <strong>Unknown code.</strong>{" "}
                  <span className="font-mono font-bold">{result.code}</span>{" "}
                  doesn&rsquo;t belong to any student. Check the code and try
                  again.
                </>
              )}
            </p>
          </div>
        )}

        {result.kind === "network" && (
          <div className="flex items-start gap-3 rounded-2xl bg-maroon-50 p-4">
            <WifiOff
              className="mt-0.5 size-5 shrink-0 text-maroon"
              aria-hidden="true"
            />
            <p className="text-[15px]">
              <strong>Network error.</strong> PeerLink couldn&rsquo;t reach the
              server. Check your Wi-Fi or data, then tap again.
            </p>
          </div>
        )}

        {(result.kind === "matched" || result.kind === "no-overlap") && (
          <div className="card-tactile rounded-3xl border border-line bg-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2.5 font-display text-2xl">
              {result.kind === "matched" && <SuccessCheck size={30} className="text-maroon" />}
              {result.kind === "matched" ? "You matched!" : "No overlap yet"}
            </h2>

            {/* Both profiles */}
            <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-canvas p-4">
              <MiniPass
                name={me.name}
                program={me.program}
                code={me.nfc_code}
              />
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-gold text-ink"
                aria-hidden="true"
              >
                <ContactlessMark className="size-4" />
              </span>
              <MiniPass
                name={result.other.name}
                program={result.other.program}
                code={result.other.nfc_code}
              />
            </div>

            {result.kind === "matched" ? (
              <MatchNote match={result.match} className="mt-5" />
            ) : (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-canvas p-3 text-[15px]">
                <CircleSlash
                  className="mt-0.5 size-5 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <span>
                  Neither you nor {firstName(result.other.name)} teaches what
                  the other wants yet. Add more skills on My Profile and a match
                  may appear.
                </span>
              </p>
            )}

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {result.match.theyTeachYouWant[0] && !requestMsg?.ok && (
                <Button
                  onClick={() =>
                    request(result.other, result.match.theyTeachYouWant[0])
                  }
                  disabled={requesting}
                >
                  <TextSwap
                    text={requesting ? "Sending request…" : `Request ${result.match.theyTeachYouWant[0]} session · 1 credit`}
                  />
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={() => {
                  setResult({ kind: "none" });
                  setCode("");
                  codeInput.current?.focus();
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" /> Tap someone
                else
              </Button>
            </div>
            {requestMsg && (
              <p
                role="status"
                className={`mt-3 text-[15px] font-semibold ${requestMsg.ok ? "text-teach-fg" : "text-maroon"}`}
              >
                {requestMsg.text}{" "}
                {requestMsg.ok && (
                  <Link
                    href="/sessions"
                    className="underline underline-offset-4"
                  >
                    See Sessions
                  </Link>
                )}
              </p>
            )}
          </div>
        )}
      </section>

    </div>
  );
}
