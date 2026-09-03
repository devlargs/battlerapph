import type { LyricLine } from '#/lib/battle-lyrics/types'

export const LINE_ANCHOR_PREFIX = 'line-'

export function lineAnchorId(line: Pick<LyricLine, 'id' | 'uid'>): string {
  const fromUid = (line.uid ?? '').trim().replace(/[^A-Za-z0-9_-]/g, '')
  return `${LINE_ANCHOR_PREFIX}${fromUid || line.id}`
}

export function findLineByAnchor(
  lines: LyricLine[],
  anchor: string | null | undefined,
): LyricLine | null {
  if (!anchor) return null
  const normalized = anchor.startsWith('#') ? anchor.slice(1) : anchor
  if (!normalized.startsWith(LINE_ANCHOR_PREFIX)) return null

  return lines.find((line) => lineAnchorId(line) === normalized) ?? null
}
