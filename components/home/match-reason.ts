/**
 * components/home/match-reason.ts — turns a Match into one plain-English sentence.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Matching is rule-based and must always explain itself (CLAUDE.md Section 3 rule 4).
 *
 * Example: "Ben teaches Figma, which you want to learn. You teach Python, which Ben wants."
 */
import type { Match } from "@/lib/api";
import { formatSkill } from "@/components/shared/format";

const list = (raw: string[]) => {
  const items = raw.map(formatSkill);
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
};

export function firstName(name: string) {
  return name.split(" ")[0];
}

export function matchReason(m: Match): string {
  const them = firstName(m.student.name);
  const parts: string[] = [];
  if (m.theyTeachYouWant.length) parts.push(`${them} teaches ${list(m.theyTeachYouWant)}, which you want to learn.`);
  if (m.youTeachTheyWant.length) parts.push(`You teach ${list(m.youTeachTheyWant)}, which ${them} wants.`);
  if (!parts.length && m.sharedInterests.length) parts.push(`You both like ${list(m.sharedInterests)}.`);
  if (!parts.length && m.score > 0) parts.push(`You're in the same program.`);
  return parts.join(" ");
}

/** A swap is the best kind of match: both sides can teach each other. */
export const isSwap = (m: Match) => m.theyTeachYouWant.length > 0 && m.youTeachTheyWant.length > 0;
