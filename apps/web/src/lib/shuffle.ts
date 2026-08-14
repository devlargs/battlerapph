/**
 * Pure randomisation helpers.
 *
 * These are deliberately *not* seeded — callers must only invoke them on the
 * client (after mount), never during SSR, or the server and client markup will
 * disagree and hydration will fail.
 */

/** Fisher–Yates. Returns a new array; the input is untouched. */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * A random 1-based page number for a paginated list.
 * Returns 1 when the total is unknown or smaller than one page, so callers can
 * use the result before a count has loaded.
 */
export function randomPage(totalItems: number, pageSize: number): number {
  if (!Number.isFinite(totalItems) || totalItems <= 0 || pageSize <= 0) return 1
  const pages = Math.ceil(totalItems / pageSize)
  if (pages <= 1) return 1
  return 1 + Math.floor(Math.random() * pages)
}
