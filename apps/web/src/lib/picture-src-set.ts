import { imageSizeFromUrl } from '#/lib/seo/image-size'

export function pictureSrcSet(...urls: (string | null | undefined)[]): string | undefined {
  const byWidth = new Map<number, string>()
  for (const url of urls) {
    const width = imageSizeFromUrl(url)?.width
    if (url && width && !byWidth.has(width)) byWidth.set(width, url)
  }
  if (byWidth.size < 2) return undefined
  return [...byWidth].map(([width, url]) => `${url} ${width}w`).join(', ')
}
