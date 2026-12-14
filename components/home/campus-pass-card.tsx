/**
 * components/home/campus-pass-card.tsx — the HAU Maroon & Gold "Campus Pass" hero.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Drawn like the physical HAU student ID it stands in for: a lanyard slot punched
 * at the top, an ID-photo box, the holder's name in varsity lettering, typewritten
 * registrar fields, a barcode strip, guilloché security linework, and the Learning
 * Credits pressed on as a gold rubber stamp.
 * "Enter Code" is always visible (NFC fallback rule, CLAUDE.md Section 3 rule 1).
 */
import { KeyRound } from "lucide-react";
import { useId } from "react";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { initials } from "@/components/shared/avatar";
import { programLine } from "@/components/shared/student-line";
import { Button } from "@/components/shared/button";
import {
  ContactlessMark,
  CreditStamp,
  Guilloche,
  IdBarcode,
  PeerLinkEmblem,
} from "@/components/shared/graphics";

/** Small typewritten field label, like on a registrar form. */
function Field({
  label,
  children,
  mono = false,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-gold-200">
        {label}
      </dt>
      <dd
        className={`mt-0.5 ${mono ? "font-mono text-base font-bold tracking-wider" : "text-[15px]"}`}
      >
        {children}
      </dd>
    </div>
  );
}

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
  const titleId = useId(); // unique even if two passes are on screen (Home + My Profile)
  return (
    <section
      aria-labelledby={titleId}
      className="bg-hau-pass relative scroll-mt-24 overflow-hidden rounded-[26px] text-white"
      style={{ boxShadow: "var(--shadow-pass)" }}
    >
      <Guilloche className="pointer-events-none absolute -right-28 -top-24 size-[440px] text-gold-200 opacity-[0.14]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[6px] rounded-[21px] border border-white/10"
      />
      {/* Lanyard slot */}
      <div
        aria-hidden="true"
        className="lanyard-slot absolute left-1/2 top-3 h-3 w-16 -translate-x-1/2 rounded-full"
      />

      <div className="relative p-5 pt-9 sm:p-7 sm:pt-10">
        {/* Issuer */}
        <div className="flex items-center gap-2.5 border-b border-white/15 pb-3">
          <PeerLinkEmblem size={30} />
          <div className="leading-tight">
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-gold-200">
              Holy Angel University
            </p>
            <p className="text-[12px] text-white/85">
              School of Computing · PeerLink pass
            </p>
          </div>
          <ContactlessMark className="ml-auto size-6 text-gold-200" />
        </div>

        {/* Holder */}
        <div className="relative mt-5 flex items-start gap-4">
          <div
            aria-hidden="true"
            className="grid h-20 w-16 shrink-0 place-items-center rounded-lg bg-maroon-900/70 font-display text-2xl sm:h-[104px] sm:w-[84px] sm:text-3xl text-gold-200 ring-1 ring-gold/50"
          >
            {initials(me.name)}
          </div>
          <div className="min-w-0 flex-1 pr-20 sm:pr-28">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-gold-200">
              Pass holder
            </p>
            <h1
              id={titleId}
              className="mt-1 font-display text-[1.65rem] leading-[1.04] sm:text-[2.6rem]"
            >
              {me.name}
            </h1>
            <p className="mt-1.5 text-[15px] text-white/90">
              {programLine(me)}
            </p>
          </div>
          {/* Credits stamp, pressed over the corner. New key when it changes → it stamps again. */}
          <div
            key={`${me.id}-${me.credits}`}
            className="seal-pop absolute -right-3 -top-4 origin-top-right scale-[0.78] sm:right-0 sm:-top-3 sm:scale-100"
          >
            <CreditStamp credits={me.credits} size={104} />
            <p className="sr-only">{me.credits} learning credits</p>
          </div>
        </div>

        {/* Registrar fields */}
        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Can teach">
            {me.teach.join(", ") || "Add a skill to start earning"}
          </Field>
          <Field label="Want to learn">
            {me.want.join(", ") || "Nothing yet"}
          </Field>
        </dl>

        {/* Barcode + tap code, like the bottom edge of a school ID */}
        <div className="mt-5 flex items-end gap-4 rounded-lg bg-white/[0.06] px-3 py-2.5 ring-1 ring-white/10">
          <IdBarcode
            code={me.nfc_code}
            className="h-9 w-32 shrink-0 text-white/85 sm:w-44"
          />
          <dl>
            <Field label="Tap code" mono>
              {me.nfc_code}
            </Field>
          </dl>
        </div>

        {actions && (
          <>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button
                variant="gold"
                onClick={onTap}
                className="min-h-12 text-base"
              >
                <ContactlessMark className="size-5" />
                Tap / Scan Student ID
              </Button>
              <Button
                variant="ghost-light"
                onClick={onCode}
                className="min-h-12 text-base"
              >
                <KeyRound className="size-5" aria-hidden="true" />
                Enter Code
              </Button>
            </div>
            <p className="mt-3 text-[13px] text-white/85">
              Nothing is shared until you tap. A tap shares only your name,
              program and skills.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
