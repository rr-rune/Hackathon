"use client";

/**
 * components/home/connect-modal.tsx — Tap / Enter Code preview (Step 1).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Flow: scan (preview) OR type a code → getStudentByCode → connectStudents → result.
 * Covers every tap result in CLAUDE.md Section 7:
 *   matched · no overlap yet · unknown code · NFC not supported · network error
 *
 * Real Web NFC scanning is NOT built yet. "Start scanning" only checks whether the
 * browser supports it and then offers a demo tap. TODO(frontend): use NDEFReader in Step 2.
 * The manual code field is always visible (Section 3 rule 1).
 */
import { CheckCircle2, CircleSlash, Loader2, SearchX, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { connectStudents, getStudentByCode, requestSession, type Match, type Student } from "@/lib/api";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/shared/button";
import { ContactlessMark } from "@/components/shared/graphics";
import { Modal } from "@/components/shared/modal";
import { firstName, matchReason } from "./match-reason";

type Result =
  | { kind: "idle" }
  | { kind: "scanning"; supported: boolean }
  | { kind: "loading" }
  | { kind: "matched" | "no-overlap"; other: Student; match: Match }
  | { kind: "unknown"; message: string }
  | { kind: "network" };

export function ConnectModal({
  open,
  onClose,
  me,
  focusCode,
  demoCode,
  onChanged,
}: {
  open: boolean;
  onClose: () => void;
  me: Student;
  focusCode: boolean; // opened from "Enter Code" → put the cursor in the field
  demoCode?: string; // code used by the demo tap (e.g. Ben's)
  onChanged: () => void; // tell the page data changed (new session)
}) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result>({ kind: "idle" });
  const [requestMsg, setRequestMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // The parent gives this modal a new `key` each time it opens, so state starts fresh.
  // Here we only move the cursor into the code field when opened from "Enter Code".
  useEffect(() => {
    if (open && focusCode) {
      const t = setTimeout(() => document.getElementById("connect-code")?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [open, focusCode]);

  const startScan = () => {
    // Web NFC exists only on Android Chrome over HTTPS.
    const supported = typeof window !== "undefined" && "NDEFReader" in window;
    setResult({ kind: "scanning", supported });
  };

  const lookup = async (value: string) => {
    if (!value.trim()) return;
    setResult({ kind: "loading" });
    setRequestMsg(null);
    try {
      const found = await getStudentByCode(value);
      if (!found.ok || !found.data) return setResult({ kind: "unknown", message: found.message });
      const res = await connectStudents({ studentAId: me.id, studentBId: found.data.student.id });
      if (!res.ok || !res.data) return setResult({ kind: "unknown", message: res.message });
      const { match, studentB } = res.data;
      setResult({ kind: match.score > 0 ? "matched" : "no-overlap", other: studentB, match });
    } catch {
      setResult({ kind: "network" });
    }
  };

  const request = async (other: Student, skillName: string) => {
    const res = await requestSession({ teacherId: other.id, learnerId: me.id, skillName });
    setRequestMsg({
      ok: res.ok,
      text: res.ok ? `Requested! ${firstName(other.name)} will see your ${skillName} request in Sessions.` : res.message,
    });
    if (res.ok) onChanged();
  };

  return (
    <Modal open={open} onClose={onClose} title="Tap to connect" description="Hold your ID near a classmate's phone, or type their code.">
      {/* --- NFC area --- */}
      <div className="rounded-2xl border border-line bg-canvas p-4 text-center">
        {result.kind === "scanning" ? (
          <div role="status" aria-live="polite">
            {/* Radar rings while "scanning" (motion is removed for reduced-motion users) */}
            <span className="relative mx-auto grid size-16 place-items-center">
              <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-gold/30" />
              <span className="relative grid size-16 place-items-center rounded-full bg-maroon text-gold-200">
                <ContactlessMark className="size-8" />
              </span>
            </span>
            {result.supported ? (
              <p className="mt-2 text-sm">Ready. Hold the other student’s ID to the back of your phone.</p>
            ) : (
              <p className="mt-2 text-sm">
                <strong>NFC isn’t supported on this device.</strong> Web NFC works on Android Chrome. Use the code below instead.
              </p>
            )}
            {demoCode && (
              <Button variant="secondary" className="mt-3" onClick={() => lookup(demoCode)}>
                Demo: simulate a tap ({demoCode})
              </Button>
            )}
          </div>
        ) : (
          <>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-maroon-50 text-maroon">
              <ContactlessMark className="size-8" />
            </span>
            <Button className="mt-3 w-full" onClick={startScan}>
              Start scanning
            </Button>
          </>
        )}
      </div>

      {/* --- Manual code fallback (always visible) --- */}
      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          lookup(code);
        }}
      >
        <label htmlFor="connect-code" className="text-sm font-semibold">
          Or enter their code
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="connect-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. BEN-2402"
            autoCapitalize="characters"
            autoComplete="off"
            className="min-h-11 w-full rounded-xl border border-field bg-card px-3 font-mono text-base"
          />
          <Button type="submit" disabled={!code.trim() || result.kind === "loading"}>
            Connect
          </Button>
        </div>
      </form>

      {/* --- Result --- */}
      <div aria-live="polite" className="mt-4 empty:hidden">
        {result.kind === "loading" && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Looking up that student…
          </p>
        )}

        {result.kind === "unknown" && (
          <p className="flex items-start gap-2 rounded-xl bg-maroon-50 p-3 text-sm">
            <SearchX className="mt-0.5 size-4 shrink-0 text-maroon" aria-hidden="true" />
            <span><strong>Unknown code.</strong> {result.message} Check the code and try again.</span>
          </p>
        )}

        {result.kind === "network" && (
          <p className="flex items-start gap-2 rounded-xl bg-maroon-50 p-3 text-sm">
            <WifiOff className="mt-0.5 size-4 shrink-0 text-maroon" aria-hidden="true" />
            <span><strong>Network error.</strong> Check your connection and tap again.</span>
          </p>
        )}

        {(result.kind === "matched" || result.kind === "no-overlap") && (
          <div className="rounded-2xl border border-line p-4">
            <div className="flex items-center justify-center gap-3">
              <Avatar name={me.name} />
              <span className="text-sm font-semibold text-muted">+</span>
              <Avatar name={result.other.name} />
            </div>
            {result.kind === "matched" ? (
              <div className="yellow-pad mt-3 rounded-lg py-[0.6rem] pl-9 pr-3 leading-6 ring-1 ring-gold/40">
                <p className="flex items-center gap-2 font-display text-lg text-maroon">
                  <CheckCircle2 className="size-5 text-gold-800" aria-hidden="true" /> You matched!
                </p>
                <p className="text-[15px]">{matchReason(result.match)}</p>
              </div>
            ) : (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-canvas p-3 text-sm">
                <CircleSlash className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                <span>
                  <strong>No overlap yet.</strong> You and {firstName(result.other.name)} are connected now. Add more skills and a match may appear.
                </span>
              </p>
            )}

            {result.match.theyTeachYouWant[0] && (
              <Button className="mt-3 w-full" onClick={() => request(result.other, result.match.theyTeachYouWant[0])}>
                Request {result.match.theyTeachYouWant[0]} session · 1 credit
              </Button>
            )}
            {requestMsg && (
              <p role="status" className={`mt-2 text-sm font-semibold ${requestMsg.ok ? "text-teach-fg" : "text-maroon"}`}>
                {requestMsg.text}
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
