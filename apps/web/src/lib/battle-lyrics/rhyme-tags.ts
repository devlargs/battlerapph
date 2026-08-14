import type { LineRhymeTag, RhymeSyllable } from '#/lib/battle-lyrics/types'

/**
 * Rhyme-scheme colours resolve to theme tokens (see styles/tokens.css) so the
 * same colour id stays legible on both the dark and light palettes. Values are
 * CSS colour strings, usable anywhere a colour is expected.
 */
export const RHYME_COLOR_HEX: Record<string, string> = {
  red: 'var(--rhyme-red)',
  blue: 'var(--rhyme-blue)',
  green: 'var(--rhyme-green)',
  purple: 'var(--rhyme-purple)',
  cyan: 'var(--rhyme-cyan)',
  orange: 'var(--rhyme-orange)',
  pink: 'var(--rhyme-pink)',
}

export function getRhymeColorHex(colorId: string): string {
  const normalized = colorId.trim().toLowerCase()
  if (normalized.startsWith('#')) return colorId
  return RHYME_COLOR_HEX[normalized] ?? colorId
}

export function buildRhymeSyllablesByLineId(
  rhymeTags: LineRhymeTag[] | undefined,
): Map<number, RhymeSyllable[]> {
  const map = new Map<number, RhymeSyllable[]>()

  for (const tag of rhymeTags ?? []) {
    const existing = map.get(tag.lineId) ?? []
    map.set(tag.lineId, [...existing, ...tag.syllables])
  }

  for (const [lineId, syllables] of map) {
    map.set(
      lineId,
      [...syllables].sort((a, b) => a.start - b.start || a.end - b.end),
    )
  }

  return map
}

export type RhymeTextSegment =
  | { type: 'plain'; text: string }
  | { type: 'rhyme'; text: string; color: string }

export function buildRhymeHighlightSegments(
  lineText: string,
  syllables: RhymeSyllable[],
): RhymeTextSegment[] {
  if (!syllables.length) {
    return [{ type: 'plain', text: lineText }]
  }

  const segments: RhymeTextSegment[] = []
  let cursor = 0

  for (const syllable of syllables) {
    const start = Math.max(0, Math.min(syllable.start, lineText.length))
    const end = Math.max(start, Math.min(syllable.end, lineText.length))
    if (end <= start) continue
    if (start < cursor) continue

    if (start > cursor) {
      segments.push({ type: 'plain', text: lineText.slice(cursor, start) })
    }

    segments.push({
      type: 'rhyme',
      text: lineText.slice(start, end),
      color: syllable.color,
    })
    cursor = end
  }

  if (cursor < lineText.length) {
    segments.push({ type: 'plain', text: lineText.slice(cursor) })
  }

  return segments.length > 0 ? segments : [{ type: 'plain', text: lineText }]
}
