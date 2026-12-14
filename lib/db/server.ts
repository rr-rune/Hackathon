// Server-only Supabase client.
// "server-only" makes the build fail if this file is ever imported into browser code,
// so the secret key can never leak to users.
import "server-only";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
}

export const db = createClient(url, key, {
  auth: { persistSession: false }, // API routes don't need login sessions
});