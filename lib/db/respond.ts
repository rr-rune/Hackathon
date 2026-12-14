// Every API route returns this same shape, so the front end always knows what to expect.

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