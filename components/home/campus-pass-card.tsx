/**
 * components/home/campus-pass-card.tsx — the "PeerLink ID" card at the top of Home and My Profile.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * A clean ID: who you are, your credits, what you teach and want, and your
 * tap code. "Enter code" is always visible (NFC fallback rule, CLAUDE.md Section 3 rule 1).
 * Motion (all from components/motion/, all off for reduced motion):
 *   - Tilt: the card turns ≤3° toward the mouse, like a card in your hand
 *   - one light sweep over "PeerLink ID", the name rises in, the credits pop in
 *   - Magnetic: the main "Tap" button leans a few px toward the cursor
 */
import { KeyRound } from "lucide-react";
import { useId } from "react";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { initials } from "@/components/shared/avatar";
import { programLine } from "@/components/shared/student-line";
import { Button } from "@/components/shared/button";
import { formatSkill } from "@/components/shared/format";
import { ContactlessMark, PeerLinkEmblem } from "@/components/shared/graphics";
import { CountUp } from "@/components/motion/count-up";
import { Magnetic } from "@/components/motion/magnetic";
import { TextReveal } from "@/components/motion/text-reveal";
import { Tilt } from "@/components/motion/tilt";

const skillText = (list: string[], empty: string) => (list.length ? list.map(formatSkill).join(", ") : empty);

export function CampusPassCard({
  me,
  onTap,
  onCode,
  actions = true,
}: {
  me: StudentWithSkills;
  onTap: () => void;
  onCode: () => void;
  actions?: boolean; // My Profile hides the tap buttons: its one main action is "Add skill"
}) {
  const titleId = useId(); // unique even if two cards are on screen
  return (
    <Tilt>
    <section
      aria-labelledby={titleId}
      className="bg-hau-pass scroll-mt-24 overflow-hidden rounded-3xl p-5 text-white sm:p-6"
      style={{ boxShadow: "var(--shadow-pass)" }}
    >
      {/* Top row: brand + credits */}
      <div className="flex items-center gap-2.5">
        <PeerLinkEmblem size={28} />
        <span className="shimmer-text font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-gold-200">PeerLink ID</span>
        <span className="tabular ml-auto rounded-full bg-gold px-3 py-1 text-sm font-bold text-ink">
          <CountUp value={me.credits} /> credits
        </span>
      </div>

      {/* Holder */}
      <div className="mt-5 flex items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/10 font-display text-2xl text-gold-200 ring-1 ring-gold/50 sm:size-20 sm:text-3xl"
        >
          {initials(me.name)}
        </span>
        <div className="min-w-0">
          <h1 id={titleId} className="font-display text-[1.7rem] leading-tight sm:text-[2.2rem]">
            {/* key: replay the reveal when you switch profile in "I am:" */}
            <TextReveal key={me.id} lines={me.name} />
          </h1>
          <p className="mt-0.5 text-[15px] text-white/85">{programLine(me)}</p>
        </div>
      </div>

      {/* Skills + tap code */}
      <dl className="mt-5 grid gap-3 rounded-2xl bg-white/[0.07] p-4 text-[15px] ring-1 ring-white/10 sm:grid-cols-[1fr_1fr_auto]">
        <div className="min-w-0">
          <dt className="text-xs font-semibold text-gold-200">Teaches</dt>
          <dd className="mt-0.5">{skillText(me.teach, "Add a skill to start earning")}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs font-semibold text-gold-200">Wants to learn</dt>
          <dd className="mt-0.5">{skillText(me.want, "Nothing yet")}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-gold-200">Tap code</dt>
          <dd className="mt-0.5 font-mono font-bold tracking-wider">{me.nfc_code}</dd>
        </div>
      </dl>

      {actions && (
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Magnetic>
            <Button variant="gold" onClick={onTap} className="min-h-12 w-full text-base">
              <ContactlessMark className="size-5" />
              Tap a classmate&rsquo;s ID
            </Button>
          </Magnetic>
          <Button variant="ghost-light" onClick={onCode} className="min-h-12 text-base">
            <KeyRound className="size-5" aria-hidden="true" />
            Enter code
          </Button>
        </div>
      )}
    </section>
    </Tilt>
  );
}
