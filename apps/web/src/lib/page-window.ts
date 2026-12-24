export type PageWindowItem = number | 'gap'

export function pageWindow(page: number, totalPages: number): PageWindowItem[] {
  const shown = [1, page - 1, page, page + 1, totalPages].filter(
    (candidate) => candidate >= 1 && candidate <= totalPages,
  )
  const pages = [...new Set(shown)].sort((a, b) => a - b)

  return pages.flatMap((current, index): PageWindowItem[] => {
    const skipped = index === 0 ? 0 : current - pages[index - 1]! - 1
    if (skipped === 0) return [current]
    if (skipped === 1) return [current - 1, current]
    return ['gap', current]
  })
}
