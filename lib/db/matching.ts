// Rule-based matching (CLAUDE.md Section 3 rule 4 + Section 6 scoring).
// Score: teach↔want overlap = 3 points each direction, shared interest = 1, same program = 1.
// No AI on purpose: every match is explainable in one sentence.
// Mirrors computeMatch() in lib/api.ts (mock mode), so both modes rank people the same way.
import type { Match, Skill, Student } from "@/lib/db/types";

/** Case-insensitive compare key, so "figma" and "Figma" count as the same skill. */
const norm = (s: string) => s.trim().toLowerCase();

/** Items from `names` whose normalized form is in `wanted`. Keeps the original spelling. */
function overlap(names: string[], wanted: Set<string>): string[] {
  return names.filter((n) => wanted.has(norm(n)));
}

/** { studentId: [their skills] } so each lookup below is instant. */
export function groupSkillsByStudent(allSkills: Skill[]): Record<string, Skill[]> {
  const grouped: Record<string, Skill[]> = {};
  for (const skill of allSkills) (grouped[skill.student_id] ??= []).push(skill);
  return grouped;
}

/** How well `other` matches `me`, and WHY (each list is a reason the UI can show). */
export function computeMatch(me: Student, other: Student, skillsByStudent: Record<string, Skill[]>): Match {
  const mine = skillsByStudent[me.id] ?? [];
  const theirs = skillsByStudent[other.id] ?? [];
  const names = (skills: Skill[], type: Skill["type"]) => skills.filter((s) => s.type === type).map((s) => s.name);

  const theyTeachYouWant = overlap(names(theirs, "teach"), new Set(names(mine, "want").map(norm)));
  const youTeachTheyWant = overlap(names(mine, "teach"), new Set(names(theirs, "want").map(norm)));
  const sharedInterests = overlap(me.interests ?? [], new Set((other.interests ?? []).map(norm)));
  const sameProgram = Boolean(me.program && other.program && norm(me.program) === norm(other.program));

  const score =
    theyTeachYouWant.length * 3 + youTeachTheyWant.length * 3 + sharedInterests.length + (sameProgram ? 1 : 0);

  return { student: other, sharedInterests, theyTeachYouWant, youTeachTheyWant, score };
}
