/**
 * components/home/org-discovery.tsx — the homepage's "Orgs recruiting" card.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * A short list of HAU orgs with their crest and the skills they need. If you already
 * teach one, it says so. Each row opens the full Orgs page (/orgs), which is also how
 * phones reach Orgs (it isn't in the 5-item bottom bar). Data: getOrgs().
 */
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Org } from "@/lib/api";
import type { StudentWithSkills } from "@/hooks/use-directory";
import { OrgCrest } from "@/components/shared/graphics";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { SectionHeading } from "@/components/shared/section-heading";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function OrgDiscovery({
  me,
  state,
}: {
  me: StudentWithSkills;
  state: { status: "loading" | "error" | "success"; data?: { orgs: Org[] }; error?: string; reload: () => void };
}) {
  const fits = (o: Org) => o.recruiting_skills.filter((r) => me.teach.some((t) => same(t, r)));

  return (
    <section aria-labelledby="orgs-title" className="rounded-3xl border border-line bg-card p-4 sm:p-5">
      <SectionHeading id="orgs-title" title="Orgs recruiting" sub="Join by what you can do, not who you know." />
      {state.status === "loading" && <SkeletonCards count={2} label="Loading orgs" />}
      {state.status === "error" && <ErrorState message={state.error ?? ""} onRetry={state.reload} />}
      {state.status === "success" &&
        (state.data!.orgs.length === 0 ? (
          <EmptyState art="crest" title="No orgs recruiting right now" body="When an org posts the skills it needs, it will show up here." />
        ) : (
          <ul className="grid grid-cols-1 gap-2">
            {state.data!.orgs.map((o, i) => {
              const fit = fits(o);
              return (
                <li key={o.id}>
                  <Link
                    href="/orgs"
                    className="flex items-center gap-3 rounded-2xl border border-line p-3 hover:bg-canvas transition-colors"
                  >
                    <OrgCrest name={o.name} index={i} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{o.name}</span>
                      <span className="block text-sm text-muted">Needs {o.recruiting_skills.join(", ")}</span>
                      {fit.length > 0 && (
                        <span className="mt-1 inline-block rounded-md bg-gold-50 px-2 py-0.5 text-xs font-semibold text-ink ring-1 ring-gold-600">
                          You teach {fit.join(", ")}
                        </span>
                      )}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
    </section>
  );
}
