/**
 * Pure search-term segmentation. No React, no DOM — components map the
 * segments onto <mark>. Used by every result list and by lyric search.
 */

export type HighlightSegment = {
  text: string
  match: boolean
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Splits `text` into matched / unmatched runs against every whitespace-
 * separated term in `query`. Terms are matched case-insensitively and may
 * appear anywhere in the string.
 */
export function highlightSegments(
  text: string,
  query: string,
): Array<HighlightSegment> {
  const terms = query
    .trim()
    .split(/\s+/)
    .filter((term) => term.length > 0)
    .map(escapeRegExp)

  if (terms.length === 0 || text.length === 0) {
    return [{ text, match: false }]
  }

  const pattern = new RegExp(`(${terms.join('|')})`, 'gi')
  const segments: Array<HighlightSegment> = []
  let lastIndex = 0

  for (const found of text.matchAll(pattern)) {
    const index = found.index ?? 0
    if (index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, index), match: false })
    }
    segments.push({ text: found[0], match: true })
    lastIndex = index + found[0].length
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), match: false })
  }

  return segments.length > 0 ? segments : [{ text, match: false }]
}
