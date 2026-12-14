/**
 * components/shared/student-line.ts — "BS Computer Science · Year 3" for any student.
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 * Skips whatever the database left empty, so we never print "Year null".
 */
import type { Student } from "@/lib/api";

export function programLine(s: Pick<Student, "program" | "year_level">) {
  return [s.program, s.year_level ? `Year ${s.year_level}` : ""].filter(Boolean).join(" · ") || "HAU student";
}
