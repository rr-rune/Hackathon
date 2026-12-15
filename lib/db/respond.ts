// Every API route returns this same shape, so the front end always knows what to expect:
//   { ok, code, message, data? }   (CLAUDE.md Section 6)

export type ApiCode =
  | "OK"
  | "STUDENT_NOT_FOUND"
  | "SKILL_NOT_FOUND"
  | "SESSION_NOT_FOUND"
  | "ALREADY_CONFIRMED"
  | "INSUFFICIENT_CREDITS"
  | "DUPLICATE_SKILL"
  | "BAD_REQUEST"
  | "SERVER_ERROR";

export function respond(ok: boolean, code: ApiCode, message: string, data?: object) {
  return Response.json({ ok, code, message, data }, { status: ok ? 200 : codeToStatus(code) });
}

/** Shorthand for a success response. */
export const success = (message: string, data: object) => respond(true, "OK", message, data);

/**
 * An expected failure with a contract code and a plain-sentence message for the user.
 * Throw it from anywhere inside a route; handleError() turns it into a response.
 */
export class ApiError extends Error {
  constructor(public code: Exclude<ApiCode, "OK">, message: string) {
    super(message);
  }
}

/**
 * The one catch block every route uses.
 * ApiError → its own code + message. Anything else (database down, bug) → logged
 * on the server and returned as SERVER_ERROR, without leaking internal details.
 */
export function handleError(err: unknown, fallbackMessage: string) {
  if (err instanceof ApiError) return respond(false, err.code, err.message);
  console.error(err);
  return respond(false, "SERVER_ERROR", fallbackMessage);
}

function codeToStatus(code: ApiCode): number {
  switch (code) {
    case "STUDENT_NOT_FOUND":
    case "SKILL_NOT_FOUND":
    case "SESSION_NOT_FOUND":
      return 404;
    case "BAD_REQUEST":
    case "DUPLICATE_SKILL":
      return 400;
    case "ALREADY_CONFIRMED":
    case "INSUFFICIENT_CREDITS":
      return 409;
    case "SERVER_ERROR":
      return 500;
    default:
      return 200;
  }
}
