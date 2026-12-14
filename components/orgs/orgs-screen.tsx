"use client";

/**
 * components/orgs/orgs-screen.tsx — Org Discovery (/orgs), a "Could" feature.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * HAU student orgs and the skills they're recruiting for. Each org gets a shield
 * crest (OrgCrest in graphics.tsx). If you already teach a skill they need, it's
 * outlined in gold and a yellow-pad note says so. For the rest, a link finds
 * classmates who can teach it (→ /directory?q=skill).
 * Data: getOrgs() via lib/api.ts, loaded once. The "Show orgs that need" filter works on
 * that list (exact skill name), so changing it is instant and needs no extra request.
 */
import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getOrgs, type Org } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { useAsync } from "@/hooks/use-async";
import { OrgCrest } from "@/components/shared/graphics";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/shared/states";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function OrgsScreen() {
  const { me: maybeMe } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists
  const [skill, setSkill] = useState("");
  const orgs = useAsync(() => getOrgs(), []);

  const allOrgs: Org[] = orgs.data?.orgs ?? [];
  const options = [...new Set(allOrgs.flatMap((o) => o.recruiting_skills))].sort();
  const crestIndex = (o: Org) => Math.max(0, allOrgs.findIndex((x) => x.id === o.id));
  const fits = (o: Org) => o.recruiting_skills.filter((r) => me.teach.some((t) => same(t, r)));
  const list = skill ? allOrgs.filter((o) => o.recruiting_skills.some((r) => same(r, skill))) : allOrgs;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      <PageHeader
        eyebrow="Orgs"
        title="Orgs recruiting"
        sub="Join by what you can do, not who you know. Skills you already teach are ticked and outlined in gold."
      />

      <div className="max-w-sm">
        <label htmlFor="org-skill" className="text-sm font-semibold">
          Show orgs that need
        </label>
        <select
          id="org-skill"
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          className="mt-1.5 min-h-12 w-full rounded-xl border border-field bg-card px-3 text-base"
        >
          <option value="">Any skill</option>
          {options.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {orgs.status === "loading" && <SkeletonCards count={2} label="Loading orgs" />}
      {orgs.status === "error" && <ErrorState message={orgs.error ?? ""} onRetry={orgs.reload} />}
      {orgs.status === "success" &&
        (list.length === 0 ? (
          <EmptyState
            art="crest"
            title={skill ? `No org is looking for ${skill} right now` : "No orgs recruiting right now"}
            body="When an org posts the skills it needs, it shows up here."
          />
        ) : (
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {list.map((o) => {
              const fit = fits(o);
              const gaps = o.recruiting_skills.filter((r) => !fit.includes(r));
              return (
                <li key={o.id} className="card-tactile flex flex-col rounded-3xl border border-line bg-card p-5">
                  <div className="flex items-start gap-3">
                    <OrgCrest name={o.name} index={crestIndex(o)} size={48} />
                    <div className="min-w-0">
                      <h2 className="font-display text-[1.3rem] leading-tight">{o.name}</h2>
                      <p className="mt-1 text-sm text-muted">{o.description}</p>
                    </div>
                  </div>

                  <p className="mt-4 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted">Recruiting for</p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {o.recruiting_skills.map((s) => (
                      <li
                        key={s}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-ink ${
                          fit.includes(s) ? "bg-gold-50 ring-2 ring-gold-600" : "bg-amber-chip"
                        }`}
                      >
                        {fit.includes(s) && <Check className="size-3.5 text-gold-800" aria-hidden="true" />}
                        {s}
                        {fit.includes(s) && <span className="sr-only"> (you teach this)</span>}
                      </li>
                    ))}
                  </ul>

                  {fit.length > 0 && (
                    <p className="yellow-pad mt-4 rounded-lg py-[0.6rem] pl-9 pr-3 text-[15px] leading-6 ring-1 ring-gold/40">
                      You already teach {fit.join(" and ")}. That&rsquo;s what {o.name} needs.
                    </p>
                  )}

                  {gaps.length > 0 && (
                    <div className="mt-auto pt-4">
                      <p className="text-sm text-muted">Want in? Learn it from a classmate:</p>
                      <ul className="mt-1 flex flex-wrap gap-x-4">
                        {gaps.map((g) => (
                          <li key={g}>
                            <Link
                              href={`/directory?q=${encodeURIComponent(g)}`}
                              className="inline-flex min-h-11 items-center text-sm font-semibold text-maroon underline underline-offset-4"
                            >
                              Find classmates with {g}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
    </div>
  );
}
