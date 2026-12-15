/**
 * components/matches/org-match-card.tsx — an organization or council as a match.
 * OWNER: Front end · Dec 15 (feature/theme-type-orgs)
 *
 * Same rule-based idea as peer matching (CLAUDE.md Section 3 rule 4), applied to the
 * orgs table we already have: an org matches you when it is recruiting a skill you
 * teach. orgMatch() says so in one sentence. Councils are told apart from other
 * organizations by their name (the orgs table has no "type" column yet).
 *
 * Layout: header row (type pill · ↗ to the Organizations page), body (logo, short name,
 * full name, the reason, what they're recruiting), one action (Join, or View).
 */
import { ArrowUpRight, ExternalLink, Landmark, Users } from "lucide-react";
import Link from "next/link";
import type { Org } from "@/lib/api";
import { OrgLogo } from "@/components/orgs/org-logo";
import { formatSkill, sameSkill } from "@/components/shared/format";

/** "Council" if the name says so, else "Organization". */
export const isCouncil = (o: Org) => /council/i.test(o.name);

/** The skills an org is recruiting that you already teach. */
export function orgOverlap(o: Org, myTeach: string[]) {
  return o.recruiting_skills.filter((r) => myTeach.some((t) => sameSkill(t, r)));
}

/** One sentence on why this org fits you, or "" when it doesn't (yet). */
export function orgReason(o: Org, myTeach: string[]) {
  const fit = orgOverlap(o, myTeach).map(formatSkill);
  if (!fit.length) return "";
  const list = fit.length === 1 ? fit[0] : `${fit.slice(0, -1).join(", ")} and ${fit[fit.length - 1]}`;
  return `${o.short_name || o.name} needs ${list}, which you teach.`;
}

export function OrgMatchCard({ org, index, myTeach }: { org: Org; index: number; myTeach: string[] }) {
  const reason = orgReason(org, myTeach);
  const council = isCouncil(org);
  const TypeIcon = council ? Landmark : Users;

  return (
    <article aria-labelledby={`org-${org.id}`} className="bento flex w-full flex-col rounded-3xl border border-line bg-card p-5 shadow-[var(--shadow-card)]">
      {/* Header row */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
            council ? "bg-want-bg text-want-fg" : "bg-teach-bg text-teach-fg"
          }`}
        >
          <TypeIcon className="size-3.5" aria-hidden="true" />
          {council ? "Student council" : "Student organization"}
        </span>
        <Link
          href="/orgs"
          aria-label={`See ${org.short_name || org.name} on the Organizations page`}
          className="corner-arrow tap grid size-10 place-items-center rounded-full border border-line bg-card text-ink"
        >
          <ArrowUpRight className="size-[18px]" aria-hidden="true" />
        </Link>
      </div>

      {/* Body */}
      <div className="mt-3 flex items-center gap-3">
        <OrgLogo org={org} index={index} size={48} />
        <div className="min-w-0">
          <h3 id={`org-${org.id}`} className="truncate text-[1.1rem] font-bold">
            {org.short_name || org.name}
          </h3>
          {org.short_name && <p className="line-clamp-2 text-sm text-muted">{org.name}</p>}
        </div>
      </div>

      <p className={`mt-4 text-sm leading-6 ${reason ? "text-ink" : "text-muted"}`}>
        {reason || "Teach one of the skills below to match with them."}
      </p>
      <p className="mt-2 text-sm text-muted">
        <span className="font-semibold text-ink">Recruiting </span>
        {org.recruiting_skills.map(formatSkill).join(", ")}
      </p>

      {/* One action */}
      <div className="mt-auto pt-5">
        {org.apply_url ? (
          <a
            href={org.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="press tap flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-maroon/70 bg-card text-sm font-semibold text-maroon hover:bg-maroon-50"
          >
            Join {org.short_name || "them"} <ExternalLink className="size-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <Link
            href="/orgs"
            className="press tap flex min-h-11 w-full items-center justify-center rounded-xl border border-line bg-card text-sm font-semibold text-ink hover:bg-canvas"
          >
            View organization
          </Link>
        )}
      </div>
    </article>
  );
}
