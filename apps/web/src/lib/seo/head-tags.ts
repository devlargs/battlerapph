import { absoluteImageUrl, DEFAULT_DESCRIPTION, defaultOgImage, siteUrl } from '#/config/site'
import { truncate } from '@battlerapph/utils'

export const SITE_NAME = 'Battle Rap PH'

export const NOT_FOUND_TITLE = `Not found | ${SITE_NAME}`

const DEFAULT_OG_IMAGE_SIZE = { width: 1200, height: 630 }

export type SeoImage = { url: string; width: number; height: number }

export type SeoInput = {
  title: string
  description: string
  canonicalPath: string
  sharePath?: string
  imageUrl?: string
  imageSize?: { width: number; height: number }
  type?: 'website' | 'article' | 'video.other' | 'profile'
  noindex?: boolean
  twitterCard?: 'summary' | 'summary_large_image'
  publishedTime?: string
}

export type SeoHead = {
  meta: Array<Record<string, string>>
  links: Array<{ rel: string; href: string }>
}

export function seoHead(input: SeoInput, baseUrl: string): SeoHead {
  const url = `${baseUrl}${input.canonicalPath}`
  const shareUrl = `${baseUrl}${input.sharePath ?? input.canonicalPath}`
  const description = truncate(input.description, 300)

  const pageImage = absoluteImageUrl(input.imageUrl)
  const imageUrl = pageImage ?? defaultOgImage()

  const meta: Array<Record<string, string>> = [
    { title: input.title },
    { name: 'description', content: description },
    { property: 'og:type', content: input.type ?? 'website' },
    { property: 'og:title', content: input.title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: shareUrl },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: 'en_PH' },
    { name: 'twitter:card', content: input.twitterCard ?? 'summary_large_image' },
    { name: 'twitter:title', content: input.title },
    { name: 'twitter:description', content: description },
  ]

  meta.push({ property: 'og:image', content: imageUrl })
  const imageSize = pageImage ? input.imageSize : DEFAULT_OG_IMAGE_SIZE
  if (imageSize) {
    meta.push({ property: 'og:image:width', content: String(imageSize.width) })
    meta.push({ property: 'og:image:height', content: String(imageSize.height) })
  }
  meta.push({ property: 'og:image:alt', content: input.title })
  meta.push({ name: 'twitter:image', content: imageUrl })

  if (input.publishedTime) {
    meta.push({ property: 'article:published_time', content: input.publishedTime })
  }

  if (input.noindex) {
    meta.push({ name: 'robots', content: 'noindex, follow' })
  }

  return { meta, links: [{ rel: 'canonical', href: url }] }
}

export type LdScript = { type: string; children: string }

export type PageSeo = { seo: SeoInput; scripts: LdScript[] }

export function pageHead(page: PageSeo | undefined): Partial<SeoHead> & { scripts?: LdScript[] } {
  if (!page) return {}
  return { ...seoHead(page.seo, siteUrl()), scripts: page.scripts }
}

export function basicHead(title: string, description = DEFAULT_DESCRIPTION): Array<Record<string, string>> {
  const image = defaultOgImage()
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: String(DEFAULT_OG_IMAGE_SIZE.width) },
    { property: 'og:image:height', content: String(DEFAULT_OG_IMAGE_SIZE.height) },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ]
}

export function privatePageHead(title: string): Pick<SeoHead, 'meta'> {
  return {
    meta: [...basicHead(`${title} | ${SITE_NAME}`), { name: 'robots', content: 'noindex, nofollow' }],
  }
}

export function notFoundHead(): Pick<SeoHead, 'meta'> {
  return {
    meta: [...basicHead(NOT_FOUND_TITLE), { name: 'robots', content: 'noindex, follow' }],
  }
}
