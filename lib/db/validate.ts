// Small checks to run on incoming data before it touches the database.

export function requireString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`BAD_REQUEST: ${fieldName} is required and must be a non-empty string`);
  }
  return value.trim();
}

export function requireOneOf<T extends string>(
  value: unknown,
  fieldName: string,
  options: readonly T[]
): T {
  if (typeof value !== "string" || !options.includes(value as T)) {
    throw new Error(`BAD_REQUEST: ${fieldName} must be one of: ${options.join(", ")}`);
  }
  return value as T;
}