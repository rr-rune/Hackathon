/**
 * components/home/orgs-panel.tsx — Organizations, in the right rail under the calendar.
 * OWNER: Front end · Dec 15 (dashboard layout)
 * A short list of HAU orgs with their crest and the skills they need. If you already
 * teach one of them, the row says so. Each row opens the full page (/orgs). Data: getOrgs().
 */
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Org } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { OrgLogo } from "@/components/orgs/org-logo";
import { formatSkill, sameSkill } from "@/components/shared/format";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";

const SHOW = 3;

export function OrgsPanel({
  me,
  state,
}: {
  me: StudentWithSkills;
  state: { status: "loading" | "error" | "success"; data?: { orgs: Org[] }; error?: string; reload: () => void };
}) {
  const orgs = state.data?.orgs ?? [];
  const fits = (o: Org) => o.recruiting_skills.filter((r) => me.teach.some((t) => sameSkill(t, r)));
  // Orgs that need a skill you teach come first.
  const shown = [...orgs].sort((a, b) => fits(b).length - fits(a).length).slice(0, SHOW);

  return (
    <section aria-labelledby="orgs-title" className="bento rounded-3xl border border-line bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="orgs-title" className="text-lg font-bold">
          Organizations
        </h2>
        {orgs.length > 0 && (
          <Link href="/orgs" className="link-more inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-maroon">
            All {orgs.length} <ArrowRight className="link-more-arrow size-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {state.status === "loading" && <SkeletonCards count={1} label="Loading organizations" />}
      {state.status === "error" && <ErrorState message={state.error ?? ""} onRetry={state.reload} />}
      {state.status === "success" &&
        (orgs.length === 0 ? (
          <EmptyState art="crest" title="No organizations recruiting" body="When an organization posts the skills it needs, it shows up here." />
        ) : (
          <ul className="mt-1 divide-y divide-line">
            {shown.map((o) => {
              const fit = fits(o);
              return (
                <li key={o.id}>
                  <Link href="/orgs" className="flex items-center gap-3 rounded-xl py-3 hover:bg-canvas">
                    <OrgLogo org={o} index={orgs.indexOf(o)} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{o.short_name || o.name}</span>
                      <span className="block truncate text-sm text-muted">Needs {o.recruiting_skills.map(formatSkill).join(", ")}</span>
                      {fit.length > 0 && (
                        <span className="block truncate text-sm font-semibold text-gold-800">You teach {fit.map(formatSkill).join(", ")}</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
    </section>
  );
}
