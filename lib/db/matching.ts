export type SkillRow = { student_id: string; name: string; type: "teach" | "want" };
export type StudentRow = {
  id: string;
  name: string;
  program: string | null;
  interests: string[] | null;
  [key: string]: unknown;
};

const norm = (s: string) => s.trim().toLowerCase();

// Returns items from `names` whose normalized form is in `wantedSet`
function overlap(names: string[], wantedSet: Set<string>): string[] {
  return names.filter((n) => wantedSet.has(norm(n)));
}

export function groupSkillsByStudent(allSkills: SkillRow[]): Record<string, SkillRow[]> {
  return allSkills.reduce<Record<string, SkillRow[]>>((acc, s) => {
    (acc[s.student_id] ??= []).push(s);
    return acc;
  }, {});
}

// Score: teach<->want overlap = 3 points each direction, shared interest = 1, same program = 1.
// Rule-based on purpose, no AI needed, every match is explainable in one sentence.
export function computeMatch(
  me: StudentRow,
  other: StudentRow,
  skillsByStudent: Record<string, SkillRow[]>
) {
  const mySkills = skillsByStudent[me.id] ?? [];
  const otherSkills = skillsByStudent[other.id] ?? [];

  const myTeachNames = mySkills.filter((s) => s.type === "teach").map((s) => s.name);
  const myWantSet = new Set(mySkills.filter((s) => s.type === "want").map((s) => norm(s.name)));
  const otherTeachNames = otherSkills.filter((s) => s.type === "teach").map((s) => s.name);
  const otherWantSet = new Set(otherSkills.filter((s) => s.type === "want").map((s) => norm(s.name)));

  const theyTeachYouWant = overlap(otherTeachNames, myWantSet);
  const youTeachTheyWant = overlap(myTeachNames, otherWantSet);

  const myInterestsSet = new Set((me.interests ?? []).map(norm));
  const sharedInterests = overlap(other.interests ?? [], myInterestsSet);

  const sameProgram = Boolean(me.program && other.program && me.program === other.program);

  const score =
    theyTeachYouWant.length * 3 +
    youTeachTheyWant.length * 3 +
    sharedInterests.length * 1 +
    (sameProgram ? 1 : 0);

  return { student: other, theyTeachYouWant, youTeachTheyWant, sharedInterests, score };
}