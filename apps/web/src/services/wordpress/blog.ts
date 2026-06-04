import { getWordPressApiBase } from '#/config/wordpress'
import type { BlogPost } from '#/types'
import type { WpPost } from '#/services/wordpress/types'

const DEFAULT_BLOG_IMAGE =
  'https://wordpress-production-9690.up.railway.app/wp-content/uploads/2026/06/pexels-din-127253222-14853508-scaled.jpg'

function decodeHtmlEntities(text: string): string {
  if (typeof document !== 'undefined') {
    const el = document.createElement('textarea')
    el.innerHTML = text
    return el.value
  }

  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&nbsp;/g, ' ')
}

export function stripHtml(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
}

function formatPostDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function estimateReadTime(html: string): string {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

export function mapWpPostToBlogPost(post: WpPost): BlogPost {
  const embedded = post._embedded
  const featured = embedded?.['wp:featuredmedia']?.[0]
  const author = embedded?.author?.[0]?.name ?? 'BattleRapPH'
  const terms = embedded?.['wp:term']?.flat() ?? []
  const category =
    terms.find((term) => term.taxonomy === 'category')?.name ?? 'Blog'

  return {
    id: post.slug,
    slug: post.slug,
    title: stripHtml(post.title.rendered),
    excerpt: stripHtml(post.excerpt.rendered),
    contentHtml: post.content.rendered,
    author,
    date: formatPostDate(post.date),
    readTime: estimateReadTime(post.content.rendered),
    category,
    image: featured?.source_url ?? DEFAULT_BLOG_IMAGE,
    wordpressLink: post.link,
  }
}

async function fetchWpJson<T>(path: string): Promise<T> {
  const response = await fetch(`${getWordPressApiBase()}${path}`)

  if (!response.ok) {
    throw new Error(
      `WordPress request failed (${response.status}): ${response.statusText}`,
    )
  }

  return response.json() as Promise<T>
}

export async function fetchBlogPosts(options?: {
  perPage?: number
  page?: number
}): Promise<BlogPost[]> {
  const perPage = options?.perPage ?? 10
  const page = options?.page ?? 1
  const posts = await fetchWpJson<WpPost[]>(
    `/posts?_embed&per_page=${perPage}&page=${page}`,
  )

  return posts.map(mapWpPostToBlogPost)
}

export async function fetchBlogPostBySlugOrId(
  slugOrId: string,
): Promise<BlogPost | null> {
  const trimmed = slugOrId.trim()
  if (!trimmed) return null

  if (/^\d+$/.test(trimmed)) {
    try {
      const post = await fetchWpJson<WpPost>(`/posts/${trimmed}?_embed`)
      return mapWpPostToBlogPost(post)
    } catch {
      return null
    }
  }

  const posts = await fetchWpJson<WpPost[]>(
    `/posts?slug=${encodeURIComponent(trimmed)}&_embed`,
  )

  const post = posts[0]
  return post ? mapWpPostToBlogPost(post) : null
}
