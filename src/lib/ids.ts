/**
 * True when the value has the shape of a UUID. Database ids are UUID columns,
 * so anything else (e.g. /projects/abc) makes Postgres throw; check first and
 * show "Page not found" instead.
 */
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}
