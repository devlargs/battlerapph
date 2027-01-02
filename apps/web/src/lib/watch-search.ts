export type TimestampSearch = {
  t?: number
}

function toTimestamp(value: number): TimestampSearch {
  if (!Number.isFinite(value) || value < 0) return {}
  return { t: Math.floor(Number((value * 100).toFixed(4))) / 100 }
}

export function validateTimestampSearch(
  search: Record<string, unknown>,
): TimestampSearch {
  const raw = search.t

  if (typeof raw === 'number') return toTimestamp(raw)

  if (typeof raw === 'string' && raw.trim() !== '') {
    return toTimestamp(Number.parseFloat(raw))
  }

  return {}
}
