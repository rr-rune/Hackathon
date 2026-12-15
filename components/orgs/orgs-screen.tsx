"use client";

/**
 * components/orgs/orgs-screen.tsx — Organizations (/orgs), a "Could" feature.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * School of Computing organizations and the skills they're recruiting for.
 *   - Real logo + full title (OrgLogo falls back to a crest if no logo file yet)
 *   - Skill filter chips, always in Title Case (formatSkill)
 *   - Skills you already teach are ticked and outlined in gold
 *   - "Join" in the bottom-right opens the org's sign-up link (apply_url)
 * Data: getOrgs() via lib/api.ts, loaded once. Filtering works on that list, so it's instant.
 */
import { Check, ExternalLink } from "lucide-react";
import { useState } from "react";
import { getOrgs, type Org } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";
import { formatSkill, sameSkill, uniqueSkills } from "@/components/shared/format";
import { OrgLogo } from "./org-logo";
import { OrgProgram } from "./org-program";

export function OrgsScreen() {
  const { me: maybeMe } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists
  const [skill, setSkill] = useState<string | null>(null);
  const orgs = useAsync(() => getOrgs(), []);

  const allOrgs: Org[] = orgs.data?.orgs ?? [];
  const options = uniqueSkills(allOrgs.flatMap((o) => o.recruiting_skills));
  const indexOf = (o: Org) => Math.max(0, allOrgs.findIndex((x) => x.id === o.id));
  const fits = (o: Org) => o.recruiting_skills.filter((r) => me.teach.some((t) => sameSkill(t, r)));
  const list = skill ? allOrgs.filter((o) => o.recruiting_skills.some((r) => sameSkill(r, skill))) : allOrgs;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      <PageHeader eyebrow="Organizations" title="Organizations recruiting" sub="Earn credits by joining a workshop as a tutee or tutor, then redeem them for rewards. Credits come only from organizations." />

      {options.length > 0 && (
        <div role="group" aria-label="Filter by skill" className="flex flex-wrap gap-2">
          {[null, ...options].map((s) => {
            const on = skill === s;
            return (
              <button
                key={s ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setSkill(s)}
                className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${
                  on ? "border-maroon bg-maroon text-white" : "border-line bg-card text-ink hover:bg-canvas"
                }`}
              >
                {s ?? "All"}
              </button>
            );
          })}
        </div>
      )}

      {orgs.status === "loading" && <SkeletonCards count={2} label="Loading organizations" />}
      {orgs.status === "error" && <ErrorState message={orgs.error ?? ""} onRetry={orgs.reload} />}
      {orgs.status === "success" &&
        (list.length === 0 ? (
          <EmptyState
            art="crest"
            title={skill ? `No organization needs ${skill} right now` : "No organizations recruiting right now"}
            body="When an organization posts the skills it needs, it shows up here."
          />
        ) : (
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {list.map((o) => {
              const fit = fits(o);
              return (
                <li key={o.id} className="card-tactile flex flex-col rounded-3xl border border-line bg-card p-5">
                  {/* Logo + title */}
                  <div className="flex items-start gap-4">
                    <OrgLogo org={o} index={indexOf(o)} size={56} />
                    <div className="min-w-0">
                      <h2 className="font-display text-[1.25rem] leading-tight">{o.name}</h2>
                      {o.short_name && <p className="mt-0.5 font-mono text-[12px] font-bold tracking-[0.1em] text-maroon">{o.short_name}</p>}
                      <p className="mt-1.5 text-sm text-muted">{o.description}</p>
                    </div>
                  </div>

                  {/* Recruiting skills */}
                  <ul aria-label="Recruiting for" className="mt-4 flex flex-wrap gap-1.5">
                    {o.recruiting_skills.map((s) => {
                      const mine = fit.some((f) => sameSkill(f, s));
                      return (
                        <li
                          key={s}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-ink ${
                            mine ? "bg-gold-50 ring-2 ring-gold-600" : "bg-amber-chip"
                          }`}
                        >
                          {mine && <Check className="size-3.5 text-gold-800" aria-hidden="true" />}
                          {formatSkill(s)}
                          {mine && <span className="sr-only"> (you teach this)</span>}
                        </li>
                      );
                    })}
                  </ul>

                  {fit.length > 0 && (
                    <p className="mt-3 text-sm text-teach-fg">
                      You already teach {fit.map(formatSkill).join(" and ")}.
                    </p>
                  )}

                  {/* Workshops (join as tutee / tutor) and rewards: DEMO of org-issued credits */}
                  <OrgProgram org={o} />

                  {/* Join, bottom right */}
                  <div className="mt-auto flex justify-end pt-5">
                    {o.apply_url ? (
                      <a
                        href={o.apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="press inline-flex min-h-11 items-center gap-2 rounded-xl bg-maroon px-5 text-sm font-semibold text-white hover:bg-maroon-600"
                      >
                        Join {o.short_name || "organization"}
                        <ExternalLink className="size-4" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      <span
                        aria-disabled="true"
                        className="inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-5 text-sm font-semibold text-muted"
                      >
                        Applications opening soon
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
    </div>
  );
}
