import { getDb } from "@/lib/db/server";
import { ApiError, handleError, success } from "@/lib/db/respond";
import { readJson, requireString } from "@/lib/db/validate";
import { STUDENT_COLUMNS } from "@/lib/db/queries";

// Only used when REQUIRE_LOGIN=true (see lib/db/auth.ts). Not part of the Section 6
// contract: it is the optional Supabase Auth add-on awaiting the lead's approval.

/** Short manual code like "K7QX2M". No 0/O/1/I, so it's easy to type on the Tap screen. */
function generateCode(length = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// POST /api/auth/signup { email, password, name, program } → { student }
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const email = requireString(body.email, "Email", 254).toLowerCase();
    const name = requireString(body.name, "Name", 80);
    const program = requireString(body.program, "Program", 80);
    if (typeof body.password !== "string" || body.password.length < 6) {
      throw new ApiError("BAD_REQUEST", "Password must be at least 6 characters.");
    }

    const db = getDb();

    // 1. Create the login. The service role can skip the confirmation email (prototype).
    const { data: auth, error: authError } = await db.auth.admin.createUser({
      email,
      password: body.password,
      email_confirm: true,
    });
    if (authError || !auth.user) {
      throw new ApiError("BAD_REQUEST", authError?.message ?? "We couldn't create that account.");
    }

    // 2. Create the linked student row. Retry only if the random code is already taken.
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data, error } = await db
        .from("students")
        .insert({ user_id: auth.user.id, name, program, nfc_code: generateCode() }) // credits default to 3
        .select(STUDENT_COLUMNS)
        .single();
      if (!error) return success("Account created", { student: data });
      if (error.code !== "23505") break; // not a code collision → don't retry
    }

    // 3. Profile failed after the login was made: remove the login so nothing is left half-made.
    await db.auth.admin.deleteUser(auth.user.id);
    throw new Error("Could not create the student row for a new account");
  } catch (err) {
    return handleError(err, "We couldn't create your profile. Please try again.");
  }
}
