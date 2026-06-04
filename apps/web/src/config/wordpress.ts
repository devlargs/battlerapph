const DEFAULT_WORDPRESS_URL =
  'https://wordpress-production-9690.up.railway.app'

export function getWordPressUrl(): string {
  const url = import.meta.env.VITE_WORDPRESS_URL?.trim()
  return (url || DEFAULT_WORDPRESS_URL).replace(/\/$/, '')
}

export function getWordPressApiBase(): string {
  return `${getWordPressUrl()}/wp-json/wp/v2`
}
