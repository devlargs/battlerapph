export const SSR_MAX_LIST_PAGE = 20

export function shouldSsrList(input: { q: string; page: number }): boolean {
  return input.q === '' && input.page >= 1 && input.page <= SSR_MAX_LIST_PAGE
}

export function shouldNoindexList(input: { q: string; page: number }): boolean {
  return input.q !== '' || input.page > SSR_MAX_LIST_PAGE
}

export function listCanonicalPath(basePath: string, page: number): string {
  return page > 1 ? `${basePath}?page=${page}` : basePath
}

export function listPageTitle(title: string, page: number): string {
  return page > 1 ? `${title} | Page ${page}` : title
}
