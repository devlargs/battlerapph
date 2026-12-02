export function resolvePhraseSpan(
  lineText: string,
  phrase: string,
): { start: number; end: number; fragment: string } | null {
  const trimmed = phrase.trim()
  if (!trimmed) {
    return { start: 0, end: lineText.length, fragment: lineText }
  }

  const idx = lineText.toLowerCase().indexOf(trimmed.toLowerCase())
  if (idx < 0) return null

  const fragment = lineText.slice(idx, idx + trimmed.length)
  return { start: idx, end: idx + trimmed.length, fragment }
}

export function getAnnotationFragment(
  lineText: string,
  start: number,
  end: number,
): string {
  return lineText.slice(start, end)
}
