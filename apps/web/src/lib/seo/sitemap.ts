export type SitemapEntry = {
  path: string
  lastmod?: string
  changefreq?: 'daily' | 'weekly' | 'monthly'
  priority?: number
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function toLastmod(value?: string): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString().slice(0, 10)
}

export function buildSitemapXml(
  entries: SitemapEntry[],
  baseUrl: string,
): string {
  const urls = entries
    .map((entry) => {
      const lastmod = toLastmod(entry.lastmod)
      const parts = [`    <loc>${escapeXml(`${baseUrl}${entry.path}`)}</loc>`]
      if (lastmod) parts.push(`    <lastmod>${lastmod}</lastmod>`)
      if (entry.changefreq) {
        parts.push(`    <changefreq>${entry.changefreq}</changefreq>`)
      }
      if (entry.priority !== undefined) {
        parts.push(`    <priority>${entry.priority.toFixed(1)}</priority>`)
      }
      return `  <url>\n${parts.join('\n')}\n  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}
