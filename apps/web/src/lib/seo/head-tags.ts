import { truncate } from '#/lib/seo/text'

export const SITE_NAME = 'Battle Rap PH'

export type SeoInput = {
  title: string
  description: string
  canonicalPath: string
  imageUrl?: string
  type?: 'website' | 'article' | 'video.other' | 'profile'
  noindex?: boolean
  publishedTime?: string
}

export type SeoHead = {
  meta: Array<Record<string, string>>
  links: Array<{ rel: string; href: string }>
}

export function seoHead(input: SeoInput, baseUrl: string): SeoHead {
  const url = `${baseUrl}${input.canonicalPath}`
  const description = truncate(input.description, 300)

  const meta: Array<Record<string, string>> = [
    { title: input.title },
    { name: 'description', content: description },
    { property: 'og:type', content: input.type ?? 'website' },
    { property: 'og:title', content: input.title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:site_name', content: SITE_NAME },
    {
      name: 'twitter:card',
      content: input.imageUrl ? 'summary_large_image' : 'summary',
    },
    { name: 'twitter:title', content: input.title },
    { name: 'twitter:description', content: description },
  ]

  if (input.imageUrl) {
    meta.push({ property: 'og:image', content: input.imageUrl })
    meta.push({ name: 'twitter:image', content: input.imageUrl })
  }

  if (input.publishedTime) {
    meta.push({ property: 'article:published_time', content: input.publishedTime })
  }

  if (input.noindex) {
    meta.push({ name: 'robots', content: 'noindex, follow' })
  }

  return { meta, links: [{ rel: 'canonical', href: url }] }
}
