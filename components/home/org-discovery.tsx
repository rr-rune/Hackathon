"use client";

/**
 * components/home/org-discovery.tsx — Org Discovery preview (Could feature).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Shows recruiting HAU orgs and which skills they want. Data: getOrgs().
 * "View Recruiting Skills" opens a modal that also shows which of YOUR teach skills fit.
 */
import { Users } from "lucide-react";
import { useState } from "react";
import type { Org } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { Button } from "@/components/shared/button";
import { Modal } from "@/components/shared/modal";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { SectionHeading } from "@/components/shared/section-heading";

const chipTones = ["bg-maroon-50", "bg-amber-chip", "bg-teach-bg", "bg-want-bg"];

export function OrgDiscovery({
  me,
  state,
}: {
  me: StudentWithSkills;
  state: { status: "loading" | "error" | "success"; data?: { orgs: Org[] }; error?: string; reload: () => void };
}) {
  const [open, setOpen] = useState<Org | null>(null);
  const fits = (o: Org) => o.recruiting_skills.filter((r) => me.teach.some((t) => t.toLowerCase() === r.toLowerCase()));

  return (
    <section aria-labelledby="orgs-title" className="card-tactile rounded-3xl border border-line bg-card p-4 sm:p-5">
      <SectionHeading id="orgs-title" title="Orgs recruiting" sub="Join by what you can do, not who you know." />
      {state.status === "loading" && <SkeletonCards count={2} label="Loading orgs" />}
      {state.status === "error" && <ErrorState message={state.error ?? ""} onRetry={state.reload} />}
      {state.status === "success" &&
        (state.data!.orgs.length === 0 ? (
          <EmptyState title="No orgs recruiting right now" body="When an org posts the skills it needs, it will show up here." />
        ) : (
          <ul className="grid grid-cols-1 gap-2">
            {state.data!.orgs.map((o, i) => (
              <li key={o.id} className="rounded-2xl border border-line p-3">
                <div className="flex items-center gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${chipTones[i % chipTones.length]}`} aria-hidden="true">
                    <Users className="size-5 text-ink" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold">{o.name}</p>
                    <p className="truncate text-sm text-muted">Recruiting for {o.recruiting_skills.join(" & ")}</p>
                  </div>
                </div>
                {fits(o).length > 0 && (
                  <p className="mt-2 rounded-lg bg-gold-50 px-2.5 py-1.5 text-xs font-semibold ring-1 ring-gold/40">
                    You can teach {fits(o).join(", ")}
                  </p>
                )}
                <Button variant="secondary" className="mt-2 w-full" onClick={() => setOpen(o)}>
                  View Recruiting Skills
                </Button>
              </li>
            ))}
          </ul>
        ))}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ""} description={open?.description}>
        {open && (
          <>
            <h3 className="text-sm font-semibold">Skills they’re looking for</h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {open.recruiting_skills.map((s, i) => (
                <li key={s} className={`rounded-full px-3 py-1 text-sm font-semibold text-ink ${chipTones[(i + 1) % chipTones.length]}`}>
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              {fits(open).length
                ? `Good fit: you already teach ${fits(open).join(", ")}.`
                : "None of your teach skills match yet. Learning one through PeerLink could get you in."}
            </p>
            <Button className="mt-4 w-full" onClick={() => setOpen(null)}>
              Got it
            </Button>
          </>
        )}
      </Modal>
    </section>
  );
}
