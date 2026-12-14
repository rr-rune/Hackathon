import { db } from "@/lib/db/server";
import { respond } from "@/lib/db/respond";

export async function GET() {
  const connected = Boolean(db);
  return respond(
    connected,
    connected ? "OK" : "SERVER_ERROR",
    connected ? "Backend is running" : "Database client failed to load"
  );
}