"use client";

/**
 * hooks/use-directory.ts — loads students together with their skills.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * The Section 6 contract returns skills only from GET /api/students/[id], so we
 * fetch the list first, then each profile in parallel. Fine for a campus demo of
 * a few dozen students. (BACKEND_HANDOFF.md suggests an optional `include=skills`
 * on /api/students so this becomes one request.)
 */

import { getStudentById, getStudents, type ApiResponse, type Student } from "@/lib/api";
import { useAsync } from "./use-async";

export type StudentWithSkills = Student & { teach: string[]; want: string[] };

async function loadDirectory(): Promise<ApiResponse<StudentWithSkills[]>> {
  const list = await getStudents();
  if (!list.ok || !list.data) return { ok: false, code: list.code, message: list.message };

  const profiles = await Promise.all(list.data.students.map((s) => getStudentById(s.id)));
  const people: StudentWithSkills[] = [];
  for (const p of profiles) {
    if (!p.ok || !p.data) continue; // skip one broken profile instead of failing the page
    const { student, skills } = p.data;
    people.push({
      ...student,
      teach: skills.filter((k) => k.type === "teach").map((k) => k.name),
      want: skills.filter((k) => k.type === "want").map((k) => k.name),
    });
  }
  return { ok: true, code: "OK", message: "Success", data: people };
}

/**
 * `version` lets the page force a reload after credits change.
 * `who` (the logged-in student id) reloads the list once the login is known, so a
 * brand-new profile (created on its first login) is in the list too.
 */
export function useDirectory(version = 0, who?: string) {
  return useAsync(loadDirectory, [version, who ?? ""]);
}
