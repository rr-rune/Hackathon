/**
 * components/motion/feedback-note.tsx — the inline "it worked / it didn't" message after an action.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 *   ok    → green note with a check that draws itself
 *   error → maroon note that shakes once
 * `key={text}` makes React re-create it for each new message, so the motion replays.
 * The text always says what happened; the motion is only a cue.
 */
import { AlertCircle } from "lucide-react";
import { SuccessCheck } from "./success-check";

export function FeedbackNote({ ok, text, className = "" }: { ok: boolean; text: string; className?: string }) {
  return (
    <span
      key={text}
      className={`flex items-start gap-2.5 rounded-xl p-3 text-sm ${
        ok ? "reveal-in bg-teach-bg text-teach-fg" : "shake bg-maroon-50 text-maroon ring-1 ring-maroon/25"
      } ${className}`}
    >
      {ok ? <SuccessCheck size={20} /> : <AlertCircle className="size-5 shrink-0" aria-hidden="true" />}
      <span className="pt-px">{text}</span>
    </span>
  );
}
