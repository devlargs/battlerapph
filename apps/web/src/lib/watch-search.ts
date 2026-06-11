export type TimestampSearch = {
  t?: number
}

/**
 * TanStack Router's default search parser coerces numeric query values (e.g. ?t=190)
 * to numbers. Accept both so timestamp deep links survive route validation.
 */
export function validateTimestampSearch(
  search: Record<string, unknown>,
): TimestampSearch {
  const raw = search.t

  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0) {
    return { t: Math.floor(raw) }
  }

  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number.parseInt(raw, 10)
    if (!Number.isNaN(parsed) && parsed >= 0) {
      return { t: parsed }
    }
  }

  return {}
}
