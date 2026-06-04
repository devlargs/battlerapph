export type WpRenderedField = {
  rendered: string
}

export type WpFeaturedMedia = {
  source_url: string
  alt_text?: string
}

export type WpAuthor = {
  name: string
}

export type WpTerm = {
  id: number
  name: string
  taxonomy: string
}

export type WpPost = {
  id: number
  slug: string
  date: string
  link: string
  title: WpRenderedField
  content: WpRenderedField
  excerpt: WpRenderedField
  featured_media: number
  _embedded?: {
    author?: WpAuthor[]
    'wp:featuredmedia'?: WpFeaturedMedia[]
    'wp:term'?: WpTerm[][]
  }
}
