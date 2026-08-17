/**
 * NestJS's registerEnumType() exposes TS enum KEYS (e.g. "FULL_BODY",
 * "NORMAL") as GraphQL enum literals, so every enum field returned by the
 * API arrives upper-snake-case. This turns that into readable text.
 */
export function prettyEnum(value) {
  if (!value) return value;
  return value
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
