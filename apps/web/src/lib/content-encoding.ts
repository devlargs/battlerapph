export type ContentEncoding = 'br' | 'gzip'

const PREFERRED: ContentEncoding[] = ['br', 'gzip']

const COMPRESSIBLE_TYPE =
  /^(text\/|application\/(json|xml|javascript|manifest\+json|ld\+json|rss\+xml|atom\+xml)|image\/svg\+xml)/i

export const MIN_COMPRESSIBLE_BYTES = 1024

function parseQualities(header: string) {
  const qualities = new Map<string, number>()
  for (const entry of header.split(',')) {
    const [rawName, ...params] = entry.split(';')
    const name = rawName.trim().toLowerCase()
    if (!name) continue
    const q = params
      .map((param) => param.trim().split('='))
      .find(([key]) => key.trim().toLowerCase() === 'q')?.[1]
    const quality = q === undefined ? 1 : Number.parseFloat(q)
    qualities.set(name, Number.isNaN(quality) ? 1 : quality)
  }
  return qualities
}

export function negotiateEncoding(
  acceptEncoding: string | null | undefined,
): ContentEncoding | undefined {
  if (!acceptEncoding) return undefined
  const qualities = parseQualities(acceptEncoding)
  const wildcard = qualities.get('*') ?? 0
  const ranked = PREFERRED.map((encoding) => ({
    encoding,
    quality: qualities.get(encoding) ?? wildcard,
  })).filter(({ quality }) => quality > 0)
  if (ranked.length === 0) return undefined
  return ranked.reduce((best, next) =>
    next.quality > best.quality ? next : best,
  ).encoding
}

export function isCompressibleType(contentType: string | null | undefined) {
  return !!contentType && COMPRESSIBLE_TYPE.test(contentType.trim())
}
