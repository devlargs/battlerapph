export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function stripHtml(value: string): string {
  return collapseWhitespace(
    value
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#0?39;|&apos;/gi, "'"),
  )
}

export function truncate(value: string, max: number): string {
  const clean = collapseWhitespace(value)
  if (clean.length <= max) return clean

  const slice = clean.slice(0, max - 1)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice
  return `${cut.replace(/[,;:.\-\s]+$/, '')}…`
}
