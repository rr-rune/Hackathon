// Small checks to run on incoming data before it touches the database.
// Each one throws ApiError("BAD_REQUEST", ...) with a plain sentence the UI can show.
import { ApiError } from "@/lib/db/respond";

/** Reads the JSON body. Broken or missing JSON is the caller's mistake, so BAD_REQUEST. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError("BAD_REQUEST", "The request body must be JSON.");
  }
  return body as Record<string, unknown>;
}

/** A non-empty string, trimmed, at most `maxLength` characters. */
export function requireString(value: unknown, fieldName: string, maxLength = 100): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ApiError("BAD_REQUEST", `${fieldName} is required.`);
  }
  const clean = value.trim();
  if (clean.length > maxLength) {
    throw new ApiError("BAD_REQUEST", `${fieldName} must be ${maxLength} characters or fewer.`);
  }
  return clean;
}

export function requireOneOf<T extends string>(value: unknown, fieldName: string, options: readonly T[]): T {
  if (typeof value !== "string" || !options.includes(value as T)) {
    throw new ApiError("BAD_REQUEST", `${fieldName} must be one of: ${options.join(", ")}.`);
  }
  return value as T;
}

/** Our ids are UUIDs. Checking the shape first avoids a confusing database error. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);

/** A student/session id from a request body. */
export function requireId(value: unknown, fieldName: string): string {
  const id = requireString(value, fieldName, 36);
  if (!isUuid(id)) throw new ApiError("BAD_REQUEST", `${fieldName} is not a valid id.`);
  return id;
}

/**
 * Makes user text safe inside a PostgREST filter such as .or("name.ilike.%x%").
 * Escapes LIKE wildcards (% _ \) so they match literally, and removes the
 * characters PostgREST treats specially ( , ( ) " and * which it reads as % ),
 * so a search can never change the meaning of the query.
 */
export function likeSafe(text: string): string {
  return text
    .replace(/[\\%_]/g, (c) => `\\${c}`)
    .replace(/[,()"*]/g, " ")
    .trim();
}
