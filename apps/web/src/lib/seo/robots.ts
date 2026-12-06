export function robotsTxt(indexable: boolean, baseUrl: string): string {
  if (!indexable) return 'User-agent: *\nDisallow: /\n'

  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /debug',
    'Disallow: /account/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n')
}
