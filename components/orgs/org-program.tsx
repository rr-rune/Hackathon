"use client";

/**
 * components/orgs/org-program.tsx — an org's workshops and rewards (DEMO, Dec 15).
 * OWNER: Front end
 *
 * Credits now come ONLY from organizations (approved by rune): join a workshop as a
 * tutee (+1) or tutor (+2). The org confirms attendance and the credits arrive.
 * Spend them on rewards the org offers. Orgs have no logins yet, so the
 * "Org confirms attendance" button stands in for the org's own approval.
 * Data + balance: lib/org-credits.ts.
 */
import { CalendarDays, Gift, MapPin } from "lucide-react";
import type { Org } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { programFor, useOrgLedger, type Role } from "@/lib/org-credits";
import { useToast } from "@/components/motion/toast";

export function OrgProgram({ org }: { org: Org }) {
  const { me, myId } = useApp();
  const { ledger, join, confirm, redeem } = useOrgLedger(myId);
  const { workshops, rewards } = programFor(org.short_name, org.name);
  const { show } = useToast();
  const balance = me?.credits ?? 0;
  const orgName = org.short_name || org.name;

  if (!workshops.length && !rewards.length) return null;

  const roleBtn = (on: boolean) =>
    `tap min-h-10 flex-1 rounded-full border px-3 text-sm font-semibold ${
      on ? "border-maroon bg-maroon text-white" : "border-line bg-card text-ink hover:border-maroon/40"
    }`;

  return (
    <div className="mt-5 grid gap-4 border-t border-line pt-4">
      {/* Workshops */}
      <section aria-label={`${orgName} workshops`}>
        <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Workshops &amp; tutorials</h3>
        <ul className="mt-2 grid gap-2">
          {workshops.map((w) => {
            const role = ledger.roles[w.id];
            const done = !!ledger.attended[w.id];
            const earn = role === "tutor" ? w.tutorCredits : w.tuteeCredits;
            const pick = (r: Role) => {
              join(w.id, r);
              show(`Signed up for ${w.title} as a ${r}.`, "success");
            };
            return (
              <li key={w.id} className="rounded-2xl border border-line bg-canvas p-3">
                <p className="font-semibold">{w.title}</p>
                <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-3.5" aria-hidden="true" /> {w.when}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden="true" /> {w.where}
                  </span>
                </p>

                {done ? (
                  <p className="mt-2 text-sm font-semibold text-teach-fg">
                    {orgName} confirmed you attended as a {role}. +{earn} {earn === 1 ? "credit" : "credits"}
                  </p>
                ) : (
                  <>
                    <div role="group" aria-label={`Join ${w.title} as`} className="mt-2 flex gap-2">
                      <button type="button" aria-pressed={role === "tutee"} onClick={() => pick("tutee")} className={roleBtn(role === "tutee")}>
                        Join as tutee · +{w.tuteeCredits}
                      </button>
                      <button type="button" aria-pressed={role === "tutor"} onClick={() => pick("tutor")} className={roleBtn(role === "tutor")}>
                        Apply as tutor · +{w.tutorCredits}
                      </button>
                    </div>
                    {role && (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-field px-3 py-2">
                        <span className="text-xs text-muted">Demo: in the real app {orgName} confirms from its own account.</span>
                        <button
                          type="button"
                          onClick={() => {
                            confirm(w.id);
                            show(`${orgName} confirmed your attendance. +${earn} ${earn === 1 ? "credit" : "credits"}`, "success");
                          }}
                          className="tap min-h-10 rounded-full bg-maroon px-4 text-sm font-semibold text-white hover:bg-maroon-600"
                        >
                          Org confirms attendance
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Rewards */}
      {rewards.length > 0 && (
        <section aria-label={`${orgName} rewards`}>
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Rewards</h3>
          <ul className="mt-2 grid gap-2">
            {rewards.map((r) => {
              const got = !!ledger.redeemed[r.id];
              const short = !got && balance < r.cost;
              return (
                <li key={r.id} className="flex items-center gap-3 rounded-2xl border border-line p-3">
                  <Gift className="size-5 shrink-0 text-gold-800" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{r.title}</span>
                    <span className="block text-sm text-muted">
                      {r.cost} {r.cost === 1 ? "credit" : "credits"}
                      {short && ` · you need ${r.cost - balance} more`}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={got || short}
                    onClick={() => {
                      redeem(r.id);
                      show(`Redeemed ${r.title}. ${orgName} will reach out.`, "success");
                    }}
                    className="tap min-h-10 shrink-0 rounded-full border border-maroon/70 px-4 text-sm font-semibold text-maroon hover:bg-maroon-50 disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent"
                  >
                    {got ? "Redeemed" : "Redeem"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
