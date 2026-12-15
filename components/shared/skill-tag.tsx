/**
 * components/shared/skill-tag.tsx — GitHub-style pastel tags for "Can Teach" / "Want to Learn".
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Green = can teach, blue = wants to learn. Text colours pass 4.5:1 on their tints.
 * `highlight` adds a gold outline when the tag is part of a match.
 * Names always show in Title Case (formatSkill), whatever was typed.
 */
import type { SkillType } from "@/lib/api";
import { formatSkill, sameSkill } from "./format";

export function SkillTag({ name, type, highlight = false }: { name: string; type: SkillType; highlight?: boolean }) {
  const tone = type === "teach" ? "bg-teach-bg text-teach-fg" : "bg-want-bg text-want-fg";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tone} ${
        highlight ? "ring-2 ring-gold-600" : ""
      }`}
    >
      {formatSkill(name)}
      {highlight && <span className="sr-only"> (part of your match)</span>}
    </span>
  );
}

/** A labelled row of tags. The label is real text, so screen readers hear "Can teach: Python, Git". */
export function SkillRow({ label, skills, type, highlight = [] }: { label: string; skills: string[]; type: SkillType; highlight?: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 w-16 shrink-0 text-xs font-semibold text-muted">{label}</span>
      {skills.length === 0 ? (
        <span className="text-xs text-muted">Nothing listed yet</span>
      ) : (
        skills.map((s) => <SkillTag key={s} name={s} type={type} highlight={highlight.some((h) => sameSkill(h, s))} />)
      )}
    </div>
  );
}
