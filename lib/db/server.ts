// Server-only Supabase client (service-role key).
// "server-only" makes the build fail if this file is ever imported into browser code,
// so the secret key can never leak to users.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * Returns the shared database client, creating it on first use.
 * Created lazily (inside a request, not at import time) so `npm run build`
 * still works on a machine with no .env.local. A missing key becomes a
 * SERVER_ERROR response instead of a crashed build.
 */
export function getDb(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  }

  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false }, // API routes don't keep login sessions
  });
  return client;
}
