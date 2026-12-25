export const HEADLINE_FONT_URL = '/fonts/barlow-condensed-700.woff2'
export const HOME_HEADLINE_FONT_URL = '/fonts/barlow-condensed-800.woff2'

export function fontPreload(href: string) {
  return {
    rel: 'preload',
    href,
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  } as const
}
