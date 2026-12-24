// Pure rules for 'verse' feedback (a lyric line correction). No imports, so
// tools/src/function-checks/line-correction.test.mjs runs it under Node.

export const LINE_CORRECTION_MAX_LENGTH = 1000
export const LINE_CHANGED = 'This line was updated since you opened it. Reload the page to see the new version.'
export const ALREADY_PENDING = 'You already sent a correction for this line. It is waiting for review.'

export type LineCorrection = {
  lineId: number
  lineUid: string | null
  original: string
  suggested: string
}

export type StoredLine = { id?: unknown; uid?: unknown; text?: unknown }

export function parseLineCorrection(content: string): LineCorrection | string {
  let value: unknown
  try {
    value = JSON.parse(content)
  } catch {
    return 'A line correction must be JSON.'
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'A line correction must be an object.'
  const { lineId, lineUid, original, suggested } = value as Record<string, unknown>
  if (typeof lineId !== 'number' || !Number.isInteger(lineId) || lineId < 0) return '`lineId` must be a whole number.'
  if (lineUid !== undefined && lineUid !== null && typeof lineUid !== 'string') return '`lineUid` must be a string.'
  if (typeof original !== 'string') return '`original` must be a string.'
  if (typeof suggested !== 'string') return '`suggested` must be a string.'
  const trimmed = suggested.trim()
  if (!trimmed) return 'Write the corrected line.'
  if (trimmed.length > LINE_CORRECTION_MAX_LENGTH) return `A corrected line can be at most ${LINE_CORRECTION_MAX_LENGTH} characters.`
  if (trimmed === original.trim()) return 'Change the line before sending it.'
  return { lineId, lineUid: lineUid || null, original, suggested: trimmed }
}

export function findStoredLine(verses: unknown, correction: LineCorrection): StoredLine | null {
  if (!Array.isArray(verses)) return null
  const lines = verses as StoredLine[]
  return (
    lines.find((line) =>
      correction.lineUid !== null ? line?.uid === correction.lineUid : Number(line?.id) === correction.lineId,
    ) ?? null
  )
}

export function lineStillMatches(verses: unknown, correction: LineCorrection): boolean {
  return findStoredLine(verses, correction)?.text === correction.original
}

export function sameLine(content: string, correction: LineCorrection): boolean {
  try {
    const other = JSON.parse(content) as Record<string, unknown>
    return correction.lineUid !== null && typeof other.lineUid === 'string'
      ? other.lineUid === correction.lineUid
      : other.lineId === correction.lineId
  } catch {
    return false
  }
}
