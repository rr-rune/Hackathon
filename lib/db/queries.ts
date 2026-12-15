// Small, reusable database reads shared by several API routes.
// Rule used everywhere: "no row" → we decide the contract code (e.g. STUDENT_NOT_FOUND);
// any OTHER database error is thrown, so it becomes SERVER_ERROR (an outage must
// never look like "unknown code" on the Tap screen).
import "server-only";
import { getDb } from "@/lib/db/server";
import { ApiError } from "@/lib/db/respond";
import { isUuid } from "@/lib/db/validate";
import type { Skill, Student } from "@/lib/db/types";

/**
 * The student columns we send to the browser. Listed explicitly (not "*") so
 * private columns like user_id (the Supabase Auth link) are never exposed.
 */
export const STUDENT_COLUMNS = "id, name, program, year_level, bio, interests, nfc_code, credits";

/** One student by id, or null if there is none. */
export async function findStudent(id: string): Promise<Student | null> {
  if (!isUuid(id)) return null; // e.g. the mock id "stu-ana" saved in an old browser
  const { data, error } = await getDb().from("students").select(STUDENT_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Student | null;
}

/** Same as findStudent, but a missing student is a STUDENT_NOT_FOUND error. */
export async function requireStudent(id: string): Promise<Student> {
  const student = await findStudent(id);
  if (!student) throw new ApiError("STUDENT_NOT_FOUND", "We couldn't find that student.");
  return student;
}

/** Several students at once (one query). Missing ids are simply absent from the result. */
export async function findStudents(ids: string[]): Promise<Student[]> {
  const valid = ids.filter(isUuid);
  if (valid.length === 0) return [];
  const { data, error } = await getDb().from("students").select(STUDENT_COLUMNS).in("id", valid);
  if (error) throw error;
  return (data ?? []) as Student[];
}

/** Skills for the given students, or for everyone when `studentIds` is omitted. */
export async function findSkills(studentIds?: string[]): Promise<Skill[]> {
  let query = getDb().from("skills").select("id, student_id, name, type").order("name");
  if (studentIds) query = query.in("student_id", studentIds);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Skill[];
}
