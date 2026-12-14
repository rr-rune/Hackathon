// Simple check that the API is running and the database client loads.
import { db } from "@/lib/db/server";

export async function GET() {
  const connected = Boolean(db);
  return Response.json({
    ok: connected,
    code: connected ? "OK" : "SERVER_ERROR",
    message: connected ? "Backend is running" : "Database client failed to load",
  });
}